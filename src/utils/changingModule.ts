import type { ChangingModuleEntry, ChangingModuleModes } from '../types/keyboard';

export const DEFAULT_CHANGING_MODULE_MODES: ChangingModuleModes = {
  both: true,
  first: false,
  last: false,
  type: false,
};

export function hasAnyChangingMode(modes?: Partial<ChangingModuleModes>): boolean {
  if (!modes) return false;
  return Boolean(modes.both || modes.first || modes.last || modes.type);
}

export function normalizeChangingWord(raw: string): string {
  return raw.trim().normalize('NFC');
}

export function normalizeChangingModes(
  raw?: Partial<ChangingModuleModes> | null
): ChangingModuleModes {
  const m: ChangingModuleModes = {
    both: Boolean(raw?.both),
    first: Boolean(raw?.first),
    last: Boolean(raw?.last),
    type: Boolean(raw?.type),
  };
  return m;
}

export function isChangingBoundaryChar(ch: string): boolean {
  if (!ch) return false;
  return /[\s\n\r.,!?;:।'"“”‘’()[\]{}\-—–…/\\@#$%^&*+=<>~`|]/.test(ch);
}

export function createChangingModuleEntry(
  typingWord: string,
  changingWord: string,
  modes: ChangingModuleModes,
  id?: string
): ChangingModuleEntry | null {
  const cleanTyping = normalizeChangingWord(typingWord);
  const cleanChanging = normalizeChangingWord(changingWord);
  if (!cleanTyping || !cleanChanging || !hasAnyChangingMode(modes)) {
    return null;
  }
  return {
    id: id || `chg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    typingWord: cleanTyping,
    changingWord: cleanChanging,
    modes: normalizeChangingModes(modes),
    createdAt: Date.now(),
  };
}

/**
 * Parses lines formatted as `typing word=changing word` into ChangingModuleEntry items
 * using the active mode switches.
 */
export function parseBulkChangingModuleInput(
  rawText: string,
  modes: ChangingModuleModes
): ChangingModuleEntry[] {
  if (!rawText || !hasAnyChangingMode(modes)) return [];
  const normalizedModes = normalizeChangingModes(modes);
  const lines = rawText.split(/\r?\n/);
  const result: ChangingModuleEntry[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const typingWord = normalizeChangingWord(line.slice(0, eqIdx));
    const changingWord = normalizeChangingWord(line.slice(eqIdx + 1));
    if (!typingWord || !changingWord) continue;
    if (seen.has(typingWord)) {
      const existingIdx = result.findIndex((r) => r.typingWord === typingWord);
      if (existingIdx >= 0) {
        result[existingIdx] = {
          ...result[existingIdx],
          changingWord,
          modes: normalizedModes,
        };
      }
      continue;
    }
    seen.add(typingWord);
    result.push({
      id: `chg-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      typingWord,
      changingWord,
      modes: normalizedModes,
      createdAt: Date.now(),
    });
  }
  return result;
}

/**
 * Upserts entries into the existing changing database, replacing matching `typingWord`.
 */
export function upsertChangingModuleEntries(
  existing: ChangingModuleEntry[] | undefined,
  incoming: ChangingModuleEntry[]
): { entries: ChangingModuleEntry[]; added: number; updated: number } {
  const next = Array.isArray(existing) ? [...existing] : [];
  let added = 0;
  let updated = 0;

  for (const raw of incoming) {
    const cleanTyping = normalizeChangingWord(raw.typingWord);
    const cleanChanging = normalizeChangingWord(raw.changingWord);
    const cleanModes = normalizeChangingModes(raw.modes);
    if (!cleanTyping || !cleanChanging || !hasAnyChangingMode(cleanModes)) continue;

    const existingIdx = next.findIndex(
      (item) => normalizeChangingWord(item.typingWord) === cleanTyping
    );
    if (existingIdx >= 0) {
      next[existingIdx] = {
        ...next[existingIdx],
        typingWord: cleanTyping,
        changingWord: cleanChanging,
        modes: cleanModes,
      };
      updated += 1;
    } else {
      next.push({
        id: raw.id || `chg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        typingWord: cleanTyping,
        changingWord: cleanChanging,
        modes: cleanModes,
        createdAt: raw.createdAt ?? Date.now(),
      });
      added += 1;
    }
  }

  return { entries: next, added, updated };
}

export interface ChangingModuleBackupPayload {
  type: 'talgol-changing-database';
  version: 1;
  exportedAt: string;
  entries: ChangingModuleEntry[];
}

export function exportChangingModulePayload(
  entries: ChangingModuleEntry[] | undefined
): ChangingModuleBackupPayload {
  return {
    type: 'talgol-changing-database',
    version: 1,
    exportedAt: new Date().toISOString(),
    entries: Array.isArray(entries) ? entries : [],
  };
}

export function parseChangingModuleBackupPayload(
  raw: unknown
): ChangingModuleEntry[] | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const candidate = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.entries)
    ? obj.entries
    : Array.isArray(obj.changingDatabase)
    ? obj.changingDatabase
    : null;
  if (!candidate) return null;

  const normalized: ChangingModuleEntry[] = [];
  for (const item of candidate) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const typingWord = typeof rec.typingWord === 'string' ? normalizeChangingWord(rec.typingWord) : '';
    const changingWord =
      typeof rec.changingWord === 'string' ? normalizeChangingWord(rec.changingWord) : '';
    const modes = normalizeChangingModes(
      rec.modes && typeof rec.modes === 'object'
        ? (rec.modes as Partial<ChangingModuleModes>)
        : DEFAULT_CHANGING_MODULE_MODES
    );
    if (!typingWord || !changingWord || !hasAnyChangingMode(modes)) continue;
    normalized.push({
      id:
        typeof rec.id === 'string' && rec.id.trim()
          ? rec.id
          : `chg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      typingWord,
      changingWord,
      modes,
      createdAt: typeof rec.createdAt === 'number' ? rec.createdAt : Date.now(),
    });
  }
  return normalized;
}

/**
 * Evaluates Changing Database rules against the text immediately before cursor.
 * - `type`: replaces immediately upon typing the exact `typingWord`
 * - `first`: replaces immediately when preceded by start-of-text, space, or punctuation
 * - `both`: replaces when a trailing space/punctuation is typed and the word is preceded by start/space/punctuation
 * - `last`: replaces when a trailing space/punctuation is typed after `typingWord`
 */
export function applyChangingModuleRules(
  fullText: string,
  cursorPos: number,
  entries: ChangingModuleEntry[] | undefined,
  lastInserted = ''
): { text: string; cursor: number; changed: boolean } {
  if (!Array.isArray(entries) || entries.length === 0 || cursorPos <= 0) {
    return { text: fullText, cursor: cursorPos, changed: false };
  }

  const active = entries
    .filter(
      (e) =>
        e &&
        e.typingWord &&
        e.changingWord &&
        e.typingWord !== e.changingWord &&
        hasAnyChangingMode(e.modes)
    )
    .sort((a, b) => b.typingWord.length - a.typingWord.length);

  if (active.length === 0) {
    return { text: fullText, cursor: cursorPos, changed: false };
  }

  const before = fullText.slice(0, cursorPos);
  const after = fullText.slice(cursorPos);

  // 1. Immediate triggers (`type` and `first`) on the text ending right at cursor
  for (const entry of active) {
    const word = entry.typingWord;
    if (!before.endsWith(word)) continue;
    if (entry.modes.type) {
      const nextBefore = before.slice(0, before.length - word.length) + entry.changingWord;
      return { text: nextBefore + after, cursor: nextBefore.length, changed: true };
    }
    if (entry.modes.first) {
      const prevChar = before.length > word.length ? before[before.length - word.length - 1] : '';
      if (prevChar === '' || isChangingBoundaryChar(prevChar)) {
        const nextBefore = before.slice(0, before.length - word.length) + entry.changingWord;
        return { text: nextBefore + after, cursor: nextBefore.length, changed: true };
      }
    }
  }

  // 2. Trailing boundary triggers (`both` and `last`) when a space/punctuation was just inserted
  const insertedLastChar =
    lastInserted.length > 0 ? lastInserted[lastInserted.length - 1] : before[before.length - 1];
  const trailingChar = before[before.length - 1];
  if (
    trailingChar &&
    isChangingBoundaryChar(trailingChar) &&
    (!lastInserted || isChangingBoundaryChar(insertedLastChar))
  ) {
    const body = before.slice(0, -1);
    for (const entry of active) {
      const word = entry.typingWord;
      if (!body.endsWith(word)) continue;
      const prevChar = body.length > word.length ? body[body.length - word.length - 1] : '';
      const isBeforeBoundary = prevChar === '' || isChangingBoundaryChar(prevChar);
      if ((entry.modes.both && isBeforeBoundary) || entry.modes.last) {
        const nextBefore =
          body.slice(0, body.length - word.length) + entry.changingWord + trailingChar;
        return { text: nextBefore + after, cursor: nextBefore.length, changed: true };
      }
    }
  }

  return { text: fullText, cursor: cursorPos, changed: false };
}
