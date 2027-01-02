import { addDays, localToday, longDate, utcToday } from "../lib/dates";
import { puzzleForDate } from "../lib/game";
import { escapeHtml } from "../lib/html";
import { dayUrl, listUrl, parseGameLink, puzzleFromList, type GameLink } from "../lib/custom-list";
import { computeStats, dailyStore, loadProgress } from "../lib/progress";
import type { Puzzle } from "../lib/puzzle-bank";
import "../style.css";
import { sharedStore } from "../lib/saved-lists";
import { mountCreate } from "./create-view";
import { mountGame } from "./play-view";
import { fetchServerPuzzle, hasServer, mountAccount, mountLeaderboard, submitScore } from "./server";

type Tab = "play" | "create" | "archive" | "stats" | "leaderboard" | "account";

const ARCHIVE_DAYS = 14;

const TABS: { id: Tab; label: string }[] = [
  { id: "play", label: "Today" },
  { id: "create", label: "Make a list" },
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

  /** The date in the first tab, or "link" while it shows a game opened from a link. */
  let shownDate = "";
  /** The date when a challenge for that day's list was opened, or "" for any other link. */
  let challengeDay = "";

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
    beat: number | null = null,
  ): void {
    mountGame(mount, {
      puzzle,
      store: dailyStore(date),
      label: date,
      // A server puzzle is not in the built-in rotation, so its link just opens today's list.
      link: (found) => (submit || hasServer ? `${location.origin}/` : dayUrl(location.origin, date, found)),
      beat,
      onTheDay,
      announce,
      submit,
    });
  }

  /** Opens a list or a challenge from the address bar. Returns false when there is none to open. */
  function openLink(link: GameLink | null): boolean {
    if (!link) return false;
    const today = currentDate();
    const isToday = link.kind === "day" && link.date === today;
    shownDate = "link";
    challengeDay = isToday ? today : "";
    const el = panel("play");
    const back = `<button type="button" class="btn btn-secondary" data-back>Go to today’s list</button>`;
    const closed = link.kind === "broken"
      ? "This link is incomplete. Ask your friend to send it again."
      : link.kind === "day" && link.date > today
      ? "This list has not opened where you are yet. Try the link again tomorrow."
      : link.kind === "day" && hasServer
      ? "This challenge is no longer available."
      : "";
    const beat = link.kind === "broken" ? null : link.beat;
    const title = link.kind === "day" ? longDate(link.date) : "A list from a friend";
    el.innerHTML = closed
      ? `<h2 class="page-title">Daily Tens link</h2><p>${closed}</p>${back}`
      : `${isToday ? "" : back}
        <h2 class="page-title">${title}</h2>
        ${beat === null ? "" : `<p class="challenge">Your friend found ${beat}. Can you beat that?</p>`}
        ${link.kind === "list" ? `<p class="muted">Made by ${escapeHtml(link.list.by || "a player")}, not by Daily Tens.</p>` : ""}
        <div data-game></div>`;
    el.querySelector("[data-back]")?.addEventListener("click", () => show("play"));
    const mount = el.querySelector<HTMLElement>("[data-game]");
    if (!mount) return true;
    if (link.kind === "day") {
      playInto(mount, puzzleForDate(link.date), link.date, isToday, undefined, beat);
    } else if (link.kind === "list") {
      const puzzle = puzzleFromList(link.list);
      mountGame(mount, {
        puzzle,
        store: sharedStore(puzzle.id),
        label: `“${link.list.title}”`,
        link: (found) => listUrl(location.origin, link.code, found),
        beat,
        onTheDay: false,
        announce,
      });
    }
    return true;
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

  /** Safari refuses more than about 100 of these in ten seconds; the page must carry on regardless. */
  function setEntry(state: { tab: Tab } | null, url?: string): void {
    try {
      history.replaceState(state, "", url);
    } catch {
      // Back then returns to an earlier tab.
    }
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
    if (tab === "play" && !openLink(parseGameLink(linkHash))) void drawToday();
    linkHash = "";
    if (tab === "play" && shownDate !== "link" && location.hash) setEntry(null, location.pathname);
    // Remembered on the history entry, so Back from a linked game returns to this tab.
    if (!location.hash) setEntry({ tab });
    if (tab === "create" && !panel("create").innerHTML) {
      mountCreate(panel("create"), {
        announce,
        play: (code) => {
          const hash = `#list=${code}`;
          // Setting the same address again fires no event, so open it directly.
          if (location.hash === hash) openHash();
          else location.hash = hash;
        },
      });
    }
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

  // The address after the # is kept for games, so the skip link moves focus without changing it.
  root.querySelector(".skip-link")!.addEventListener("click", (e) => {
    e.preventDefault();
    const main = root.querySelector<HTMLElement>("#main")!;
    main.focus();
    main.scrollIntoView();
  });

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
    if (document.hidden || panel("play").hidden) return;
    if (shownDate === "link") {
      if (challengeDay && currentDate() !== challengeDay) show("play");
    } else if (currentDate() !== shownDate) {
      void drawToday();
    }
  });

  /** Set when the address bar holds a game that has not been opened yet. */
  let linkHash = location.hash;
  function openHash(): void {
    if (!location.hash && shownDate === "link" && !panel("play").hidden) {
      show((history.state as { tab?: Tab } | null)?.tab ?? "play");
      return;
    }
    if (!parseGameLink(location.hash)) return;
    linkHash = location.hash;
    show("play");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", openHash);

  show("play");
}
