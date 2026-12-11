import { useI18n, type MessageKey } from "../lib/i18n";
import { CheckIcon } from "./ui";

export type StepId = "about" | "income" | "salary" | "interest" | "result";
export const ALL_STEPS: StepId[] = ["about", "income", "salary", "interest", "result"];
const NAME: Record<StepId, MessageKey> = { about: "stepAbout", income: "stepIncome", salary: "stepSalary", interest: "stepInterest", result: "stepResult" };

type Status = "done" | "current" | "upcoming" | "skipped";

/**
 * Shows all five steps by name, always, on the dark band at the top. A step that doesn't
 * apply says "Skipped" instead of disappearing, so the total never jumps while you answer.
 * Finished steps can be clicked to go back and change an answer.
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
        <p className="text-sm text-brand-100/80">
          {t("step", { n: currentIndex + 1, total: ALL_STEPS.length })} · <span className="font-semibold text-white">{t(NAME[current])}</span>
        </p>
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {ALL_STEPS.map((s, i) => {
            const st = status(s, i);
            return (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full ${st === "current" ? "bg-gold-400" : st === "done" ? "bg-brand-300" : st === "skipped" ? "bg-white/10" : "bg-white/20"}`}
              />
            );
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
              className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold transition ${
                st === "current"
                  ? "bg-gradient-to-b from-gold-300 to-gold-400 text-brand-950 shadow-glow ring-4 ring-gold-400/20"
                  : st === "done"
                    ? "bg-brand-400/25 text-brand-100 ring-1 ring-brand-300/40"
                    : st === "skipped"
                      ? "border border-dashed border-white/25 text-white/35"
                      : "text-white/70 ring-1 ring-white/25"
              }`}
            >
              {st === "done" ? <CheckIcon className="size-4" /> : i + 1}
            </span>
          );
          const label = (
            <span className="min-w-0 text-left leading-tight">
              <span className={`block text-sm ${st === "current" ? "font-semibold text-white" : st === "skipped" ? "text-white/40" : st === "done" ? "text-brand-100" : "text-white/70"}`}>
                {t(NAME[s])}
              </span>
              {st === "skipped" && <span className="block text-xs text-white/40">{t("skipped")}</span>}
            </span>
          );
          return (
            <li key={s} className="flex min-w-0 flex-1 items-center gap-2" aria-current={st === "current" ? "step" : undefined}>
              {canJump ? (
                <button type="button" onClick={() => onJump(s)} className="flex min-w-0 items-center gap-2.5 rounded-xl p-1 pr-2 hover:bg-white/10" title={t("editStep")}>
                  {dot}
                  {label}
                </button>
              ) : (
                <span className="flex min-w-0 items-center gap-2.5 p-1">
                  {dot}
                  {label}
                </span>
              )}
              {i < ALL_STEPS.length - 1 && <span aria-hidden className={`h-px flex-1 ${i < currentIndex ? "bg-brand-300/60" : "bg-white/15"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
