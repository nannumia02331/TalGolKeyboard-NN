import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Layers, X } from 'lucide-react';
import type { KeyboardLayout } from '../../types/keyboard';
import { resolveLayoutTypeOption } from '../../utils/layoutStudioLogic';

export interface SelectLayoutsToSwitchModalProps {
  open: boolean;
  layouts: KeyboardLayout[];
  selectedIds: string[];
  onClose: () => void;
  onSave: (nextIds: string[]) => void;
}

const GLASS_CARD =
  'rounded-3xl bg-white/95 backdrop-blur-xl border border-white shadow-[0_24px_60px_rgba(15,23,42,0.28)]';

/**
 * Matches the exact visual design of Layout Editor Studio's "Edit Existing Layout" list,
 * allowing multi-selection in sequential switch order with header "Select layouts to switch".
 */
export const SelectLayoutsToSwitchModal: React.FC<SelectLayoutsToSwitchModalProps> = ({
  open,
  layouts,
  selectedIds,
  onClose,
  onSave,
}) => {
  const [draftIds, setDraftIds] = useState<string[]>(selectedIds);

  useEffect(() => {
    if (open) {
      setDraftIds(selectedIds.filter((id) => layouts.some((l) => l.id === id)));
    }
  }, [open, selectedIds, layouts]);

  if (!open || typeof document === 'undefined') return null;

  const toggleLayout = (id: string) => {
    setDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select layouts to switch"
      data-testid="select-layouts-to-switch-modal"
      className="fixed inset-0 z-[140] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`${GLASS_CARD} max-w-lg w-full p-5 space-y-3.5 animate-talgol-studio-confirm-rise`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>Select layouts to switch</span>
          </h3>
          <button
            type="button"
            aria-label="Close select layouts to switch"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/90 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs font-medium text-slate-600">
          যে লেআউটগুলো সিলেক্ট করবেন, সেগুলোর ক্রম অনুযায়ী পর্যায়ক্রমে switch হবে। কোনো বাংলা লেআউটে switch হলে সেটি Bengali default layout হয়ে যাবে।
        </p>

        <div className="max-h-[54vh] overflow-y-auto space-y-2 pr-1">
          {layouts.map((l) => {
            const orderIdx = draftIds.indexOf(l.id);
            const isSelected = orderIdx >= 0;
            const typeOpt = resolveLayoutTypeOption(l);
            return (
              <div
                key={l.id}
                className={`w-full rounded-2xl border-2 transition-all flex items-center gap-2 pr-2 ${
                  isSelected
                    ? `bg-gradient-to-r ${typeOpt.accentGradient} text-white border-white/85 shadow-[0_6px_18px_rgba(30,41,59,0.22)]`
                    : `${typeOpt.cardThemeClass} text-slate-900 shadow-xs`
                }`}
              >
                <button
                  type="button"
                  data-testid={`switch-layout-option-${l.id}`}
                  onClick={() => toggleLayout(l.id)}
                  className="flex-1 min-w-0 text-left px-3 py-2 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold truncate">{l.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/40'
                            : typeOpt.badgeClass
                        }`}
                      >
                        {typeOpt.label}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {l.languageTag === 'bn'
                          ? 'বাংলা'
                          : l.languageTag === 'universal'
                          ? 'Universal'
                          : 'English'}
                      </span>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-white/25 border border-white/50 text-[11px] font-black text-white flex items-center justify-center">
                        {orderIdx + 1}
                      </span>
                      <CheckCircle2 className="w-5 h-5 text-amber-200" />
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
          <span className="text-xs font-bold text-slate-600">
            Selected: {draftIds.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="save-switch-layouts-btn"
              onClick={() => {
                onSave(draftIds);
                onClose();
              }}
              className="min-h-[34px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-xs transition-colors"
            >
              Done ({draftIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export interface SelectSingleLayoutModalProps {
  open: boolean;
  layouts: KeyboardLayout[];
  selectedId: string;
  onClose: () => void;
  onSelect: (layoutId: string) => void;
  title?: string;
  testId?: string;
}

/**
 * Single-select layout picker modal matching the exact visual design of
 * "Select layouts to switch" / Layout Editor Studio's "Edit Existing Layout" list,
 * with default header "Select layouts".
 */
export const SelectSingleLayoutModal: React.FC<SelectSingleLayoutModalProps> = ({
  open,
  layouts,
  selectedId,
  onClose,
  onSelect,
  title = 'Select layouts',
  testId = 'select-layouts-modal',
}) => {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid={testId}
      className="fixed inset-0 z-[140] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`${GLASS_CARD} max-w-lg w-full p-5 space-y-3.5 animate-talgol-studio-confirm-rise`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>{title}</span>
          </h3>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/90 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-1">
          {layouts.map((l) => {
            const isSelected = l.id === selectedId;
            const typeOpt = resolveLayoutTypeOption(l);
            return (
              <div
                key={l.id}
                className={`w-full rounded-2xl border-2 transition-all flex items-center gap-2 pr-2 ${
                  isSelected
                    ? `bg-gradient-to-r ${typeOpt.accentGradient} text-white border-white/85 shadow-[0_6px_18px_rgba(30,41,59,0.22)]`
                    : `${typeOpt.cardThemeClass} text-slate-900 shadow-xs`
                }`}
              >
                <button
                  type="button"
                  data-testid={`${testId}-option-${l.id}`}
                  onClick={() => {
                    onSelect(l.id);
                    onClose();
                  }}
                  className="flex-1 min-w-0 text-left px-3 py-2 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold truncate">{l.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/40'
                            : typeOpt.badgeClass
                        }`}
                      >
                        {typeOpt.label}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {l.languageTag === 'bn'
                          ? 'বাংলা'
                          : l.languageTag === 'universal'
                          ? 'Universal'
                          : 'English'}
                      </span>
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-5 h-5 text-amber-200 shrink-0" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/80">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

