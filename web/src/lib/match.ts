/** Forgiving comparison of typed guesses with a list of answers. */

export type Answer = {
  name: string;
  /** Other spellings or short forms to take as correct. */
  accept?: string[];
};

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a|an) (?=.)/, "");
}

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(
        prev[j]! + 1,
        row[j - 1]! + 1,
        prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = row;
  }
  return prev[b.length]!;
}

/** Numbers, and Roman numerals such as "George VI", are never treated as typos. */
function numberParts(text: string): string {
  return text.split(" ").filter((w) => /\d/.test(w) || /^[ivx]+$/.test(w)).join(" ");
}

function isTypoOf(guess: string, answer: string): boolean {
  if (numberParts(guess) !== numberParts(answer)) return false;
  const allowed = answer.length >= 10 ? 2 : answer.length >= 6 ? 1 : 0;
  return allowed > 0 && editDistance(guess, answer) <= allowed;
}

/**
 * Index of the answer the guess names, or -1.
 * Exact matches win over typos, and a typo that fits two answers fits neither.
 */
export function findAnswer(guess: string, answers: Answer[]): number {
  const g = normalize(guess);
  if (!g) return -1;
  const forms = answers.map((a) => [a.name, ...(a.accept ?? [])].map(normalize));
  const exact = forms.findIndex((f) => f.includes(g));
  if (exact >= 0) return exact;
  const close = forms.flatMap((f, i) => (f.some((x) => isTypoOf(g, x)) ? [i] : []));
  return close.length === 1 ? close[0]! : -1;
}
