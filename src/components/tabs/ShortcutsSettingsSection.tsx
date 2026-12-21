import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { TalGolState, TextShortcut } from '../../types/keyboard';
import {
  addTextShortcut,
  deleteTextShortcut,
  updateTextShortcut,
} from '../../utils/shortcutsLogic';

interface ShortcutsSettingsSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  focusNonce?: number;
}

export const ShortcutsSettingsSection: React.FC<ShortcutsSettingsSectionProps> = ({
  state,
  onUpdateState,
  focusNonce,
}) => {
  // Default hidden/collapsed as requested
  const [isOpen, setIsOpen] = useState(false);
  const [shortDraft, setShortDraft] = useState('');
  const [longDraft, setLongDraft] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editShort, setEditShort] = useState('');
  const [editLong, setEditLong] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const shortInputRef = useRef<HTMLInputElement | null>(null);
  const lastHandledNonceRef = useRef<number>(0);

  useEffect(() => {
    if (!focusNonce || focusNonce === lastHandledNonceRef.current) return;
    lastHandledNonceRef.current = focusNonce;
    setIsOpen(true);
    const t = window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      shortInputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(t);
  }, [focusNonce]);

  const shortcuts = state.textShortcuts ?? [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTextShortcut(shortcuts, shortDraft, longDraft);
    if (!res.ok) {
      setFormError(res.error ?? 'সঠিক তথ্য দিন।');
      return;
    }
    setFormError(null);
    setShortDraft('');
    setLongDraft('');
    onUpdateState((prev) => ({
      ...prev,
      textShortcuts: res.shortcuts,
    }));
  };

  const startEdit = (sc: TextShortcut) => {
    setEditingId(sc.id);
    setEditShort(sc.trigger);
    setEditLong(sc.expansion);
    setEditError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditShort('');
    setEditLong('');
    setEditError(null);
  };

  const saveEdit = (id: string) => {
    const res = updateTextShortcut(shortcuts, id, editShort, editLong);
    if (!res.ok) {
      setEditError(res.error ?? 'সঠিক তথ্য দিন।');
      return;
    }
    setEditError(null);
    setEditingId(null);
    onUpdateState((prev) => ({
      ...prev,
      textShortcuts: res.shortcuts,
    }));
  };

  const handleDelete = (id: string) => {
    if (editingId === id) {
      cancelEdit();
    }
    onUpdateState((prev) => ({
      ...prev,
      textShortcuts: deleteTextShortcut(prev.textShortcuts ?? [], id),
    }));
  };

  return (
    <div
      ref={sectionRef}
      id="settings-shortcuts-section"
      data-testid="settings-shortcuts-section"
      className="bg-amber-50/45 border border-amber-200 rounded-2xl shadow-xs overflow-hidden transition-all scroll-mt-20"
    >
      <button
        type="button"
        data-testid="settings-shortcuts-toggle"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-amber-50/90 to-white hover:bg-amber-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              Shortcuts
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              Short text ও Output long text যোগ, এডিট ও ডিলিট করুন ({shortcuts.length})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/80 text-amber-800 text-[11px] font-semibold shrink-0">
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-5 border-t border-amber-100 bg-white/80 space-y-4">
          {/* Add New Shortcut Form */}
          <form
            onSubmit={handleAdd}
            className="border border-amber-200/80 rounded-xl p-3.5 sm:p-4 bg-white space-y-3"
          >
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-amber-600" />
              <span>নতুন শর্টকাট যোগ করুন</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="block sm:col-span-1">
                <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Short Text
                </span>
                <input
                  ref={shortInputRef}
                  type="text"
                  data-testid="shortcut-short-input"
                  value={shortDraft}
                  onChange={(e) => {
                    setShortDraft(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="যেমন: addr"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Output Long Text
                </span>
                <input
                  type="text"
                  data-testid="shortcut-long-input"
                  value={longDraft}
                  onChange={(e) => {
                    setLongDraft(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="যেমন: রামনাথের ভিটা, গাইবান্ধা"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </label>
            </div>

            {formError && (
              <p className="text-[11px] font-semibold text-rose-600">{formError}</p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                data-testid="shortcut-add-btn"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                <span>Add Shortcut</span>
              </button>
            </div>
          </form>

          {/* Saved Shortcuts List */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide px-0.5">
              Saved Shortcuts ({shortcuts.length})
            </div>

            {shortcuts.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-xl p-5 text-center text-xs text-slate-500 bg-white">
                এখনও কোনো শর্টকাট যোগ করা হয়নি।
              </div>
            ) : (
              <div className="space-y-2">
                {shortcuts.map((sc) => {
                  const isEditing = editingId === sc.id;
                  return (
                    <div
                      key={sc.id}
                      data-testid={`settings-shortcut-item-${sc.trigger}`}
                      className="border border-slate-200 rounded-xl p-3 bg-white shadow-2xs"
                    >
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              data-testid="shortcut-edit-short-input"
                              value={editShort}
                              onChange={(e) => {
                                setEditShort(e.target.value);
                                if (editError) setEditError(null);
                              }}
                              placeholder="Short text"
                              className="sm:col-span-1 rounded-lg border border-amber-400 bg-amber-50/30 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                            />
                            <input
                              type="text"
                              data-testid="shortcut-edit-long-input"
                              value={editLong}
                              onChange={(e) => {
                                setEditLong(e.target.value);
                                if (editError) setEditError(null);
                              }}
                              placeholder="Output long text"
                              className="sm:col-span-2 rounded-lg border border-amber-400 bg-amber-50/30 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                            />
                          </div>
                          {editError && (
                            <p className="text-[11px] font-semibold text-rose-600">{editError}</p>
                          )}
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                              <span>Cancel</span>
                            </button>
                            <button
                              type="button"
                              data-testid="shortcut-edit-save-btn"
                              onClick={() => saveEdit(sc.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3 stroke-[2.6]" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="font-mono-tabular px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold shrink-0">
                              {sc.trigger}
                            </span>
                            <span className="text-slate-400 text-xs shrink-0">→</span>
                            <span className="text-xs font-medium text-slate-800 break-words min-w-0">
                              {sc.expansion}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              data-testid={`shortcut-edit-btn-${sc.trigger}`}
                              onClick={() => startEdit(sc)}
                              aria-label={`Edit ${sc.trigger}`}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid={`shortcut-delete-btn-${sc.trigger}`}
                              onClick={() => handleDelete(sc.id)}
                              aria-label={`Delete ${sc.trigger}`}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
