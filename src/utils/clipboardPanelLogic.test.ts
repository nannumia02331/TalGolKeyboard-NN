import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIPBOARD_BACKUP_DISPLAY_PATH,
  CLIPBOARD_BACKUP_FOLDER,
  CLIPBOARD_ITEM_PALETTES,
  buildClipboardBackupFileName,
  buildClipboardBackupPayload,
  formatClipboardPastePayload,
  formatSingleClipboardItem,
  getClipboardItemColorPalette,
  getNumpadGrid,
  getSelectedItemsInOrder,
  mergeImportedClipboardItems,
  parseClipboardBackupPayload,
  pruneClipboardSelection,
  resolveClipboardAfterPaste,
  shouldAutoReturnAfterPaste,
  toggleClipboardSelection,
  toggleNumberFormat,
} from './clipboardPanelLogic.ts';

describe('clipboardPanelLogic', () => {
  it('uses TalGol/backup/clipboard/ backup path constants', () => {
    assert.equal(CLIPBOARD_BACKUP_FOLDER, 'backup/clipboard');
    assert.equal(CLIPBOARD_BACKUP_DISPLAY_PATH, 'TalGol/backup/clipboard/');
  });

  it('formats single and multi-item paste payloads with multiple active flags', () => {
    assert.equal(
      formatSingleClipboardItem('Hello', { spaceAfterPaste: false, enterAfterPaste: false }),
      'Hello'
    );
    assert.equal(
      formatSingleClipboardItem('Hello', { spaceAfterPaste: true, enterAfterPaste: false }),
      'Hello '
    );
    assert.equal(
      formatSingleClipboardItem('Hello', { spaceAfterPaste: false, enterAfterPaste: true }),
      'Hello\n'
    );
    assert.equal(
      formatClipboardPastePayload(['One', 'Two'], { spaceAfterPaste: true, enterAfterPaste: false }),
      'One Two '
    );
    assert.equal(
      formatClipboardPastePayload(['One', 'Two'], { spaceAfterPaste: false, enterAfterPaste: true }),
      'One\nTwo\n'
    );
    assert.equal(
      formatClipboardPastePayload(['One', 'Two'], { spaceAfterPaste: true, enterAfterPaste: true }),
      'One \nTwo \n'
    );
  });

  it('deletes pasted items only when deleteAfterPaste is enabled', () => {
    const all = ['a', 'b', 'c'];
    const keep = resolveClipboardAfterPaste(all, ['a', 'c'], false);
    assert.deepEqual(keep.nextItems, ['a', 'b', 'c']);
    assert.deepEqual(keep.deletedItems, []);

    const deleted = resolveClipboardAfterPaste(all, ['a', 'c'], true);
    assert.deepEqual(deleted.nextItems, ['b']);
    assert.deepEqual(deleted.deletedItems, ['a', 'c']);

    const allDeleted = resolveClipboardAfterPaste(all, all, true);
    assert.deepEqual(allDeleted.nextItems, []);
    assert.deepEqual(allDeleted.deletedItems, ['a', 'b', 'c']);
  });

  it('manages multi-select order, toggling, and pruning', () => {
    let selected: string[] = [];
    selected = toggleClipboardSelection(selected, 'c');
    selected = toggleClipboardSelection(selected, 'a');
    assert.deepEqual(selected, ['c', 'a']);
    assert.deepEqual(getSelectedItemsInOrder(['a', 'b', 'c'], selected), ['a', 'c']);
    selected = toggleClipboardSelection(selected, 'c');
    assert.deepEqual(selected, ['a']);
    assert.deepEqual(pruneClipboardSelection(['a', 'ghost'], ['a', 'b']), ['a']);
  });

  it('controls auto-return based on bottom lock button', () => {
    assert.equal(shouldAutoReturnAfterPaste(false), true);
    assert.equal(shouldAutoReturnAfterPaste(true), false);
  });

  it('builds English and Bengali 4x3 numpad grids and toggles format', () => {
    const en = getNumpadGrid('en');
    assert.deepEqual(en.rows, [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      [',', '0', '.'],
    ]);
    assert.equal(en.zero, '0');

    const bn = getNumpadGrid('bn');
    assert.deepEqual(bn.rows, [
      ['১', '২', '৩'],
      ['৪', '৫', '৬'],
      ['৭', '৮', '৯'],
      [',', '০', '.'],
    ]);
    assert.equal(bn.zero, '০');

    assert.equal(toggleNumberFormat('en'), 'bn');
    assert.equal(toggleNumberFormat('bn'), 'en');
  });

  it('builds, parses, and merges clipboard backup files (JSON payload, array, and plain txt)', () => {
    const fname = buildClipboardBackupFileName(new Date('2026-12-23T09:05:07'));
    assert.equal(fname, 'clipboard_backup_2026-12-23_09-05-07.json');

    const payload = buildClipboardBackupPayload(['Alpha', '', 'Beta', 'Alpha'], '2026-12-23T00:00:00Z');
    assert.equal(payload.type, 'talgol-clipboard-backup');
    assert.equal(payload.folder, 'TalGol/backup/clipboard/');
    assert.equal(payload.count, 3);

    const parsedObj = parseClipboardBackupPayload(JSON.stringify(payload));
    assert.deepEqual(parsedObj, ['Alpha', 'Beta']);

    const parsedArr = parseClipboardBackupPayload(JSON.stringify(['One', 'Two', 'One']));
    assert.deepEqual(parsedArr, ['One', 'Two']);

    const parsedTxt = parseClipboardBackupPayload('First line\nSecond line\n\nFirst line');
    assert.deepEqual(parsedTxt, ['First line', 'Second line']);

    assert.equal(parseClipboardBackupPayload('   '), null);
    assert.equal(parseClipboardBackupPayload('{"items":[]}'), null);

    assert.deepEqual(mergeImportedClipboardItems(['Old1', 'Old2'], ['New1', 'Old2'], 10), [
      'New1',
      'Old2',
      'Old1',
    ]);
  });

  it('assigns distinct vibrant colors to consecutive clipboard items', () => {
    const ids = CLIPBOARD_ITEM_PALETTES.map((_, idx) => getClipboardItemColorPalette(idx).id);
    const backgrounds = CLIPBOARD_ITEM_PALETTES.map(
      (_, idx) => getClipboardItemColorPalette(idx).background
    );
    assert.equal(new Set(ids).size, CLIPBOARD_ITEM_PALETTES.length);
    assert.equal(new Set(backgrounds).size, CLIPBOARD_ITEM_PALETTES.length);
    assert.ok(CLIPBOARD_ITEM_PALETTES.length >= 10);
    assert.equal(getClipboardItemColorPalette(CLIPBOARD_ITEM_PALETTES.length).id, ids[0]);
    assert.notEqual(getClipboardItemColorPalette(0).id, getClipboardItemColorPalette(1).id);
  });
});
