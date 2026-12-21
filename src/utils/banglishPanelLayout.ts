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

export const BANGLISH_PANEL_TOP_DEFAULT_IME_PX = 48;
export const BANGLISH_PANEL_TOP_DEFAULT_PREVIEW_PX = 16;
export const BANGLISH_PANEL_SIDE_MARGIN_PX = 10;
export const BANGLISH_PANEL_MAX_WIDTH_PX = 368;

export interface TopPanelPositionInput {
  viewportWidth: number;
  viewportHeight: number;
  panelWidth?: number;
  panelHeight?: number;
  topOffsetPx?: number;
  sideMarginPx?: number;
}

export interface DraggablePanelCoords {
  x: number;
  y: number;
  width: number;
}

export function computeDefaultTopPanelPosition({
  viewportWidth,
  viewportHeight,
  panelWidth,
  panelHeight = 148,
  topOffsetPx = BANGLISH_PANEL_TOP_DEFAULT_IME_PX,
  sideMarginPx = BANGLISH_PANEL_SIDE_MARGIN_PX,
}: TopPanelPositionInput): DraggablePanelCoords {
  const safeVW = Math.max(260, Math.round(viewportWidth));
  const safeVH = Math.max(200, Math.round(viewportHeight));
  const margin = Math.max(4, Math.round(sideMarginPx));
  const maxWidth = Math.max(240, safeVW - margin * 2);
  const width = Math.min(
    maxWidth,
    Math.max(240, Math.round(panelWidth ?? BANGLISH_PANEL_MAX_WIDTH_PX))
  );
  const x = Math.max(margin, Math.round((safeVW - width) / 2));
  const maxTop = Math.max(8, safeVH - Math.max(96, Math.round(panelHeight)) - 8);
  const y = Math.max(8, Math.min(maxTop, Math.round(topOffsetPx)));
  return { x, y, width };
}

export interface ClampPanelPositionInput {
  x: number;
  y: number;
  panelWidth: number;
  panelHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  marginPx?: number;
}

export function clampBanglishPanelPosition({
  x,
  y,
  panelWidth,
  panelHeight,
  viewportWidth,
  viewportHeight,
  marginPx = 6,
}: ClampPanelPositionInput): { x: number; y: number } {
  const safeVW = Math.max(260, Math.round(viewportWidth));
  const safeVH = Math.max(200, Math.round(viewportHeight));
  const safeW = Math.max(120, Math.min(safeVW - marginPx * 2, Math.round(panelWidth)));
  const safeH = Math.max(80, Math.min(safeVH - marginPx * 2, Math.round(panelHeight)));
  const maxX = Math.max(marginPx, safeVW - safeW - marginPx);
  const maxY = Math.max(marginPx, safeVH - safeH - marginPx);
  return {
    x: Math.max(marginPx, Math.min(maxX, Math.round(x))),
    y: Math.max(marginPx, Math.min(maxY, Math.round(y))),
  };
}

