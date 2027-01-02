import { describe, expect, it } from "vitest";
import {
  challengeResult, dayUrl, decodeList, encodeList, listProblem, listUrl, parseAnswers, parseGameLink,
  puzzleFromList, type CustomList,
} from "./custom-list";
import { findAnswer } from "./match";

const list: CustomList = {
  title: "Zoë’s pets 🐈",
  by: "Zoë",
  answers: parseAnswers("Miso / The cat\n\n  AC/DC \nRex"),
};
const raw = (value: unknown) => btoa(JSON.stringify(value));

describe("player-made lists", () => {
  it("reads one answer per line with other spellings after a spaced slash", () => {
    expect(list.answers).toEqual([{ name: "Miso", accept: ["The cat"] }, { name: "AC/DC" }, { name: "Rex" }]);
    expect(findAnswer("cat", list.answers)).toBe(0);
  });

  it("survives a trip through a link, accents and emoji included", () => {
    const code = encodeList(list);
    expect(code).toMatch(/^[\w-]+$/);
    expect(decodeList(code)).toEqual(list);
    expect(parseGameLink(new URL(listUrl("https://x.test", code, 2)).hash)).toEqual({ kind: "list", code, list, beat: 2 });
    expect(puzzleFromList(list).id).toBe(puzzleFromList(decodeList(code)!).id);
    expect(puzzleFromList(list).id).not.toBe(puzzleFromList({ ...list, title: "Other" }).id);
  });

  it("tells the maker what to fix", () => {
    const problem = (change: Partial<CustomList>) => listProblem({ ...list, ...change });
    expect(problem({})).toBeNull();
    expect(problem({ title: "" })).toMatch(/title/);
    expect(problem({ answers: parseAnswers("a\nb") })).toMatch(/at least 3/);
    expect(problem({ answers: parseAnswers("abcdefghijk".split("").join("\n")) })).toMatch(/You have 11/);
    expect(problem({ answers: parseAnswers("Rex\nthe rex\nTom") })).toMatch(/twice/);
    const long = Array.from({ length: 10 }, (_, i) => Array.from({ length: 6 }, (_, j) => "é".repeat(56) + i + j).join(" / "));
    expect(problem({ answers: parseAnswers(long.join("\n")) })).toMatch(/too long to fit/);
    expect(problem({ answers: parseAnswers("Rex\n🐈\nTom") })).toMatch(/can be typed/);
  });

  it("refuses links that are damaged or not a list", () => {
    for (const bad of ["", "%%%", encodeList(list).slice(0, -9), raw([2, "T", "", [["a"], ["b"], ["c"]]]), raw([1, "T", "", ["a", "b", "c"]]), raw([1, "T", "", [["a"]]]), raw({}), "A".repeat(9000)]) {
      expect(decodeList(bad), bad.slice(0, 20)).toBeNull();
    }
    expect(parseGameLink("#list=oops")).toEqual({ kind: "broken" });
  });
});

describe("challenges", () => {
  it("names a day and a score to beat", () => {
    expect(parseGameLink(new URL(dayUrl("https://x.test", "2027-01-02", 7)).hash)).toEqual({ kind: "day", date: "2027-01-02", beat: 7 });
    expect(parseGameLink("#day=2027-01-02&beat=-4")).toEqual({ kind: "day", date: "2027-01-02", beat: null });
    expect(parseGameLink("#day=2027-99-02")).toEqual({ kind: "broken" });
    expect(parseGameLink("#main")).toBeNull();
    expect(parseGameLink("")).toBeNull();
  });

  it("says who won", () => {
    expect(challengeResult(8, 7)).toBe("You win, 8 to 7.");
    expect(challengeResult(7, 7)).toBe("A tie at 7.");
    expect(challengeResult(3, 7)).toBe("Your friend wins, 7 to 3.");
  });
});
