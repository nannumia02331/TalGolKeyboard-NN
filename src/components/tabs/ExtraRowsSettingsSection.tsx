import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Hash,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_BANGLA_NUMBER_ROW_KEYS,
  DEFAULT_NUMBER_ROW_KEYS,
  DEFAULT_TEXT_EDITING_ROW_KEYS,
} from '../../data/defaultData';
import {
  KeyboardKey,
  LongPressAction,
  TalGolState,
} from '../../types/keyboard';
import { StudioFunctionKeyPreset } from '../../data/functionKeyCatalog';
import { renderSuggestionCustomToolIcon } from '../SuggestionCustomToolIcon';
import {
  StudioFunctionKeyToolModal,
  ToolIconPickerModal,
} from '../ui/StudioFunctionKeyToolModal';
import { ThematicLongPressActionPicker } from '../ui/ThematicLongPressActionPicker';

interface ExtraRowsSettingsSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

export const ExtraRowsSettingsSection: React.FC<ExtraRowsSettingsSectionProps> = ({
  state,
  onUpdateState,
}) => {
  const { settings } = state;
  const numberKeys = settings.numberRowKeys ?? DEFAULT_NUMBER_ROW_KEYS;
  const editingKeys = settings.textEditingRowKeys ?? DEFAULT_TEXT_EDITING_ROW_KEYS;
  const numberRowHeight =
    settings.numberRowHeightPx ?? Math.max(30, Math.round(state.size.rowHeightPx * 0.82));
  const textEditingRowHeight =
    settings.textEditingRowHeightPx ?? Math.max(30, Math.round(state.size.rowHeightPx * 0.76));

  const [isOpen, setIsOpen] = useState(false);
  const [numberEditorOpen, setNumberEditorOpen] = useState(false);
  const [selectedNumKeyId, setSelectedNumKeyId] = useState<string>(numberKeys[0]?.id ?? '');

  const [editingEditorOpen, setEditingEditorOpen] = useState(false);
  const [selectedEditKeyId, setSelectedEditKeyId] = useState<string>(editingKeys[0]?.id ?? '');
  const [isAddEditToolModalOpen, setIsAddEditToolModalOpen] = useState(false);
  const [isEditIconPickerOpen, setIsEditIconPickerOpen] = useState(false);

  const updateSettings = (patch: Partial<typeof settings>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  // --- Number Row helpers ---
  const setNumberKeys = (nextKeys: KeyboardKey[]) => {
    updateSettings({ numberRowKeys: nextKeys });
  };

  const selectedNumKey =
    numberKeys.find((k) => k.id === selectedNumKeyId) ?? numberKeys[0] ?? null;

  const updateNumKey = (keyId: string, patch: Partial<KeyboardKey>) => {
    setNumberKeys(numberKeys.map((k) => (k.id === keyId ? { ...k, ...patch } : k)));
  };

  const moveNumKey = (keyId: string, dir: -1 | 1) => {
    const idx = numberKeys.findIndex((k) => k.id === keyId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= numberKeys.length) return;
    const copy = [...numberKeys];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setNumberKeys(copy);
  };

  const addNumberKey = () => {
    const newKey: KeyboardKey = {
      id: `numrow-custom-${Date.now()}`,
      label: '#',
      role: 'char',
      singlePress: '#',
      doublePress: '',
      triplePress: '',
      shiftOutput: '#',
      longPressAction: 'None',
      longPressOutput: '',
      width: 1,
    };
    setNumberKeys([...numberKeys, newKey]);
    setSelectedNumKeyId(newKey.id);
  };

  const deleteNumKey = (keyId: string) => {
    if (numberKeys.length <= 1) return;
    const filtered = numberKeys.filter((k) => k.id !== keyId);
    setNumberKeys(filtered);
    if (selectedNumKeyId === keyId) {
      setSelectedNumKeyId(filtered[0]?.id ?? '');
    }
  };

  // --- Text Editing Tools Row helpers ---
  const setEditingKeys = (nextKeys: KeyboardKey[]) => {
    updateSettings({ textEditingRowKeys: nextKeys });
  };

  const selectedEditKey =
    editingKeys.find((k) => k.id === selectedEditKeyId) ?? editingKeys[0] ?? null;

  const updateEditKey = (keyId: string, patch: Partial<KeyboardKey>) => {
    setEditingKeys(editingKeys.map((k) => (k.id === keyId ? { ...k, ...patch } : k)));
  };

  const moveEditKey = (keyId: string, dir: -1 | 1) => {
    const idx = editingKeys.findIndex((k) => k.id === keyId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= editingKeys.length) return;
    const copy = [...editingKeys];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setEditingKeys(copy);
  };

  const addEditingToolFromPreset = ({
    preset,
    iconId,
  }: {
    preset: StudioFunctionKeyPreset;
    iconId: string;
  }) => {
    const tapAction: LongPressAction = preset.tapAction ?? 'None';
    const newKey: KeyboardKey = {
      id: `editrow-${preset.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      label: preset.label,
      role: preset.role === 'char' ? 'action' : preset.role,
      functionKeyId: preset.id,
      singlePress: '',
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      tapAction,
      longPressAction: preset.longPressAction ?? 'None',
      longPressOutput: '',
      iconName: iconId,
      iconFormat: 'svg',
      width: 1,
    };
    setEditingKeys([...editingKeys, newKey]);
    setSelectedEditKeyId(newKey.id);
  };

  const deleteEditKey = (keyId: string) => {
    if (editingKeys.length <= 1) return;
    const filtered = editingKeys.filter((k) => k.id !== keyId);
    setEditingKeys(filtered);
    if (selectedEditKeyId === keyId) {
      setSelectedEditKeyId(filtered[0]?.id ?? '');
    }
  };

  return (
    <div className="bg-emerald-50/45 border border-emerald-200 rounded-2xl shadow-xs overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-emerald-50/90 to-white hover:bg-emerald-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Hash className="w-5 h-5" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            Add Extra Rows
          </h2>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-emerald-200/80 text-emerald-800 text-[11px] font-semibold shrink-0">
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 border-t border-emerald-100 bg-white/75 space-y-5">
      {/* 1. Number Row Card */}
      <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-white">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Hash className="w-4 h-4" />
            </div>
            <div className="text-sm font-semibold text-slate-900">
              Number Row
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ showNumberRow: !settings.showNumberRow })}
            aria-label="Toggle Number Row"
            className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
              settings.showNumberRow ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        {/* Number Row Height Control */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Number Row Height</span>
            <span className="font-mono-tabular font-bold text-teal-700">
              {numberRowHeight} px
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={24}
              max={72}
              value={numberRowHeight}
              onChange={(e) =>
                updateSettings({ numberRowHeightPx: Number(e.target.value) })
              }
              className="flex-1 accent-teal-600"
            />
            <input
              type="number"
              min={24}
              max={72}
              value={numberRowHeight}
              onChange={(e) =>
                updateSettings({
                  numberRowHeightPx: Math.max(24, Math.min(72, Number(e.target.value) || 38)),
                })
              }
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular text-right"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setNumberEditorOpen((v) => !v)}
            className="px-2 py-0.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5"
          >
            {numberEditorOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            {numberEditorOpen ? 'Hide Number Row Editor' : 'Edit Number Row Keys'}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setNumberKeys(DEFAULT_NUMBER_ROW_KEYS);
                setSelectedNumKeyId(DEFAULT_NUMBER_ROW_KEYS[0].id);
              }}
              className="px-1.5 py-0.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              1–0 (English)
            </button>
            <button
              type="button"
              onClick={() => {
                setNumberKeys(DEFAULT_BANGLA_NUMBER_ROW_KEYS);
                setSelectedNumKeyId(DEFAULT_BANGLA_NUMBER_ROW_KEYS[0].id);
              }}
              className="px-1.5 py-0.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              ১–০
            </button>
          </div>
        </div>

        {numberEditorOpen && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                যেকোনো কী সিলেক্ট করে এডিট করুন
              </span>
              <button
                type="button"
                onClick={addNumberKey}
                className="px-2 py-0.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Key
              </button>
            </div>

            {/* Interactive Key Strip */}
            <div className="flex flex-wrap gap-1.5">
              {numberKeys.map((nk) => {
                const active = selectedNumKey?.id === nk.id;
                return (
                  <button
                    key={nk.id}
                    type="button"
                    onClick={() => setSelectedNumKeyId(nk.id)}
                    className={`min-w-[42px] h-10 px-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-teal-500'
                    }`}
                  >
                    {nk.label || nk.singlePress || '?'}
                  </button>
                );
              })}
            </div>

            {selectedNumKey && (
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900">
                    Editing Key: {selectedNumKey.label || selectedNumKey.singlePress}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveNumKey(selectedNumKey.id, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title="Move Left"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveNumKey(selectedNumKey.id, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title="Move Right"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNumKey(selectedNumKey.id)}
                      disabled={numberKeys.length <= 1}
                      className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 disabled:opacity-40"
                      title="Delete Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-600 block mb-1">Key Label</span>
                    <input
                      type="text"
                      value={selectedNumKey.label}
                      onChange={(e) => updateNumKey(selectedNumKey.id, { label: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                  <label>
                    <span className="text-slate-600 block mb-1">Single Press</span>
                    <input
                      type="text"
                      value={selectedNumKey.singlePress}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, { singlePress: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                  <label>
                    <span className="text-slate-600 block mb-1">Double Press</span>
                    <input
                      type="text"
                      value={selectedNumKey.doublePress}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, { doublePress: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                  <label>
                    <span className="text-slate-600 block mb-1">Shift Output</span>
                    <input
                      type="text"
                      value={selectedNumKey.shiftOutput}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, { shiftOutput: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                  <label>
                    <span className="text-slate-600 block mb-1">Long Press Output</span>
                    <input
                      type="text"
                      value={selectedNumKey.longPressOutput ?? ''}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, { longPressOutput: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                  <div>
                    <span className="text-slate-600 block mb-1">Long Press Action</span>
                    <ThematicLongPressActionPicker
                      value={selectedNumKey.longPressAction}
                      compact
                      testId="numrow-long-press-picker"
                      listTestId="numrow-long-press-list"
                      title="Select Long Press Action"
                      layoutSwitchConfig={{
                        layouts: state.layouts,
                        selectedIds: settings.layoutSwitchSelectedIds ?? [],
                        onChangeSelectedIds: (nextIds) =>
                          updateSettings({ layoutSwitchSelectedIds: nextIds }),
                      }}
                      onChange={(act) =>
                        updateNumKey(selectedNumKey.id, {
                          longPressAction: act,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Per-key Width Slider (Number Row) */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Key Width</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-bold text-teal-700">
                        {selectedNumKey.widthPx ? `${selectedNumKey.widthPx} px` : 'Auto'}
                      </span>
                      {selectedNumKey.widthPx !== undefined && (
                        <button
                          type="button"
                          onClick={() =>
                            updateNumKey(selectedNumKey.id, { widthPx: undefined })
                          }
                          className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      data-testid="numrow-key-width-slider"
                      min={20}
                      max={110}
                      value={selectedNumKey.widthPx ?? 34}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, {
                          widthPx: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-teal-600"
                    />
                    <input
                      type="number"
                      min={20}
                      max={110}
                      value={selectedNumKey.widthPx ?? 34}
                      onChange={(e) =>
                        updateNumKey(selectedNumKey.id, {
                          widthPx: Math.max(20, Math.min(110, Number(e.target.value) || 34)),
                        })
                      }
                      className="w-14 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-mono-tabular text-right"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Text Editing Tools Row Card */}
      <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-white">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <PenTool className="w-4 h-4" />
            </div>
            <div className="text-sm font-semibold text-slate-900">
              Text Editing Tools Row
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSettings({ showTextEditingRow: !settings.showTextEditingRow })
            }
            aria-label="Toggle Text Editing Tools Row"
            className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
              settings.showTextEditingRow ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        {/* Text Editing Tools Row Height Control */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Text Editing Tools Row Height</span>
            <span className="font-mono-tabular font-bold text-teal-700">
              {textEditingRowHeight} px
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={24}
              max={72}
              value={textEditingRowHeight}
              onChange={(e) =>
                updateSettings({ textEditingRowHeightPx: Number(e.target.value) })
              }
              className="flex-1 accent-teal-600"
            />
            <input
              type="number"
              min={24}
              max={72}
              value={textEditingRowHeight}
              onChange={(e) =>
                updateSettings({
                  textEditingRowHeightPx: Math.max(
                    24,
                    Math.min(72, Number(e.target.value) || 36)
                  ),
                })
              }
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular text-right"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setEditingEditorOpen((v) => !v)}
            className="px-2 py-0.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5"
          >
            {editingEditorOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            {editingEditorOpen ? 'Hide Text Editing Row Editor' : 'Edit Text Editing Tools'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingKeys(DEFAULT_TEXT_EDITING_ROW_KEYS);
              setSelectedEditKeyId(DEFAULT_TEXT_EDITING_ROW_KEYS[0].id);
            }}
            className="px-1.5 py-0.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Default Tools
          </button>
        </div>

        {editingEditorOpen && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            {/* Active Tools Strip */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Active Row Tools
              </div>
              <div className="flex flex-wrap gap-1.5">
                {editingKeys.map((ek) => {
                  const active = selectedEditKey?.id === ek.id;
                  return (
                    <button
                      key={ek.id}
                      type="button"
                      onClick={() => setSelectedEditKeyId(ek.id)}
                      className={`h-9 px-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-teal-500'
                      }`}
                    >
                      {ek.iconName && (
                        <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                          {renderSuggestionCustomToolIcon(ek.iconName, 'w-4 h-4')}
                        </span>
                      )}
                      <span>{ek.label || ek.tapAction || 'Tool'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Tool Editor */}
            {selectedEditKey && (
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    {selectedEditKey.iconName && (
                      <span className="w-4 h-4 flex items-center justify-center">
                        {renderSuggestionCustomToolIcon(selectedEditKey.iconName, 'w-4 h-4')}
                      </span>
                    )}
                    Editing Tool: {selectedEditKey.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveEditKey(selectedEditKey.id, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title="Move Left"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveEditKey(selectedEditKey.id, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title="Move Right"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEditKey(selectedEditKey.id)}
                      disabled={editingKeys.length <= 1}
                      className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 disabled:opacity-40"
                      title="Delete Tool"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label>
                    <span className="text-slate-600 block mb-1">Button Label</span>
                    <input
                      type="text"
                      value={selectedEditKey.label}
                      onChange={(e) => updateEditKey(selectedEditKey.id, { label: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>

                  <div>
                    <span className="text-slate-600 block mb-1">Button Icon</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="editrow-button-icon-trigger"
                        onClick={() => setIsEditIconPickerOpen(true)}
                        className="flex-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-400 flex items-center gap-2 text-xs font-semibold text-slate-800 transition-colors"
                      >
                        {selectedEditKey.iconName ? (
                          <>
                            <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                              {renderSuggestionCustomToolIcon(selectedEditKey.iconName, 'w-5 h-5')}
                            </span>
                            <span className="truncate">{selectedEditKey.iconName}</span>
                          </>
                        ) : (
                          <span className="text-slate-500">Choose Icon...</span>
                        )}
                      </button>
                      {selectedEditKey.iconName && (
                        <button
                          type="button"
                          onClick={() =>
                            updateEditKey(selectedEditKey.id, {
                              iconName: undefined,
                              iconData: undefined,
                              iconStyleId: undefined,
                            })
                          }
                          className="min-h-[34px] px-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-600 block mb-1">Tap Action</span>
                    <ThematicLongPressActionPicker
                      value={selectedEditKey.tapAction ?? 'None'}
                      compact
                      testId="editrow-tap-action-picker"
                      listTestId="editrow-tap-action-list"
                      title="Select Tap Action"
                      layoutSwitchConfig={{
                        layouts: state.layouts,
                        selectedIds: settings.layoutSwitchSelectedIds ?? [],
                        onChangeSelectedIds: (nextIds) =>
                          updateSettings({ layoutSwitchSelectedIds: nextIds }),
                      }}
                      onChange={(act) =>
                        updateEditKey(selectedEditKey.id, {
                          tapAction: act,
                          role: act === 'None' ? 'char' : 'action',
                        })
                      }
                    />
                  </div>

                  <div>
                    <span className="text-slate-600 block mb-1">Long Press Action</span>
                    <ThematicLongPressActionPicker
                      value={selectedEditKey.longPressAction}
                      compact
                      testId="editrow-long-press-picker"
                      listTestId="editrow-long-press-list"
                      title="Select Long Press Action"
                      layoutSwitchConfig={{
                        layouts: state.layouts,
                        selectedIds: settings.layoutSwitchSelectedIds ?? [],
                        onChangeSelectedIds: (nextIds) =>
                          updateSettings({ layoutSwitchSelectedIds: nextIds }),
                      }}
                      onChange={(act) =>
                        updateEditKey(selectedEditKey.id, {
                          longPressAction: act,
                        })
                      }
                    />
                  </div>

                  <label className="sm:col-span-2">
                    <span className="text-slate-600 block mb-1">
                      Custom Text Output
                    </span>
                    <input
                      type="text"
                      value={selectedEditKey.singlePress}
                      placeholder="Optional text/symbol"
                      onChange={(e) =>
                        updateEditKey(selectedEditKey.id, { singlePress: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium"
                    />
                  </label>
                </div>

                {/* Per-button Width Slider (Text Editing Tools Row) */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Button Width</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-bold text-emerald-700">
                        {selectedEditKey.widthPx ? `${selectedEditKey.widthPx} px` : 'Auto'}
                      </span>
                      {selectedEditKey.widthPx !== undefined && (
                        <button
                          type="button"
                          onClick={() =>
                            updateEditKey(selectedEditKey.id, { widthPx: undefined })
                          }
                          className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      data-testid="editrow-button-width-slider"
                      min={24}
                      max={120}
                      value={selectedEditKey.widthPx ?? 48}
                      onChange={(e) =>
                        updateEditKey(selectedEditKey.id, {
                          widthPx: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-emerald-600"
                    />
                    <input
                      type="number"
                      min={24}
                      max={120}
                      value={selectedEditKey.widthPx ?? 48}
                      onChange={(e) =>
                        updateEditKey(selectedEditKey.id, {
                          widthPx: Math.max(24, Math.min(120, Number(e.target.value) || 48)),
                        })
                      }
                      className="w-14 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-mono-tabular text-right"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Add Tool to Editing Row Button (matches Suggestion Bar Icon Order) */}
            <div className="pt-2 border-t border-slate-200">
              <button
                type="button"
                data-testid="add-editing-row-tool-button"
                onClick={() => setIsAddEditToolModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                Add Tool to Editing Row
              </button>
            </div>
          </div>
        )}
      </div>
        </div>
      )}

      <StudioFunctionKeyToolModal
        open={isAddEditToolModalOpen}
        onClose={() => setIsAddEditToolModalOpen(false)}
        title="Add Tool to Editing Row"
        subtitle="Pick a Studio Function Key & choose an icon"
        confirmLabel="Add to Editing Row"
        accent="emerald"
        modalTestId="add-editing-row-tool-modal"
        listTestId="editing-row-function-key-list"
        onConfirm={addEditingToolFromPreset}
      />

      <ToolIconPickerModal
        open={isEditIconPickerOpen}
        onClose={() => setIsEditIconPickerOpen(false)}
        title="Choose Button Icon"
        selectedIconId={selectedEditKey?.iconName}
        onSelect={(iconId) => {
          if (!selectedEditKey) return;
          updateEditKey(selectedEditKey.id, {
            iconName: iconId,
            iconFormat: iconId ? 'svg' : selectedEditKey.iconFormat,
            iconData: undefined,
            iconStyleId: undefined,
          });
        }}
      />
    </div>
  );
};
