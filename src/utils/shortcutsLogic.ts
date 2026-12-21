import type { TextShortcut } from '../types/keyboard';

export interface ShortcutMutationResult {
  ok: boolean;
  shortcuts: TextShortcut[];
  error?: string;
}

/** Validates and adds a new text shortcut (`shortText` → `longText`). */
export function addTextShortcut(
  existing: TextShortcut[],
  shortText: string,
  longText: string
): ShortcutMutationResult {
  const trigger = shortText.trim();
  const expansion = longText.trim();
  if (!trigger || !expansion) {
    return {
      ok: false,
      shortcuts: existing,
      error: 'Short text এবং Output long text উভয়ই লিখুন।',
    };
  }
  const lower = trigger.toLowerCase();
  if (existing.some((sc) => sc.trigger.trim().toLowerCase() === lower)) {
    return {
      ok: false,
      shortcuts: existing,
      error: `"${trigger}" শর্টকাটটি আগে থেকেই আছে।`,
    };
  }
  const nextItem: TextShortcut = {
    id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    trigger,
    expansion,
  };
  return {
    ok: true,
    shortcuts: [nextItem, ...existing],
  };
}

/** Validates and updates an existing text shortcut by ID. */
export function updateTextShortcut(
  existing: TextShortcut[],
  id: string,
  shortText: string,
  longText: string
): ShortcutMutationResult {
  const trigger = shortText.trim();
  const expansion = longText.trim();
  if (!trigger || !expansion) {
    return {
      ok: false,
      shortcuts: existing,
      error: 'Short text এবং Output long text উভয়ই লিখুন।',
    };
  }
  const target = existing.find((sc) => sc.id === id);
  if (!target) {
    return {
      ok: false,
      shortcuts: existing,
      error: 'শর্টকাটটি খুঁজে পাওয়া যায়নি।',
    };
  }
  const lower = trigger.toLowerCase();
  if (existing.some((sc) => sc.id !== id && sc.trigger.trim().toLowerCase() === lower)) {
    return {
      ok: false,
      shortcuts: existing,
      error: `"${trigger}" নামে আরেকটি শর্টকাট আগে থেকেই আছে।`,
    };
  }
  return {
    ok: true,
    shortcuts: existing.map((sc) =>
      sc.id === id ? { ...sc, trigger, expansion } : sc
    ),
  };
}

/** Removes a text shortcut by ID without mutating the original list. */
export function deleteTextShortcut(
  existing: TextShortcut[],
  id: string
): TextShortcut[] {
  return existing.filter((sc) => sc.id !== id);
}
