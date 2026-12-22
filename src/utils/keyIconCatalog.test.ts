import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getKeyIconAnimationClass,
  getRecommendedLottieIconsForKey,
  getRecommendedStaticIconsForKey,
  KEY_ICON_ANIMATION_PRESETS,
  LOTTIE_KEY_ICON_PRESETS,
  resolveKeyIconCategoryTab,
  STATIC_KEY_ICON_CATALOG,
} from './keyIconCatalog.ts';

describe('keyIconCatalog', () => {
  it('has unique IDs across static, animation, and Lottie catalogs', () => {
    const staticIds = new Set(STATIC_KEY_ICON_CATALOG.map((i) => i.id));
    assert.equal(staticIds.size, STATIC_KEY_ICON_CATALOG.length);
    assert.ok(STATIC_KEY_ICON_CATALOG.length >= 60);

    const animIds = new Set(KEY_ICON_ANIMATION_PRESETS.map((i) => i.id));
    assert.equal(animIds.size, KEY_ICON_ANIMATION_PRESETS.length);
    assert.ok(KEY_ICON_ANIMATION_PRESETS.length >= 10);

    const lottieIds = new Set(LOTTIE_KEY_ICON_PRESETS.map((i) => i.id));
    assert.equal(lottieIds.size, LOTTIE_KEY_ICON_PRESETS.length);
    assert.ok(LOTTIE_KEY_ICON_PRESETS.length >= 16);
  });

  it('stores valid parseable JSON with talgolEffect for every Lottie preset', () => {
    for (const preset of LOTTIE_KEY_ICON_PRESETS) {
      const parsed = JSON.parse(preset.json);
      assert.equal(typeof parsed.talgolEffect, 'string');
      assert.equal(parsed.talgolEffect, preset.effect);
      assert.ok(Array.isArray(parsed.layers) && parsed.layers.length > 0);
    }
  });

  it('maps legacy formats to Static or Animated tabs accurately', () => {
    assert.equal(resolveKeyIconCategoryTab(undefined), 'static');
    assert.equal(resolveKeyIconCategoryTab('svg'), 'static');
    assert.equal(resolveKeyIconCategoryTab('png'), 'static');
    assert.equal(resolveKeyIconCategoryTab('webp'), 'static');
    assert.equal(resolveKeyIconCategoryTab('animated_svg'), 'animated');
    assert.equal(resolveKeyIconCategoryTab('lottie_json'), 'animated');
  });

  it('ranks contextual static and Lottie icons first for the selected key', () => {
    const enterStatic = getRecommendedStaticIconsForKey({ role: 'enter', label: '↵' });
    assert.equal(enterStatic[0].id, 'enter');
    assert.equal(enterStatic[0].recommended, true);

    const undoStatic = getRecommendedStaticIconsForKey({ tapAction: 'Undo', label: 'Undo' });
    assert.equal(undoStatic[0].id, 'undo');
    assert.equal(undoStatic[0].recommended, true);

    const numRowStatic = getRecommendedStaticIconsForKey({ tapAction: 'Show Num Row' });
    assert.equal(numRowStatic[0].id, 'show_num_row');

    const enterLottie = getRecommendedLottieIconsForKey({ role: 'enter' });
    assert.equal(enterLottie[0].id, 'lottie_enter_bounce');
    assert.equal(enterLottie[0].recommended, true);

    const voiceLottie = getRecommendedLottieIconsForKey({ tapAction: 'Voice input' });
    assert.equal(voiceLottie[0].id, 'lottie_voice_bars');
  });

  it('resolves animation preset CSS classes cleanly', () => {
    assert.equal(getKeyIconAnimationClass('none'), '');
    assert.equal(getKeyIconAnimationClass(undefined), '');
    assert.equal(getKeyIconAnimationClass('pulse'), 'animate-talgol-ki-pulse');
    assert.equal(getKeyIconAnimationClass('wiggle'), 'animate-talgol-ki-wiggle');
  });
});
