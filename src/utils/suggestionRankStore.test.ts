import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyRankBoostsToSuggestions,
  boostSuggestionRankInStore,
  createEmptySuggestionRankStore,
  getBoostedWordsForQuery,
  getSuggestionRankValue,
} from './suggestionRankStore';

describe('suggestionRankStore', () => {
  it('moves boosted Banglish word "ঘুম" to first position for "ghum"', () => {
    let store = createEmptySuggestionRankStore();
    const base = ['ঘুমাবো', 'ঘুমিয়েছি', 'ঘুমাচ্ছো', 'ঘুম', 'ঘুমাতে'];

    assert.deepEqual(
      applyRankBoostsToSuggestions(store, 'banglish', 'ghum', base, 5),
      base
    );

    const res = boostSuggestionRankInStore(store, 'banglish', 'ghum', 'ঘুম', 1000);
    store = res.nextStore;
    assert.equal(res.created, true);
    assert.equal(res.entry?.rank, 1);

    // Case-insensitive query match ("GHUM" -> "ghum")
    const reordered = applyRankBoostsToSuggestions(store, 'banglish', 'GHUM', base, 5);
    assert.deepEqual(reordered, ['ঘুম', 'ঘুমাবো', 'ঘুমিয়েছি', 'ঘুমাচ্ছো', 'ঘুমাতে']);
  });

  it('orders higher-ranked words ahead of lower-ranked words and breaks ties by recency', () => {
    let store = createEmptySuggestionRankStore();
    store = boostSuggestionRankInStore(store, 'banglish', 'ghum', 'ঘুম', 100).nextStore;
    store = boostSuggestionRankInStore(store, 'banglish', 'ghum', 'ঘুমাতে', 200).nextStore;

    // Equal rank -> more recent ("ঘুমাতে") comes first
    let ordered = getBoostedWordsForQuery(store, 'banglish', 'ghum').map((e) => e.word);
    assert.deepEqual(ordered, ['ঘুমাতে', 'ঘুম']);

    // Boosting "ঘুম" again raises rank to 2 > 1 -> "ঘুম" takes #1
    store = boostSuggestionRankInStore(store, 'banglish', 'ghum', 'ঘুম', 300).nextStore;
    assert.equal(getSuggestionRankValue(store, 'banglish', 'ghum', 'ঘুম'), 2);
    ordered = getBoostedWordsForQuery(store, 'banglish', 'ghum').map((e) => e.word);
    assert.deepEqual(ordered, ['ঘুম', 'ঘুমাতে']);
  });

  it('works independently for Bengali, English, and Banglish', () => {
    let store = createEmptySuggestionRankStore();
    store = boostSuggestionRankInStore(store, 'en', 'hel', 'helium', 100).nextStore;
    store = boostSuggestionRankInStore(store, 'bn', 'ভা', 'ভালোবাসা', 100).nextStore;
    store = boostSuggestionRankInStore(store, 'banglish', 'val', 'ভালো', 100).nextStore;

    assert.deepEqual(
      applyRankBoostsToSuggestions(store, 'en', 'hel', ['hello', 'help', 'helium'], 3),
      ['helium', 'hello', 'help']
    );
    assert.deepEqual(
      applyRankBoostsToSuggestions(store, 'bn', 'ভা', ['ভাত', 'ভালো', 'ভালোবাসা'], 3),
      ['ভালোবাসা', 'ভাত', 'ভালো']
    );
    assert.deepEqual(
      applyRankBoostsToSuggestions(store, 'banglish', 'val', ['ভাল', 'ভালো', 'ভালোবাসা'], 3),
      ['ভালো', 'ভাল', 'ভালোবাসা']
    );
    // Does not leak across languages
    assert.deepEqual(
      applyRankBoostsToSuggestions(store, 'en', 'val', ['value', 'valid'], 3),
      ['value', 'valid']
    );
  });

  it('normalizes decomposed Bengali query/word forms identically', () => {
    let store = createEmptySuggestionRankStore();
    // Decomposed য + ় (U+09AF U+09BC)
    const decomposed = 'ভ\u09BEল\u09CBব\u09BEস\u09BE ঘ\u09C1ম\u09BFয\u09BC\u09C7';
    // Precomposed য় (U+09DF)
    const precomposed = 'ভ\u09BEল\u09CBব\u09BEস\u09BE ঘ\u09C1ম\u09BF\u09DF\u09C7';

    store = boostSuggestionRankInStore(store, 'bn', 'ঘুম', decomposed, 100).nextStore;
    const out = applyRankBoostsToSuggestions(store, 'bn', 'ঘুম', ['ঘুমানো', precomposed], 3);
    assert.equal(out.length, 2);
    assert.equal(out[0], precomposed);
  });
});
