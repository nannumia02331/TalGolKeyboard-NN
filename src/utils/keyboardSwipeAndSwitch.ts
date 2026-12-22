import type {
  DefaultLayoutAssignments,
  GestureDirection,
  KeyGestureSlot,
  KeyboardLayout,
  KeyboardSwipeBinding,
  LongPressAction,
} from '../types/keyboard';
import {
  getNextLanguageLayout,
  switchWithinLayoutCategory,
} from './languageLayoutSwitch';

export const KEYBOARD_SWIPE_MIN_DISTANCE_PX = 88;
export const KEYBOARD_SWIPE_REPEAT_DELAY_MS = 260;

export const REPEATABLE_KEYBOARD_SWIPE_ACTIONS: ReadonlySet<LongPressAction> = new Set<LongPressAction>([
  'Left',
  'Right',
  'Up',
  'Down',
]);

export function clampKeyboardSwipeDistancePx(raw?: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return KEYBOARD_SWIPE_MIN_DISTANCE_PX;
  }
  return Math.max(60, Math.min(180, Math.round(raw)));
}

export function isRepeatableKeyboardSwipeAction(action?: LongPressAction): boolean {
  if (!action) return false;
  return REPEATABLE_KEYBOARD_SWIPE_ACTIONS.has(action);
}

export function isGestureSlotActive(slot?: KeyGestureSlot): slot is KeyGestureSlot {
  return Boolean(
    slot &&
      ((slot.action && slot.action !== 'None') ||
        (slot.customText && slot.customText.trim().length > 0))
  );
}

export function getSwipeDirection(dx: number, dy: number): GestureDirection {
  return Math.abs(dx) >= Math.abs(dy)
    ? dx > 0
      ? 'right'
      : 'left'
    : dy > 0
    ? 'down'
    : 'up';
}

/**
 * Resolves the active long keyboard swipe slot for the given layout and direction.
 * Exact per-layout binding takes precedence over a global ("সব লেআউটে কাজ করবে") binding.
 */
export function resolveKeyboardSwipeSlot(
  bindings: ReadonlyArray<KeyboardSwipeBinding> | undefined,
  layoutId: string,
  dir: GestureDirection
): KeyGestureSlot | null {
  if (!bindings || bindings.length === 0) return null;

  const exactBinding = bindings.find((b) => b.layoutId === layoutId);
  if (exactBinding && isGestureSlotActive(exactBinding[dir])) {
    return exactBinding[dir]!;
  }

  for (const b of bindings) {
    if (b.applyToAllLayouts !== false && isGestureSlotActive(b[dir])) {
      return b[dir]!;
    }
  }
  return null;
}

/**
 * Strict Bengali <-> English default layout toggle for `Next Lang` (`SWITCH_NEXT_LANG`).
 * Uses Settings -> Default Layouts -> Bengali (`main`) and English (`english`).
 * Falls back to `getNextLanguageLayout` only if either default layout slot is missing.
 */
export function getStrictBnEnPairNextLayout(
  layouts: KeyboardLayout[],
  currentLayoutId: string,
  defaultLayouts: Partial<DefaultLayoutAssignments>,
  savedLastLangId?: string | null
): KeyboardLayout | null {
  const bnId = defaultLayouts.main;
  const enId = defaultLayouts.english;
  const bnLayout = bnId ? layouts.find((l) => l.id === bnId) : undefined;
  const enLayout = enId ? layouts.find((l) => l.id === enId) : undefined;

  if (bnLayout && enLayout && bnLayout.id !== enLayout.id) {
    if (currentLayoutId === bnLayout.id) return enLayout;
    if (currentLayoutId === enLayout.id) return bnLayout;
    const current = layouts.find((l) => l.id === currentLayoutId);
    if (current?.languageTag === 'bn') return enLayout;
    if (current?.languageTag === 'en') return bnLayout;
    if (savedLastLangId === enLayout.id) return bnLayout;
    return bnLayout;
  }

  return getNextLanguageLayout(layouts, currentLayoutId, {
    savedLastLangId,
    preferredDefaultMainId: defaultLayouts.main,
    preferredEnglishId: defaultLayouts.english,
    togglePairOnly: true,
  });
}

export interface SelectedLayoutSwitchResult {
  nextLayout: KeyboardLayout;
  updatedDefaultLayouts: DefaultLayoutAssignments;
  updatedBengaliDefault: boolean;
}

/**
 * Sequentially cycles through the user-selected layouts for `Layout Switch` (`Open layout switcher`).
 * Whenever the newly active layout has `languageTag === 'bn'`, it is automatically saved as
 * Settings -> Default Layouts -> Bengali (`main`).
 * Falls back to `switchWithinLayoutCategory` if no layouts are selected.
 */
export function getNextSelectedSwitchLayout(
  layouts: KeyboardLayout[],
  currentLayoutId: string,
  selectedLayoutIds: ReadonlyArray<string> | undefined,
  defaultLayouts: DefaultLayoutAssignments
): SelectedLayoutSwitchResult | null {
  const orderedSelected = (selectedLayoutIds ?? [])
    .map((id) => layouts.find((l) => l.id === id))
    .filter((l): l is KeyboardLayout => Boolean(l));

  // Deduplicate while preserving user selection order
  const uniqueSelected: KeyboardLayout[] = [];
  const seen = new Set<string>();
  for (const lay of orderedSelected) {
    if (!seen.has(lay.id)) {
      seen.add(lay.id);
      uniqueSelected.push(lay);
    }
  }

  if (uniqueSelected.length === 0) {
    const fallback = switchWithinLayoutCategory(layouts, currentLayoutId, defaultLayouts);
    if (!fallback) return null;
    const isBn = fallback.nextLayout.languageTag === 'bn';
    return {
      nextLayout: fallback.nextLayout,
      updatedDefaultLayouts: isBn
        ? { ...fallback.updatedDefaultLayouts, main: fallback.nextLayout.id }
        : fallback.updatedDefaultLayouts,
      updatedBengaliDefault: isBn,
    };
  }

  const idx = uniqueSelected.findIndex((l) => l.id === currentLayoutId);
  const nextLayout =
    uniqueSelected.length === 1
      ? uniqueSelected[0]
      : uniqueSelected[(idx + 1) % uniqueSelected.length];

  const isBn = nextLayout.languageTag === 'bn';
  const updatedDefaultLayouts: DefaultLayoutAssignments = isBn
    ? { ...defaultLayouts, main: nextLayout.id }
    : { ...defaultLayouts };

  return {
    nextLayout,
    updatedDefaultLayouts,
    updatedBengaliDefault: isBn,
  };
}
