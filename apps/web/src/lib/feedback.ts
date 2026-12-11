/**
 * Where "Send feedback" goes: a Google Sheet, through a small Google Apps Script web app.
 * Set VITE_FEEDBACK_URL in apps/web/.env to that web app's URL (see docs/FEEDBACK.md).
 * Without it, people can still copy their feedback, and nothing is sent anywhere.
 *
 * Only the rating, the comment and the language are sent. Never the person's tax answers.
 */
export const FEEDBACK_URL: string = (import.meta.env.VITE_FEEDBACK_URL as string | undefined)?.trim() ?? "";

export const RATING_LABELS = ["Not useful", "Somewhat useful", "Very useful"] as const;

export interface FeedbackEntry {
  /** 1, 2 or 3, or null when no rating was picked. */
  rating: 1 | 2 | 3 | null;
  comment: string;
  lang: "en" | "si";
}

/** What goes over the wire. Ratings are stored in English so the Sheet reads the same for every language. */
export function feedbackPayload(entry: FeedbackEntry) {
  return {
    rating: entry.rating ? RATING_LABELS[entry.rating - 1] : "",
    comment: entry.comment.trim().slice(0, 2000),
    lang: entry.lang,
  };
}

/**
 * Sends one feedback entry. Apps Script web apps don't answer cross-site requests in a way the
 * browser lets us read, so this uses a "no-cors" request with plain text: it is delivered, but the
 * reply is hidden. A rejected promise means it could not be sent (offline, blocked, wrong URL).
 */
export async function sendFeedback(entry: FeedbackEntry, url = FEEDBACK_URL): Promise<void> {
  if (!url) throw new Error("No feedback URL set");
  await fetch(url, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(feedbackPayload(entry)),
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
}
