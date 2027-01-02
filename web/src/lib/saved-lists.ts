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

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Lists the browser refused to store. They stay shareable until the page closes. */
let unsaved: MadeList[] = [];

function storedLists(): MadeList[] {
  const raw = read(MADE_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is MadeList => typeof x?.code === "string" && typeof x?.title === "string");
}

/** Lists made in this browser, newest first. */
export const madeLists = (): MadeList[] => [...unsaved, ...storedLists()];

export function rememberList(list: MadeList): void {
  const others = (lists: MadeList[]) => lists.filter((x) => x.code !== list.code);
  unsaved = others(unsaved);
  if (!write(MADE_KEY, [list, ...others(storedLists())].slice(0, MAX_MADE))) unsaved = [list, ...unsaved];
}

export function forgetList(code: string): void {
  unsaved = unsaved.filter((x) => x.code !== code);
  write(MADE_KEY, storedLists().filter((x) => x.code !== code));
}

/** Player-made lists are saved apart from daily games, so they never touch streaks or stats. */
export function sharedStore(puzzleId: string): GameStore {
  const all = (): Record<string, SavedGame> => {
    const raw = read(PLAYED_KEY);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, SavedGame> : {};
  };
  return {
    load: () => all()[puzzleId],
    save: (game) => void write(PLAYED_KEY, { ...all(), [puzzleId]: game }),
  };
}
