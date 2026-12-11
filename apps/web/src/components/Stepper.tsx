import { useI18n, type MessageKey } from "../lib/i18n";
import { CheckIcon } from "./ui";

export type StepId = "about" | "income" | "salary" | "interest" | "result";
export const ALL_STEPS: StepId[] = ["about", "income", "salary", "interest", "result"];
const NAME: Record<StepId, MessageKey> = { about: "stepAbout", income: "stepIncome", salary: "stepSalary", interest: "stepInterest", result: "stepResult" };

type Status = "done" | "current" | "upcoming" | "skipped";

/**
 * Shows all five steps by name, always. A step that doesn't apply says "Skipped" instead of
 * disappearing, so the total never jumps while you answer. Finished steps can be clicked to go back and change an answer.
 */
export function Stepper({ current, applies, onJump }: { current: StepId; applies: (s: StepId) => boolean; onJump: (s: StepId) => void }) {
  const { t } = useI18n();
  const currentIndex = ALL_STEPS.indexOf(current);
  const status = (s: StepId, i: number): Status =>
    s === current ? "current" : !applies(s) ? "skipped" : i < currentIndex ? "done" : "upcoming";

  return (
    <nav aria-label={t("progressLabel")} className="print:hidden">
      {/* Small screens: one line of text and a segmented bar. */}
      <div className="sm:hidden">
        <p className="text-sm text-slate-600">
          {t("step", { n: currentIndex + 1, total: ALL_STEPS.length })} · <span className="font-medium text-slate-900">{t(NAME[current])}</span>
        </p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {ALL_STEPS.map((s, i) => {
            const st = status(s, i);
            return <div key={s} className={`h-1.5 flex-1 rounded-full ${st === "current" || st === "done" ? "bg-brand-700" : st === "skipped" ? "bg-slate-200" : "bg-slate-300"}`} />;
          })}
        </div>
      </div>

      {/* Larger screens: every step with its name. */}
      <ol className="hidden items-center gap-2 sm:flex">
        {ALL_STEPS.map((s, i) => {
          const st = status(s, i);
          const canJump = st === "done";
          const dot = (
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                st === "current"
                  ? "bg-brand-700 text-white"
                  : st === "done"
                    ? "bg-brand-100 text-brand-800"
                    : "border border-slate-300 bg-white text-slate-500"
              }`}
            >
              {st === "done" ? <CheckIcon className="size-4" /> : i + 1}
            </span>
          );
          const label = (
            <span className="min-w-0 text-left leading-tight">
              <span className={`block text-sm ${st === "current" ? "font-semibold text-slate-900" : st === "skipped" ? "text-slate-400" : "text-slate-700"}`}>{t(NAME[s])}</span>
              {st === "skipped" && <span className="block text-xs text-slate-400">{t("skipped")}</span>}
            </span>
          );
          return (
            <li key={s} className="flex min-w-0 flex-1 items-center gap-2" aria-current={st === "current" ? "step" : undefined}>
              {canJump ? (
                <button type="button" onClick={() => onJump(s)} className="flex min-w-0 items-center gap-2 rounded-md p-1 hover:bg-slate-100" title={t("editStep")}>
                  {dot}
                  {label}
                </button>
              ) : (
                <span className="flex min-w-0 items-center gap-2 p-1">
                  {dot}
                  {label}
                </span>
              )}
              {i < ALL_STEPS.length - 1 && <span aria-hidden className="h-px flex-1 bg-slate-200" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
