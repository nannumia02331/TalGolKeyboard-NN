export interface BanglishDialogPlacement {
  topPadding: number;
  maxHeight: number;
}

/**
 * Places the compact Banglish Dictionary dialog lower around the middle of the
 * screen (~45% viewport center), clamped strictly above the suggestion bar and
 * keyboard so no keys or suggestions are covered.
 */
export function computeBanglishDialogPlacement(
  viewportHeight: number,
  keyboardTop: number | null,
  minTopPadding = 12,
  gapAboveKeyboard = 24,
  dialogHeight = 148
): BanglishDialogPlacement {
  const safeVh = Math.max(240, viewportHeight);
  const safeDialogH = Math.max(100, dialogHeight);
  const safeMinTop = Math.max(0, minTopPadding);
  const desiredTop = Math.round(safeVh * 0.34 - safeDialogH / 2);

  if (keyboardTop !== null && Number.isFinite(keyboardTop) && keyboardTop > safeMinTop + 60) {
    const maxTopAboveKeyboard = Math.floor(keyboardTop - safeDialogH - gapAboveKeyboard);
    const clampedTop = Math.max(safeMinTop, Math.min(desiredTop, maxTopAboveKeyboard));
    const maxAvailableHeight = Math.max(148, Math.floor(keyboardTop - clampedTop - gapAboveKeyboard));
    return {
      topPadding: clampedTop,
      maxHeight: maxAvailableHeight,
    };
  }

  const clampedTop = Math.max(
    safeMinTop,
    Math.min(desiredTop, Math.max(safeMinTop, safeVh - safeDialogH - safeMinTop))
  );
  return {
    topPadding: clampedTop,
    maxHeight: Math.max(156, Math.floor(safeVh - clampedTop - safeMinTop)),
  };
}

/**
 * Computes the vertical center Y coordinate for the Save or Increase Rank dialog
 * so it sits centered right over the middle of the keyboard area (lower than the
 * top of the screen) while staying clamped safely inside the viewport.
 */
export function computeRankBoostDialogCenterY(
  viewportHeight: number,
  keyboardTop: number | null,
  keyboardHeight: number | null,
  dialogHeight = 230,
  edgeMargin = 10
): number {
  const safeVh = Math.max(240, viewportHeight);
  const halfH = Math.max(60, dialogHeight / 2);
  const minCenter = Math.min(safeVh / 2, halfH + edgeMargin);
  const maxCenter = Math.max(minCenter, safeVh - halfH - edgeMargin);

  let targetY = safeVh * 0.62;
  if (
    keyboardTop !== null &&
    keyboardHeight !== null &&
    Number.isFinite(keyboardTop) &&
    Number.isFinite(keyboardHeight) &&
    keyboardHeight > 80
  ) {
    targetY = keyboardTop + keyboardHeight * 0.5;
  }

  return Math.round(Math.max(minCenter, Math.min(maxCenter, targetY)));
}
