export interface BanglishDialogPlacement {
  topPadding: number;
  maxHeight: number;
}

/**
 * Anchors the Banglish Dictionary dialog strictly at the very top of the viewport
 * and caps its height so it never overlaps the suggestion bar or any keyboard row.
 */
export function computeBanglishDialogPlacement(
  viewportHeight: number,
  keyboardTop: number | null,
  minTopPadding = 8,
  gapAboveKeyboard = 10
): BanglishDialogPlacement {
  const safeVh = Math.max(240, viewportHeight);
  const topPadding = Math.max(0, minTopPadding);

  if (keyboardTop !== null && Number.isFinite(keyboardTop) && keyboardTop > topPadding + 60) {
    const availableAboveKeyboard = Math.floor(keyboardTop - topPadding - gapAboveKeyboard);
    return {
      topPadding,
      maxHeight: Math.max(120, availableAboveKeyboard),
    };
  }

  return {
    topPadding,
    maxHeight: Math.max(160, Math.floor(safeVh - topPadding * 2)),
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
