export type BackspaceLongPressMode = 'select' | 'repeat' | 'none';

export const MIN_REPEAT_INTERVAL_MS = 20;
export const MAX_REPEAT_INTERVAL_MS = 400;
export const DEFAULT_REPEAT_INTERVAL_MS = 78;

export const MIN_ULTRA_BACKSPACE_INTERVAL_MS = 5;
export const MAX_ULTRA_BACKSPACE_INTERVAL_MS = 200;
export const DEFAULT_ULTRA_BACKSPACE_INTERVAL_MS = 78;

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
 * Clamps the independent Ultra Backspace highlight step interval (ms).
 * Intentionally decoupled from Repeat Key Timeframe (repeatKeyDelayMs).
 */
export function clampUltraBackspaceIntervalMs(ultraBackspaceSpeedMs?: number | null): number {
  const raw =
    typeof ultraBackspaceSpeedMs === 'number' && Number.isFinite(ultraBackspaceSpeedMs)
      ? ultraBackspaceSpeedMs
      : DEFAULT_ULTRA_BACKSPACE_INTERVAL_MS;
  return Math.max(
    MIN_ULTRA_BACKSPACE_INTERVAL_MS,
    Math.min(MAX_ULTRA_BACKSPACE_INTERVAL_MS, Math.round(raw))
  );
}

/**
 * Converts a 0..100 speed slider position (0 = slowest, 100 = fastest)
 * into an exponential step interval in milliseconds (200 ms .. 5 ms).
 */
export function speedSliderToIntervalMs(sliderValue: number): number {
  const clamped = Number.isFinite(sliderValue) ? Math.max(0, Math.min(100, sliderValue)) : 55;
  const ratio = MIN_ULTRA_BACKSPACE_INTERVAL_MS / MAX_ULTRA_BACKSPACE_INTERVAL_MS;
  return clampUltraBackspaceIntervalMs(
    MAX_ULTRA_BACKSPACE_INTERVAL_MS * Math.pow(ratio, clamped / 100)
  );
}

/**
 * Converts a step interval in milliseconds (5 .. 200 ms)
 * into a 0..100 speed slider position (0 = slowest, 100 = fastest).
 */
export function intervalMsToSpeedSlider(intervalMs?: number | null): number {
  const clamped = clampUltraBackspaceIntervalMs(intervalMs);
  const ratio = MIN_ULTRA_BACKSPACE_INTERVAL_MS / MAX_ULTRA_BACKSPACE_INTERVAL_MS;
  const t = Math.log(clamped / MAX_ULTRA_BACKSPACE_INTERVAL_MS) / Math.log(ratio);
  return Math.max(0, Math.min(100, Math.round(t * 100)));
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

export interface SelectionMoveInput {
  selectionMode: boolean;
  textLength: number;
  currentCursor: number;
  nextCursor: number;
  anchor: number | null;
}

export interface SelectionMoveResult {
  cursor: number;
  anchor: number | null;
  start: number;
  end: number;
  direction: 'backward' | 'forward' | 'none';
  isSelecting: boolean;
}

/**
 * Resolves Left/Right (or any cursor step) while preserving an active highlight
 * started by Ultra Backspace (or Selection Mode). Moving back onto the anchor
 * collapses the highlight cleanly and exits temporary selection.
 */
export function resolveSelectionCursorMove(input: SelectionMoveInput): SelectionMoveResult {
  const clampedNext = Math.max(0, Math.min(input.textLength, input.nextCursor));
  const clampedCurr = Math.max(0, Math.min(input.textLength, input.currentCursor));
  const clampedAnchor =
    input.anchor === null ? null : Math.max(0, Math.min(input.textLength, input.anchor));

  const hasActiveHighlight = clampedAnchor !== null && clampedAnchor !== clampedCurr;

  if (input.selectionMode) {
    const effectiveAnchor = clampedAnchor ?? clampedCurr;
    const start = Math.min(effectiveAnchor, clampedNext);
    const end = Math.max(effectiveAnchor, clampedNext);
    return {
      cursor: clampedNext,
      anchor: effectiveAnchor,
      start,
      end,
      direction: clampedNext < effectiveAnchor ? 'backward' : end > start ? 'forward' : 'none',
      isSelecting: true,
    };
  }

  if (hasActiveHighlight && clampedAnchor !== null) {
    if (clampedNext === clampedAnchor) {
      return {
        cursor: clampedNext,
        anchor: null,
        start: clampedNext,
        end: clampedNext,
        direction: 'none',
        isSelecting: false,
      };
    }
    const start = Math.min(clampedAnchor, clampedNext);
    const end = Math.max(clampedAnchor, clampedNext);
    return {
      cursor: clampedNext,
      anchor: clampedAnchor,
      start,
      end,
      direction: clampedNext < clampedAnchor ? 'backward' : 'forward',
      isSelecting: true,
    };
  }

  return {
    cursor: clampedNext,
    anchor: null,
    start: clampedNext,
    end: clampedNext,
    direction: 'none',
    isSelecting: false,
  };
}

