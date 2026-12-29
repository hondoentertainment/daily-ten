import { utcToday } from "../lib/dates";
import { escapeHtml } from "../lib/html";
import { leaderboardSectionInnerHtml, type LeaderboardRow } from "../lib/leaderboard-view";
import type { Puzzle } from "../lib/puzzle-bank";
import { parseDailyTensPayload } from "../lib/puzzle-types";
import { functionsBaseUrl, getSupabase } from "../lib/supabase-lazy";

const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? "";

/** The game runs without a server. Accounts and the leaderboard appear only when one is set up. */
export const hasServer = !!import.meta.env.VITE_SUPABASE_URL && !!anonKey;

/** Today's published puzzle, or null when there is none or the server cannot be reached. */
export async function fetchServerPuzzle(): Promise<Puzzle | null> {
  try {
    const res = await fetch(
      `${functionsBaseUrl()}/get-daily-puzzle?play_date=${utcToday()}`,
      {
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { puzzle?: { id: string; puzzle_payload: unknown } };
    const payload = parseDailyTensPayload(json.puzzle?.puzzle_payload);
    if (!json.puzzle || !payload?.answers.length) return null;
    return {
      id: json.puzzle.id,
      prompt: payload.prompt,
      answers: payload.answers.map((name) => ({ name })),
    };
  } catch {
    return null;
  }
}

/** Sends the answers for grading and returns a sentence for the player. */
export async function submitScore(
  puzzleId: string,
  answers: string[],
  timeMs: number,
): Promise<string> {
  try {
    const sb = await getSupabase();
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return "Sign in on the Account tab, then submit your score.";
    const res = await fetch(`${functionsBaseUrl()}/submit-result`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        apikey: anonKey,
      },
      body: JSON.stringify({ puzzle_id: puzzleId, answers, time_ms: timeMs }),
    });
    if (res.ok) return "Score saved. See the Leaderboard tab.";
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    return json.error ?? `The score was not saved (error ${res.status}).`;
  } catch {
    return "The score was not saved. Check your connection and try again.";
  }
}

export async function mountLeaderboard(
  mount: HTMLElement,
  announce: (m: string) => void,
): Promise<void> {
  mount.innerHTML = `<p class="muted">Loading…</p>`;
  let html: string;
  try {
    const sb = await getSupabase();
    const { data, error } = await sb.rpc("get_leaderboard", { p_play_date: utcToday() });
    html = leaderboardSectionInnerHtml(error, data as LeaderboardRow[] | null);
  } catch (e) {
    html = leaderboardSectionInnerHtml({ message: e instanceof Error ? e.message : "no connection" }, null);
  }
  mount.innerHTML = `<div class="panel">${html}</div>
    <button type="button" class="btn btn-secondary" data-action="refresh-board">Refresh</button>`;
  announce("Leaderboard updated.");
  mount.querySelector('[data-action="refresh-board"]')?.addEventListener("click", () => {
    void mountLeaderboard(mount, announce);
  });
}

export async function mountAccount(
  mount: HTMLElement,
  announce: (m: string) => void,
  message = "",
): Promise<void> {
  const again = (text: string) => {
    announce(text);
    return mountAccount(mount, announce, text);
  };
  let sb: Awaited<ReturnType<typeof getSupabase>>;
  let email: string | undefined;
  try {
    sb = await getSupabase();
    email = (await sb.auth.getSession()).data.session?.user.email;
  } catch {
    mount.innerHTML = `<p class="muted">Accounts cannot be reached right now.</p>`;
    return;
  }
  const note = `<p class="message">${escapeHtml(message)}</p>`;

  if (email) {
    mount.innerHTML = `<p class="muted">Signed in as <strong>${escapeHtml(email)}</strong></p>
      <button type="button" class="btn btn-secondary" data-action="sign-out">Sign out</button>${note}`;
    mount.querySelector('[data-action="sign-out"]')?.addEventListener("click", async () => {
      await sb.auth.signOut();
      await again("Signed out.");
    });
    return;
  }

  mount.innerHTML = `<p class="muted">You only need an account to put scores on the leaderboard.</p>
    <form class="form-stack">
      <label>Email<input type="email" name="email" autocomplete="username" required /></label>
      <label>Password<input type="password" name="password" autocomplete="current-password" required minlength="6" /></label>
      <div class="row">
        <button class="btn" value="sign-in">Sign in</button>
        <button class="btn btn-secondary" value="sign-up">Create account</button>
      </div>
    </form>${note}`;
  mount.querySelector("form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const credentials = {
      email: String(data.get("email")),
      password: String(data.get("password")),
    };
    const creating = (e.submitter as HTMLButtonElement | null)?.value === "sign-up";
    const { error, data: result } = creating
      ? await sb.auth.signUp(credentials)
      : await sb.auth.signInWithPassword(credentials);
    if (error) {
      // Keep what was typed; only the message changes.
      const line = mount.querySelector(".message");
      if (line) line.textContent = error.message;
      announce(error.message);
      return;
    }
    await again(result.session ? "Signed in." : "Check your email to confirm your account, then sign in.");
  });
}
