import { normalizeBengaliDictWord } from './userDictionary';

export type RankBoostLang = 'en' | 'bn' | 'banglish';

export interface SuggestionRankEntry {
  lang: RankBoostLang;
  /** Normalized query string typed by user ('' when boosted from empty bar). */
  query: string;
  /** Display word chosen to appear first. */
  word: string;
  /** Monotonic boost counter (higher ranks first). */
  rank: number;
  /** Last boost timestamp in ms (tie-breaker: newer wins). */
  updatedAt: number;
}

export interface SuggestionRankStore {
  version: 1;
  entries: SuggestionRankEntry[];
}

export const SUGGESTION_RANK_STORAGE_KEY = 'talgol_suggestion_rank_boosts_v1';
export const MAX_SUGGESTION_RANK_ENTRIES = 3000;

export function createEmptySuggestionRankStore(): SuggestionRankStore {
  return { version: 1, entries: [] };
}

export function normalizeRankQuery(rawQuery: string, lang: RankBoostLang): string {
  const trimmed = (rawQuery || '').trim();
  if (!trimmed) return '';
  if (lang === 'en' || lang === 'banglish') {
    return trimmed.toLowerCase();
  }
  return normalizeBengaliDictWord(trimmed);
}

export function normalizeRankWordKey(rawWord: string, lang: RankBoostLang): string {
  const trimmed = (rawWord || '').trim();
  if (!trimmed) return '';
  if (lang === 'en') {
    return trimmed.toLowerCase();
  }
  return normalizeBengaliDictWord(trimmed);
}

function normalizeDisplayWord(rawWord: string, lang: RankBoostLang): string {
  const trimmed = (rawWord || '').trim();
  if (!trimmed) return '';
  return lang === 'en' ? trimmed : normalizeBengaliDictWord(trimmed);
}

export function loadSuggestionRankStoreFromStorage(): SuggestionRankStore {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptySuggestionRankStore();
  }
  try {
    const raw = window.localStorage.getItem(SUGGESTION_RANK_STORAGE_KEY);
    if (!raw) return createEmptySuggestionRankStore();
    const parsed = JSON.parse(raw) as Partial<SuggestionRankStore> | null;
    if (!parsed || !Array.isArray(parsed.entries)) {
      return createEmptySuggestionRankStore();
    }
    const seen = new Set<string>();
    const entries: SuggestionRankEntry[] = [];
    for (const item of parsed.entries) {
      if (!item || typeof item !== 'object') continue;
      const lang = item.lang;
      if (lang !== 'en' && lang !== 'bn' && lang !== 'banglish') continue;
      if (typeof item.word !== 'string' || typeof item.query !== 'string') continue;
      const word = normalizeDisplayWord(item.word, lang);
      const query = normalizeRankQuery(item.query, lang);
      const wordKey = normalizeRankWordKey(word, lang);
      if (!word || !wordKey) continue;
      const dedupKey = `${lang}::${query}::${wordKey}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      const rank =
        typeof item.rank === 'number' && Number.isFinite(item.rank) && item.rank >= 1
          ? Math.floor(item.rank)
          : 1;
      const updatedAt =
        typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt)
          ? item.updatedAt
          : 0;
      entries.push({ lang, query, word, rank, updatedAt });
      if (entries.length >= MAX_SUGGESTION_RANK_ENTRIES) break;
    }
    return { version: 1, entries };
  } catch {
    return createEmptySuggestionRankStore();
  }
}

export function saveSuggestionRankStoreToStorage(store: SuggestionRankStore): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SUGGESTION_RANK_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function getSuggestionRankValue(
  store: SuggestionRankStore,
  lang: RankBoostLang,
  rawQuery: string,
  rawWord: string
): number {
  const qKey = normalizeRankQuery(rawQuery, lang);
  const wKey = normalizeRankWordKey(rawWord, lang);
  if (!wKey) return 0;
  const match = store.entries.find(
    (e) => e.lang === lang && e.query === qKey && normalizeRankWordKey(e.word, lang) === wKey
  );
  return match ? match.rank : 0;
}

/**
 * Saves or increments the rank of `rawWord` for `(lang, rawQuery)`.
 * Returns the updated store and the new rank entry.
 */
export function boostSuggestionRankInStore(
  store: SuggestionRankStore,
  lang: RankBoostLang,
  rawQuery: string,
  rawWord: string,
  now = Date.now()
): { nextStore: SuggestionRankStore; entry: SuggestionRankEntry | null; created: boolean } {
  const query = normalizeRankQuery(rawQuery, lang);
  const word = normalizeDisplayWord(rawWord, lang);
  const wordKey = normalizeRankWordKey(word, lang);
  if (!word || !wordKey) {
    return { nextStore: store, entry: null, created: false };
  }

  let existingIdx = -1;
  for (let i = 0; i < store.entries.length; i++) {
    const e = store.entries[i];
    if (e.lang === lang && e.query === query && normalizeRankWordKey(e.word, lang) === wordKey) {
      existingIdx = i;
      break;
    }
  }

  const nextEntries = [...store.entries];
  let entry: SuggestionRankEntry;
  let created = false;

  if (existingIdx >= 0) {
    const prev = nextEntries[existingIdx];
    entry = {
      ...prev,
      word,
      rank: prev.rank + 1,
      updatedAt: now,
    };
    nextEntries[existingIdx] = entry;
  } else {
    entry = {
      lang,
      query,
      word,
      rank: 1,
      updatedAt: now,
    };
    nextEntries.unshift(entry);
    created = true;
  }

  // Also ensure boosted rank stays above any competing word for this query when
  // the user explicitly presses "Save or Increase Rank" only once? No — keep
  // pure monotonic counter (+1 per press) plus `updatedAt` tie-breaker so the
  // most recently boosted word immediately takes #1 among equal ranks, AND a
  // word boosted multiple times always outranks a word boosted fewer times!
  let trimmed = nextEntries;
  if (trimmed.length > MAX_SUGGESTION_RANK_ENTRIES) {
    trimmed = [...trimmed]
      .sort((a, b) => (b.rank !== a.rank ? b.rank - a.rank : b.updatedAt - a.updatedAt))
      .slice(0, MAX_SUGGESTION_RANK_ENTRIES);
  }

  return {
    nextStore: { version: 1, entries: trimmed },
    entry,
    created,
  };
}

export function getBoostedWordsForQuery(
  store: SuggestionRankStore,
  lang: RankBoostLang,
  rawQuery: string
): SuggestionRankEntry[] {
  const qKey = normalizeRankQuery(rawQuery, lang);
  const matches = store.entries.filter((e) => e.lang === lang && e.query === qKey);
  if (matches.length <= 1) return matches;
  return [...matches].sort((a, b) =>
    b.rank !== a.rank ? b.rank - a.rank : b.updatedAt - a.updatedAt
  );
}

/**
 * Reorders/prepends suggestions so explicitly boosted words for `(lang, rawQuery)`
 * ALWAYS appear first in rank DESC, updatedAt DESC order, followed by remaining
 * base suggestions without duplicates.
 */
export function applyRankBoostsToSuggestions(
  store: SuggestionRankStore,
  lang: RankBoostLang,
  rawQuery: string,
  baseResults: string[],
  limit: number,
  caseTransform?: (word: string) => string
): string[] {
  const boosted = getBoostedWordsForQuery(store, lang, rawQuery);
  if (boosted.length === 0) return baseResults.slice(0, limit);

  const out: string[] = [];
  const seen = new Set<string>();
  const push = (w: string) => {
    const formatted = caseTransform ? caseTransform(w) : w;
    const key = normalizeRankWordKey(formatted, lang);
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(formatted);
    }
  };

  for (const b of boosted) {
    push(b.word);
    if (out.length >= limit) return out.slice(0, limit);
  }
  for (const w of baseResults) {
    push(w);
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}
