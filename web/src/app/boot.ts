import { addDays, localToday, longDate, utcToday } from "../lib/dates";
import { puzzleForDate } from "../lib/game";
import { escapeHtml } from "../lib/html";
import { computeStats, loadProgress } from "../lib/progress";
import type { Puzzle } from "../lib/puzzle-bank";
import "../style.css";
import { mountGame } from "./play-view";
import { fetchServerPuzzle, hasServer, mountAccount, mountLeaderboard, submitScore } from "./server";

type Tab = "play" | "archive" | "stats" | "leaderboard" | "account";

const ARCHIVE_DAYS = 14;

const TABS: { id: Tab; label: string }[] = [
  { id: "play", label: "Today" },
  { id: "archive", label: "Archive" },
  { id: "stats", label: "Stats" },
  ...(hasServer
    ? [
      { id: "leaderboard", label: "Leaderboard" } as const,
      { id: "account", label: "Account" } as const,
    ]
    : []),
];

/** A shared server puzzle changes at midnight UTC for everyone; the built-in one at local midnight. */
const currentDate = () => (hasServer ? utcToday() : localToday());

export async function boot(): Promise<void> {
  const root = document.querySelector<HTMLDivElement>("#app")!;
  root.innerHTML = `
    <a href="#main" class="skip-link">Skip to main content</a>
    <header class="site-header"><h1>Daily Tens</h1><p>One list a day. Name all ten.</p></header>
    <main id="main" class="wrap" tabindex="-1">
      <div class="nav-tabs" role="tablist" aria-label="Sections">
        ${TABS.map((t) => `<button type="button" role="tab" id="tab-${t.id}" data-tab="${t.id}" aria-controls="panel-${t.id}">${t.label}</button>`).join("")}
      </div>
      ${TABS.map((t) => `<section id="panel-${t.id}" role="tabpanel" aria-labelledby="tab-${t.id}" hidden></section>`).join("")}
      <div class="live-region" role="status" aria-live="polite" aria-atomic="true"></div>
    </main>`;

  const live = root.querySelector<HTMLElement>(".live-region")!;
  const announce = (message: string) => {
    live.textContent = message;
  };
  const panel = (id: Tab) => root.querySelector<HTMLElement>(`#panel-${id}`)!;

  let shownDate = "";

  async function drawToday(): Promise<void> {
    const date = currentDate();
    if (date === shownDate) return;
    shownDate = date;
    const el = panel("play");
    el.innerHTML = `<h2 class="page-title">${longDate(date)}</h2><div data-game><p class="muted">Loading today’s list…</p></div>`;
    const server = hasServer ? await fetchServerPuzzle() : null;
    if (shownDate !== date) return;
    const started = Date.now();
    playInto(el.querySelector<HTMLElement>("[data-game]")!, server ?? puzzleForDate(date), date, true,
      server ? (answers) => submitScore(server.id, answers, Date.now() - started) : undefined);
  }

  function playInto(
    mount: HTMLElement,
    puzzle: Puzzle,
    date: string,
    onTheDay: boolean,
    submit?: (answers: string[]) => Promise<string>,
  ): void {
    mountGame(mount, { puzzle, date, onTheDay, announce, submit });
  }

  function drawArchive(): void {
    const el = panel("archive");
    const today = currentDate();
    const progress = loadProgress();
    const rows = Array.from({ length: ARCHIVE_DAYS }, (_, i) => addDays(today, -i - 1)).map((date) => {
      const puzzle = puzzleForDate(date);
      const game = progress[date];
      const status = !game || game.puzzleId !== puzzle.id
        ? "Play"
        : game.done
        ? `${game.found.length} of ${game.total}`
        : "Continue";
      return `<li><button type="button" class="archive-row" data-date="${date}">
          <span><small>${longDate(date)}</small>${escapeHtml(puzzle.prompt)}</span><strong>${status}</strong>
        </button></li>`;
    });
    el.innerHTML = `<h2 class="page-title">Archive</h2>
      <p class="muted">Lists from the last two weeks. These do not change your streak.</p>
      <ul class="archive">${rows.join("")}</ul>`;
    el.querySelectorAll<HTMLElement>("[data-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const date = btn.dataset.date!;
        el.innerHTML = `<button type="button" class="btn btn-secondary" data-back>Back to archive</button>
          <h2 class="page-title">${longDate(date)}</h2><div data-game></div>`;
        el.querySelector("[data-back]")!.addEventListener("click", drawArchive);
        playInto(el.querySelector<HTMLElement>("[data-game]")!, puzzleForDate(date), date, false);
        window.scrollTo(0, 0);
      });
    });
  }

  function drawStats(): void {
    const s = computeStats(loadProgress(), currentDate());
    const most = Math.max(1, ...s.spread);
    const figures: [string, string][] = [
      ["Played", String(s.played)],
      ["Average found", s.average.toFixed(1)],
      ["Current streak", String(s.streak)],
      ["Best streak", String(s.bestStreak)],
    ];
    panel("stats").innerHTML = `<h2 class="page-title">Your stats</h2>
      ${s.played ? `
        <dl class="figures">${figures.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <h3>Answers found</h3>
        <ul class="spread">${s.spread.map((n, i) => `<li><span>${i}</span><span class="bar" style="width:${Math.round((n / most) * 75)}%"></span><span>${n}<span class="sr-only"> ${n === 1 ? "game" : "games"}</span></span></li>`).join("")}</ul>
        <p class="muted">Kept in this browser only.</p>`
      : `<p class="muted">Finish today’s list and your stats will appear here.</p>`}`;
  }

  function show(tab: Tab, focus = false): void {
    for (const t of TABS) {
      const button = root.querySelector<HTMLButtonElement>(`#tab-${t.id}`)!;
      const selected = t.id === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected && focus) button.focus();
      panel(t.id).hidden = !selected;
    }
    if (tab === "play") void drawToday();
    if (tab === "archive") drawArchive();
    if (tab === "stats") drawStats();
    if (tab === "leaderboard") void mountLeaderboardPanel();
    if (tab === "account") void mountAccountPanel();
  }

  function titled(id: Tab, title: string): HTMLElement {
    panel(id).innerHTML = `<h2 class="page-title">${title}</h2><div></div>`;
    return panel(id).querySelector<HTMLElement>("div")!;
  }
  const mountLeaderboardPanel = () => mountLeaderboard(titled("leaderboard", "Leaderboard"), announce);
  const mountAccountPanel = () => mountAccount(titled("account", "Account"), announce);

  root.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((button, i) => {
    button.addEventListener("click", () => show(button.dataset.tab as Tab));
    button.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      show(TABS[(i + step + TABS.length) % TABS.length]!.id, true);
    });
  });

  // A tab left open overnight picks up the new list when the player returns.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !panel("play").hidden && currentDate() !== shownDate) {
      void drawToday();
    }
  });

  show("play");
}
