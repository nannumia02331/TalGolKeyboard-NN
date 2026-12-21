export const BANGLISH_PANEL_GAP_DOCKED_PX = 48;
export const BANGLISH_PANEL_GAP_FLOATING_PX = 44;
export const BANGLISH_PANEL_GAP_PREVIEW_PX = 28;
export const BANGLISH_PANEL_MIN_GAP_PX = 16;

export const LAYOUT_BACKUP_FOLDER = 'backup/layout';
export const THEME_BACKUP_FOLDER = 'backup/theme';

export function normalizeTalGolBackupFolder(raw: string | null | undefined, fallback = 'backup'): string {
  const trimmed = (raw ?? '').trim().replace(/\\/g, '/');
  if (!trimmed) return fallback;
  const withoutPrefix = trimmed.replace(/^talgol\//i, '').replace(/^\/+|\/+$/g, '');
  if (!withoutPrefix) return fallback;
  if (/^layout(\/.*)?$/i.test(withoutPrefix)) return LAYOUT_BACKUP_FOLDER;
  if (/^theme(\/.*)?$/i.test(withoutPrefix)) return THEME_BACKUP_FOLDER;
  return withoutPrefix;
}

export function formatTalGolDisplayPath(raw: string | null | undefined, fallback = 'backup'): string {
  return `TalGol/${normalizeTalGolBackupFolder(raw, fallback)}/`;
}

export interface DockedImeHeightInput {
  keyboardHeight: number;
  extraBarHeight?: number;
  panelOpen: boolean;
  panelHeight?: number;
  gapPx?: number;
  viewportHeight?: number;
}

export interface DockedImeHeightResult {
  totalHeight: number;
  effectiveGapPx: number;
}

export function computeDockedImeHeightWithPanel({
  keyboardHeight,
  extraBarHeight = 0,
  panelOpen,
  panelHeight = 0,
  gapPx = BANGLISH_PANEL_GAP_DOCKED_PX,
  viewportHeight,
}: DockedImeHeightInput): DockedImeHeightResult {
  const safeKb = Math.max(0, Math.round(keyboardHeight));
  const safeExtra = Math.max(0, Math.round(extraBarHeight));
  if (!panelOpen) {
    return {
      totalHeight: safeKb + safeExtra,
      effectiveGapPx: 0,
    };
  }

  const safePanel = Math.max(0, Math.round(panelHeight));
  let effectiveGap = Math.max(BANGLISH_PANEL_MIN_GAP_PX, Math.round(gapPx));
  const rawTotal = safeKb + safeExtra + safePanel + effectiveGap;

  if (typeof viewportHeight === 'number' && viewportHeight > 0) {
    const maxAllowed = Math.round(viewportHeight * 0.88);
    if (rawTotal > maxAllowed) {
      const availableGap = maxAllowed - (safeKb + safeExtra + safePanel);
      effectiveGap = Math.max(BANGLISH_PANEL_MIN_GAP_PX, availableGap);
      return {
        totalHeight: Math.max(safeKb + safeExtra, Math.min(maxAllowed, safeKb + safeExtra + safePanel + effectiveGap)),
        effectiveGapPx: effectiveGap,
      };
    }
  }

  return {
    totalHeight: rawTotal,
    effectiveGapPx: effectiveGap,
  };
}

export interface FloatingPanelPositionInput {
  keyboardX: number;
  keyboardY: number;
  keyboardWidth: number;
  panelHeight: number;
  gapPx?: number;
  stageWidth: number;
  stageHeight: number;
}

export interface FloatingPanelPositionResult {
  left: number;
  top: number;
  width: number;
  unionLeft: number;
  unionTop: number;
  unionRight: number;
  unionBottom: number;
}

export function computeFloatingPanelPosition({
  keyboardX,
  keyboardY,
  keyboardWidth,
  panelHeight,
  gapPx = BANGLISH_PANEL_GAP_FLOATING_PX,
  stageWidth,
  stageHeight,
}: FloatingPanelPositionInput): FloatingPanelPositionResult {
  const safeStageW = Math.max(280, Math.round(stageWidth));
  const safeStageH = Math.max(200, Math.round(stageHeight));
  const safePanelH = Math.max(96, Math.round(panelHeight));
  const width = Math.max(260, Math.min(safeStageW - 8, Math.round(keyboardWidth)));
  const left = Math.max(4, Math.min(safeStageW - width - 4, Math.round(keyboardX)));
  const desiredTop = Math.round(keyboardY - safePanelH - gapPx);
  const maxTop = Math.max(4, Math.round(keyboardY - safePanelH - BANGLISH_PANEL_MIN_GAP_PX));
  const top = Math.max(4, Math.min(maxTop, desiredTop));

  const unionLeft = Math.max(0, Math.min(Math.round(keyboardX), left));
  const unionTop = Math.max(0, Math.min(Math.round(keyboardY), top));
  const unionRight = Math.min(
    safeStageW,
    Math.max(Math.round(keyboardX + keyboardWidth), left + width)
  );
  const unionBottom = safeStageH;

  return {
    left,
    top,
    width,
    unionLeft,
    unionTop,
    unionRight,
    unionBottom,
  };
}
