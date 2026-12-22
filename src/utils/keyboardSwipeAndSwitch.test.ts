import assert from 'node:assert/strict';
import test from 'node:test';
import type { DefaultLayoutAssignments, KeyboardLayout, KeyboardSwipeBinding } from '../types/keyboard';
import {
  KEYBOARD_SWIPE_MIN_DISTANCE_PX,
  clampKeyboardSwipeDistancePx,
  getNextSelectedSwitchLayout,
  getStrictBnEnPairNextLayout,
  getSwipeDirection,
  isRepeatableKeyboardSwipeAction,
  resolveKeyboardSwipeSlot,
} from './keyboardSwipeAndSwitch';

function makeLayout(
  id: string,
  name: string,
  languageTag: 'bn' | 'en' | 'universal',
  category: KeyboardLayout['category'] = 'custom'
): KeyboardLayout {
  return {
    id,
    name,
    category,
    languageTag,
    rows: [],
  };
}

const SAMPLE_LAYOUTS: KeyboardLayout[] = [
  makeLayout('bn-1', 'TalGol Bangla', 'bn'),
  makeLayout('bn-2', 'Dohati', 'bn'),
  makeLayout('en-1', 'TalGol English', 'en'),
  makeLayout('sym-1', 'Symbols', 'universal', 'symbol'),
];

const SAMPLE_DEFAULTS: DefaultLayoutAssignments = {
  main: 'bn-1',
  english: 'en-1',
  numpad: 'num-1',
  numpadBengali: 'num-2',
  symbol: 'sym-1',
  symbol2: 'sym-2',
  phone: 'phone-1',
  calculator: 'calc-1',
  edit: 'edit-1',
};

test('keyboard swipe threshold clamping and repeat rules', () => {
  assert.equal(KEYBOARD_SWIPE_MIN_DISTANCE_PX, 88);
  assert.equal(clampKeyboardSwipeDistancePx(undefined), 88);
  assert.equal(clampKeyboardSwipeDistancePx(20), 60);
  assert.equal(clampKeyboardSwipeDistancePx(250), 180);
  assert.equal(clampKeyboardSwipeDistancePx(112.4), 112);

  assert.equal(isRepeatableKeyboardSwipeAction('Left'), true);
  assert.equal(isRepeatableKeyboardSwipeAction('Right'), true);
  assert.equal(isRepeatableKeyboardSwipeAction('Up'), true);
  assert.equal(isRepeatableKeyboardSwipeAction('Down'), true);
  assert.equal(isRepeatableKeyboardSwipeAction('Backspace'), false);
  assert.equal(isRepeatableKeyboardSwipeAction('SWITCH_NEXT_LANG'), false);
  assert.equal(isRepeatableKeyboardSwipeAction('Open layout switcher'), false);
  assert.equal(isRepeatableKeyboardSwipeAction('None'), false);
});

test('getSwipeDirection picks dominant axis correctly', () => {
  assert.equal(getSwipeDirection(100, 10), 'right');
  assert.equal(getSwipeDirection(-95, 20), 'left');
  assert.equal(getSwipeDirection(12, -90), 'up');
  assert.equal(getSwipeDirection(-5, 110), 'down');
});

test('resolveKeyboardSwipeSlot prefers exact layout over global binding', () => {
  const bindings: KeyboardSwipeBinding[] = [
    {
      id: 'b-global',
      layoutId: 'en-1',
      applyToAllLayouts: true,
      left: { action: 'Left' },
      up: { action: 'Select all' },
    },
    {
      id: 'b-bn',
      layoutId: 'bn-1',
      applyToAllLayouts: false,
      left: { action: 'Word left' },
    },
  ];

  assert.equal(resolveKeyboardSwipeSlot(bindings, 'bn-1', 'left')?.action, 'Word left');
  assert.equal(resolveKeyboardSwipeSlot(bindings, 'bn-1', 'up')?.action, 'Select all');
  assert.equal(resolveKeyboardSwipeSlot(bindings, 'bn-2', 'left')?.action, 'Left');
  assert.equal(resolveKeyboardSwipeSlot(bindings, 'bn-2', 'down'), null);
});

test('getStrictBnEnPairNextLayout strictly toggles between default Bengali and English layouts', () => {
  assert.equal(getStrictBnEnPairNextLayout(SAMPLE_LAYOUTS, 'bn-1', SAMPLE_DEFAULTS)?.id, 'en-1');
  assert.equal(getStrictBnEnPairNextLayout(SAMPLE_LAYOUTS, 'en-1', SAMPLE_DEFAULTS)?.id, 'bn-1');
  // Even when on another Bengali layout, Next Lang switches to default English
  assert.equal(getStrictBnEnPairNextLayout(SAMPLE_LAYOUTS, 'bn-2', SAMPLE_DEFAULTS)?.id, 'en-1');
  // From universal layout, switches to default Bengali
  assert.equal(getStrictBnEnPairNextLayout(SAMPLE_LAYOUTS, 'sym-1', SAMPLE_DEFAULTS)?.id, 'bn-1');
});

test('getNextSelectedSwitchLayout cycles selected layouts and promotes Bengali layouts to default main', () => {
  const selectedIds = ['bn-1', 'bn-2', 'en-1'];

  const step1 = getNextSelectedSwitchLayout(SAMPLE_LAYOUTS, 'bn-1', selectedIds, SAMPLE_DEFAULTS);
  assert.equal(step1?.nextLayout.id, 'bn-2');
  assert.equal(step1?.updatedBengaliDefault, true);
  assert.equal(step1?.updatedDefaultLayouts.main, 'bn-2');

  const step2 = getNextSelectedSwitchLayout(SAMPLE_LAYOUTS, 'bn-2', selectedIds, step1!.updatedDefaultLayouts);
  assert.equal(step2?.nextLayout.id, 'en-1');
  assert.equal(step2?.updatedBengaliDefault, false);
  // Default Bengali stays bn-2 when switching to English
  assert.equal(step2?.updatedDefaultLayouts.main, 'bn-2');

  const step3 = getNextSelectedSwitchLayout(SAMPLE_LAYOUTS, 'en-1', selectedIds, step2!.updatedDefaultLayouts);
  assert.equal(step3?.nextLayout.id, 'bn-1');
  assert.equal(step3?.updatedBengaliDefault, true);
  assert.equal(step3?.updatedDefaultLayouts.main, 'bn-1');
});

test('getNextSelectedSwitchLayout wraps safely and handles duplicates/missing ids', () => {
  const res = getNextSelectedSwitchLayout(
    SAMPLE_LAYOUTS,
    'unknown-id',
    ['missing', 'en-1', 'en-1', 'bn-2'],
    SAMPLE_DEFAULTS
  );
  assert.equal(res?.nextLayout.id, 'en-1');
});
