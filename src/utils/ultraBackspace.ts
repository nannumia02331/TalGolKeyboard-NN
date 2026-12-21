export type BackspaceLongPressMode = 'select' | 'repeat' | 'none';

export const MIN_REPEAT_INTERVAL_MS = 20;
export const MAX_REPEAT_INTERVAL_MS = 400;
export const DEFAULT_REPEAT_INTERVAL_MS = 78;

export interface SelectionStepResult {
  anchor: number;
  cursor: number;
  start: number;
  end: number;
  direction: 'backward' | 'forward' | 'none';
  changed: boolean;
}

/**
 * Clamps the configured repeat key delay (ms) into the supported range.
 */
export function clampRepeatIntervalMs(repeatKeyDelayMs?: number | null): number {
  const raw =
    typeof repeatKeyDelayMs === 'number' && Number.isFinite(repeatKeyDelayMs)
      ? repeatKeyDelayMs
      : DEFAULT_REPEAT_INTERVAL_MS;
  return Math.max(MIN_REPEAT_INTERVAL_MS, Math.min(MAX_REPEAT_INTERVAL_MS, Math.round(raw)));
}

/**
 * Determines what holding Backspace should do.
 * Ultra Backspace takes priority over Repeat Backspace when enabled.
 */
export function resolveBackspaceLongPressMode(opts: {
  ultraBackspace?: boolean;
  repeatBackspaceHold?: boolean;
  keyLongPressRepeat?: boolean;
}): BackspaceLongPressMode {
  if (opts.ultraBackspace) return 'select';
  if (opts.repeatBackspaceHold || opts.keyLongPressRepeat) return 'repeat';
  return 'none';
}

/**
 * Moves the selection head one Unicode code point backward while preserving the anchor.
 * Surrogate pairs (e.g., emojis) and Bengali characters are stepped safely.
 */
export function stepSelectionBackward(
  text: string,
  cursor: number,
  anchor: number | null
): SelectionStepResult {
  const clampedCursor = Math.max(0, Math.min(text.length, cursor));
  const resolvedAnchor =
    anchor === null ? clampedCursor : Math.max(0, Math.min(text.length, anchor));

  if (clampedCursor <= 0) {
    const start = Math.min(resolvedAnchor, clampedCursor);
    const end = Math.max(resolvedAnchor, clampedCursor);
    return {
      anchor: resolvedAnchor,
      cursor: clampedCursor,
      start,
      end,
      direction: clampedCursor < resolvedAnchor ? 'backward' : end > start ? 'forward' : 'none',
      changed: false,
    };
  }

  const beforeChars = Array.from(text.slice(0, clampedCursor));
  const steppedChar = beforeChars.pop() ?? '';
  const nextCursor = Math.max(0, clampedCursor - steppedChar.length);
  const start = Math.min(resolvedAnchor, nextCursor);
  const end = Math.max(resolvedAnchor, nextCursor);

  return {
    anchor: resolvedAnchor,
    cursor: nextCursor,
    start,
    end,
    direction: nextCursor < resolvedAnchor ? 'backward' : end > start ? 'forward' : 'none',
    changed: nextCursor !== clampedCursor,
  };
}
