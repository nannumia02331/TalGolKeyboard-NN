import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBanglishDialogPlacement,
  computeRankBoostDialogCenterY,
} from './dialogPositioning';

describe('dialogPositioning helpers', () => {
  it('places Banglish Dictionary dialog higher above the keyboard while preserving full button room', () => {
    const ime = computeBanglishDialogPlacement(844, 573, 10, 24, 148);
    assert.equal(ime.topPadding, 213);
    assert.ok(ime.topPadding + 148 <= 573 - 24);
    assert.ok(ime.maxHeight >= 148);

    const studio = computeBanglishDialogPlacement(844, 345, 10, 24, 148);
    assert.equal(studio.topPadding, 173);
    assert.ok(studio.topPadding + 148 <= 345 - 24);
  });

  it('preserves full 148px height so Cancel and Add buttons stay visible on compact screens', () => {
    const p = computeBanglishDialogPlacement(760, 290, 10, 24, 148);
    assert.equal(p.topPadding, 118);
    assert.equal(p.maxHeight, 148);
    assert.ok(p.topPadding + p.maxHeight <= 290 - 24);
  });

  it('places Banglish Dictionary cleanly above center when keyboard top is unavailable', () => {
    const p = computeBanglishDialogPlacement(800, null, 10, 24, 148);
    assert.equal(p.topPadding, 198);
    assert.ok(p.maxHeight >= 156);
  });

  it('centers the Save or Increase Rank dialog over the middle of the keyboard', () => {
    const studioY = computeRankBoostDialogCenterY(844, 345, 295, 220, 10);
    assert.equal(studioY, 493);

    const imeY = computeRankBoostDialogCenterY(844, 480, 340, 220, 10);
    assert.equal(imeY, 650);
  });

  it('clamps rank boost dialog inside viewport bottom margin', () => {
    const clampedY = computeRankBoostDialogCenterY(700, 520, 260, 240, 10);
    assert.equal(clampedY, 570);
  });
});
