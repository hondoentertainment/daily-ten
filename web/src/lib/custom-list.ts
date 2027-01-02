import { normalize, type Answer } from "./match";
import type { Puzzle } from "./puzzle-bank";

/** Player-made lists. The whole list travels inside the link, so nothing is stored on a server. */

export const MIN_ANSWERS = 3;
export const MAX_ANSWERS = 10;
const MAX_TITLE = 120;
const MAX_BY = 30;
const MAX_FORM = 60;
const MAX_FORMS = 6;
/** Longer links get cut off by some chat apps. */
const MAX_CODE = 6000;

export type CustomList = { title: string; by: string; answers: Answer[] };

const tidy = (text: string) => text.replace(/\s+/g, " ").trim();

/** One answer per line; " / " separates other spellings, so "AC/DC" stays whole. */
export function parseAnswers(text: string): Answer[] {
  return text.split("\n").map(tidy).filter(Boolean).map((line) => {
    const [name, ...accept] = line.split(" / ").map(tidy).filter(Boolean);
    return accept.length ? { name: name ?? line, accept } : { name: name ?? line };
  });
}

/** The first thing wrong with a list, in words for its maker, or null when it can be played. */
export function listProblem(list: CustomList): string | null {
  const { title, by, answers } = list;
  if (!title) return "Add a question or title.";
  if (title.length > MAX_TITLE) return `Keep the title under ${MAX_TITLE} characters.`;
  if (by.length > MAX_BY) return `Keep your name under ${MAX_BY} characters.`;
  if (answers.length < MIN_ANSWERS) return `Add at least ${MIN_ANSWERS} answers, one on each line.`;
  if (answers.length > MAX_ANSWERS) return `Lists stop at ${MAX_ANSWERS} answers. You have ${answers.length}.`;
  const owner = new Map<string, number>();
  for (const [i, a] of answers.entries()) {
    const forms = [a.name, ...(a.accept ?? [])];
    if (forms.length > MAX_FORMS) return `${a.name} has too many spellings. Keep ${MAX_FORMS} at most.`;
    for (const form of forms) {
      if (form.length > MAX_FORM) return `Keep each answer under ${MAX_FORM} characters.`;
      const key = normalize(form);
      if (!key) return `“${form}” needs at least one letter from A to Z or a number, so it can be typed.`;
      if (owner.has(key) && owner.get(key) !== i) return `“${form}” is on the list twice.`;
      owner.set(key, i);
    }
  }
  if (encodeList(list).length > MAX_CODE) return "This list is too long to fit in a link. Use fewer or shorter spellings.";
  return null;
}

export function encodeList({ title, by, answers }: CustomList): string {
  const json = JSON.stringify([1, title, by, answers.map((a) => [a.name, ...(a.accept ?? [])])]);
  const binary = Array.from(new TextEncoder().encode(json), (b) => String.fromCharCode(b)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Links come from strangers, so anything that is not a playable list is refused. */
export function decodeList(code: string): CustomList | null {
  try {
    if (code.length > MAX_CODE) return null;
    const binary = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const raw: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!Array.isArray(raw) || raw[0] !== 1) return null;
    const [, title, by, rows] = raw as unknown[];
    if (typeof title !== "string" || typeof by !== "string" || !Array.isArray(rows)) return null;
    const answers = rows.map((row: unknown): Answer => {
      if (!Array.isArray(row) || !row.length || !row.every((x) => typeof x === "string")) throw new Error("bad row");
      const [name, ...accept] = row as string[];
      return accept.length ? { name: name!, accept } : { name: name! };
    });
    const list = { title, by, answers };
    return listProblem(list) ? null : list;
  } catch {
    return null;
  }
}

/** A stable id for saved progress (FNV-1a). Any change to the list makes it a new game. */
function codeId(code: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < code.length; i++) h = Math.imul(h ^ code.charCodeAt(i), 0x01000193);
  return `custom-${(h >>> 0).toString(36)}-${code.length}`;
}

export function puzzleFromList(list: CustomList): Puzzle {
  return { id: codeId(encodeList(list)), prompt: list.title, answers: list.answers };
}

export type GameLink =
  | { kind: "list"; code: string; list: CustomList; beat: number | null }
  | { kind: "day"; date: string; beat: number | null }
  | { kind: "broken" };

/** Everything sits after the #, which browsers never send to the server. */
export function parseGameLink(hash: string): GameLink | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const beatText = params.get("beat") ?? "";
  const beat = /^\d{1,2}$/.test(beatText) ? Math.min(Number(beatText), MAX_ANSWERS) : null;
  const code = params.get("list");
  if (code !== null) {
    const list = decodeList(code);
    return list ? { kind: "list", code, list, beat: beat === null ? null : Math.min(beat, list.answers.length) } : { kind: "broken" };
  }
  const date = params.get("day");
  if (date !== null) {
    const real = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`));
    return real ? { kind: "day", date, beat } : { kind: "broken" };
  }
  return null;
}

const beatPart = (beat?: number) => (beat === undefined ? "" : `&beat=${beat}`);
export const listUrl = (origin: string, code: string, beat?: number) => `${origin}/#list=${code}${beatPart(beat)}`;
export const dayUrl = (origin: string, date: string, beat?: number) => `${origin}/#day=${date}${beatPart(beat)}`;

/** What to say once a challenge is finished. */
export function challengeResult(found: number, beat: number): string {
  if (found > beat) return `You win, ${found} to ${beat}.`;
  if (found === beat) return `A tie at ${found}.`;
  return `Your friend wins, ${beat} to ${found}.`;
}
