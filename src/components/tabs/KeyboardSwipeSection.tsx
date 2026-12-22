import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Layers,
  Move,
  Trash2,
} from 'lucide-react';
import {
  GestureDirection,
  KeyGestureSlot,
  KeyboardSwipeBinding,
  LongPressAction,
  TalGolState,
} from '../../types/keyboard';
import { formatLongPressActionLabel } from '../../data/functionKeyCatalog';
import {
  KEYBOARD_SWIPE_MIN_DISTANCE_PX,
  clampKeyboardSwipeDistancePx,
  isGestureSlotActive,
  isRepeatableKeyboardSwipeAction,
} from '../../utils/keyboardSwipeAndSwitch';
import { ThematicLongPressActionPicker } from '../ui/ThematicLongPressActionPicker';
import { SelectSingleLayoutModal } from '../ui/SelectLayoutsToSwitchModal';
import { resolveLayoutTypeOption } from '../../utils/layoutStudioLogic';

interface KeyboardSwipeSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const DIRECTION_META: Array<{
  dir: GestureDirection;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  cardClass: string;
  iconClass: string;
  titleClass: string;
  subtitleClass: string;
  inputClass: string;
}> = [
  {
    dir: 'up',
    title: 'Swipe Up',
    subtitle: 'উপরে সোয়াইপ',
    icon: ArrowUp,
    cardClass: 'bg-emerald-50/80 border-emerald-200',
    iconClass: 'bg-emerald-100 border-emerald-200 text-emerald-700',
    titleClass: 'text-emerald-950',
    subtitleClass: 'text-emerald-700',
    inputClass: 'border-emerald-200 focus:border-emerald-500',
  },
  {
    dir: 'down',
    title: 'Swipe Down',
    subtitle: 'নিচে সোয়াইপ',
    icon: ArrowDown,
    cardClass: 'bg-rose-50/80 border-rose-200',
    iconClass: 'bg-rose-100 border-rose-200 text-rose-700',
    titleClass: 'text-rose-950',
    subtitleClass: 'text-rose-700',
    inputClass: 'border-rose-200 focus:border-rose-500',
  },
  {
    dir: 'left',
    title: 'Swipe Left',
    subtitle: 'বামে সোয়াইপ',
    icon: ArrowLeft,
    cardClass: 'bg-sky-50/80 border-sky-200',
    iconClass: 'bg-sky-100 border-sky-200 text-sky-700',
    titleClass: 'text-sky-950',
    subtitleClass: 'text-sky-700',
    inputClass: 'border-sky-200 focus:border-sky-500',
  },
  {
    dir: 'right',
    title: 'Swipe Right',
    subtitle: 'ডানে সোয়াইপ',
    icon: ArrowRight,
    cardClass: 'bg-amber-50/80 border-amber-200',
    iconClass: 'bg-amber-100 border-amber-200 text-amber-700',
    titleClass: 'text-amber-950',
    subtitleClass: 'text-amber-700',
    inputClass: 'border-amber-200 focus:border-amber-500',
  },
];

function hasAnySwipeSlot(b?: KeyboardSwipeBinding): boolean {
  if (!b) return false;
  return (['up', 'down', 'left', 'right'] as GestureDirection[]).some((d) =>
    isGestureSlotActive(b[d])
  );
}

export const KeyboardSwipeSection: React.FC<KeyboardSwipeSectionProps> = ({
  state,
  onUpdateState,
}) => {
  const { settings } = state;
  const enabled = Boolean(settings.keyboardFullSwipeEnabled);
  const swipeDistancePx = clampKeyboardSwipeDistancePx(settings.keyboardFullSwipeDistancePx);
  const bindings = settings.keyboardFullSwipes ?? [];

  const [isOpen, setIsOpen] = useState(false);
  const [layoutModalOpen, setLayoutModalOpen] = useState(false);
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(() => {
    const enLayout = state.layouts.find((l) => l.id === 'layout-en-qwerty');
    return enLayout?.id ?? settings.defaultLayouts.main ?? state.layouts[0]?.id ?? '';
  });

  const activeLayout = useMemo(() => {
    return state.layouts.find((l) => l.id === selectedLayoutId) ?? state.layouts[0];
  }, [state.layouts, selectedLayoutId]);

  const updateSettings = (patch: Partial<typeof settings>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const currentBinding: KeyboardSwipeBinding | undefined = useMemo(() => {
    if (!activeLayout) return undefined;
    return (
      bindings.find((b) => b.layoutId === activeLayout.id) ??
      bindings.find((b) => b.applyToAllLayouts !== false)
    );
  }, [bindings, activeLayout]);

  const updateSlot = (dir: GestureDirection, patch: Partial<KeyGestureSlot>) => {
    if (!activeLayout) return;
    const prevSlot: KeyGestureSlot = currentBinding?.[dir] ?? { action: 'None', customText: '' };
    const nextSlot: KeyGestureSlot = { ...prevSlot, ...patch };

    const nextBinding: KeyboardSwipeBinding = currentBinding
      ? { ...currentBinding, [dir]: nextSlot }
      : {
          id: `kbswipe-${activeLayout.id}`,
          layoutId: activeLayout.id,
          applyToAllLayouts: true,
          [dir]: nextSlot,
        };

    const nextList = bindings.filter((b) => b.id !== nextBinding.id);
    if (hasAnySwipeSlot(nextBinding)) {
      nextList.push(nextBinding);
    }
    updateSettings({ keyboardFullSwipes: nextList });
  };

  const toggleApplyToAll = (checked: boolean) => {
    if (!currentBinding) return;
    const nextList = bindings.map((b) =>
      b.id === currentBinding.id ? { ...b, applyToAllLayouts: checked } : b
    );
    updateSettings({ keyboardFullSwipes: nextList });
  };

  const removeBinding = (bindingId: string) => {
    updateSettings({
      keyboardFullSwipes: bindings.filter((b) => b.id !== bindingId),
    });
  };

  const layoutSwitchConfig = {
    layouts: state.layouts,
    selectedIds: settings.layoutSwitchSelectedIds ?? [],
    onChangeSelectedIds: (nextIds: string[]) =>
      updateSettings({ layoutSwitchSelectedIds: nextIds }),
  };

  return (
    <div
      data-testid="keyboard-swipe-activity-section"
      className="bg-indigo-50/45 border border-indigo-200 rounded-2xl shadow-xs overflow-hidden transition-all"
    >
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-indigo-50/90 to-white hover:bg-indigo-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Move className="w-5 h-5" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Keyboard Swipe Activity
            </h2>
            <span className="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-[10px] font-bold">
              {enabled ? 'ON' : 'OFF'} · {bindings.length}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-indigo-200/80 text-indigo-800 text-[11px] font-semibold shrink-0">
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 border-t border-indigo-100 bg-white/75 space-y-4">
          {/* Enable Switch */}
          <div className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="text-sm font-semibold text-indigo-950 block">
                  Enable Keyboard Swipe Gestures
                </span>
                <span className="text-[11px] text-indigo-700 font-medium block mt-0.5">
                  লম্বা swipe ({swipeDistancePx} px+) করলে কাজ করবে — Key Swipe-এর সাথে কনফ্লিক্ট করবে না।
                </span>
              </div>
              <button
                type="button"
                data-testid="toggle-keyboard-swipe"
                aria-label="Toggle Keyboard Swipe Activity"
                aria-pressed={enabled}
                onClick={() => updateSettings({ keyboardFullSwipeEnabled: !enabled })}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  enabled ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>

            {/* Long Swipe Distance Slider */}
            <div className="pt-2 border-t border-indigo-200/60 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-indigo-950">
                <span>Long Swipe Distance</span>
                <span className="text-indigo-700">
                  {swipeDistancePx} px
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="range"
                  min={60}
                  max={180}
                  step={2}
                  value={swipeDistancePx}
                  onChange={(e) =>
                    updateSettings({
                      keyboardFullSwipeDistancePx: clampKeyboardSwipeDistancePx(
                        Number(e.target.value)
                      ),
                    })
                  }
                  className="flex-1 accent-indigo-600"
                />
                {swipeDistancePx !== KEYBOARD_SWIPE_MIN_DISTANCE_PX && (
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        keyboardFullSwipeDistancePx: KEYBOARD_SWIPE_MIN_DISTANCE_PX,
                      })
                    }
                    className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-[10px] font-bold text-indigo-700"
                  >
                    Default
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Layout Selector */}
          <div className="bg-sky-50/75 border border-sky-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-bold text-sky-950">
              ১. কোন লেআউটের জন্য Keyboard Swipe সেট করবেন
            </span>
            <button
              type="button"
              data-testid="keyboard-swipe-select-layout-btn"
              onClick={() => setLayoutModalOpen(true)}
              className={`rounded-xl border-2 px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 transition-all shadow-xs min-w-[190px] max-w-full ${
                activeLayout
                  ? `${resolveLayoutTypeOption(activeLayout).cardThemeClass} text-slate-900`
                  : 'border-sky-300 bg-white text-slate-800'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="truncate font-extrabold">
                  {activeLayout ? activeLayout.name : 'Select layouts'}
                </span>
                {activeLayout && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${
                      resolveLayoutTypeOption(activeLayout).badgeClass
                    }`}
                  >
                    {resolveLayoutTypeOption(activeLayout).label}
                  </span>
                )}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            </button>
          </div>

          {/* Gesture Settings (matching Key Swipe Activity) */}
          {activeLayout && (
            <div className="bg-indigo-50/55 border border-indigo-200 rounded-xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/70">
                <h3 className="text-sm font-bold text-indigo-950">
                  Gesture Settings
                </h3>

                {currentBinding && (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-indigo-900 cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="keyboard-swipe-global-checkbox"
                        checked={currentBinding.applyToAllLayouts !== false}
                        onChange={(e) => toggleApplyToAll(e.target.checked)}
                        className="rounded accent-indigo-600"
                      />
                      <span>সব লেআউটে কাজ করবে</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeBinding(currentBinding.id)}
                      className="px-1.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] font-medium text-indigo-800">
                Cursor Left, Cursor Right, Cursor Up বা Cursor Down সেট করলে swipe করে ধরে রাখলে action টি repeat হবে; অন্য action গুলো repeat হবে না।
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DIRECTION_META.map(
                  ({
                    dir,
                    title,
                    subtitle,
                    icon: DirIcon,
                    cardClass,
                    iconClass,
                    titleClass,
                    subtitleClass,
                    inputClass,
                  }) => {
                    const slot = currentBinding?.[dir] ?? {
                      action: 'None' as LongPressAction,
                      customText: '',
                    };
                    const willRepeat = isRepeatableKeyboardSwipeAction(slot.action);
                    return (
                      <div
                        key={dir}
                        className={`rounded-xl border p-3 space-y-2 ${cardClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className={`flex items-center gap-2 text-xs font-semibold ${titleClass}`}>
                            <span className={`w-6 h-6 rounded-md border flex items-center justify-center ${iconClass}`}>
                              <DirIcon className="w-3.5 h-3.5" />
                            </span>
                            <span>{title}</span>
                            <span className={`font-normal ${subtitleClass}`}>· {subtitle}</span>
                          </div>
                          {willRepeat && (
                            <span className="text-[9px] font-extrabold text-emerald-700">
                              Repeat
                            </span>
                          )}
                        </div>

                        <ThematicLongPressActionPicker
                          value={slot.action}
                          compact
                          testId={`kb-swipe-action-picker-${dir}`}
                          listTestId={`kb-swipe-action-list-${dir}`}
                          title={`${title} · Long Press Action List`}
                          layoutSwitchConfig={layoutSwitchConfig}
                          onChange={(act) => updateSlot(dir, { action: act })}
                        />

                        {slot.action === 'None' && (
                          <input
                            type="text"
                            value={slot.customText ?? ''}
                            placeholder="অথবা Custom Text / Symbol লিখুন..."
                            onChange={(e) => updateSlot(dir, { customText: e.target.value })}
                            className={`w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none ${inputClass}`}
                          />
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Active Keyboard Swipes Summary */}
          {bindings.length > 0 && (
            <div className="bg-cyan-50/55 border border-cyan-200 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-bold text-cyan-950">
                Active Keyboard Swipes ({bindings.length})
              </div>
              <div className="divide-y divide-cyan-100 border border-cyan-200/80 rounded-xl overflow-hidden bg-white">
                {bindings.map((b) => {
                  const layName =
                    b.applyToAllLayouts !== false
                      ? 'All Layouts'
                      : state.layouts.find((l) => l.id === b.layoutId)?.name || b.layoutId;
                  const dirs = (['up', 'down', 'left', 'right'] as GestureDirection[])
                    .map((d) => {
                      const sl = b[d];
                      if (!sl) return null;
                      const label =
                        sl.action && sl.action !== 'None'
                          ? formatLongPressActionLabel(sl.action)
                          : sl.customText?.trim()
                          ? `Text: "${sl.customText}"`
                          : null;
                      if (!label) return null;
                      const arrow = d === 'up' ? '↑' : d === 'down' ? '↓' : d === 'left' ? '←' : '→';
                      return `${arrow} ${label}`;
                    })
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-cyan-50/50 text-xs transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedLayoutId(b.layoutId)}
                        className="flex-1 min-w-0 text-left flex items-center gap-2.5"
                      >
                        <span className="px-2 py-1 rounded-lg bg-indigo-700 text-white font-bold text-[10px] shrink-0">
                          {layName}
                        </span>
                        <span className="truncate font-medium text-slate-700">
                          {dirs || 'No action set'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBinding(b.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                        title="Remove keyboard swipe"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <SelectSingleLayoutModal
        open={layoutModalOpen}
        layouts={state.layouts}
        selectedId={activeLayout?.id ?? ''}
        title="Select layouts"
        testId="keyboard-swipe-select-layouts-modal"
        onClose={() => setLayoutModalOpen(false)}
        onSelect={(nextId) => setSelectedLayoutId(nextId)}
      />
    </div>
  );
};
