import { dayNumber } from "./dates";
import { findAnswer, normalize, type Answer } from "./match";
import { PUZZLES, ROTATIONS, type Puzzle } from "./puzzle-bank";

export const MAX_MISSES = 5;

export type GameState = {
  /** Slot numbers found, in the order they were found. */
  found: number[];
  /** Wrong guesses, as typed. */
  wrong: string[];
  /** Slots whose first letter has been shown. Each hint costs one miss. */
  hinted: number[];
  gaveUp: boolean;
};

export type GuessResult =
  | { kind: "found"; slot: number }
  | { kind: "repeat"; slot: number }
  | { kind: "wrong" }
  | { kind: "ignored" };

export function newGame(): GameState {
  return { found: [], wrong: [], hinted: [], gaveUp: false };
}

export function puzzleForDate(date: string): Puzzle {
  const { from, size, start } = [...ROTATIONS].reverse().find((r) => r.from <= date) ?? ROTATIONS[0]!;
  const step = start + dayNumber(date) - dayNumber(from);
  return PUZZLES[((step % size) + size) % size]!;
}

export function missesLeft(state: GameState): number {
  return Math.max(0, MAX_MISSES - state.wrong.length - state.hinted.length);
}

export function isWon(state: GameState, answers: Answer[]): boolean {
  return state.found.length === answers.length;
}

export function isOver(state: GameState, answers: Answer[]): boolean {
  return state.gaveUp || missesLeft(state) === 0 || isWon(state, answers);
}

export function score(state: GameState, answers: Answer[]): number {
  return answers.length ? Math.round((state.found.length / answers.length) * 100) : 0;
}

export function guess(
  state: GameState,
  answers: Answer[],
  text: string,
): { state: GameState; result: GuessResult } {
  const typed = text.trim();
  const key = normalize(typed);
  if (!key || isOver(state, answers)) return { state, result: { kind: "ignored" } };
  const slot = findAnswer(typed, answers);
  if (slot >= 0) {
    if (state.found.includes(slot)) return { state, result: { kind: "repeat", slot } };
    return { state: { ...state, found: [...state.found, slot] }, result: { kind: "found", slot } };
  }
  // Repeating a wrong guess is not punished twice.
  if (state.wrong.some((w) => normalize(w) === key)) return { state, result: { kind: "ignored" } };
  return { state: { ...state, wrong: [...state.wrong, typed] }, result: { kind: "wrong" } };
}

/** Shows the first letter of the next hidden answer. The last miss cannot be spent on a hint. */
export function canHint(state: GameState, answers: Answer[]): boolean {
  return !isOver(state, answers) && missesLeft(state) > 1 && nextHintSlot(state, answers) >= 0;
}

function nextHintSlot(state: GameState, answers: Answer[]): number {
  return answers.findIndex(
    (a, i) => a.name.length > 1 && !state.found.includes(i) && !state.hinted.includes(i),
  );
}

export function useHint(state: GameState, answers: Answer[]): GameState {
  if (!canHint(state, answers)) return state;
  return { ...state, hinted: [...state.hinted, nextHintSlot(state, answers)] };
}

/** "T__ S____", with a leading "The" skipped so the letter is useful. */
export function hintText(name: string): string {
  const words = name.replace(/^(The|A|An) (?=.)/, "").split(" ");
  return words
    .map((w, i) => (i === 0 ? w[0]! + w.slice(1).replace(/[\p{L}\d]/gu, "·") : w.replace(/[\p{L}\d]/gu, "·")))
    .join(" ");
}

/** What the server grades: each found answer in its own place, blanks elsewhere. */
export function answersForServer(state: GameState, answers: Answer[]): string[] {
  return answers.map((a, i) => (state.found.includes(i) ? a.name : ""));
}

export function shareLines(
  state: GameState,
  answers: Answer[],
  label: string,
  url: string,
): string {
  const row = answers.map((_, i) =>
    !state.found.includes(i) ? "⬛" : state.hinted.includes(i) ? "🟨" : "🟩"
  );
  const half = Math.ceil(row.length / 2);
  return [
    `Daily Tens ${label}: ${state.found.length}/${answers.length}`,
    row.slice(0, half).join(""),
    row.slice(half).join(""),
    url,
  ].filter(Boolean).join("\n");
}
