import { useMemo, useState } from "react";
import { calculate } from "@taxmate/tax-rules";
import Results from "./components/Results";
import { AboutStep, IncomeStep, InterestSolarStep, SalaryStep } from "./components/Steps";
import { ALL_STEPS, Stepper, type StepId } from "./components/Stepper";
import { FeedbackButton } from "./components/Feedback";
import { ArrowLeftIcon, ArrowRightIcon, Button, GlobeIcon, LockIcon, Logo, PrinterIcon } from "./components/ui";
import { WelcomeDetails, WelcomeHero } from "./components/Welcome";
import { emptyAnswers, toTaxInput, type Answers } from "./lib/answers";
import { useI18n } from "./lib/i18n";

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [a, setA] = useState<Answers>(emptyAnswers);
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState<StepId>("about");
  const [confirmReset, setConfirmReset] = useState(false);
  const set = (patch: Partial<Answers>) => setA((prev) => ({ ...prev, ...patch }));

  // Only ask about the kinds of income the person said they have. Other steps stay in the
  // progress bar as "Skipped", so the total never changes.
  const applies = (s: StepId) =>
    s === "salary" ? a.hasPrimary || a.hasSecondary : s === "interest" ? a.hasInterest || a.hasSolar : true;

  const input = toTaxInput(a);
  const result = useMemo(() => (input ? calculate(input) : null), [input && JSON.stringify(input)]); // eslint-disable-line react-hooks/exhaustive-deps
  const canContinue = step === "about" || step === "income" || input !== null;

  const show = (s: StepId) => {
    setStep(s);
    setConfirmReset(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const go = (delta: 1 | -1) => {
    let i = ALL_STEPS.indexOf(step) + delta;
    while (i > 0 && i < ALL_STEPS.length - 1 && !applies(ALL_STEPS[i]!)) i += delta;
    if (i < 0) {
      setStarted(false);
      return;
    }
    show(ALL_STEPS[Math.min(i, ALL_STEPS.length - 1)]!);
  };
  const startOver = () => {
    setA(emptyAnswers());
    setConfirmReset(false);
    setStep("about");
    setStarted(false);
    window.scrollTo({ top: 0 });
  };

  const begin = () => {
    setStarted(true);
    show("about");
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* The dark band: header, then either the welcome hero or the progress steps. */}
      <div className="hero-surface relative overflow-hidden">
        <div aria-hidden className="hero-dots absolute inset-0" />
        <header className="relative print:hidden">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4">
            <button type="button" onClick={() => setStarted(false)} className="flex items-center gap-3 rounded-xl p-1" aria-label={t("appName")}>
              <Logo className="size-9 drop-shadow" />
              <span className="text-lg font-bold tracking-tight text-white">{t("appName")}</span>
            </button>
            <FeedbackButton className="ml-auto hidden sm:block" />
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "si" : "en")}
              className="ml-auto flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/15 sm:ml-0"
              lang={lang === "en" ? "si" : "en"}
            >
              <GlobeIcon className="size-4 text-brand-200" aria-hidden />
              {t("language")}
            </button>
          </div>
        </header>
        {!started ? (
          <WelcomeHero onStart={begin} />
        ) : (
          <div className="relative mx-auto max-w-4xl px-4 pt-4 pb-24 sm:pt-6 sm:pb-28 print:hidden">
            <Stepper current={step} applies={applies} onJump={show} />
          </div>
        )}
      </div>

      <main className={`relative mx-auto w-full flex-1 px-4 pb-12 ${started ? "-mt-16 max-w-4xl sm:-mt-20 print:mt-0" : "max-w-6xl"}`}>
        {!started ? (
          <WelcomeDetails />
        ) : (
          <div className="space-y-6">
            {step === "result" ? (
              result && <Results r={result} senior={a.senior} />
            ) : (
              <div className="rounded-3xl bg-white p-6 shadow-float ring-1 ring-slate-900/5 sm:p-10">
                {step === "about" && <AboutStep a={a} set={set} />}
                {step === "income" && <IncomeStep a={a} set={set} />}
                {step === "salary" && <SalaryStep a={a} set={set} />}
                {step === "interest" && <InterestSolarStep a={a} set={set} />}
              </div>
            )}

            {/* Actions. On phones this bar sticks to the bottom so Next is always in reach. */}
            <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200/80 bg-white/90 px-4 py-3 shadow-[0_-12px_32px_-16px_rgb(6_39_35/0.25)] backdrop-blur-md sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none print:hidden">
              <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
                <Button onClick={() => go(-1)}>
                  <ArrowLeftIcon className="size-4" aria-hidden />
                  {t("back")}
                </Button>
                {step !== "result" ? (
                  <>
                    {!canContinue && <p className="order-last w-full text-sm text-red-700 sm:order-none sm:ml-auto sm:w-auto">{t("blockedHint")}</p>}
                    <Button variant="primary" onClick={() => go(1)} disabled={!canContinue} className="ml-auto px-7 sm:ml-0">
                      {t("next")}
                      <ArrowRightIcon className="size-4" aria-hidden />
                    </Button>
                  </>
                ) : confirmReset ? (
                  <div className="ml-auto flex flex-wrap items-center gap-2" role="group" aria-label={t("confirmStartOver")}>
                    <span className="text-sm text-slate-700">{t("confirmStartOver")}</span>
                    <Button onClick={() => setConfirmReset(false)}>{t("cancel")}</Button>
                    <Button onClick={startOver} className="border-red-300 text-red-800 hover:bg-red-50">
                      {t("confirmClear")}
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button variant="quiet" onClick={() => setConfirmReset(true)} className="ml-auto">
                      {t("startOver")}
                    </Button>
                    <Button variant="primary" onClick={() => window.print()}>
                      <PrinterIcon className="size-4" aria-hidden />
                      {t("print")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white print:border-0">
        <div className={`mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500 sm:pb-6 ${started ? "pb-24" : ""}`}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <Logo className="size-6" />
              {t("appName")}
            </span>
            <span className="flex items-center gap-1.5 print:hidden">
              <LockIcon className="size-3.5" aria-hidden />
              {t("privacy")}
            </span>
            <FeedbackButton tone="light" className="ml-auto px-0 print:hidden" />
          </div>
          <p className="mt-3">{t("disclaimer")}</p>
        </div>
      </footer>
    </div>
  );
}
