// The English source keys stay stable across locales and server messages.
import { useSyncExternalStore } from 'react';
import nouns from '../../../crates/rules/src/games/hidden_word_it.json';

export type Lang = 'en' | 'it';

/** One locale file: plain strings, patterns for built lines, and (for a game) its name and short. */
export type Locale = {
  name?: string;
  short?: string;
  strings?: Record<string, string>;
  /** [English pattern, Italian replacement]: the whole line must match; $1, $2 … are the groups. */
  patterns?: [string, string][];
};

const FILES = import.meta.glob<Locale>('./locales/it/*.json', { eager: true, import: 'default' });

// Each file keeps its own strings and patterns: the game being played is asked first, so the same
// English word can read differently in two games; then the page's common words. Only on the picker
// (the cards' still previews, where no game is open) are all games' words tried.
type Table = { strings: Record<string, string>; patterns: [RegExp, string][] };
const table = (l: Locale): Table => ({
  strings: l.strings ?? {},
  patterns: (l.patterns ?? []).map(([en, it]): [RegExp, string] => [new RegExp(`^(?:${en})$`), it]),
});
const GAMES: Record<string, Locale> = {};
const TABLES: Record<string, Table> = {};
for (const [path, locale] of Object.entries(FILES)) {
  const id = path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'));
  const entries = table(locale);
  if (id === 'hidden-word') Object.assign(entries.strings, nouns);
  TABLES[id] = entries;
  if (id !== 'common') GAMES[id] = locale;
}
const ORDER = Object.keys(TABLES).filter((id) => id !== 'common');

let scope: string | null = null;
/** The game being played (its translations come first); null on the picker. */
export function setGameScope(id: string | null) {
  scope = id;
}

const KEY = 'wp-lang';

function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'it') return saved;
  } catch {}
  return 'it';
}

let lang: Lang = initial();
document.documentElement.lang = lang;
const listeners = new Set<() => void>();

export function setLang(next: Lang) {
  lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  document.documentElement.lang = next;
  for (const f of listeners) f();
}

/** The page's language now, for code outside a component's render. */
export const currentLang = (): Lang => lang;

/** The page's language; the component re-renders when it changes. */
export function useLang(): Lang {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => lang,
  );
}

/** Fills {name} slots from vars. */
function fill(text: string, vars?: Record<string, string | number>): string {
  return vars ? text.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all)) : text;
}

/** The text in the page's language: an exact translation, else a matching pattern, else the English. */
export function t(en: string, vars?: Record<string, string | number>): string {
  if (lang === 'en') return fill(en, vars);
  const order = scope ? [scope, 'common'] : ['common', ...ORDER];
  for (const id of order) {
    const it = id ? TABLES[id]?.strings[en] : undefined;
    if (typeof it === 'string') return fill(it, vars);
  }
  for (const id of order) {
    for (const [re, rep] of (id && TABLES[id]?.patterns) || []) if (re.test(en)) return en.replace(re, rep);
  }
  return fill(en, vars);
}

/** A game's Italian name, used in the catalogue and search; null in English. */
export function localizedName(id: string): string | null {
  return lang === 'it' ? (GAMES[id]?.name ?? null) : null;
}

/** A game's short text in the page's language. */
export function gameShort(id: string, en: string): string {
  return (lang === 'it' && GAMES[id]?.short) || en;
}

export function gameTitle(id: string, original: string): string {
  return localizedName(id) ?? original;
}
