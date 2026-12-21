import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBanglishDialogPlacement,
  computeRankBoostDialogCenterY,
} from './dialogPositioning';

describe('dialogPositioning helpers', () => {
  it('places Banglish Dictionary dialog lower toward the screen middle while staying above keyboard', () => {
    const ime = computeBanglishDialogPlacement(844, 573, 10, 14, 132);
    assert.equal(ime.topPadding, 314);
    assert.ok(ime.topPadding + 132 <= 573 - 14);
    assert.ok(ime.maxHeight >= 132);

    const studio = computeBanglishDialogPlacement(844, 345, 10, 14, 132);
    assert.equal(studio.topPadding, 199);
    assert.ok(studio.topPadding + studio.maxHeight <= 345 - 14);
  });

  it('caps Banglish Dictionary height safely on compact Android IME screens', () => {
    const p = computeBanglishDialogPlacement(760, 290, 10, 14, 132);
    assert.equal(p.topPadding, 144);
    assert.equal(p.maxHeight, 132);
    assert.ok(p.topPadding + p.maxHeight <= 290 - 14);
  });

  it('centers Banglish Dictionary near screen middle when keyboard top is unavailable', () => {
    const p = computeBanglishDialogPlacement(800, null, 10, 14, 132);
    assert.equal(p.topPadding, 294);
    assert.ok(p.maxHeight >= 140);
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
