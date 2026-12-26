import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getFirstInstallTalGolState, mergeWithDefaults } from './storage';
import { getEffectiveSuggestionToolOrder } from './layoutStudioLogic';
import { DEFAULT_NUMPAD_LAYOUT, DEFAULT_SUGGESTION_TOOL_ORDER } from '../data/defaultData';

describe('Suggestion Bar icon order persistence & first-install backup preset', () => {
  it('preserves reordered default and custom Suggestion Bar tools across mergeWithDefaults', () => {
    const customTools = [
      {
        id: 'fn-changing_module-1',
        functionKeyId: 'changing_module',
        label: 'Changing Module',
        iconId: 'changing_module',
        role: 'action',
        tapAction: 'Changing Module',
        singlePress: '',
      },
      {
        id: 'fn-layout_switcher-2',
        functionKeyId: 'layout_switcher',
        label: 'Layout Switch',
        iconId: 'layout_switcher',
        role: 'action',
        tapAction: 'Open layout switcher',
        singlePress: '',
      },
    ];
    const reordered = [
      'fn-changing_module-1',
      'calculator',
      'emoji',
      'fn-layout_switcher-2',
      'clipboard',
      ...DEFAULT_SUGGESTION_TOOL_ORDER.filter(
        (id) => !['calculator', 'emoji', 'clipboard'].includes(id)
      ),
    ];

    const merged = mergeWithDefaults({
      settings: {
        ...getFirstInstallTalGolState().settings,
        customSuggestionTools: customTools,
        suggestionToolOrder: reordered,
      },
    });

    assert.equal(merged.settings.suggestionToolOrder?.[0], 'fn-changing_module-1');
    assert.equal(merged.settings.suggestionToolOrder?.[1], 'calculator');
    assert.equal(merged.settings.suggestionToolOrder?.[2], 'emoji');
    assert.equal(merged.settings.suggestionToolOrder?.[3], 'fn-layout_switcher-2');
    assert.equal(merged.settings.suggestionToolOrder?.[4], 'clipboard');

    const effective = getEffectiveSuggestionToolOrder(
      merged.settings.suggestionToolOrder,
      merged.settings.customSuggestionTools
    );
    assert.deepEqual(effective.slice(0, 5), reordered.slice(0, 5));
  });

  it('loads the full backup preset on first install with colorful Suggestion Bar icons enabled', () => {
    const fresh = getFirstInstallTalGolState();

    assert.equal(fresh.activeThemeId, 'theme-import-1797847977236');
    assert.equal(fresh.settings.defaultLayouts.main, 'layout-imp-1797846985097-gmug');
    assert.equal(fresh.settings.defaultLayouts.english, 'layout-imp-1797847092021-a109');
    assert.equal(fresh.settings.skipIntro, false);
    assert.equal(fresh.settings.imeEnabledInAndroid, false);
    assert.equal(fresh.settings.imeSelectedAsActive, false);
    assert.equal(fresh.effect.suggestionBarConfig?.colorfulIcons, true);
    assert.equal(fresh.effect.keyboardTopShape, 'rounded');
    assert.equal(fresh.ruleSettings?.ultraBackspace, true);
    assert.equal(fresh.ruleSettings?.ultraBackspaceSpeedMs, 10);

    const activeTheme = fresh.themes.find((t) => t.id === fresh.activeThemeId);
    assert.ok(activeTheme, 'Active theme from backup should exist in themes');
    assert.equal(activeTheme.name, 'All_phola_theme');

    const mainLayout = fresh.layouts.find((l) => l.id === fresh.settings.defaultLayouts.main);
    assert.ok(mainLayout, 'Main layout from backup should exist in layouts');
    assert.equal(mainLayout.name, 'Avrolink');

    // Legacy deleted layouts must not sneak back in
    assert.equal(
      fresh.layouts.some((l) => l.id === 'layout-bn-talgol'),
      false
    );

    // Changing database entry preserved
    assert.ok(
      fresh.changingDatabase?.some(
        (entry) =>
          entry.typingWord === 'বিসসাস' &&
          entry.changingWord === 'বিশ্বাস' &&
          entry.modes.type === true
      )
    );

    // Custom tools kept in suggestionToolOrder
    assert.ok(
      fresh.settings.suggestionToolOrder?.includes('fn-changing_module-1798000088387')
    );
    assert.ok(
      fresh.settings.suggestionToolOrder?.includes('fn-layout_switcher-1797727945297')
    );

    // Saved order from backup starts with voice_mic, voice_eraser, clipboard, task_menu
    assert.deepEqual(fresh.settings.suggestionToolOrder?.slice(0, 4), [
      'voice_mic',
      'voice_eraser',
      'clipboard',
      'task_menu',
    ]);
  });

  it('respects explicit user choice when colorfulIcons is toggled off', () => {
    const base = getFirstInstallTalGolState();
    const merged = mergeWithDefaults({
      effect: {
        ...base.effect,
        suggestionBarConfig: {
          ...base.effect.suggestionBarConfig!,
          colorfulIcons: false,
        },
      },
    });
    assert.equal(merged.effect.suggestionBarConfig?.colorfulIcons, false);
  });

  it('uses the updated 5-row Nampad layout from layout_Nampad_062eed63.json in defaults and first-install backup', () => {
    const raw = JSON.parse(
      readFileSync(join(process.cwd(), 'public/assets/aistudio/layout_Nampad_062eed63.json'), 'utf8')
    ) as { layout: { name: string; rows: Array<{ keys: Array<{ label: string; tapAction?: string }> }> } };

    assert.equal(DEFAULT_NUMPAD_LAYOUT.name, raw.layout.name);
    assert.equal(DEFAULT_NUMPAD_LAYOUT.rows.length, raw.layout.rows.length);
    assert.equal(
      DEFAULT_NUMPAD_LAYOUT.rows[4]?.keys.some((k) => k.tapAction === 'Open numpad 2'),
      true
    );

    const fresh = getFirstInstallTalGolState();
    const freshNumpad = fresh.layouts.find((l) => l.id === fresh.settings.defaultLayouts.numpad);
    assert.ok(freshNumpad, 'First-install numpad layout should exist');
    assert.equal(freshNumpad.name, raw.layout.name);
    assert.equal(freshNumpad.rows.length, raw.layout.rows.length);
    assert.deepEqual(
      freshNumpad.rows.map((r) => r.keys.map((k) => k.label)),
      raw.layout.rows.map((r) => r.keys.map((k) => k.label))
    );
    assert.equal(
      freshNumpad.rows[4]?.keys.some((k) => k.tapAction === 'Open numpad 2'),
      true
    );
  });
});
