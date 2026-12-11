import { useI18n } from "../lib/i18n";
import { ArrowRightIcon, Button, ClockIcon, FileIcon, LockIcon } from "./ui";

/**
 * The first screen. It says what TaxMate answers, how long it takes and what to keep ready,
 * and offers one action. People decide whether to trust a tool before they answer its questions.
 */
export default function Welcome({ onStart }: { onStart: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-2xl py-6 sm:py-12">
      <p className="text-sm font-semibold tracking-wide text-brand-700 uppercase">{t("welcomeEyebrow")}</p>
      <h1 className="mt-3 text-title font-semibold tracking-tight text-slate-900 sm:text-display">{t("welcomeTitle")}</h1>
      <p className="mt-4 text-lg text-slate-600">{t("welcomeLead")}</p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <Button variant="primary" onClick={onStart} className="px-7 text-lg">
          {t("start")}
          <ArrowRightIcon className="size-5" aria-hidden />
        </Button>
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <ClockIcon className="size-4" aria-hidden />
          {t("welcomeTime")}
        </p>
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900">
          <FileIcon className="size-5 text-brand-700" aria-hidden />
          {t("welcomeNeedTitle")}
        </h2>
        <ul className="mt-3 space-y-2 text-slate-700">
          {(["welcomeNeed1", "welcomeNeed2", "welcomeNeed3"] as const).map((k) => (
            <li key={k} className="flex gap-3">
              <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-slate-400" />
              {t(k)}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 space-y-2 text-sm text-slate-600">
        <p className="flex gap-2">
          <LockIcon className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden />
          {t("privacy")}
        </p>
        <p className="pl-6">{t("welcomeCovers")}</p>
      </div>
    </div>
  );
}
