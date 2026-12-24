import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, CornerDownLeft, Delete, Lock, Unlock, X } from 'lucide-react';
import {
  ClipAllPasteIcon,
  ClipBackupIcon,
  ClipClearIcon,
  ClipDeleteAfterPasteIcon,
  ClipDeleteIcon,
  ClipEnterAfterPasteIcon,
  ClipImportIcon,
  ClipRedoIcon,
  ClipSelPasteIcon,
  ClipSpaceAfterPasteIcon,
  ClipUndoIcon,
} from './ClipboardActionIcons';
import {
  CLIPBOARD_BACKUP_DISPLAY_PATH,
  CLIPBOARD_BACKUP_FOLDER,
  ClipboardNumberFormat,
  ClipboardPasteFlags,
  ClipboardRailDisplayMode,
  buildClipboardBackupFileName,
  buildClipboardBackupPayload,
  formatClipboardPastePayload,
  getClipboardItemColorPalette,
  getNumpadGrid,
  getSelectedItemsInOrder,
  loadClipboardLayoutLocked,
  loadClipboardNumberFormat,
  loadClipboardPasteFlags,
  loadClipboardRailDisplayMode,
  mergeImportedClipboardItems,
  parseClipboardBackupPayload,
  pruneClipboardSelection,
  resolveClipboardAfterPaste,
  saveClipboardLayoutLocked,
  saveClipboardNumberFormat,
  saveClipboardPasteFlags,
  saveClipboardRailDisplayMode,
  shouldAutoReturnAfterPaste,
  toggleClipboardSelection,
  toggleNumberFormat,
} from '../utils/clipboardPanelLogic';
import {
  NativeBackupFileEntry,
  ensureNativeTalGolFolders,
  isRunningInsideAndroidApk,
  listNativeBackupFiles,
  readNativeBackupFile,
  requestNativeSafExport,
  requestNativeSafImport,
  saveNativeBackupFile,
} from '../utils/androidBridge';

interface ClipboardPanelProps {
  items: string[];
  accentColor: string;
  accentTextColor: string;
  keyBgStyle: React.CSSProperties;
  specialBtnStyle: React.CSSProperties;
  textColor: string;
  onReplaceItems: (nextItems: string[]) => void;
  onDeleteItemsNative?: (deletedItems: string[]) => void;
  onClearAllNative?: () => void;
  onPasteText: (text: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onReturnToMain: () => void;
  onShowToast: (msg: string) => void;
}

const LONG_PRESS_MS = 420;
const LONG_PRESS_MOVE_THRESHOLD_PX = 9;

export const ClipboardPanel: React.FC<ClipboardPanelProps> = ({
  items,
  accentColor,
  accentTextColor,
  keyBgStyle,
  specialBtnStyle,
  textColor,
  onReplaceItems,
  onDeleteItemsNative,
  onClearAllNative,
  onPasteText,
  onBackspace,
  onEnter,
  onUndo,
  onRedo,
  onReturnToMain,
  onShowToast,
}) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [displayMode, setDisplayMode] = useState<ClipboardRailDisplayMode>(() =>
    loadClipboardRailDisplayMode()
  );
  const [layoutLocked, setLayoutLocked] = useState<boolean>(() => loadClipboardLayoutLocked());
  const [numMode, setNumMode] = useState(false);
  const [numFormat, setNumFormat] = useState<ClipboardNumberFormat>(() =>
    loadClipboardNumberFormat()
  );
  const [flags, setFlags] = useState<ClipboardPasteFlags>(() => loadClipboardPasteFlags());

  // Import picker modal inside clipboard panel
  const [importSheetOpen, setImportSheetOpen] = useState(false);
  const [nativeFiles, setNativeFiles] = useState<NativeBackupFileEntry[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Long press trackers
  const itemPressTimerRef = useRef<number | null>(null);
  const itemPressStartRef = useRef<{ x: number; y: number; item: string; fired: boolean } | null>(
    null
  );
  const zeroPressTimerRef = useRef<number | null>(null);
  const zeroPressFiredRef = useRef(false);
  const backspaceHoldDelayRef = useRef<number | null>(null);
  const backspaceRepeatRef = useRef<number | null>(null);
  const backspaceHandledRef = useRef(false);

  // Keep selected items pruned when items list changes
  useEffect(() => {
    setSelectedItems((prev) => {
      const next = pruneClipboardSelection(prev, items);
      return next.length === prev.length ? prev : next;
    });
  }, [items]);

  // Persist user preferences immediately
  useEffect(() => {
    saveClipboardRailDisplayMode(displayMode);
  }, [displayMode]);

  useEffect(() => {
    saveClipboardLayoutLocked(layoutLocked);
  }, [layoutLocked]);

  useEffect(() => {
    saveClipboardNumberFormat(numFormat);
  }, [numFormat]);

  useEffect(() => {
    saveClipboardPasteFlags(flags);
  }, [flags]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (itemPressTimerRef.current) window.clearTimeout(itemPressTimerRef.current);
      if (zeroPressTimerRef.current) window.clearTimeout(zeroPressTimerRef.current);
      if (backspaceHoldDelayRef.current) window.clearTimeout(backspaceHoldDelayRef.current);
      if (backspaceRepeatRef.current) window.clearInterval(backspaceRepeatRef.current);
    };
  }, []);

  const numpad = useMemo(() => getNumpadGrid(numFormat), [numFormat]);
  const selectedInOrder = useMemo(
    () => getSelectedItemsInOrder(items, selectedItems),
    [items, selectedItems]
  );
  const inMultiSelectMode = selectedInOrder.length > 0;

  const commitPasteForItems = useCallback(
    (targetItems: string[]) => {
      if (targetItems.length === 0) return;
      const payload = formatClipboardPastePayload(targetItems, flags);
      if (payload) {
        onPasteText(payload);
      }
      if (flags.deleteAfterPaste) {
        const { nextItems, deletedItems } = resolveClipboardAfterPaste(items, targetItems, true);
        onReplaceItems(nextItems);
        if (deletedItems.length > 0) {
          onDeleteItemsNative?.(deletedItems);
        }
        setSelectedItems((prev) => pruneClipboardSelection(prev, nextItems));
      }
      if (shouldAutoReturnAfterPaste(layoutLocked)) {
        onReturnToMain();
      }
    },
    [flags, items, layoutLocked, onDeleteItemsNative, onPasteText, onReplaceItems, onReturnToMain]
  );

  const handleSelPaste = useCallback(() => {
    if (selectedInOrder.length === 0) {
      onShowToast('লং প্রেস করে আইটেম সিলেক্ট করুন');
      return;
    }
    commitPasteForItems(selectedInOrder);
    if (!flags.deleteAfterPaste && layoutLocked) {
      setSelectedItems([]);
    }
    onShowToast(`${selectedInOrder.length}টি আইটেম পেস্ট হয়েছে`);
  }, [commitPasteForItems, flags.deleteAfterPaste, layoutLocked, onShowToast, selectedInOrder]);

  const handleAllPaste = useCallback(() => {
    if (items.length === 0) {
      onShowToast('ক্লিপবোর্ড খালি');
      return;
    }
    commitPasteForItems(items);
    if (!flags.deleteAfterPaste && layoutLocked) {
      setSelectedItems([]);
    }
    onShowToast(`সব ${items.length}টি আইটেম পেস্ট হয়েছে`);
  }, [commitPasteForItems, flags.deleteAfterPaste, items, layoutLocked, onShowToast]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedInOrder.length === 0) {
      onShowToast('ডিলিট করতে লং প্রেস করে সিলেক্ট করুন');
      return;
    }
    const delSet = new Set(selectedInOrder);
    const next = items.filter((item) => !delSet.has(item));
    onReplaceItems(next);
    onDeleteItemsNative?.(selectedInOrder);
    setSelectedItems([]);
    onShowToast(`${selectedInOrder.length}টি আইটেম ডিলিট হয়েছে`);
  }, [items, onDeleteItemsNative, onReplaceItems, onShowToast, selectedInOrder]);

  const handleClearAll = useCallback(() => {
    if (items.length === 0) {
      onShowToast('ক্লিপবোর্ড আগে থেকেই খালি');
      return;
    }
    onReplaceItems([]);
    onClearAllNative?.();
    setSelectedItems([]);
    onShowToast('ক্লিপবোর্ড ক্লিয়ার হয়েছে');
  }, [items.length, onClearAllNative, onReplaceItems, onShowToast]);

  const handleBackup = useCallback(async () => {
    if (items.length === 0) {
      onShowToast('ব্যাকআপ করার মতো কিছু নেই');
      return;
    }
    const fileName = buildClipboardBackupFileName();
    const payload = buildClipboardBackupPayload(items);

    if (isRunningInsideAndroidApk()) {
      ensureNativeTalGolFolders();
      const saved = saveNativeBackupFile(CLIPBOARD_BACKUP_FOLDER, fileName, payload);
      if (saved?.ok) {
        onShowToast(`ব্যাকআপ সেভ হয়েছে: ${CLIPBOARD_BACKUP_DISPLAY_PATH}`);
        return;
      }
      const safPromise = requestNativeSafExport({
        fileName,
        folderHint: CLIPBOARD_BACKUP_FOLDER,
        data: payload,
      });
      if (safPromise) {
        const res = await safPromise;
        if (res.ok) {
          onShowToast(`ব্যাকআপ সেভ হয়েছে: ${res.name || fileName}`);
          return;
        }
        onShowToast(res.cancelled ? 'ব্যাকআপ বাতিল করা হয়েছে' : 'ব্যাকআপ সেভ করা যায়নি');
        return;
      }
    }

    // Web preview fallback: download JSON file
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onShowToast(`ডাউনলোড হয়েছে (${CLIPBOARD_BACKUP_DISPLAY_PATH})`);
    } catch {
      onShowToast('ব্যাকআপ তৈরি করা যায়নি');
    }
  }, [items, onShowToast]);

  const applyImportedRaw = useCallback(
    (rawText: string, sourceName?: string) => {
      const parsed = parseClipboardBackupPayload(rawText);
      if (!parsed || parsed.length === 0) {
        onShowToast('ফাইলে কোনো ক্লিপবোর্ড ডেটা পাওয়া যায়নি');
        return;
      }
      const merged = mergeImportedClipboardItems(items, parsed, 100);
      onReplaceItems(merged);
      setImportSheetOpen(false);
      onShowToast(
        `${parsed.length}টি আইটেম ইমপোর্ট হয়েছে${sourceName ? ` (${sourceName})` : ''}`
      );
    },
    [items, onReplaceItems, onShowToast]
  );

  const handleOpenImport = useCallback(() => {
    if (isRunningInsideAndroidApk()) {
      ensureNativeTalGolFolders();
      const files = listNativeBackupFiles(CLIPBOARD_BACKUP_FOLDER);
      setNativeFiles(files);
    } else {
      setNativeFiles([]);
    }
    setImportSheetOpen((v) => !v);
  }, []);

  const handleSafImport = useCallback(async () => {
    const safPromise = requestNativeSafImport(CLIPBOARD_BACKUP_FOLDER);
    if (!safPromise) {
      fileInputRef.current?.click();
      return;
    }
    const res = await safPromise;
    if (res.ok && res.content) {
      applyImportedRaw(res.content, res.name);
    } else if (!res.cancelled) {
      onShowToast(res.error || 'ইমপোর্ট করা যায়নি');
    }
  }, [applyImportedRaw, onShowToast]);

  const handlePickNativeFile = useCallback(
    (entry: NativeBackupFileEntry) => {
      const raw = readNativeBackupFile(CLIPBOARD_BACKUP_FOLDER, entry.name);
      if (!raw) {
        onShowToast('ফাইলটি পড়া যায়নি');
        return;
      }
      applyImportedRaw(raw, entry.name);
    },
    [applyImportedRaw, onShowToast]
  );

  const toggleFlag = useCallback((key: keyof ClipboardPasteFlags) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Clipboard item pointer handlers (long press for multi-select, tap to paste / toggle)
  const clearItemPressTimer = () => {
    if (itemPressTimerRef.current) {
      window.clearTimeout(itemPressTimerRef.current);
      itemPressTimerRef.current = null;
    }
  };

  const handleItemPointerDown = (e: React.PointerEvent<HTMLButtonElement>, item: string) => {
    clearItemPressTimer();
    itemPressStartRef.current = { x: e.clientX, y: e.clientY, item, fired: false };
    itemPressTimerRef.current = window.setTimeout(() => {
      const start = itemPressStartRef.current;
      if (!start || start.item !== item) return;
      start.fired = true;
      setSelectedItems((prev) => toggleClipboardSelection(prev, item));
      try {
        if (navigator.vibrate) navigator.vibrate(18);
      } catch {
        // ignore
      }
    }, LONG_PRESS_MS);
  };

  const handleItemPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = itemPressStartRef.current;
    if (!start || start.fired) return;
    if (
      Math.abs(e.clientX - start.x) > LONG_PRESS_MOVE_THRESHOLD_PX ||
      Math.abs(e.clientY - start.y) > LONG_PRESS_MOVE_THRESHOLD_PX
    ) {
      clearItemPressTimer();
      itemPressStartRef.current = null;
    }
  };

  const handleItemPointerUp = (item: string) => {
    const start = itemPressStartRef.current;
    clearItemPressTimer();
    itemPressStartRef.current = null;
    if (!start || start.item !== item) return;
    if (start.fired) return;
    if (inMultiSelectMode) {
      setSelectedItems((prev) => toggleClipboardSelection(prev, item));
      return;
    }
    commitPasteForItems([item]);
  };

  const handleItemPointerCancel = () => {
    clearItemPressTimer();
    itemPressStartRef.current = null;
  };

  // Numpad 0/০ long press to switch EN <-> BN
  const clearZeroTimer = () => {
    if (zeroPressTimerRef.current) {
      window.clearTimeout(zeroPressTimerRef.current);
      zeroPressTimerRef.current = null;
    }
  };

  const handleZeroPointerDown = () => {
    clearZeroTimer();
    zeroPressFiredRef.current = false;
    zeroPressTimerRef.current = window.setTimeout(() => {
      zeroPressFiredRef.current = true;
      const next = toggleNumberFormat(numFormat);
      setNumFormat(next);
      onShowToast(next === 'bn' ? 'বাংলা সংখ্যা (০-৯) চালু হয়েছে' : 'ইংরেজি সংখ্যা (0-9) চালু হয়েছে');
      try {
        if (navigator.vibrate) navigator.vibrate(22);
      } catch {
        // ignore
      }
    }, LONG_PRESS_MS);
  };

  const handleZeroPointerUp = (digit: string) => {
    clearZeroTimer();
    if (zeroPressFiredRef.current) {
      zeroPressFiredRef.current = false;
      return;
    }
    onPasteText(digit);
  };

  // Hold-to-repeat Backspace
  const stopBackspaceHold = () => {
    if (backspaceHoldDelayRef.current) {
      window.clearTimeout(backspaceHoldDelayRef.current);
      backspaceHoldDelayRef.current = null;
    }
    if (backspaceRepeatRef.current) {
      window.clearInterval(backspaceRepeatRef.current);
      backspaceRepeatRef.current = null;
    }
  };

  const handleBackspaceDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    stopBackspaceHold();
    backspaceHandledRef.current = true;
    onBackspace();
    backspaceHoldDelayRef.current = window.setTimeout(() => {
      backspaceRepeatRef.current = window.setInterval(() => {
        onBackspace();
      }, 68);
    }, 340);
  };

  const handleBackspaceClick = () => {
    if (backspaceHandledRef.current) {
      backspaceHandledRef.current = false;
      return;
    }
    onBackspace();
  };

  const railButtons: Array<{
    id: string;
    label: string;
    shortText: string;
    title: string;
    active?: boolean;
    activeClass?: string;
    badge?: number;
    icon: React.ReactNode;
    onClick: () => void;
    testId: string;
  }> = [
    {
      id: 'sel_paste',
      label: 'Sel paste',
      shortText: 'Sel Paste',
      title: 'Sel paste — সিলেক্ট করা আইটেম একসাথে পেস্ট',
      active: inMultiSelectMode,
      activeClass:
        'bg-emerald-500/30 border-emerald-400 text-emerald-50 shadow-[0_0_10px_rgba(16,185,129,0.45)]',
      badge: inMultiSelectMode ? selectedInOrder.length : undefined,
      icon: <ClipSelPasteIcon className="w-[22px] h-[22px]" />,
      onClick: handleSelPaste,
      testId: 'clip-btn-sel-paste',
    },
    {
      id: 'all_paste',
      label: 'All paste',
      shortText: 'All Paste',
      title: 'All paste — সব আইটেম একসাথে পেস্ট',
      icon: <ClipAllPasteIcon className="w-[22px] h-[22px]" />,
      onClick: handleAllPaste,
      testId: 'clip-btn-all-paste',
    },
    {
      id: 'delete_after_paste',
      label: 'Delete item after paste',
      shortText: 'Del After',
      title: 'Delete item after paste — পেস্টের পর আইটেম ডিলিট',
      active: flags.deleteAfterPaste,
      activeClass:
        'bg-rose-500/35 border-rose-400 text-rose-50 shadow-[0_0_10px_rgba(244,63,94,0.45)]',
      icon: <ClipDeleteAfterPasteIcon className="w-[22px] h-[22px]" />,
      onClick: () => toggleFlag('deleteAfterPaste'),
      testId: 'clip-btn-delete-after',
    },
    {
      id: 'enter_after_paste',
      label: 'Insert enter after paste',
      shortText: 'Enter Aft',
      title: 'Insert enter after paste — পেস্টের পর Enter',
      active: flags.enterAfterPaste,
      activeClass:
        'bg-amber-500/35 border-amber-400 text-amber-50 shadow-[0_0_10px_rgba(245,158,11,0.45)]',
      icon: <ClipEnterAfterPasteIcon className="w-[22px] h-[22px]" />,
      onClick: () => toggleFlag('enterAfterPaste'),
      testId: 'clip-btn-enter-after',
    },
    {
      id: 'space_after_paste',
      label: 'Insert space after paste',
      shortText: 'Space Aft',
      title: 'Insert space after paste — পেস্টের পর Space',
      active: flags.spaceAfterPaste,
      activeClass:
        'bg-sky-500/35 border-sky-400 text-sky-50 shadow-[0_0_10px_rgba(14,165,233,0.45)]',
      icon: <ClipSpaceAfterPasteIcon className="w-[22px] h-[22px]" />,
      onClick: () => toggleFlag('spaceAfterPaste'),
      testId: 'clip-btn-space-after',
    },
    {
      id: 'delete',
      label: 'Delete',
      shortText: 'Delete',
      title: 'Delete — সিলেক্ট করা আইটেম ডিলিট',
      icon: <ClipDeleteIcon className="w-[22px] h-[22px]" />,
      onClick: handleDeleteSelected,
      testId: 'clip-btn-delete',
    },
    {
      id: 'undo',
      label: 'Undo',
      shortText: 'Undo',
      title: 'Undo',
      icon: <ClipUndoIcon className="w-[22px] h-[22px]" />,
      onClick: onUndo,
      testId: 'clip-btn-undo',
    },
    {
      id: 'redo',
      label: 'Redo',
      shortText: 'Redo',
      title: 'Redo',
      icon: <ClipRedoIcon className="w-[22px] h-[22px]" />,
      onClick: onRedo,
      testId: 'clip-btn-redo',
    },
    {
      id: 'backup',
      label: 'Backup',
      shortText: 'Backup',
      title: `Backup — ${CLIPBOARD_BACKUP_DISPLAY_PATH}`,
      icon: <ClipBackupIcon className="w-[22px] h-[22px]" />,
      onClick: () => void handleBackup(),
      testId: 'clip-btn-backup',
    },
    {
      id: 'import',
      label: 'Import',
      shortText: 'Import',
      title: `Import — ${CLIPBOARD_BACKUP_DISPLAY_PATH}`,
      active: importSheetOpen,
      activeClass:
        'bg-indigo-500/35 border-indigo-400 text-indigo-50 shadow-[0_0_10px_rgba(99,102,241,0.45)]',
      icon: <ClipImportIcon className="w-[22px] h-[22px]" />,
      onClick: handleOpenImport,
      testId: 'clip-btn-import',
    },
    {
      id: 'clear',
      label: 'Clear',
      shortText: 'Clear',
      title: 'Clear — ক্লিপবোর্ড খালি করুন',
      icon: <ClipClearIcon className="w-[22px] h-[22px]" />,
      onClick: handleClearAll,
      testId: 'clip-btn-clear',
    },
  ];

  const isIconStyle = displayMode === 'icon';

  return (
    <div
      data-testid="clipboard-panel"
      className="relative z-10 flex-1 min-h-0 flex flex-col gap-1.5 p-1.5 overflow-hidden select-none"
      style={{ color: textColor }}
    >
      {/* Hidden browser file input for Import fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt,application/json,text/plain"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            const raw = await file.text();
            applyImportedRaw(raw, file.name);
          } catch {
            onShowToast('ফাইলটি পড়া যায়নি');
          }
        }}
      />

      {/* Upper Main Body: Left (Clipboard items / 4x3 Number grid) + Right (Scrollable Rail above Backspace) */}
      <div className="flex-1 min-h-0 flex gap-1.5 overflow-hidden">
        {/* Left Area */}
        <div className="relative flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {importSheetOpen && (
            <div
              data-testid="clip-import-sheet"
              className="absolute inset-0 z-20 flex flex-col rounded-xl border border-indigo-400/50 bg-slate-900/95 p-2 shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/15 shrink-0">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate">
                    Import Clipboard Backup
                  </div>
                  <div className="text-[9px] text-sky-300 truncate">
                    {CLIPBOARD_BACKUP_DISPLAY_PATH}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImportSheetOpen(false)}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0"
                  aria-label="Close import"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto thin-scrollbar py-1.5 space-y-1">
                {nativeFiles.length > 0 ? (
                  nativeFiles.map((entry) => (
                    <button
                      key={entry.name}
                      type="button"
                      onClick={() => handlePickNativeFile(entry)}
                      className="w-full text-left px-2 py-1.5 rounded-lg bg-white/10 hover:bg-indigo-500/35 border border-white/10 text-[10px] text-white transition-colors truncate"
                    >
                      📄 {entry.name}
                    </button>
                  ))
                ) : (
                  <div className="text-[10px] text-slate-300 text-center py-3 px-2 leading-relaxed">
                    ফোন স্টোরেজ ({CLIPBOARD_BACKUP_DISPLAY_PATH}) থেকে ব্যাকআপ ফাইল (.json বা .txt) নির্বাচন করুন।
                  </div>
                )}
              </div>
              <div className="flex gap-1.5 pt-1 border-t border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleSafImport()}
                  className="flex-1 h-8 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-[10px] font-bold active:scale-[0.98] transition-all"
                >
                  Choose File
                </button>
              </div>
            </div>
          )}

          {numMode ? (
            /* 4×3 Number Section */
            <div
              data-testid="clip-numpad-grid"
              className="flex-1 min-h-0 grid grid-cols-3 grid-rows-4 gap-1.5"
            >
              {numpad.rows.flat().map((symbol, idx) => {
                const isZero = idx === 10; // Row 4, Col 2 => '0' or '০'
                const isBnActive = numFormat === 'bn';
                const zeroStyle: React.CSSProperties = isBnActive
                  ? {
                      background: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
                      color: '#ffffff',
                      borderColor: '#6ee7b7',
                      boxShadow: '0 0 12px rgba(16, 185, 129, 0.45)',
                    }
                  : {
                      background: 'linear-gradient(135deg, #3b82f6 0%, #4f46e5 100%)',
                      color: '#ffffff',
                      borderColor: '#93c5fd',
                      boxShadow: '0 0 10px rgba(59, 130, 246, 0.35)',
                    };

                if (isZero) {
                  return (
                    <button
                      key={`num-zero-${numFormat}`}
                      type="button"
                      data-testid="clip-numpad-zero"
                      data-num-format={numFormat}
                      onPointerDown={handleZeroPointerDown}
                      onPointerUp={() => handleZeroPointerUp(symbol)}
                      onPointerLeave={clearZeroTimer}
                      onPointerCancel={clearZeroTimer}
                      onContextMenu={(e) => e.preventDefault()}
                      style={zeroStyle}
                      className="relative flex flex-col items-center justify-center pb-2 rounded-xl border font-bold text-[22px] leading-none active:scale-95 transition-all select-none"
                    >
                      <span>{symbol}</span>
                      <span className="absolute bottom-[3px] text-[8px] font-bold tracking-wider uppercase opacity-95">
                        {isBnActive ? 'বাংলা' : 'EN'}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={`num-${idx}-${symbol}`}
                    type="button"
                    data-testid={`clip-numpad-key-${symbol}`}
                    onClick={() => onPasteText(symbol)}
                    style={keyBgStyle}
                    className="flex items-center justify-center rounded-xl font-bold text-[22px] leading-none hover:brightness-105 active:scale-95 transition-all select-none"
                  >
                    {symbol}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Scrollable Clipboard Items List */
            <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-hidden">
              {inMultiSelectMode && (
                <div
                  data-testid="clip-multiselect-bar"
                  className="shrink-0 flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 text-emerald-50"
                >
                  <span className="text-[10px] font-bold truncate">
                    {selectedInOrder.length} selected
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedItems((prev) =>
                          prev.length === items.length ? [] : [...items]
                        )
                      }
                      className="px-1.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[9px] font-bold"
                    >
                      {selectedItems.length === items.length ? 'None' : 'All'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedItems([])}
                      className="px-1 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[9px]"
                      aria-label="Clear selection"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}

              <div
                data-testid="clip-items-list"
                className="flex-1 min-h-0 overflow-y-auto thin-scrollbar overscroll-y-contain touch-pan-y space-y-1.5 pr-0.5"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                {items.length === 0 ? (
                  <div className="h-full min-h-[120px] flex flex-col items-center justify-center rounded-xl border border-dashed border-white/25 bg-black/15 px-3 text-center">
                    <span className="text-xs font-semibold opacity-90">ক্লিপবোর্ড খালি</span>
                    <span className="text-[10px] opacity-65 mt-1 leading-snug">
                      যেকোনো লেখা কপি করলে এখানে জমা হবে
                    </span>
                  </div>
                ) : (
                  items.map((clip, idx) => {
                    const isSelected = selectedItems.includes(clip);
                    const palette = getClipboardItemColorPalette(idx);
                    return (
                      <button
                        key={`${idx}-${clip.slice(0, 24)}`}
                        type="button"
                        data-testid={`clip-item-${idx}`}
                        data-selected={isSelected ? 'true' : 'false'}
                        data-color-id={palette.id}
                        onPointerDown={(e) => handleItemPointerDown(e, clip)}
                        onPointerMove={handleItemPointerMove}
                        onPointerUp={() => handleItemPointerUp(clip)}
                        onPointerCancel={handleItemPointerCancel}
                        onPointerLeave={handleItemPointerCancel}
                        onContextMenu={(e) => e.preventDefault()}
                        style={
                          isSelected
                            ? {
                                background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                                borderColor: '#a7f3d0',
                                borderWidth: '2px',
                                borderStyle: 'solid',
                                color: '#ffffff',
                                boxShadow: '0 0 12px rgba(16, 185, 129, 0.5)',
                              }
                            : {
                                background: palette.background,
                                borderColor: palette.borderColor,
                                borderWidth: '1.5px',
                                borderStyle: 'solid',
                                color: palette.textColor,
                                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.14)',
                              }
                        }
                        className="w-full text-left px-2.5 py-2 rounded-xl flex items-start gap-2 hover:brightness-105 active:scale-[0.99] transition-all"
                      >
                        <span
                          style={
                            isSelected
                              ? { backgroundColor: '#ffffff', color: '#059669' }
                              : { backgroundColor: palette.badgeBg, color: palette.badgeText }
                          }
                          className="mt-0.5 w-4 h-4 rounded-full shrink-0 flex items-center justify-center text-[9px] font-extrabold shadow-xs transition-colors"
                        >
                          {isSelected ? <Check className="w-2.5 h-2.5 stroke-[3.2]" /> : idx + 1}
                        </span>
                        <span className="flex-1 min-w-0 text-[12px] leading-snug break-words line-clamp-2 font-semibold">
                          {clip}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Vertically scrollable 11-function linear + persistent Icon/Text switch + Backspace above Enter */}
        <div className="w-[68px] shrink-0 min-h-0 flex flex-col gap-1.5">
          <div
            data-testid="clip-action-rail"
            className="flex-1 min-h-0 overflow-y-auto thin-scrollbar overscroll-y-contain touch-pan-y flex flex-col gap-1 p-1 rounded-xl border border-white/15 bg-black/25"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {railButtons.map((btn) => {
              const active = Boolean(btn.active);
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-testid={btn.testId}
                  data-active={active ? 'true' : 'false'}
                  title={btn.title}
                  onClick={btn.onClick}
                  className={`relative shrink-0 w-full flex items-center justify-center rounded-lg border transition-all active:scale-95 ${
                    isIconStyle ? 'h-[30px] px-1' : 'min-h-[28px] px-1 py-0.5'
                  } ${
                    active
                      ? btn.activeClass || 'border-emerald-400 bg-emerald-500/30 text-white'
                      : 'border-white/10 bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {isIconStyle ? (
                    <>
                      {btn.icon}
                      {btn.badge !== undefined && (
                        <span className="absolute top-[2px] right-[2px] min-w-[14px] h-[14px] px-0.5 rounded-full bg-amber-400 text-slate-950 text-[8px] font-black flex items-center justify-center shadow">
                          {btn.badge}
                        </span>
                      )}
                      {active && btn.badge === undefined && (
                        <span className="absolute top-[2px] right-[2px] w-1.5 h-1.5 rounded-full bg-emerald-300 shadow" />
                      )}
                    </>
                  ) : (
                    <span className="flex items-center justify-center gap-1 text-[9px] font-bold leading-[1.1] text-center tracking-tight">
                      <span>{btn.shortText}</span>
                      {btn.badge !== undefined && (
                        <span className="min-w-[13px] h-[13px] px-0.5 rounded-full bg-amber-400 text-slate-950 text-[7.5px] font-black flex items-center justify-center shadow">
                          {btn.badge}
                        </span>
                      )}
                      {active && btn.badge === undefined && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0 shadow" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Persistent Icon / Text Display Mode Switch directly below Clear */}
            <button
              type="button"
              role="switch"
              aria-checked={displayMode === 'text'}
              data-testid="clip-display-mode-switch"
              data-mode={displayMode}
              onClick={() => {
                const next: ClipboardRailDisplayMode = displayMode === 'icon' ? 'text' : 'icon';
                setDisplayMode(next);
                onShowToast(next === 'icon' ? 'Icon style চালু হয়েছে' : 'Text style চালু হয়েছে');
              }}
              title="Switch between Icon style and Text style"
              className="mt-0.5 shrink-0 w-full flex flex-col items-center justify-center gap-0.5 rounded-lg border border-white/20 bg-slate-900/75 px-1 py-1.5 active:scale-95 transition-all"
            >
              <div className="flex items-center justify-between w-full px-0.5 text-[7.5px] font-extrabold uppercase tracking-tight">
                <span className={displayMode === 'icon' ? 'text-cyan-300' : 'text-white/40'}>
                  ICO
                </span>
                <span className={displayMode === 'text' ? 'text-amber-300' : 'text-white/40'}>
                  TXT
                </span>
              </div>
              <div className="relative w-10 h-4 rounded-full bg-white/15 border border-white/20 p-0.5 flex items-center">
                <span
                  className={`w-3 h-3 rounded-full transition-transform duration-150 shadow ${
                    displayMode === 'text'
                      ? 'translate-x-[22px] bg-amber-400'
                      : 'translate-x-0 bg-cyan-400'
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Fixed Backspace directly above Enter */}
          <button
            type="button"
            data-testid="clip-btn-backspace"
            onPointerDown={handleBackspaceDown}
            onPointerUp={stopBackspaceHold}
            onPointerLeave={stopBackspaceHold}
            onPointerCancel={stopBackspaceHold}
            onClick={handleBackspaceClick}
            onContextMenu={(e) => e.preventDefault()}
            style={specialBtnStyle}
            className="h-11 w-full shrink-0 rounded-xl flex items-center justify-center hover:brightness-105 active:scale-95 transition-all"
            aria-label="Backspace"
          >
            <Delete className="w-[19px] h-[19px]" />
          </button>
        </div>
      </div>

      {/* Bottom Row: lock | 123 | spacebar | comma | Enter */}
      <div
        data-testid="clip-bottom-row"
        className="h-11 shrink-0 flex items-center gap-1.5"
      >
        <button
          type="button"
          data-testid="clip-btn-lock"
          data-locked={layoutLocked ? 'true' : 'false'}
          onClick={() => {
            const next = !layoutLocked;
            setLayoutLocked(next);
            onShowToast(
              next
                ? 'ক্লিপবোর্ড লক হয়েছে — পেস্ট করলেও এখানেই থাকবে'
                : 'ক্লিপবোর্ড আনলক হয়েছে — পেস্টের পর মেইন লেআউটে ফিরবে'
            );
          }}
          style={
            layoutLocked
              ? {
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                  color: '#ffffff',
                  borderColor: '#fde68a',
                  boxShadow: '0 0 12px rgba(245, 158, 11, 0.5)',
                }
              : specialBtnStyle
          }
          className="w-[46px] h-full shrink-0 rounded-xl border flex items-center justify-center hover:brightness-105 active:scale-95 transition-all"
          title={layoutLocked ? 'Locked — click to unlock' : 'Unlocked — click to lock layout'}
          aria-label={layoutLocked ? 'Unlock clipboard layout' : 'Lock clipboard layout'}
        >
          {layoutLocked ? (
            <Lock className="w-[18px] h-[18px] text-white stroke-[2.4]" />
          ) : (
            <Unlock className="w-[18px] h-[18px] opacity-85" />
          )}
        </button>

        <button
          type="button"
          data-testid="clip-btn-123"
          data-num-mode={numMode ? 'true' : 'false'}
          onClick={() => {
            setImportSheetOpen(false);
            setNumMode((v) => !v);
          }}
          style={
            numMode
              ? {
                  backgroundColor: accentColor,
                  color: accentTextColor,
                  borderColor: accentColor,
                }
              : specialBtnStyle
          }
          className="w-[50px] h-full shrink-0 rounded-xl font-extrabold text-[13px] tracking-tight flex items-center justify-center hover:brightness-105 active:scale-95 transition-all"
          title="Toggle number pad"
        >
          {numMode ? 'CLIP' : '123'}
        </button>

        <button
          type="button"
          data-testid="clip-btn-space"
          onClick={() => onPasteText(' ')}
          style={keyBgStyle}
          className="flex-1 h-full min-w-0 rounded-xl font-semibold text-xs flex items-center justify-center hover:brightness-105 active:scale-[0.99] transition-all"
          aria-label="Spacebar"
        >
          <span className="opacity-70 text-[11px] tracking-wide">Space</span>
        </button>

        <button
          type="button"
          data-testid="clip-btn-comma"
          onClick={() => onPasteText(',')}
          style={specialBtnStyle}
          className="w-[44px] h-full shrink-0 rounded-xl font-bold text-[19px] leading-none flex items-center justify-center hover:brightness-105 active:scale-95 transition-all"
          aria-label="Comma"
        >
          ,
        </button>

        <button
          type="button"
          data-testid="clip-btn-enter"
          onClick={onEnter}
          style={{
            backgroundColor: accentColor,
            color: accentTextColor,
          }}
          className="w-[68px] h-full shrink-0 rounded-xl flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-sm"
          aria-label="Enter"
        >
          <CornerDownLeft className="w-[20px] h-[20px] stroke-[2.4]" />
        </button>
      </div>
    </div>
  );
};
