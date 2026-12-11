import type { SVGProps, ReactNode } from "react";
import { useI18n, type MessageKey } from "../lib/i18n";
import { ArrowRightIcon, Button, Card, CardTitle, CheckIcon, ClockIcon, FileIcon, ShieldIcon } from "./ui";

/**
 * The first screen, in two parts. The hero (on the dark band) says what TaxMate answers,
 * shows how it works and offers one action. Below it, what to keep ready and how privacy works.
 * People decide whether to trust a tool before they answer its questions.
 */
export function WelcomeHero({ onStart }: { onStart: () => void }) {
  const { t } = useI18n();
  const trust: MessageKey[] = ["trustFree", "trustNoSignup", "trustPrivate", "trustSources"];
  const how: [MessageKey, MessageKey][] = [
    ["how1Title", "how1Text"],
    ["how2Title", "how2Text"],
    ["how3Title", "how3Text"],
  ];
  return (
    <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-14 sm:pt-10 sm:pb-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-brand-100 ring-1 ring-white/15">
          <span aria-hidden className="size-1.5 rounded-full bg-gold-400" />
          {t("welcomeEyebrow")}
        </p>
        <h1 className="mt-5 text-display font-bold tracking-tight text-balance text-white sm:text-hero">{t("welcomeTitle")}</h1>
        <p className="mt-5 max-w-xl text-lg text-pretty text-brand-100/85">{t("welcomeLead")}</p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Button variant="gold" onClick={onStart} className="min-h-13 px-8 text-lg">
            {t("start")}
            <ArrowRightIcon className="size-5" aria-hidden />
          </Button>
          <p className="flex items-center gap-2 text-sm text-brand-100/80">
            <ClockIcon className="size-4" aria-hidden />
            {t("welcomeTime")}
          </p>
        </div>

        <ul className="mt-9 grid gap-x-6 gap-y-2.5 text-sm text-brand-50/90 sm:grid-cols-2">
          {trust.map((k) => (
            <li key={k} className="flex items-center gap-2.5">
              <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-400/20 text-brand-200 ring-1 ring-brand-300/30">
                <CheckIcon className="size-3" />
              </span>
              {t(k)}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur-sm sm:p-8">
        <h2 className="text-sm font-semibold tracking-wider text-gold-300 uppercase">{t("howTitle")}</h2>
        <ol className="mt-6 space-y-0">
          {how.map(([title, text], i) => (
            <li key={title} className="relative flex gap-4 pb-7 last:pb-0">
              {i < how.length - 1 && <span aria-hidden className="absolute top-11 bottom-1 left-[1.1875rem] w-px bg-gradient-to-b from-white/25 to-white/5" />}
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-b from-gold-300 to-gold-400 text-base font-bold text-brand-950 shadow-glow">
                {i + 1}
              </span>
              <div className="pt-1.5">
                <p className="font-semibold text-white">{t(title)}</p>
                <p className="mt-1 text-sm text-brand-100/80">{t(text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function WelcomeDetails() {
  const { t } = useI18n();
  return (
    <div className="grid gap-5 pt-10 sm:pt-12 md:grid-cols-[1.4fr_1fr]">
      <Card>
        <CardTitle icon={FileIcon}>{t("welcomeNeedTitle")}</CardTitle>
        <ul className="mt-5 space-y-3 text-slate-700">
          {(["welcomeNeed1", "welcomeNeed2", "welcomeNeed3"] as const).map((k) => (
            <li key={k} className="flex gap-3">
              <Dot icon={CheckIcon} />
              {t(k)}
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <CardTitle icon={ShieldIcon}>{t("trustPrivate")}</CardTitle>
        <p className="mt-5 text-slate-700">{t("privacy")}</p>
        <p className="mt-3 text-sm text-slate-500">{t("welcomeCovers")}</p>
      </Card>
    </div>
  );
}

function Dot({ icon: Icon }: { icon: (p: SVGProps<SVGSVGElement>) => ReactNode }) {
  return (
    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-200">
      <Icon className="size-3.5" />
    </span>
  );
}
