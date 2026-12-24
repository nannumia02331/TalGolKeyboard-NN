export const CLIPBOARD_BACKUP_FOLDER = 'backup/clipboard';
export const CLIPBOARD_BACKUP_DISPLAY_PATH = 'TalGol/backup/clipboard/';

export const CLIPBOARD_RAIL_DISPLAY_MODE_KEY = 'talgol_clipboard_rail_display_v1';
export const CLIPBOARD_LAYOUT_LOCKED_KEY = 'talgol_clipboard_layout_locked_v1';
export const CLIPBOARD_NUM_FORMAT_KEY = 'talgol_clipboard_num_format_v1';
export const CLIPBOARD_ACTIVE_FLAGS_KEY = 'talgol_clipboard_active_flags_v1';

export type ClipboardRailDisplayMode = 'icon' | 'text';
export type ClipboardNumberFormat = 'en' | 'bn';

export interface ClipboardPasteFlags {
  deleteAfterPaste: boolean;
  enterAfterPaste: boolean;
  spaceAfterPaste: boolean;
}

export const DEFAULT_CLIPBOARD_PASTE_FLAGS: ClipboardPasteFlags = {
  deleteAfterPaste: false,
  enterAfterPaste: false,
  spaceAfterPaste: false,
};

export interface ClipboardBackupPayload {
  type: 'talgol-clipboard-backup';
  version: 1;
  folder: string;
  exportedAt: string;
  count: number;
  items: string[];
}

export function formatSingleClipboardItem(
  item: string,
  flags: Pick<ClipboardPasteFlags, 'spaceAfterPaste' | 'enterAfterPaste'>
): string {
  const spaceSuffix = flags.spaceAfterPaste ? ' ' : '';
  const enterSuffix = flags.enterAfterPaste ? '\n' : '';
  return `${item}${spaceSuffix}${enterSuffix}`;
}

export function formatClipboardPastePayload(
  items: string[],
  flags: Pick<ClipboardPasteFlags, 'spaceAfterPaste' | 'enterAfterPaste'>
): string {
  if (!items || items.length === 0) return '';
  return items.map((item) => formatSingleClipboardItem(item, flags)).join('');
}

export function resolveClipboardAfterPaste(
  allItems: string[],
  pastedItems: string[],
  deleteAfterPaste: boolean
): { nextItems: string[]; deletedItems: string[] } {
  if (!deleteAfterPaste || pastedItems.length === 0) {
    return { nextItems: allItems, deletedItems: [] };
  }
  const toDelete = new Set(pastedItems);
  const deletedItems: string[] = [];
  const nextItems: string[] = [];
  for (const item of allItems) {
    if (toDelete.has(item)) {
      deletedItems.push(item);
    } else {
      nextItems.push(item);
    }
  }
  return { nextItems, deletedItems };
}

export function toggleClipboardSelection(selected: string[], item: string): string[] {
  if (selected.includes(item)) {
    return selected.filter((x) => x !== item);
  }
  return [...selected, item];
}

export function pruneClipboardSelection(selected: string[], available: string[]): string[] {
  const set = new Set(available);
  return selected.filter((x) => set.has(x));
}

export function shouldAutoReturnAfterPaste(layoutLocked: boolean): boolean {
  return !layoutLocked;
}

export function toggleNumberFormat(current: ClipboardNumberFormat): ClipboardNumberFormat {
  return current === 'en' ? 'bn' : 'en';
}

export interface NumpadGrid {
  rows: string[][];
  comma: string;
  dot: string;
  zero: string;
}

export function getNumpadGrid(format: ClipboardNumberFormat): NumpadGrid {
  if (format === 'bn') {
    return {
      rows: [
        ['১', '২', '৩'],
        ['৪', '৫', '৬'],
        ['৭', '৮', '৯'],
        [',', '০', '.'],
      ],
      comma: ',',
      dot: '.',
      zero: '০',
    };
  }
  return {
    rows: [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      [',', '0', '.'],
    ],
    comma: ',',
    dot: '.',
    zero: '0',
  };
}

export function buildClipboardBackupFileName(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
  const time = [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join('-');
  return `clipboard_backup_${stamp}_${time}.json`;
}

export function buildClipboardBackupPayload(
  items: string[],
  exportedAt: string = new Date().toISOString()
): ClipboardBackupPayload {
  const clean = items.filter((x) => typeof x === 'string' && x.trim().length > 0);
  return {
    type: 'talgol-clipboard-backup',
    version: 1,
    folder: CLIPBOARD_BACKUP_DISPLAY_PATH,
    exportedAt,
    count: clean.length,
    items: clean,
  };
}

export function dedupeClipboardItems(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    if (typeof raw !== 'string') continue;
    if (!raw.trim()) continue;
    if (seen.has(raw)) continue;
    seen.add(raw);
    out.push(raw);
  }
  return out;
}

export function parseClipboardBackupPayload(rawText: string): string[] | null {
  if (!rawText || !rawText.trim()) return null;
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        const list = dedupeClipboardItems(parsed.filter((x): x is string => typeof x === 'string'));
        return list.length > 0 ? list : null;
      }
      if (parsed && typeof parsed === 'object') {
        const obj = parsed as { items?: unknown; clipboard?: unknown; history?: unknown };
        const candidate = obj.items ?? obj.clipboard ?? obj.history;
        if (Array.isArray(candidate)) {
          const list = dedupeClipboardItems(
            candidate.filter((x): x is string => typeof x === 'string')
          );
          return list.length > 0 ? list : null;
        }
        return null;
      }
    } catch {
      // fall through to plain-text line parsing
    }
  }
  const lines = dedupeClipboardItems(trimmed.split(/\r?\n/).map((line) => line.trim()));
  return lines.length > 0 ? lines : null;
}

export function mergeImportedClipboardItems(
  existing: string[],
  imported: string[],
  maxItems = 100
): string[] {
  return dedupeClipboardItems([...imported, ...existing]).slice(0, Math.max(1, maxItems));
}

export function getSelectedItemsInOrder(allItems: string[], selectedItems: string[]): string[] {
  if (selectedItems.length === 0) return [];
  const selectedSet = new Set(selectedItems);
  return allItems.filter((item) => selectedSet.has(item));
}

export function loadClipboardRailDisplayMode(): ClipboardRailDisplayMode {
  if (typeof window === 'undefined') return 'icon';
  try {
    const val = window.localStorage.getItem(CLIPBOARD_RAIL_DISPLAY_MODE_KEY);
    return val === 'text' ? 'text' : 'icon';
  } catch {
    return 'icon';
  }
}

export function saveClipboardRailDisplayMode(mode: ClipboardRailDisplayMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLIPBOARD_RAIL_DISPLAY_MODE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function loadClipboardLayoutLocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(CLIPBOARD_LAYOUT_LOCKED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveClipboardLayoutLocked(locked: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLIPBOARD_LAYOUT_LOCKED_KEY, locked ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadClipboardNumberFormat(): ClipboardNumberFormat {
  if (typeof window === 'undefined') return 'en';
  try {
    const val = window.localStorage.getItem(CLIPBOARD_NUM_FORMAT_KEY);
    return val === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function saveClipboardNumberFormat(format: ClipboardNumberFormat): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLIPBOARD_NUM_FORMAT_KEY, format);
  } catch {
    // ignore storage errors
  }
}

export function loadClipboardPasteFlags(): ClipboardPasteFlags {
  if (typeof window === 'undefined') return { ...DEFAULT_CLIPBOARD_PASTE_FLAGS };
  try {
    const raw = window.localStorage.getItem(CLIPBOARD_ACTIVE_FLAGS_KEY);
    if (!raw) return { ...DEFAULT_CLIPBOARD_PASTE_FLAGS };
    const parsed = JSON.parse(raw) as Partial<ClipboardPasteFlags>;
    return {
      deleteAfterPaste: Boolean(parsed.deleteAfterPaste),
      enterAfterPaste: Boolean(parsed.enterAfterPaste),
      spaceAfterPaste: Boolean(parsed.spaceAfterPaste),
    };
  } catch {
    return { ...DEFAULT_CLIPBOARD_PASTE_FLAGS };
  }
}

export function saveClipboardPasteFlags(flags: ClipboardPasteFlags): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLIPBOARD_ACTIVE_FLAGS_KEY, JSON.stringify(flags));
  } catch {
    // ignore storage errors
  }
}

export interface ClipboardItemColorPalette {
  id: string;
  background: string;
  borderColor: string;
  textColor: string;
  badgeBg: string;
  badgeText: string;
}

export const CLIPBOARD_ITEM_PALETTES: ClipboardItemColorPalette[] = [
  {
    id: 'sky',
    background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
    borderColor: '#38bdf8',
    textColor: '#0c4a6e',
    badgeBg: '#0284c7',
    badgeText: '#ffffff',
  },
  {
    id: 'rose',
    background: 'linear-gradient(135deg, #ffe4e6 0%, #fecdd3 100%)',
    borderColor: '#fb7185',
    textColor: '#881337',
    badgeBg: '#e11d48',
    badgeText: '#ffffff',
  },
  {
    id: 'amber',
    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    borderColor: '#f59e0b',
    textColor: '#78350f',
    badgeBg: '#d97706',
    badgeText: '#ffffff',
  },
  {
    id: 'mint',
    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    borderColor: '#34d399',
    textColor: '#064e3b',
    badgeBg: '#059669',
    badgeText: '#ffffff',
  },
  {
    id: 'lavender',
    background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
    borderColor: '#a78bfa',
    textColor: '#4c1d95',
    badgeBg: '#7c3aed',
    badgeText: '#ffffff',
  },
  {
    id: 'peach',
    background: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)',
    borderColor: '#fb923c',
    textColor: '#7c2d12',
    badgeBg: '#ea580c',
    badgeText: '#ffffff',
  },
  {
    id: 'cyan',
    background: 'linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%)',
    borderColor: '#22d3ee',
    textColor: '#164e63',
    badgeBg: '#0891b2',
    badgeText: '#ffffff',
  },
  {
    id: 'fuchsia',
    background: 'linear-gradient(135deg, #fae8ff 0%, #f5d0fe 100%)',
    borderColor: '#e879f9',
    textColor: '#701a75',
    badgeBg: '#c026d3',
    badgeText: '#ffffff',
  },
  {
    id: 'lime',
    background: 'linear-gradient(135deg, #ecfccb 0%, #d9f99d 100%)',
    borderColor: '#84cc16',
    textColor: '#365314',
    badgeBg: '#65a30d',
    badgeText: '#ffffff',
  },
  {
    id: 'indigo',
    background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
    borderColor: '#818cf8',
    textColor: '#312e81',
    badgeBg: '#4f46e5',
    badgeText: '#ffffff',
  },
  {
    id: 'teal',
    background: 'linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%)',
    borderColor: '#2dd4bf',
    textColor: '#134e4a',
    badgeBg: '#0d9488',
    badgeText: '#ffffff',
  },
  {
    id: 'pink',
    background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
    borderColor: '#f472b6',
    textColor: '#831843',
    badgeBg: '#db2777',
    badgeText: '#ffffff',
  },
];

export function getClipboardItemColorPalette(index: number): ClipboardItemColorPalette {
  const safeIndex = Number.isFinite(index) ? Math.abs(Math.floor(index)) : 0;
  return CLIPBOARD_ITEM_PALETTES[safeIndex % CLIPBOARD_ITEM_PALETTES.length];
}

