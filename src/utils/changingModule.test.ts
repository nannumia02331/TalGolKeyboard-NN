import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyChangingModuleRules,
  createChangingModuleEntry,
  exportChangingModulePayload,
  parseBulkChangingModuleInput,
  parseChangingModuleBackupPayload,
  upsertChangingModuleEntries,
} from './changingModule';

describe('Changing Module Logic', () => {
  it('replaces in BOTH mode when bounded by space/punctuation or at sentence start with trailing space', () => {
    const entry = createChangingModuleEntry('আশচরয', 'আশ্চর্য', {
      both: true,
      first: false,
      last: false,
      type: false,
    });
    assert.ok(entry);

    // Sentence start before trailing space -> should NOT replace yet
    let r = applyChangingModuleRules('আশচরয', 5, [entry], 'য');
    assert.equal(r.changed, false);

    // Sentence start WITH trailing space -> replaces cleanly keeping space
    r = applyChangingModuleRules('আশচরয ', 6, [entry], ' ');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'আশ্চর্য ');
    assert.equal(r.cursor, 'আশ্চর্য '.length);

    // Bounded by space before and punctuation after
    r = applyChangingModuleRules('খুব আশচরয।', 10, [entry], '।');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'খুব আশ্চর্য।');

    // Attached to preceding letter (no boundary before) -> does NOT replace in BOTH mode
    r = applyChangingModuleRules('অআশচরয ', 7, [entry], ' ');
    assert.equal(r.changed, false);
  });

  it('replaces immediately in FIRST mode after sentence start, space, or punctuation', () => {
    const entry = createChangingModuleEntry('সপন', 'স্বপ্ন', {
      both: false,
      first: true,
      last: false,
      type: false,
    });
    assert.ok(entry);

    // Sentence start
    let r = applyChangingModuleRules('সপন', 3, [entry], 'ন');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'স্বপ্ন');

    // After space
    r = applyChangingModuleRules('এক সপন', 6, [entry], 'ন');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'এক স্বপ্ন');

    // After punctuation
    r = applyChangingModuleRules('হুম,সপন', 7, [entry], 'ন');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'হুম,স্বপ্ন');

    // Mid-word -> does NOT replace
    r = applyChangingModuleRules('দুসপন', 5, [entry], 'ন');
    assert.equal(r.changed, false);
  });

  it('replaces in LAST mode when followed by space or punctuation even mid-word', () => {
    const entry = createChangingModuleEntry('বিসসাস', 'বিশ্বাস', {
      both: false,
      first: false,
      last: true,
      type: false,
    });
    assert.ok(entry);

    // Without trailing boundary -> does NOT replace
    let r = applyChangingModuleRules('অবিসসাস', 7, [entry], 'স');
    assert.equal(r.changed, false);

    // With trailing space -> replaces suffix keeping space
    r = applyChangingModuleRules('অবিসসাস ', 8, [entry], ' ');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'অবিশ্বাস ');

    // With trailing comma -> replaces suffix keeping comma
    r = applyChangingModuleRules('বিসসাস,', 7, [entry], ',');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'বিশ্বাস,');
  });

  it('replaces immediately in TYPE mode regardless of surrounding characters', () => {
    const entry = createChangingModuleEntry('পরোথম', 'প্রথম', {
      both: false,
      first: false,
      last: false,
      type: true,
    });
    assert.ok(entry);

    const r = applyChangingModuleRules('সর্বপরোথম', 9, [entry], 'ম');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'সর্বপ্রথম');
  });

  it('supports multiple active switches simultaneously', () => {
    const entry = createChangingModuleEntry('ab', 'AB', {
      both: false,
      first: true,
      last: true,
      type: false,
    });
    assert.ok(entry);

    // Matches FIRST immediately at start
    let r = applyChangingModuleRules('ab', 2, [entry], 'b');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'AB');

    // Mid-word does not match immediately, then matches LAST on space
    r = applyChangingModuleRules('xab', 3, [entry], 'b');
    assert.equal(r.changed, false);
    r = applyChangingModuleRules('xab ', 4, [entry], ' ');
    assert.equal(r.changed, true);
    assert.equal(r.text, 'xAB ');
  });

  it('parses bulk lines and handles backup export/import/upsert cleanly', () => {
    const bulk = `
আশচরয=আশ্চর্য
সপন=সপ্ন

invalidline
বিসসাস=বিশ্বাস
পরোথম=প্রথম
    `;
    const parsed = parseBulkChangingModuleInput(bulk, {
      both: true,
      first: false,
      last: true,
      type: false,
    });
    assert.equal(parsed.length, 4);
    assert.equal(parsed[0].typingWord, 'আশচরয');
    assert.equal(parsed[0].changingWord, 'আশ্চর্য');
    assert.equal(parsed[0].modes.both, true);
    assert.equal(parsed[0].modes.last, true);

    const up1 = upsertChangingModuleEntries([], parsed);
    assert.equal(up1.added, 4);
    assert.equal(up1.updated, 0);

    const updatedOne = createChangingModuleEntry('সপন', 'স্বপ্ন', {
      both: false,
      first: false,
      last: false,
      type: true,
    })!;
    const up2 = upsertChangingModuleEntries(up1.entries, [updatedOne]);
    assert.equal(up2.added, 0);
    assert.equal(up2.updated, 1);
    assert.equal(up2.entries.find((e) => e.typingWord === 'সপন')?.changingWord, 'স্বপ্ন');

    const payload = exportChangingModulePayload(up2.entries);
    const restored = parseChangingModuleBackupPayload(payload);
    assert.ok(restored);
    assert.equal(restored.length, 4);
    assert.equal(parseChangingModuleBackupPayload({ invalid: true }), null);
  });
});
