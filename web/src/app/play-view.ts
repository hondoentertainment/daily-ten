import {
  answersForServer,
  canHint,
  guess,
  hintText,
  isOver,
  isWon,
  MAX_MISSES,
  missesLeft,
  newGame,
  score,
  shareLines,
  useHint,
  type GameState,
} from "../lib/game";
import { escapeHtml } from "../lib/html";
import { challengeResult } from "../lib/custom-list";
import { type GameStore } from "../lib/progress";
import type { Puzzle } from "../lib/puzzle-bank";
import { shareText } from "../lib/share";

export type PlayOptions = {
  puzzle: Puzzle;
  store: GameStore;
  /** Names the puzzle in a shared result: its date or its title. */
  label: string;
  /** The link a friend should open, given the number this player found. */
  link: (found: number) => string;
  /** The number a friend found, when this game was opened from their challenge. */
  beat?: number | null;
  /** True when this is today's puzzle, so it counts toward the streak. */
  onTheDay: boolean;
  announce: (message: string) => void;
  /** Present only when the puzzle came from the server. Resolves to a message to show. */
  submit?: (answers: string[]) => Promise<string>;
};

function resume(o: PlayOptions): GameState {
  const saved = o.store.load();
  if (!saved || saved.puzzleId !== o.puzzle.id) return newGame();
  return { found: saved.found, wrong: saved.wrong, hinted: saved.hinted, gaveUp: saved.gaveUp };
}

/** Draws one puzzle into `mount` and runs it until it is finished. */
export function mountGame(mount: HTMLElement, o: PlayOptions): void {
  const { answers } = o.puzzle;
  let state = resume(o);
  let message = "";
  let submitMessage = "";
  // Finishing later must not turn an archive game into a streak day, or the reverse.
  const saved = o.store.load();
  const onTheDay = saved?.puzzleId === o.puzzle.id ? saved.onTheDay : o.onTheDay;

  function save(): void {
    o.store.save({
      ...state,
      puzzleId: o.puzzle.id,
      done: isOver(state, answers),
      total: answers.length,
      onTheDay,
    });
  }

  function update(next: GameState, text: string): void {
    state = next;
    message = text;
    save();
    draw(true);
    o.announce(text);
  }

  function submitGuess(text: string): void {
    const { state: next, result } = guess(state, answers, text);
    if (result.kind === "found") {
      const left = answers.length - next.found.length;
      update(next, `${answers[result.slot]!.name} is number ${result.slot + 1}.${left ? ` ${left} to go.` : ""}`);
    } else if (result.kind === "repeat") {
      update(next, `You already have ${answers[result.slot]!.name}.`);
    } else if (result.kind === "wrong") {
      const left = missesLeft(next);
      update(next, `${text.trim()} is not on the list. ${left} ${left === 1 ? "miss" : "misses"} left.`);
    } else if (text.trim()) {
      update(next, `You already tried ${text.trim()}.`);
    }
  }

  function slotHtml(i: number, over: boolean): string {
    const name = answers[i]!.name;
    const isFound = state.found.includes(i);
    const text = isFound || over
      ? escapeHtml(name)
      : state.hinted.includes(i)
      ? `<span class="hint">${escapeHtml(hintText(name))}</span>`
      : `<span class="sr-only">not found yet</span>`;
    const kind = isFound ? "found" : over ? "missed" : "open";
    const tag = !isFound && over ? ` <span class="tag">missed</span>` : "";
    return `<li class="slot ${kind}"><span class="rank" aria-hidden="true">${i + 1}</span><span>${text}${tag}</span></li>`;
  }

  function resultHtml(): string {
    const n = state.found.length;
    const heading = isWon(state, answers) ? "Every one. Perfect!" : `You found ${n} of ${answers.length}`;
    return `<div class="panel result">
        <h3>${heading}</h3>
        ${typeof o.beat === "number" ? `<p>${challengeResult(n, o.beat)}</p>` : ""}
        ${o.puzzle.note ? `<p class="muted">${escapeHtml(o.puzzle.note)}</p>` : ""}
        <div class="row">
          <button type="button" class="btn" data-action="share">Challenge a friend</button>
          ${o.submit ? `<button type="button" class="btn btn-secondary" data-action="submit-score">Submit score of ${score(state, answers)}</button>` : ""}
        </div>
        <p class="muted" data-submit-message>${escapeHtml(submitMessage)}</p>
      </div>`;
  }

  function draw(focus: boolean): void {
    const over = isOver(state, answers);
    const left = missesLeft(state);
    mount.innerHTML = `
      <p class="prompt">${escapeHtml(o.puzzle.prompt)}</p>
      ${over ? resultHtml() : `
        <form class="guess-form" autocomplete="off">
          <label class="sr-only" for="guess">Your guess</label>
          <input id="guess" name="guess" type="text" placeholder="Name one, in any order" maxlength="80" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" />
          <button class="btn">Guess</button>
        </form>
        <p class="message">${escapeHtml(message)}</p>
        <p class="tally">
          <span>${state.found.length} of ${answers.length} found</span>
          <span class="misses" role="img" aria-label="${left} of ${MAX_MISSES} misses left">${"●".repeat(left)}${"○".repeat(MAX_MISSES - left)}</span>
        </p>`}
      <ol class="slots">${answers.map((_, i) => slotHtml(i, over)).join("")}</ol>
      ${state.wrong.length ? `<p class="muted">Not on the list: ${state.wrong.map(escapeHtml).join(", ")}</p>` : ""}
      ${over ? "" : `<div class="row">
          <button type="button" class="btn btn-secondary" data-action="hint" ${canHint(state, answers) ? "" : "disabled"}>First letter (costs a miss)</button>
          <button type="button" class="btn btn-secondary" data-action="give-up">Show answers</button>
        </div>`}`;

    const input = mount.querySelector<HTMLInputElement>("#guess");
    mount.querySelector("form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      submitGuess(input?.value ?? "");
    });
    mount.querySelector('[data-action="hint"]')?.addEventListener("click", () => {
      const next = useHint(state, answers);
      const slot = next.hinted[next.hinted.length - 1]!;
      update(next, `Number ${slot + 1} starts with ${hintText(answers[slot]!.name)[0]}.`);
    });
    mount.querySelector('[data-action="give-up"]')?.addEventListener("click", () => {
      update({ ...state, gaveUp: true }, "Here are the answers.");
    });
    const shareBtn = mount.querySelector<HTMLButtonElement>('[data-action="share"]');
    shareBtn?.addEventListener("click", async () => {
      try {
        const how = await shareText(shareLines(state, answers, o.label, o.link(state.found.length)));
        if (how === "copied") {
          shareBtn.textContent = "Copied";
          o.announce("Result and link copied.");
        }
      } catch {
        shareBtn.textContent = "Could not share";
        o.announce("Could not share.");
      }
    });
    const submitBtn = mount.querySelector<HTMLButtonElement>('[data-action="submit-score"]');
    submitBtn?.addEventListener("click", async () => {
      submitBtn.disabled = true;
      submitMessage = await o.submit!(answersForServer(state, answers));
      submitBtn.disabled = false;
      const line = mount.querySelector("[data-submit-message]");
      if (line) line.textContent = submitMessage;
      o.announce(submitMessage);
    });

    if (!focus) return;
    if (input) input.focus({ preventScroll: true });
    else shareBtn?.focus({ preventScroll: true });
  }

  draw(false);
}
