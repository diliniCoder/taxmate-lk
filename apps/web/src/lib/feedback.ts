/**
 * Where "Send feedback" goes. Set VITE_FEEDBACK_EMAIL in apps/web/.env (for example
 * VITE_FEEDBACK_EMAIL=you@example.com) to show a "Send by email" button. Without it, people
 * can still copy their feedback. Nothing is ever sent by the app itself: the page has no
 * network access (see nginx.conf), so email is the safe channel.
 */
export const FEEDBACK_EMAIL: string = (import.meta.env.VITE_FEEDBACK_EMAIL as string | undefined)?.trim() ?? "";

export function mailtoLink(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
