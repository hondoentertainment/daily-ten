import { encodeList, listProblem, listUrl, MAX_ANSWERS, parseAnswers, type CustomList } from "../lib/custom-list";
import { escapeHtml } from "../lib/html";
import { forgetList, madeLists, rememberList } from "../lib/saved-lists";
import { shareText } from "../lib/share";

type CreateOptions = { announce: (message: string) => void; play: (code: string) => void };

/** The form for making a list, and the lists already made in this browser. */
export function mountCreate(mount: HTMLElement, o: CreateOptions): void {
  mount.innerHTML = `
    <h2 class="page-title">Make your own list</h2>
    <p class="muted">Ten things about your family, your team, your town. Friends play it from a link, with no account needed.</p>
    <form class="form-stack" novalidate>
      <label for="list-title">Question or title</label>
      <input id="list-title" name="title" maxlength="120" placeholder="Ten places Grandma has lived" autocomplete="off" />
      <label for="list-answers">Answers, one on each line (<span data-count>0</span> of ${MAX_ANSWERS})</label>
      <textarea id="list-answers" name="answers" rows="10" spellcheck="false" aria-describedby="answers-help"></textarea>
      <p id="answers-help" class="muted">To accept another spelling, add it after a slash: <b>New York / NYC</b>. Small typos are forgiven already.</p>
      <label for="list-by">Your name (optional)</label>
      <input id="list-by" name="by" maxlength="30" autocomplete="nickname" />
      <p class="form-error" role="alert"></p>
      <button class="btn">Make the link</button>
    </form>
    <div data-made></div>`;

  const form = mount.querySelector("form")!;
  const field = <T extends HTMLElement>(name: string) => form.querySelector<T>(`[name="${name}"]`)!;
  const title = field<HTMLInputElement>("title");
  const answers = field<HTMLTextAreaElement>("answers");
  const by = field<HTMLInputElement>("by");
  const error = form.querySelector<HTMLElement>(".form-error")!;
  const made = mount.querySelector<HTMLElement>("[data-made]")!;

  answers.addEventListener("input", () => {
    form.querySelector("[data-count]")!.textContent = String(parseAnswers(answers.value).length);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const list: CustomList = { title: title.value.trim(), by: by.value.trim(), answers: parseAnswers(answers.value) };
    const problem = listProblem(list);
    error.textContent = problem ?? "";
    if (problem) {
      (list.title ? answers : title).focus();
      return;
    }
    rememberList({ code: encodeList(list), title: list.title });
    form.reset();
    form.querySelector("[data-count]")!.textContent = "0";
    drawMade();
    made.querySelector<HTMLElement>("[data-share]")!.focus();
    o.announce(`${list.title} is ready to share.`);
  });

  function drawMade(): void {
    const lists = madeLists();
    made.innerHTML = lists.length
      ? `<h3>Your lists</h3>
        <ul class="made">${lists.map((l, i) => `<li>
            <span>${escapeHtml(l.title)}</span>
            <span class="row">
              <button type="button" class="btn" data-share="${i}">Share link</button>
              <button type="button" class="btn btn-secondary" data-play="${i}">Play</button>
              <button type="button" class="btn btn-secondary" data-forget="${i}" aria-label="Remove ${escapeHtml(l.title)}">Remove</button>
            </span></li>`).join("")}</ul>
        <p class="muted">Kept in this browser only. The whole list is inside the link, so links you have sent keep working after you remove it here. Anyone with a link can read its answers if they try.</p>`
      : "";
    const on = (action: string, run: (index: number, button: HTMLButtonElement) => void) =>
      made.querySelectorAll<HTMLButtonElement>(`[data-${action}]`).forEach((b) => {
        b.addEventListener("click", () => run(Number(b.dataset[action]), b));
      });
    on("play", (i) => o.play(lists[i]!.code));
    on("forget", (i) => {
      forgetList(lists[i]!.code);
      drawMade();
      (made.querySelector<HTMLElement>("button") ?? title).focus();
      o.announce("List removed.");
    });
    on("share", async (i, button) => {
      const text = `${lists[i]!.title}: can you name them all?\n${listUrl(location.origin, lists[i]!.code)}`;
      try {
        if (await shareText(text) === "copied") {
          button.textContent = "Copied";
          o.announce("Link copied.");
        }
      } catch {
        button.textContent = "Could not share";
        o.announce("Could not share.");
      }
    });
  }

  drawMade();
}
