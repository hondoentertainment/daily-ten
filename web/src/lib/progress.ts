import { addDays } from "./dates";
import type { GameState } from "./game";

export type SavedGame = GameState & {
  puzzleId: string;
  done: boolean;
  total: number;
  /** False for puzzles played later from the archive; those do not count toward streaks. */
  onTheDay: boolean;
};

export type Progress = Record<string, SavedGame>;

export type Stats = {
  played: number;
  perfect: number;
  average: number;
  streak: number;
  bestStreak: number;
  /** Index is the number of answers found, 0 to 10. */
  spread: number[];
};

/** Where one game is kept between visits. */
export type GameStore = {
  load: () => SavedGame | undefined;
  save: (game: SavedGame) => void;
};

export const dailyStore = (date: string): GameStore => ({
  load: () => loadProgress()[date],
  save: (game) => void saveGame(date, game),
});

const KEY = "daily-tens-progress-v1";

function isSavedGame(g: unknown): g is SavedGame {
  const o = g as SavedGame | null;
  return !!o && typeof o === "object" && typeof o.puzzleId === "string" &&
    Array.isArray(o.found) && Array.isArray(o.wrong) && Array.isArray(o.hinted);
}

export function loadProgress(): Progress {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!raw || typeof raw !== "object") return {};
    return Object.fromEntries(Object.entries(raw).filter(([, g]) => isSavedGame(g)));
  } catch {
    return {};
  }
}

export function saveGame(date: string, game: SavedGame): Progress {
  const progress = { ...loadProgress(), [date]: game };
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* Private browsing can refuse storage. The game still works, it is just not remembered. */
  }
  return progress;
}

/** A streak counts days finished on the day. Not having played yet today does not break it. */
export function computeStats(progress: Progress, today: string): Stats {
  const daily = Object.entries(progress).filter(([, g]) => g.done && g.onTheDay);
  const days = new Set(daily.map(([date]) => date));
  const spread = Array<number>(11).fill(0);
  for (const [, g] of daily) {
    const tenths = Math.round((g.found.length / (g.total || 10)) * 10);
    spread[tenths] = (spread[tenths] ?? 0) + 1;
  }
  const runEndingOn = (date: string): number => {
    let n = 0;
    while (days.has(addDays(date, -n))) n++;
    return n;
  };
  const found = spread.reduce((sum, count, i) => sum + count * i, 0);
  return {
    played: daily.length,
    perfect: spread[10]!,
    average: daily.length ? found / daily.length : 0,
    streak: runEndingOn(days.has(today) ? today : addDays(today, -1)),
    bestStreak: Math.max(0, ...[...days].map(runEndingOn)),
    spread,
  };
}
