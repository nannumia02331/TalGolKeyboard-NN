import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_SHADOW_BEFORE_CHARS,
  applyShadowBufferCommit,
  applyShadowBufferDelete,
  applyShadowBufferReplace,
  computeConfigFingerprint,
  isCursorNavEditAction,
  shouldRefreshImeConfig,
  shouldSyncConfigPayload,
} from './imeTypingPerf';

test('shadow buffer commit appends and clamps tail length', () => {
  assert.equal(applyShadowBufferCommit('ami ', 'bhalo'), 'ami bhalo');
  const long = 'a'.repeat(MAX_SHADOW_BEFORE_CHARS + 20);
  const res = applyShadowBufferCommit('', long);
  assert.equal(res.length, MAX_SHADOW_BEFORE_CHARS);
});

test('shadow buffer delete handles normal, zero, and over-delete safely', () => {
  assert.equal(applyShadowBufferDelete('hello', 2), 'hel');
  assert.equal(applyShadowBufferDelete('hello', 0), 'hello');
  assert.equal(applyShadowBufferDelete('hi', 10), '');
  assert.equal(applyShadowBufferDelete('', 3), '');
});

test('shadow buffer replace handles Banglish word conversion', () => {
  assert.equal(applyShadowBufferReplace('ami bhalo', 5, 'ভালো '), 'ami ভালো ');
  assert.equal(applyShadowBufferReplace('bhalo', 10, 'ভালো'), 'ভালো');
});

test('config fingerprint detects changes and skips identical payloads', () => {
  const first = shouldSyncConfigPayload(null, '{"theme":"a","count":1}');
  assert.equal(first.shouldSync, true);

  const same = shouldSyncConfigPayload(first.nextFingerprint, '{"theme":"a","count":1}');
  assert.equal(same.shouldSync, false);
  assert.equal(same.nextFingerprint, first.nextFingerprint);

  const changed = shouldSyncConfigPayload(first.nextFingerprint, '{"theme":"b","count":1}');
  assert.equal(changed.shouldSync, true);
  assert.notEqual(changed.nextFingerprint, first.nextFingerprint);

  const fpA = computeConfigFingerprint('hello world');
  const fpB = computeConfigFingerprint('hello worle');
  assert.notEqual(fpA, fpB);
});

test('cursor nav actions and IME refresh throttle behave accurately', () => {
  assert.equal(isCursorNavEditAction('Left'), true);
  assert.equal(isCursorNavEditAction('Paste'), true);
  assert.equal(isCursorNavEditAction('Undo'), true);
  assert.equal(isCursorNavEditAction('delete all'), false);
  assert.equal(isCursorNavEditAction('Copy'), false);

  assert.equal(shouldRefreshImeConfig(0, 1000, false), true);
  assert.equal(shouldRefreshImeConfig(1000, 2000, true), false);
  assert.equal(shouldRefreshImeConfig(1000, 1200, false), false);
  assert.equal(shouldRefreshImeConfig(1000, 1500, false), true);
});
