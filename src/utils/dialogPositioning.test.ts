import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBanglishDialogPlacement,
  computeRankBoostDialogCenterY,
} from './dialogPositioning';

describe('dialogPositioning helpers', () => {
  it('pins Banglish Dictionary dialog to the top strictly above keyboard & suggestion bar', () => {
    const p = computeBanglishDialogPlacement(844, 345, 8, 10);
    assert.equal(p.topPadding, 8);
    assert.equal(p.maxHeight, 327);
    assert.ok(p.topPadding + p.maxHeight <= 345 - 10);
  });

  it('caps Banglish Dictionary height safely on compact Android IME screens', () => {
    const p = computeBanglishDialogPlacement(760, 290, 8, 10);
    assert.equal(p.topPadding, 8);
    assert.equal(p.maxHeight, 272);
    assert.ok(p.topPadding + p.maxHeight < 290);
  });

  it('falls back cleanly when keyboard top is unavailable', () => {
    const p = computeBanglishDialogPlacement(800, null, 8, 10);
    assert.equal(p.topPadding, 8);
    assert.equal(p.maxHeight, 784);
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
