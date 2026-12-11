import { useId, useRef, useState } from "react";
import { FEEDBACK_URL, sendFeedback } from "../lib/feedback";
import { useI18n, type MessageKey } from "../lib/i18n";
import { Button, CheckCircleIcon, CheckIcon } from "./ui";

const RATINGS: MessageKey[] = ["rate1", "rate2", "rate3"];
type Status = "idle" | "sending" | "sent" | "failed";

/**
 * "Send feedback": a small dialog with a rating and a comment. When a feedback URL is set,
 * Send adds a row to the owner's Google Sheet. Otherwise (or if sending fails) the person can
 * copy what they wrote. The person's tax answers are never part of it.
 */
export function FeedbackButton({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { t, lang } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [rating, setRating] = useState<0 | 1 | 2 | null>(null);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const empty = rating === null && text.trim() === "";
  const plain = [rating !== null ? `${t("feedbackRating")} ${t(RATINGS[rating]!)}` : "", text.trim()].filter(Boolean).join("\n");

  const open = () => {
    setCopied(false);
    if (status === "sent") {
      setRating(null);
      setText("");
    }
    setStatus("idle");
    dialog.current?.showModal();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
    } catch {
      /* clipboard blocked: the text is still in the box to copy by hand */
    }
  };
  const send = async () => {
    setStatus("sending");
    try {
      await sendFeedback({ rating: rating === null ? null : ((rating + 1) as 1 | 2 | 3), comment: text, lang });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };
  const edit = () => {
    setCopied(false);
    if (status !== "sending") setStatus("idle");
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`min-h-10 rounded-full px-4 text-sm font-medium transition ${
          tone === "dark" ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/15" : "text-brand-700 underline-offset-2 hover:underline"
        } ${className}`}
      >
        {t("feedback")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl bg-white p-0 text-slate-900 shadow-float ring-1 ring-slate-900/10 backdrop:bg-brand-950/60 backdrop:backdrop-blur-sm"
      >
        {status === "sent" ? (
          <div className="space-y-5 p-6 text-center sm:p-8">
            <span aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              <CheckCircleIcon className="size-7" />
            </span>
            <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight" role="status">
              {t("feedbackThanks")}
            </h2>
            <Button variant="primary" onClick={() => dialog.current?.close()}>
              {t("close")}
            </Button>
          </div>
        ) : (
          <form className="space-y-5 p-6 sm:p-7" onSubmit={(e) => e.preventDefault()}>
            <div>
              <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
                {t("feedbackTitle")}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{t("feedbackHelp")}</p>
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-slate-900">{t("feedbackRating")}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {RATINGS.map((k, i) => (
                  <label
                    key={k}
                    className={`relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-2 py-2 text-center text-sm font-medium ring-1 transition ${
                      rating === i ? "bg-brand-700 text-white ring-brand-700" : "bg-white text-slate-700 ring-slate-300 hover:ring-slate-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`${id}-rating`}
                      className="peer sr-only"
                      checked={rating === i}
                      onChange={() => {
                        setRating(i as 0 | 1 | 2);
                        edit();
                      }}
                    />
                    {t(k)}
                    <span aria-hidden className="pointer-events-none absolute -inset-px rounded-xl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600" />
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="space-y-1.5">
              <label htmlFor={`${id}-text`} className="block text-sm font-medium text-slate-900">
                {t("feedbackLabel")}
              </label>
              <textarea
                id={`${id}-text`}
                rows={4}
                maxLength={2000}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  edit();
                }}
                className="w-full rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-300 outline-none focus:ring-4 focus:ring-brand-600/15"
              />
              {FEEDBACK_URL && <p className="text-xs text-slate-500">{t("feedbackPrivacy")}</p>}
            </div>

            {status === "failed" && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-inset ring-red-200">
                {t("feedbackFailed")}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Button onClick={() => dialog.current?.close()} className="mr-auto">
                {t("close")}
              </Button>
              {(!FEEDBACK_URL || status === "failed") && (
                <Button variant={FEEDBACK_URL ? "secondary" : "primary"} onClick={copy} disabled={empty}>
                  {copied && <CheckIcon className="size-4" aria-hidden />}
                  {copied ? t("feedbackCopied") : t("feedbackCopy")}
                </Button>
              )}
              {FEEDBACK_URL && (
                <Button variant="primary" onClick={send} disabled={empty || status === "sending"}>
                  {status === "sending" ? t("feedbackSending") : t("feedbackSubmit")}
                </Button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
