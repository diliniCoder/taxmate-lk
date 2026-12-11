import { useMemo, useState } from "react";
import { calculate } from "@taxmate/tax-rules";
import Results from "./components/Results";
import { AboutStep, IncomeStep, InterestSolarStep, SalaryStep } from "./components/Steps";
import { ALL_STEPS, Stepper, type StepId } from "./components/Stepper";
import { ArrowLeftIcon, ArrowRightIcon, Button, LockIcon, PrinterIcon } from "./components/ui";
import Welcome from "./components/Welcome";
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

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => setStarted(false)} className="flex items-center gap-2.5 rounded-md" aria-label={t("appName")}>
            <img src="/favicon.svg" alt="" className="size-8" />
            <span className="text-lg font-semibold tracking-tight text-slate-900">{t("appName")}</span>
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "si" : "en")}
            className="ml-auto min-h-10 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            lang={lang === "en" ? "si" : "en"}
          >
            {t("language")}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10">
        {!started ? (
          <Welcome onStart={() => { setStarted(true); show("about"); }} />
        ) : (
          <div className="space-y-6 pt-6 sm:pt-8">
            <Stepper current={step} applies={applies} onJump={show} />

            {step === "result" ? (
              result && <Results r={result} senior={a.senior} />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
                {step === "about" && <AboutStep a={a} set={set} />}
                {step === "income" && <IncomeStep a={a} set={set} />}
                {step === "salary" && <SalaryStep a={a} set={set} />}
                {step === "interest" && <InterestSolarStep a={a} set={set} />}
              </div>
            )}

            {/* Actions. On phones this bar sticks to the bottom so Next is always in reach. */}
            <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0 print:hidden">
              <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
                <Button onClick={() => go(-1)}>
                  <ArrowLeftIcon className="size-4" aria-hidden />
                  {t("back")}
                </Button>
                {step !== "result" ? (
                  <>
                    {!canContinue && <p className="order-last w-full text-sm text-red-700 sm:order-none sm:ml-auto sm:w-auto">{t("blockedHint")}</p>}
                    <Button variant="primary" onClick={() => go(1)} disabled={!canContinue} className="ml-auto sm:ml-0">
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
        <div className={`mx-auto max-w-3xl space-y-2 px-4 py-5 text-xs text-slate-500 sm:pb-5 ${started ? "pb-24" : ""}`}>
          {started && (
            <p className="flex items-center gap-1.5 print:hidden">
              <LockIcon className="size-3.5" aria-hidden />
              {t("privacy")}
            </p>
          )}
          <p>{t("disclaimer")}</p>
        </div>
      </footer>
    </div>
  );
}
