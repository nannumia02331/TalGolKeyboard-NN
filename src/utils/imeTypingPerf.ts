export const MAX_SHADOW_BEFORE_CHARS = 128;

export interface ImeShadowBufferState {
  textBefore: string;
  synced: boolean;
}

export function createShadowBuffer(initial = '', synced = false): ImeShadowBufferState {
  return {
    textBefore: clampShadowTail(initial),
    synced,
  };
}

export function clampShadowTail(value: string, maxChars = MAX_SHADOW_BEFORE_CHARS): string {
  if (!value) return '';
  if (value.length <= maxChars) return value;
  return value.slice(value.length - maxChars);
}

export function applyShadowBufferCommit(
  current: string,
  committed: string,
  maxChars = MAX_SHADOW_BEFORE_CHARS
): string {
  if (!committed) return clampShadowTail(current, maxChars);
  return clampShadowTail(current + committed, maxChars);
}

export function applyShadowBufferDelete(
  current: string,
  beforeLength: number,
  maxChars = MAX_SHADOW_BEFORE_CHARS
): string {
  const del = Math.max(0, Math.floor(beforeLength));
  if (del === 0 || !current) return clampShadowTail(current, maxChars);
  if (del >= current.length) return '';
  return clampShadowTail(current.slice(0, current.length - del), maxChars);
}

export function applyShadowBufferReplace(
  current: string,
  beforeCount: number,
  newText: string,
  maxChars = MAX_SHADOW_BEFORE_CHARS
): string {
  const afterDelete = applyShadowBufferDelete(current, beforeCount, maxChars * 2);
  return applyShadowBufferCommit(afterDelete, newText, maxChars);
}

/**
 * Fast non-cryptographic fingerprint (length + FNV-1a 32-bit over sampled/full string)
 * to skip redundant JSON parsing or SharedPreferences writes without retaining duplicate
 * multi-megabyte config strings in memory when only comparing equality.
 */
export function computeConfigFingerprint(serialized: string): string {
  const len = serialized.length;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const step = len > 200_000 ? 4 : 1;
  for (let i = 0; i < len; i += step) {
    const code = serialized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${len}:${(h1 >>> 0).toString(36)}:${(h2 >>> 0).toString(36)}`;
}

export function shouldSyncConfigPayload(
  prevFingerprint: string | null,
  nextSerialized: string
): { shouldSync: boolean; nextFingerprint: string } {
  const nextFingerprint = computeConfigFingerprint(nextSerialized);
  return {
    shouldSync: prevFingerprint !== nextFingerprint,
    nextFingerprint,
  };
}

export function isCursorNavEditAction(action: string): boolean {
  switch (action) {
    case 'Left':
    case 'Right':
    case 'Word left':
    case 'Word right':
    case 'Up':
    case 'Down':
    case 'Move HOME':
    case 'Move END':
    case 'Cursor move line start':
    case 'Cursor move line end':
    case 'Cursor move document start':
    case 'Cursor move document end':
    case 'Cursor move page up':
    case 'Cursor move page down':
    case 'Undo':
    case 'Redo':
    case 'Paste':
    case 'Cut':
    case 'Select all':
    case 'Delete next word':
    case 'Delete prev word':
      return true;
    default:
      return false;
  }
}

export function shouldRefreshImeConfig(
  lastRefreshMs: number,
  nowMs: number,
  restarting: boolean,
  minIntervalMs = 450
): boolean {
  if (restarting) return false;
  if (lastRefreshMs <= 0) return true;
  return nowMs - lastRefreshMs >= minIntervalMs;
}
