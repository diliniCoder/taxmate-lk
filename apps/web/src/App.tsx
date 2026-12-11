import { useMemo, useState } from "react";
import { calculate } from "@taxmate/tax-rules";
import Results from "./components/Results";
import { AboutStep, IncomeStep, InterestSolarStep, SalaryStep } from "./components/Steps";
import { emptyAnswers, toTaxInput, type Answers } from "./lib/answers";
import { useI18n } from "./lib/i18n";

type StepId = "about" | "income" | "salary" | "interest" | "result";

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [a, setA] = useState<Answers>(emptyAnswers);
  const [index, setIndex] = useState(0);
  const set = (patch: Partial<Answers>) => setA((prev) => ({ ...prev, ...patch }));

  // Only ask about the kinds of income the person said they have.
  const steps = useMemo<StepId[]>(
    () => ["about", "income", ...(a.hasPrimary || a.hasSecondary ? (["salary"] as const) : []), ...(a.hasInterest || a.hasSolar ? (["interest"] as const) : []), "result"],
    [a.hasPrimary, a.hasSecondary, a.hasInterest, a.hasSolar],
  );
  const step = steps[Math.min(index, steps.length - 1)]!;
  const input = toTaxInput(a);
  const result = useMemo(() => (input ? calculate(input) : null), [input && JSON.stringify(input)]); // eslint-disable-line react-hooks/exhaustive-deps
  const canContinue = step === "about" || step === "income" || input !== null;
  const go = (delta: number) => {
    setIndex((i) => Math.max(0, Math.min(steps.length - 1, i + delta)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <img src="/favicon.svg" alt="" className="size-9" />
          <div className="min-w-0">
            <p className="text-lg font-bold text-emerald-900">{t("appName")}</p>
            <p className="hidden text-sm text-slate-600 sm:block">{t("tagline")}</p>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "si" : "en")}
            className="ml-auto rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
            lang={lang === "en" ? "si" : "en"}
          >
            {t("language")}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <p className="flex items-center gap-2 rounded-lg bg-emerald-900 px-3 py-2 text-sm text-emerald-50 print:hidden">
          <span aria-hidden>🔒</span> {t("privacy")}
        </p>

        <div className="print:hidden">
          <p className="text-sm text-slate-600">{t("step", { n: index + 1, total: steps.length })}</p>
          <div className="mt-1 h-1.5 rounded-full bg-slate-200" aria-hidden>
            <div className="h-1.5 rounded-full bg-emerald-700 transition-all" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 sm:p-6 print:border-0 print:p-0">
          {step === "about" && <AboutStep a={a} set={set} />}
          {step === "income" && <IncomeStep a={a} set={set} />}
          {step === "salary" && <SalaryStep a={a} set={set} />}
          {step === "interest" && <InterestSolarStep a={a} set={set} />}
          {step === "result" && result && <Results r={result} senior={a.senior} />}
        </div>

        <nav className="flex flex-wrap gap-3 print:hidden">
          {index > 0 && (
            <button type="button" onClick={() => go(-1)} className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium hover:bg-slate-50">
              {t("back")}
            </button>
          )}
          {step !== "result" ? (
            <button
              type="button"
              onClick={() => go(1)}
              disabled={!canContinue}
              className="ml-auto rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
            >
              {t("next")}
            </button>
          ) : (
            <>
              <button type="button" onClick={() => window.print()} className="ml-auto rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900">
                {t("print")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setA(emptyAnswers());
                  setIndex(0);
                }}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium hover:bg-slate-50"
              >
                {t("startOver")}
              </button>
            </>
          )}
        </nav>

        <p className="border-t border-slate-200 pt-4 text-xs text-slate-600">{t("disclaimer")}</p>
      </main>
    </div>
  );
}
