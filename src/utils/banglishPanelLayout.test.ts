import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BANGLISH_PANEL_GAP_FLOATING_PX,
  BANGLISH_PANEL_MIN_GAP_PX,
  BANGLISH_PANEL_TOP_DEFAULT_IME_PX,
  clampBanglishPanelPosition,
  computeDefaultTopPanelPosition,
  computeDockedImeHeightWithPanel,
  computeFloatingPanelPosition,
  formatTalGolDisplayPath,
  LAYOUT_BACKUP_FOLDER,
  normalizeTalGolBackupFolder,
  THEME_BACKUP_FOLDER,
} from './banglishPanelLayout';

test('computeDockedImeHeightWithPanel keeps keyboard visible without panel', () => {
  const res = computeDockedImeHeightWithPanel({
    keyboardHeight: 280,
    extraBarHeight: 0,
    panelOpen: false,
    panelHeight: 140,
    viewportHeight: 800,
  });
  assert.equal(res.totalHeight, 280);
  assert.equal(res.effectiveGapPx, 0);
});

test('computeDockedImeHeightWithPanel reserves panel height and generous gap above keyboard', () => {
  const res = computeDockedImeHeightWithPanel({
    keyboardHeight: 280,
    extraBarHeight: 0,
    panelOpen: true,
    panelHeight: 136,
    viewportHeight: 800,
  });
  assert.equal(res.effectiveGapPx, 48);
  assert.equal(res.totalHeight, 280 + 136 + 48);
  assert.ok(res.totalHeight > 280 + 136);
});

test('computeDockedImeHeightWithPanel tightens gap on short screens without clipping keyboard', () => {
  const res = computeDockedImeHeightWithPanel({
    keyboardHeight: 280,
    extraBarHeight: 0,
    panelOpen: true,
    panelHeight: 150,
    viewportHeight: 520,
  });
  assert.ok(res.effectiveGapPx >= BANGLISH_PANEL_MIN_GAP_PX);
  assert.ok(res.totalHeight <= Math.round(520 * 0.88));
});

test('computeFloatingPanelPosition positions panel well above floating keyboard', () => {
  const res = computeFloatingPanelPosition({
    keyboardX: 20,
    keyboardY: 460,
    keyboardWidth: 320,
    panelHeight: 132,
    gapPx: BANGLISH_PANEL_GAP_FLOATING_PX,
    stageWidth: 390,
    stageHeight: 844,
  });
  assert.equal(res.top, 460 - 132 - BANGLISH_PANEL_GAP_FLOATING_PX);
  assert.ok(res.top + 132 < 460);
  assert.equal(res.unionTop, res.top);
  assert.equal(res.left, 20);
  assert.equal(res.width, 320);
});

test('computeDefaultTopPanelPosition places Banglish panel near top of phone screen', () => {
  const res = computeDefaultTopPanelPosition({
    viewportWidth: 390,
    viewportHeight: 844,
    panelHeight: 150,
  });
  assert.equal(res.y, BANGLISH_PANEL_TOP_DEFAULT_IME_PX);
  assert.ok(res.y < 120);
  assert.ok(res.x >= 10);
  assert.equal(res.width, 368);
  assert.equal(res.x, Math.round((390 - 368) / 2));
});

test('clampBanglishPanelPosition keeps dragged panel inside viewport bounds', () => {
  assert.deepEqual(
    clampBanglishPanelPosition({
      x: -50,
      y: -30,
      panelWidth: 340,
      panelHeight: 150,
      viewportWidth: 390,
      viewportHeight: 844,
    }),
    { x: 6, y: 6 }
  );
  assert.deepEqual(
    clampBanglishPanelPosition({
      x: 300,
      y: 900,
      panelWidth: 340,
      panelHeight: 150,
      viewportWidth: 390,
      viewportHeight: 844,
    }),
    { x: 44, y: 688 }
  );
});

test('normalizeTalGolBackupFolder maps layout and theme backup targets strictly', () => {
  assert.equal(normalizeTalGolBackupFolder('layout/Bengali'), LAYOUT_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('layout/English'), LAYOUT_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('TalGol/backup/layout/'), LAYOUT_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('backup/layout'), LAYOUT_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('theme'), THEME_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('TalGol/backup/theme/'), THEME_BACKUP_FOLDER);
  assert.equal(normalizeTalGolBackupFolder('backup/theme'), THEME_BACKUP_FOLDER);
  assert.equal(formatTalGolDisplayPath('backup/layout'), 'TalGol/backup/layout/');
  assert.equal(formatTalGolDisplayPath('backup/theme'), 'TalGol/backup/theme/');
});
