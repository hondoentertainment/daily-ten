import type { GameStore, SavedGame } from "./progress";

const MADE_KEY = "daily-tens-made-v1";
const PLAYED_KEY = "daily-tens-shared-v1";
const MAX_MADE = 30;

export type MadeList = { code: string; title: string };

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage can be refused or full. The link still works. */
  }
}

/** Lists made in this browser, newest first. */
export function madeLists(): MadeList[] {
  const raw = read(MADE_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is MadeList => typeof x?.code === "string" && typeof x?.title === "string");
}

export function rememberList(list: MadeList): void {
  write(MADE_KEY, [list, ...madeLists().filter((x) => x.code !== list.code)].slice(0, MAX_MADE));
}

export function forgetList(code: string): void {
  write(MADE_KEY, madeLists().filter((x) => x.code !== code));
}

/** Player-made lists are saved apart from daily games, so they never touch streaks or stats. */
export function sharedStore(puzzleId: string): GameStore {
  const all = (): Record<string, SavedGame> => {
    const raw = read(PLAYED_KEY);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, SavedGame> : {};
  };
  return {
    load: () => all()[puzzleId],
    save: (game) => write(PLAYED_KEY, { ...all(), [puzzleId]: game }),
  };
}
