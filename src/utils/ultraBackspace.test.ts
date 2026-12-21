import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampRepeatIntervalMs,
  clampUltraBackspaceIntervalMs,
  DEFAULT_REPEAT_INTERVAL_MS,
  DEFAULT_ULTRA_BACKSPACE_INTERVAL_MS,
  intervalMsToSpeedSlider,
  MAX_REPEAT_INTERVAL_MS,
  MAX_ULTRA_BACKSPACE_INTERVAL_MS,
  MIN_REPEAT_INTERVAL_MS,
  MIN_ULTRA_BACKSPACE_INTERVAL_MS,
  resolveBackspaceLongPressMode,
  resolveSelectionCursorMove,
  speedSliderToIntervalMs,
  stepSelectionBackward,
} from './ultraBackspace';

test('resolveBackspaceLongPressMode prioritizes Ultra Backspace over Repeat Backspace', () => {
  assert.equal(
    resolveBackspaceLongPressMode({ ultraBackspace: true, repeatBackspaceHold: true }),
    'select'
  );
  assert.equal(
    resolveBackspaceLongPressMode({ ultraBackspace: true, repeatBackspaceHold: false }),
    'select'
  );
  assert.equal(
    resolveBackspaceLongPressMode({ ultraBackspace: false, repeatBackspaceHold: true }),
    'repeat'
  );
  assert.equal(
    resolveBackspaceLongPressMode({
      ultraBackspace: false,
      repeatBackspaceHold: false,
      keyLongPressRepeat: true,
    }),
    'repeat'
  );
  assert.equal(
    resolveBackspaceLongPressMode({ ultraBackspace: false, repeatBackspaceHold: false }),
    'none'
  );
});

test('clampRepeatIntervalMs respects default and bounds', () => {
  assert.equal(clampRepeatIntervalMs(undefined), DEFAULT_REPEAT_INTERVAL_MS);
  assert.equal(clampRepeatIntervalMs(Number.NaN), DEFAULT_REPEAT_INTERVAL_MS);
  assert.equal(clampRepeatIntervalMs(5), MIN_REPEAT_INTERVAL_MS);
  assert.equal(clampRepeatIntervalMs(999), MAX_REPEAT_INTERVAL_MS);
  assert.equal(clampRepeatIntervalMs(120.6), 121);
});

test('clampUltraBackspaceIntervalMs respects independent default and bounds', () => {
  assert.equal(clampUltraBackspaceIntervalMs(undefined), DEFAULT_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.equal(clampUltraBackspaceIntervalMs(Number.NaN), DEFAULT_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.equal(clampUltraBackspaceIntervalMs(1), MIN_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.equal(clampUltraBackspaceIntervalMs(999), MAX_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.equal(clampUltraBackspaceIntervalMs(155.4), 155);
});

test('speedSliderToIntervalMs and intervalMsToSpeedSlider map higher slider values to faster intervals', () => {
  assert.equal(speedSliderToIntervalMs(0), MAX_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.equal(speedSliderToIntervalMs(100), MIN_ULTRA_BACKSPACE_INTERVAL_MS);
  assert.ok(speedSliderToIntervalMs(80) < speedSliderToIntervalMs(50));
  assert.ok(speedSliderToIntervalMs(50) < speedSliderToIntervalMs(20));

  assert.equal(intervalMsToSpeedSlider(MAX_ULTRA_BACKSPACE_INTERVAL_MS), 0);
  assert.equal(intervalMsToSpeedSlider(MIN_ULTRA_BACKSPACE_INTERVAL_MS), 100);

  assert.equal(MIN_ULTRA_BACKSPACE_INTERVAL_MS, 5);
  assert.equal(MAX_ULTRA_BACKSPACE_INTERVAL_MS, 200);

  // Round-trip accuracy across representative speeds
  for (const ms of [5, 15, 35, 78, 120, 200]) {
    const slider = intervalMsToSpeedSlider(ms);
    const back = speedSliderToIntervalMs(slider);
    assert.ok(Math.abs(back - ms) <= 4, `Expected round-trip for ${ms}ms to be close, got ${back}ms`);
  }
});

test('stepSelectionBackward highlights one character at a time preserving anchor', () => {
  const s1 = stepSelectionBackward('Hello', 5, null);
  assert.deepEqual(s1, {
    anchor: 5,
    cursor: 4,
    start: 4,
    end: 5,
    direction: 'backward',
    changed: true,
  });

  const s2 = stepSelectionBackward('Hello', s1.cursor, s1.anchor);
  assert.deepEqual(s2, {
    anchor: 5,
    cursor: 3,
    start: 3,
    end: 5,
    direction: 'backward',
    changed: true,
  });

  const atStart = stepSelectionBackward('Hello', 0, 5);
  assert.equal(atStart.changed, false);
  assert.equal(atStart.start, 0);
  assert.equal(atStart.end, 5);
  assert.equal(atStart.direction, 'backward');
});

test('stepSelectionBackward steps safely across surrogate pairs and Bengali characters', () => {
  const emojiText = 'a😀b';
  const e1 = stepSelectionBackward(emojiText, emojiText.length, null);
  assert.equal(emojiText.slice(e1.start, e1.end), 'b');

  const e2 = stepSelectionBackward(emojiText, e1.cursor, e1.anchor);
  assert.equal(emojiText.slice(e2.start, e2.end), '😀b');

  const bnText = 'ঘুম';
  const b1 = stepSelectionBackward(bnText, bnText.length, null);
  assert.equal(bnText.slice(b1.start, b1.end), 'ম');
  const b2 = stepSelectionBackward(bnText, b1.cursor, b1.anchor);
  assert.equal(bnText.slice(b2.start, b2.end), 'ুম');
});

test('resolveSelectionCursorMove extends Left, retracts Right, and collapses at anchor', () => {
  // Start with active highlight [3..5] (anchor=5, cursor=3) with selectionMode=false
  const extLeft = resolveSelectionCursorMove({
    selectionMode: false,
    textLength: 5,
    currentCursor: 3,
    nextCursor: 2,
    anchor: 5,
  });
  assert.deepEqual(extLeft, {
    cursor: 2,
    anchor: 5,
    start: 2,
    end: 5,
    direction: 'backward',
    isSelecting: true,
  });

  // Retract with Right -> [3..5]
  const retractRight = resolveSelectionCursorMove({
    selectionMode: false,
    textLength: 5,
    currentCursor: 2,
    nextCursor: 3,
    anchor: 5,
  });
  assert.deepEqual(retractRight, {
    cursor: 3,
    anchor: 5,
    start: 3,
    end: 5,
    direction: 'backward',
    isSelecting: true,
  });

  // Retract all the way onto anchor -> collapses cleanly
  const collapsed = resolveSelectionCursorMove({
    selectionMode: false,
    textLength: 5,
    currentCursor: 4,
    nextCursor: 5,
    anchor: 5,
  });
  assert.deepEqual(collapsed, {
    cursor: 5,
    anchor: null,
    start: 5,
    end: 5,
    direction: 'none',
    isSelecting: false,
  });

  // Subsequent normal cursor move does not select
  const normal = resolveSelectionCursorMove({
    selectionMode: false,
    textLength: 5,
    currentCursor: 5,
    nextCursor: 4,
    anchor: null,
  });
  assert.equal(normal.isSelecting, false);
  assert.equal(normal.anchor, null);
});

