import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampRepeatIntervalMs,
  DEFAULT_REPEAT_INTERVAL_MS,
  MAX_REPEAT_INTERVAL_MS,
  MIN_REPEAT_INTERVAL_MS,
  resolveBackspaceLongPressMode,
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
