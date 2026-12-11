import { useId, useRef, useState } from "react";
import { FEEDBACK_EMAIL, mailtoLink } from "../lib/feedback";
import { useI18n, type MessageKey } from "../lib/i18n";
import { Button, CheckIcon } from "./ui";

const RATINGS: MessageKey[] = ["rate1", "rate2", "rate3"];

/**
 * "Send feedback": a small dialog with a rating and a text box. It never includes the
 * person's answers, and the app itself sends nothing: the message goes by email, or is copied.
 */
export function FeedbackButton({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { t, lang } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [rating, setRating] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const body = [rating !== null ? `${t("feedbackRating")} ${t(RATINGS[rating]!)}` : "", text.trim(), "", `TaxMate LK · ${lang}`]
    .filter((line, i) => i > 0 || line)
    .join("\n");
  const empty = rating === null && text.trim() === "";

  const open = () => {
    setCopied(false);
    dialog.current?.showModal();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
    } catch {
      /* clipboard blocked: the text is still in the box to copy by hand */
    }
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
        <form method="dialog" className="space-y-5 p-6 sm:p-7" onSubmit={(e) => e.preventDefault()}>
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
                  <input type="radio" name={`${id}-rating`} className="peer sr-only" checked={rating === i} onChange={() => setRating(i)} />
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
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl bg-white px-3 py-2.5 ring-1 ring-slate-300 outline-none focus:ring-4 focus:ring-brand-600/15 focus:ring-offset-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button onClick={() => dialog.current?.close()} className="mr-auto">
              {t("close")}
            </Button>
            {FEEDBACK_EMAIL ? (
              <a
                href={empty ? undefined : mailtoLink(FEEDBACK_EMAIL, "TaxMate LK feedback", body)}
                aria-disabled={empty}
                className={`inline-flex min-h-11 items-center rounded-xl bg-gradient-to-b from-brand-600 to-brand-700 px-5 font-semibold text-white shadow-brand ${
                  empty ? "pointer-events-none opacity-50" : "hover:from-brand-700 hover:to-brand-800"
                }`}
              >
                {t("feedbackSend")}
              </a>
            ) : (
              <Button variant="primary" onClick={copy} disabled={empty}>
                {copied && <CheckIcon className="size-4" aria-hidden />}
                {copied ? t("feedbackCopied") : t("feedbackCopy")}
              </Button>
            )}
          </div>
          {FEEDBACK_EMAIL && <p className="text-right text-xs text-slate-500">{t("feedbackSendNote")}</p>}
        </form>
      </dialog>
    </>
  );
}
