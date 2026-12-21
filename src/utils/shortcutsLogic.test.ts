import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addTextShortcut,
  deleteTextShortcut,
  updateTextShortcut,
} from './shortcutsLogic';
import type { TextShortcut } from '../types/keyboard';

describe('shortcutsLogic helpers', () => {
  const base: TextShortcut[] = [
    { id: 'sc-1', trigger: 'tg', expansion: 'TalGol Keyboard' },
    { id: 'sc-2', trigger: 'ty', expansion: 'Thank you!' },
  ];

  it('adds a valid shortcut to the top of the list and trims whitespace', () => {
    const res = addTextShortcut(base, '  gm  ', '  Good morning!  ');
    assert.equal(res.ok, true);
    assert.equal(res.shortcuts.length, 3);
    assert.equal(res.shortcuts[0].trigger, 'gm');
    assert.equal(res.shortcuts[0].expansion, 'Good morning!');
    assert.equal(base.length, 2);
  });

  it('rejects empty fields and case-insensitive duplicate triggers', () => {
    assert.equal(addTextShortcut(base, '   ', 'hello').ok, false);
    assert.equal(addTextShortcut(base, 'gm', '   ').ok, false);
    assert.equal(addTextShortcut(base, 'TG', 'Other').ok, false);
  });

  it('updates an existing shortcut and guards against colliding triggers', () => {
    const sameTrigger = updateTextShortcut(base, 'sc-1', 'tg', 'TalGol Pro');
    assert.equal(sameTrigger.ok, true);
    assert.equal(sameTrigger.shortcuts[0].expansion, 'TalGol Pro');

    const renameOk = updateTextShortcut(base, 'sc-1', 'tgp', 'TalGol Pro');
    assert.equal(renameOk.ok, true);
    assert.equal(renameOk.shortcuts[0].trigger, 'tgp');

    const collide = updateTextShortcut(base, 'sc-1', 'TY', 'Oops');
    assert.equal(collide.ok, false);
    assert.equal(updateTextShortcut(base, 'missing', 'x', 'y').ok, false);
  });

  it('deletes a shortcut without mutating the source array', () => {
    const after = deleteTextShortcut(base, 'sc-1');
    assert.equal(after.length, 1);
    assert.equal(after[0].id, 'sc-2');
    assert.equal(base.length, 2);
  });
});
