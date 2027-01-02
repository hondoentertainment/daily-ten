import { describe, expect, it } from "vitest";
import { addDays } from "./dates";
import {
  answersForServer, canHint, guess, hintText, isOver, isWon, missesLeft, newGame, puzzleForDate,
  score, shareLines, useHint, type GameState,
} from "./game";
import { findAnswer, normalize } from "./match";
import { PUZZLES, ROTATIONS } from "./puzzle-bank";
import { gradeOrderedAnswers } from "./puzzle-grade";

const puzzle = (id: string) => PUZZLES.find((p) => p.id === id)!;
const states = puzzle("us-states-area").answers;
const play = (guesses: string[], answers = states, from: GameState = newGame()) =>
  guesses.reduce((s, g) => guess(s, answers, g).state, from);

describe("puzzle bank", () => {
  it("has unique ids and exactly ten distinct answers per list", () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    for (const p of PUZZLES) {
      expect(p.answers, p.id).toHaveLength(10);
      expect(p.prompt, p.id).not.toBe("");
    }
  });

  it("matches every name and alternative form to its own slot", () => {
    for (const p of PUZZLES) {
      p.answers.forEach((a, i) => {
        for (const form of [a.name, ...(a.accept ?? [])]) {
          expect(findAnswer(form, p.answers), `${p.id}: ${form}`).toBe(i);
        }
      });
    }
  });

  it("does not give away an answer in the prompt, apart from named starting points", () => {
    const allowed = new Set(["zodiac", "mississippi", "monarchs", "twelve-days", "beatles-uk", "taylor-swift"]);
    for (const p of PUZZLES.filter((x) => !allowed.has(x.id))) {
      const prompt = ` ${normalize(p.prompt)} `;
      for (const a of p.answers.filter((x) => x.name.length > 2)) {
        expect(prompt.includes(` ${normalize(a.name)} `), `${p.id}: ${a.name}`).toBe(false);
      }
    }
  });
});

describe("daily pick", () => {
  it("shows every list once before repeating", () => {
    const { from } = ROTATIONS[ROTATIONS.length - 1]!;
    const ids = PUZZLES.map((_, i) => puzzleForDate(addDays(from, i)).id);
    expect(new Set(ids).size).toBe(PUZZLES.length);
    expect(puzzleForDate(addDays(from, PUZZLES.length)).id).toBe(ids[0]);
  });

  it("keeps the lists that past dates have already shown", () => {
    expect(puzzleForDate("2026-12-28").id).toBe(PUZZLES[15]!.id);
    expect(puzzleForDate("2026-12-14").id).toBe(PUZZLES[1]!.id);
    expect(puzzleForDate("2027-01-10").id).toBe(PUZZLES[28]!.id);
    expect(puzzleForDate("2027-01-11").id).toBe(PUZZLES[40]!.id);
    expect(ROTATIONS[ROTATIONS.length - 1]!.size).toBe(PUZZLES.length);
  });
});

describe("matching", () => {
  it("forgives case, accents, articles and small typos", () => {
    expect(findAnswer("  calafornia ", states)).toBe(2);
    expect(findAnswer("PELE", [{ name: "Pelé" }])).toBe(0);
    expect(findAnswer("prestige", puzzle("nolan").answers)).toBe(4);
  });

  it("never treats a number or numeral as a typo", () => {
    expect(findAnswer("George VII", puzzle("monarchs").answers)).toBe(-1);
    expect(findAnswer("Iron Man 4", puzzle("mcu-first").answers)).toBe(-1);
    expect(findAnswer("Toy Story 2", puzzle("pixar-first").answers)).toBe(2);
  });

  it("rejects blanks and short near misses", () => {
    expect(findAnswer(" . ", states)).toBe(-1);
    expect(findAnswer("Bars", puzzle("pixar-first").answers)).toBe(-1);
  });
});

describe("playing", () => {
  it("takes answers in any order and scores ten each", () => {
    const s = play(["Texas", "Alaska"]);
    expect(s.found).toEqual([1, 0]);
    expect(score(s, states)).toBe(20);
  });

  it("does not punish a repeated guess", () => {
    const s = play(["Ohio", "ohio", "Texas", "texas"]);
    expect(missesLeft(s)).toBe(4);
    expect(guess(s, states, "Texas").result).toEqual({ kind: "repeat", slot: 1 });
  });

  it("ends after five misses, on giving up, or when every answer is found", () => {
    const lost = play(["Ohio", "Iowa", "Utah", "Maine", "Idaho"]);
    expect(isOver(lost, states)).toBe(true);
    expect(guess(lost, states, "Texas").result.kind).toBe("ignored");
    expect(isOver({ ...newGame(), gaveUp: true }, states)).toBe(true);
    const won = play(states.map((a) => a.name));
    expect(isWon(won, states)).toBe(true);
    expect(score(won, states)).toBe(100);
  });

  it("charges a miss for a hint but never the last one", () => {
    const s = useHint(play(["Alaska"]), states);
    expect(s.hinted).toEqual([1]);
    expect(missesLeft(s)).toBe(4);
    const last = play(["Ohio", "Iowa", "Utah"], states, s);
    expect(missesLeft(last)).toBe(1);
    expect(canHint(last, states)).toBe(false);
    expect(useHint(last, states)).toBe(last);
    expect(canHint(newGame(), puzzle("scrabble").answers)).toBe(false);
  });

  it("hides all but the first letter", () => {
    expect(hintText("The Dark Knight")).toBe("D··· ······");
    expect(hintText("Dr. No")).toBe("D·. ··");
  });
});

describe("results", () => {
  it("sends answers the server grades to the same score", () => {
    const s = play(["Wyoming", "usa", "Texas"]);
    const sent = answersForServer(s, states);
    expect(sent[9]).toBe("Wyoming");
    expect(gradeOrderedAnswers(states.map((a) => a.name), sent).score).toBe(score(s, states));
  });

  it("shares progress without naming answers", () => {
    const s = play(["Texas"], states, useHint(newGame(), states));
    const text = shareLines(play(["Alaska"], states, s), states, "2026-12-28", "https://example.com/");
    expect(text).toBe("Daily Tens 2026-12-28: 2/10\n🟨🟩⬛⬛⬛\n⬛⬛⬛⬛⬛\nhttps://example.com/");
  });
});
