import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Plus, Search, X } from 'lucide-react';
import {
  LongPressActionGroup,
  STUDIO_FUNCTION_KEYS,
  StudioFunctionKeyPreset,
} from '../../data/functionKeyCatalog';
import {
  renderSuggestionCustomToolIcon,
  SUGGESTION_CUSTOM_ICON_OPTIONS,
} from '../SuggestionCustomToolIcon';

export interface StudioFunctionKeyToolModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  confirmLabel: string;
  initialPresetId?: string;
  initialIconId?: string;
  accent?: 'cyan' | 'emerald' | 'indigo';
  modalTestId?: string;
  listTestId?: string;
  onConfirm: (result: { preset: StudioFunctionKeyPreset; iconId: string }) => void;
}

const ACCENT_STYLES = {
  cyan: {
    badge: 'bg-cyan-600 text-white',
    ring: 'focus:ring-cyan-500',
    filterActive: 'bg-white text-cyan-700 shadow-2xs',
    selectedIcon: 'bg-cyan-50 ring-2 ring-cyan-500 scale-105 shadow-sm',
    hoverIcon: 'hover:border-cyan-300',
    confirmBtn: 'bg-cyan-600 hover:bg-cyan-700',
  },
  emerald: {
    badge: 'bg-emerald-600 text-white',
    ring: 'focus:ring-emerald-500',
    filterActive: 'bg-white text-emerald-700 shadow-2xs',
    selectedIcon: 'bg-emerald-50 ring-2 ring-emerald-500 scale-105 shadow-sm',
    hoverIcon: 'hover:border-emerald-300',
    confirmBtn: 'bg-emerald-600 hover:bg-emerald-700',
  },
  indigo: {
    badge: 'bg-indigo-600 text-white',
    ring: 'focus:ring-indigo-500',
    filterActive: 'bg-white text-indigo-700 shadow-2xs',
    selectedIcon: 'bg-indigo-50 ring-2 ring-indigo-500 scale-105 shadow-sm',
    hoverIcon: 'hover:border-indigo-300',
    confirmBtn: 'bg-indigo-600 hover:bg-indigo-700',
  },
};

export const StudioFunctionKeyToolModal: React.FC<StudioFunctionKeyToolModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  confirmLabel,
  initialPresetId,
  initialIconId,
  accent = 'cyan',
  modalTestId = 'studio-function-key-tool-modal',
  listTestId = 'settings-function-key-list',
  onConfirm,
}) => {
  const defaultPresetId =
    initialPresetId || STUDIO_FUNCTION_KEYS.find((p) => p.id === 'undo')?.id || 'undo';
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPresetId);
  const [selectedIconId, setSelectedIconId] = useState<string>(initialIconId || 'undo');
  const [iconStyleFilter, setIconStyleFilter] = useState<'all' | 'color' | 'mono'>('all');
  const [fnSearchQuery, setFnSearchQuery] = useState('');

  useEffect(() => {
    if (open) {
      if (initialPresetId) setSelectedPresetId(initialPresetId);
      if (initialIconId) setSelectedIconId(initialIconId);
      setFnSearchQuery('');
    }
  }, [open, initialPresetId, initialIconId]);

  if (!open || typeof document === 'undefined') return null;

  const style = ACCENT_STYLES[accent];
  const colorCount = SUGGESTION_CUSTOM_ICON_OPTIONS.filter((o) => o.style !== 'mono').length;
  const monoCount = SUGGESTION_CUSTOM_ICON_OPTIONS.filter((o) => o.style === 'mono').length;

  const filteredPresets = STUDIO_FUNCTION_KEYS.filter((p) => {
    if (!fnSearchQuery.trim()) return true;
    const q = fnSearchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.label.toLowerCase().includes(q) ||
      p.group.toLowerCase().includes(q) ||
      (p.tapAction ?? '').toLowerCase().includes(q)
    );
  });

  const handleConfirm = () => {
    const preset = STUDIO_FUNCTION_KEYS.find((p) => p.id === selectedPresetId);
    if (!preset) return;
    onConfirm({ preset, iconId: selectedIconId });
    onClose();
  };

  return createPortal(
    <div
      data-testid={modalTestId}
      className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.badge}`}>
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-[11px] text-slate-500">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* 1. Pick Function Key */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              1. Choose Function Key from Layout Editor Studio
            </label>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search functions (e.g. Undo, Enter, Copy)..."
                value={fnSearchQuery}
                onChange={(e) => setFnSearchQuery(e.target.value)}
                className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 ${style.ring}`}
              />
            </div>
            <div
              data-testid={listTestId}
              className="max-h-56 overflow-y-auto border border-indigo-200/90 rounded-2xl bg-white p-2 space-y-2 shadow-inner"
            >
              {(['Basic', 'Editing', 'Navigation', 'Panels', 'System'] as LongPressActionGroup[]).map(
                (grp) => {
                  const groupItems = filteredPresets.filter((p) => p.group === grp);
                  if (groupItems.length === 0) return null;
                  const grpStyle =
                    grp === 'Basic'
                      ? {
                          pill: 'bg-slate-200 text-slate-800 border-slate-300',
                          row: 'bg-slate-50/85 hover:bg-slate-100 text-slate-900 border-slate-200/80',
                          activeRow:
                            'bg-gradient-to-r from-slate-700 to-slate-800 text-white border-slate-900 shadow-sm',
                          dot: 'bg-slate-500',
                        }
                      : grp === 'Editing'
                      ? {
                          pill: 'bg-amber-100 text-amber-900 border-amber-300',
                          row: 'bg-amber-50/75 hover:bg-amber-100/90 text-slate-900 border-amber-200/80',
                          activeRow:
                            'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-600 shadow-sm',
                          dot: 'bg-amber-500',
                        }
                      : grp === 'Navigation'
                      ? {
                          pill: 'bg-emerald-100 text-emerald-900 border-emerald-300',
                          row: 'bg-emerald-50/75 hover:bg-emerald-100/90 text-slate-900 border-emerald-200/80',
                          activeRow:
                            'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-sm',
                          dot: 'bg-emerald-500',
                        }
                      : grp === 'Panels'
                      ? {
                          pill: 'bg-violet-100 text-violet-900 border-violet-300',
                          row: 'bg-violet-50/75 hover:bg-violet-100/90 text-slate-900 border-violet-200/80',
                          activeRow:
                            'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-700 shadow-sm',
                          dot: 'bg-violet-500',
                        }
                      : {
                          pill: 'bg-sky-100 text-sky-900 border-sky-300',
                          row: 'bg-sky-50/75 hover:bg-sky-100/90 text-slate-900 border-sky-200/80',
                          activeRow:
                            'bg-gradient-to-r from-sky-600 to-indigo-600 text-white border-sky-700 shadow-sm',
                          dot: 'bg-sky-500',
                        };
                  return (
                    <div key={grp} className="space-y-1">
                      <div className="flex items-center gap-1.5 px-1 pt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider ${grpStyle.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${grpStyle.dot}`} />
                          {grp}
                        </span>
                        <span className="h-px flex-1 bg-slate-100" />
                        <span className="text-[9px] font-bold text-slate-400">
                          {groupItems.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {groupItems.map((preset) => {
                          const isSelected = preset.id === selectedPresetId;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                setSelectedPresetId(preset.id);
                                if (
                                  SUGGESTION_CUSTOM_ICON_OPTIONS.some(
                                    (opt) => opt.id === preset.iconName
                                  )
                                ) {
                                  setSelectedIconId(preset.iconName);
                                }
                              }}
                              className={`px-2 py-1.5 rounded-xl border text-left flex items-center gap-1.5 text-[10px] font-bold whitespace-nowrap overflow-hidden transition-all ${
                                isSelected ? grpStyle.activeRow : grpStyle.row
                              }`}
                            >
                              <span className="shrink-0 w-4 h-4 flex items-center justify-center">
                                {renderSuggestionCustomToolIcon(preset.iconName, 'w-4 h-4')}
                              </span>
                              <span className="truncate flex-1">{preset.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
              {filteredPresets.length === 0 && (
                <div className="py-5 text-center text-[11px] text-slate-400">
                  কোনো Function Key পাওয়া যায়নি
                </div>
              )}
            </div>
          </div>

          {/* 2. Choose Icon */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-bold text-slate-800">2. Choose Tool Icon</label>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                {(
                  [
                    { id: 'all', label: `All (${SUGGESTION_CUSTOM_ICON_OPTIONS.length})` },
                    { id: 'color', label: `Color (${colorCount})` },
                    { id: 'mono', label: `B&W (${monoCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`icon-filter-${tab.id}`}
                    onClick={() => setIconStyleFilter(tab.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                      iconStyleFilter === tab.id
                        ? tab.id === 'mono'
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : style.filterActive
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div
              data-testid="choose-tool-icon-grid"
              className="grid grid-cols-5 sm:grid-cols-7 gap-2 p-2.5 border border-slate-200 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/35 max-h-52 overflow-y-auto"
            >
              {SUGGESTION_CUSTOM_ICON_OPTIONS.filter((opt) =>
                iconStyleFilter === 'all'
                  ? true
                  : iconStyleFilter === 'mono'
                  ? opt.style === 'mono'
                  : opt.style !== 'mono'
              ).map((iconOpt) => {
                const isSelected = iconOpt.id === selectedIconId;
                const isMono = iconOpt.style === 'mono';
                return (
                  <button
                    key={iconOpt.id}
                    type="button"
                    onClick={() => setSelectedIconId(iconOpt.id)}
                    title={iconOpt.label}
                    className={`h-11 rounded-xl flex items-center justify-center transition-all ${
                      isSelected
                        ? isMono
                          ? 'bg-slate-900 text-white ring-2 ring-slate-500 scale-105 shadow-sm'
                          : style.selectedIcon
                        : isMono
                        ? 'bg-white border border-slate-300/90 text-slate-900 hover:bg-slate-100 hover:border-slate-500 hover:scale-105 shadow-2xs'
                        : `bg-white border border-slate-200/80 ${style.hoverIcon} hover:scale-105 shadow-2xs`
                    }`}
                  >
                    {iconOpt.render('w-6 h-6')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`px-4 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-sm ${style.confirmBtn}`}
          >
            <Check className="w-3.5 h-3.5" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export interface ToolIconPickerModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  selectedIconId?: string;
  onSelect: (iconId: string | undefined) => void;
}

export const ToolIconPickerModal: React.FC<ToolIconPickerModalProps> = ({
  open,
  onClose,
  title = 'Choose Button Icon',
  selectedIconId,
  onSelect,
}) => {
  const [iconStyleFilter, setIconStyleFilter] = useState<'all' | 'color' | 'mono'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const colorCount = SUGGESTION_CUSTOM_ICON_OPTIONS.filter((o) => o.style !== 'mono').length;
  const monoCount = SUGGESTION_CUSTOM_ICON_OPTIONS.filter((o) => o.style === 'mono').length;

  const filteredIcons = SUGGESTION_CUSTOM_ICON_OPTIONS.filter((opt) => {
    if (iconStyleFilter === 'mono' && opt.style !== 'mono') return false;
    if (iconStyleFilter === 'color' && opt.style === 'mono') return false;
    if (!query.trim()) return true;
    return (
      opt.label.toLowerCase().includes(query.toLowerCase()) ||
      opt.id.toLowerCase().includes(query.toLowerCase())
    );
  });

  return createPortal(
    <div
      data-testid="button-icon-picker-modal"
      className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full max-h-[82vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close icon picker"
            className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 space-y-3 overflow-y-auto flex-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search icons..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
              {(
                [
                  { id: 'all', label: `All (${SUGGESTION_CUSTOM_ICON_OPTIONS.length})` },
                  { id: 'color', label: `Color (${colorCount})` },
                  { id: 'mono', label: `B&W (${monoCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIconStyleFilter(tab.id)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    iconStyleFilter === tab.id
                      ? tab.id === 'mono'
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {selectedIconId && (
              <button
                type="button"
                onClick={() => {
                  onSelect(undefined);
                  onClose();
                }}
                className="px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[10px] font-bold hover:bg-rose-100"
              >
                No Icon
              </button>
            )}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 p-2.5 border border-slate-200 rounded-2xl bg-slate-50/70 max-h-64 overflow-y-auto">
            {filteredIcons.map((iconOpt) => {
              const isSelected = iconOpt.id === selectedIconId;
              const isMono = iconOpt.style === 'mono';
              return (
                <button
                  key={iconOpt.id}
                  type="button"
                  title={iconOpt.label}
                  onClick={() => {
                    onSelect(iconOpt.id);
                    onClose();
                  }}
                  className={`h-11 rounded-xl flex items-center justify-center transition-all ${
                    isSelected
                      ? isMono
                        ? 'bg-slate-900 text-white ring-2 ring-slate-500 scale-105 shadow-sm'
                        : 'bg-emerald-50 ring-2 ring-emerald-500 scale-105 shadow-sm'
                      : isMono
                      ? 'bg-white border border-slate-300 text-slate-900 hover:bg-slate-100'
                      : 'bg-white border border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  {iconOpt.render('w-6 h-6')}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
