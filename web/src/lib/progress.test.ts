// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { localToday, utcToday } from "./dates";
import { newGame } from "./game";
import { computeStats, loadProgress, saveGame, type SavedGame } from "./progress";

const game = (found: number, extra: Partial<SavedGame> = {}): SavedGame => ({
  ...newGame(),
  found: Array.from({ length: found }, (_, i) => i),
  puzzleId: "x",
  done: true,
  total: 10,
  onTheDay: true,
  ...extra,
});

beforeEach(() => localStorage.clear());

describe("saved games", () => {
  it("round-trips and ignores damaged data", () => {
    saveGame("2026-12-28", game(3));
    expect(loadProgress()["2026-12-28"]?.found).toEqual([0, 1, 2]);
    localStorage.setItem("daily-tens-progress-v1", '{"2026-12-27":{"found":3},"2026-12-26":null}');
    expect(loadProgress()).toEqual({});
    localStorage.setItem("daily-tens-progress-v1", "not json");
    expect(loadProgress()).toEqual({});
  });
});

describe("stats", () => {
  const progress = {
    "2026-12-24": game(10),
    "2026-12-26": game(10),
    "2026-12-27": game(4),
    "2026-12-25": game(10, { onTheDay: false }),
    "2026-12-28": game(2, { done: false }),
  };

  it("counts only finished games played on the day", () => {
    const s = computeStats(progress, "2026-12-28");
    expect(s).toMatchObject({ played: 3, perfect: 2, average: 8, streak: 2, bestStreak: 2 });
    expect(s.spread[4]).toBe(1);
  });

  it("ends a streak after a missed day and runs across a year end", () => {
    expect(computeStats(progress, "2026-12-29").streak).toBe(0);
    const newYear = { "2026-12-31": game(1), "2027-01-01": game(1) };
    expect(computeStats(newYear, "2027-01-01").streak).toBe(2);
  });

  it("handles no games", () => {
    expect(computeStats({}, "2026-12-28")).toMatchObject({ played: 0, average: 0, streak: 0, bestStreak: 0 });
  });
});

describe("dates", () => {
  it("formats local and UTC days", () => {
    const late = new Date(2026, 0, 5, 23, 30);
    expect(localToday(late)).toBe("2026-01-05");
    expect(utcToday(new Date("2026-01-06T01:00:00Z"))).toBe("2026-01-06");
  });
});
