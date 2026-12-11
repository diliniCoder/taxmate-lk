import type { TaxResult } from "@taxmate/tax-rules";
import { formatDate, lkr, percent } from "../lib/format";
import { useI18n, type MessageKey } from "../lib/i18n";

const DECISION_STYLE = {
  required: "border-amber-300 bg-amber-50 text-amber-950",
  notRequired: "border-emerald-300 bg-emerald-50 text-emerald-950",
  recommended: "border-sky-300 bg-sky-50 text-sky-950",
} as const;
const DECISION_TEXT = { required: "decisionRequired", notRequired: "decisionNotRequired", recommended: "decisionRecommended" } as const;

export default function Results({ r, senior, today = new Date() }: { r: TaxResult; senior: boolean; today?: Date }) {
  const { t, lang } = useI18n();
  const deadlinePassed = new Date(r.rules.filingDeadline + "T23:59:59+05:30") < today;
  const pays = r.balance > 0;
  const refund = r.balance < 0;

  const summaryRows: [string, number, "plus" | "minus" | "total"][] = [
    ...(r.employmentIncome > 0 ? [[t("employmentIncome"), r.employmentIncome, "plus"] as [string, number, "plus"]] : []),
    ...(r.interestIncome > 0 ? [[t("interestIncome"), r.interestIncome, "plus"] as [string, number, "plus"]] : []),
    [t("assessableIncome"), r.assessableIncome, "total"],
    [t("personalRelief"), r.personalRelief, "minus"],
    ...(r.solarRelief > 0 ? [[t("solarRelief"), r.solarRelief, "minus"] as [string, number, "minus"]] : []),
    [t("taxableIncome"), r.taxableIncome, "total"],
    [t("incomeTax"), r.incomeTax, "total"],
    ...(r.apitCredit > 0 ? [[t("apitCredit"), r.apitCredit, "minus"] as [string, number, "minus"]] : []),
    ...(r.aitCredit > 0 ? [[t("aitCredit"), r.aitCredit, "minus"] as [string, number, "minus"]] : []),
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-900">{t("rTitle")}</h2>

      <section className={`rounded-xl border p-4 ${DECISION_STYLE[r.filing.decision]}`} data-testid="decision">
        <p className="text-lg font-semibold">{t(DECISION_TEXT[r.filing.decision])}</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {r.filing.reasons.map((k) => (
            <li key={k}>{t(`reason_${k}` as MessageKey)}</li>
          ))}
        </ul>
        {r.filing.decision !== "notRequired" && (
          <div className="mt-3 space-y-1 text-sm">
            <p>{t(r.returnType === "simplified" ? "returnSimplified" : "returnStandard")}</p>
            <p className="font-medium">
              {t(r.rules.deadlineExpected ? "deadlineExpected" : "deadline", { date: formatDate(r.rules.filingDeadline, lang) })}
            </p>
            {deadlinePassed && <p className="font-medium text-red-800">{t("deadlinePassed")}</p>}
            {senior && <p>{t("seniorManual")}</p>}
          </div>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
          <p className="text-sm text-slate-600">{t(pays ? "payTitle" : refund ? "refundTitle" : "settledTitle")}</p>
          <p className={`mt-1 text-4xl font-bold tabular-nums ${pays ? "text-amber-800" : refund ? "text-emerald-800" : "text-slate-900"}`} data-testid="balance">
            {lkr(Math.abs(r.balance))}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-2 font-semibold text-slate-900">{t("summary")}</h3>
          <dl className="space-y-1 text-sm">
            {summaryRows.map(([label, amount, kind]) => (
              <div key={label} className={`flex justify-between gap-3 ${kind === "total" ? "border-t border-slate-200 pt-1 font-semibold" : ""}`}>
                <dt>{label}</dt>
                <dd className="whitespace-nowrap tabular-nums">{kind === "minus" && amount > 0 ? "− " : ""}{lkr(amount)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 border-t-2 border-slate-300 pt-1 text-base font-bold">
              <dt>{t(refund ? "balanceRefund" : "balancePay")}</dt>
              <dd className="tabular-nums">{lkr(Math.abs(r.balance))}</dd>
            </div>
          </dl>
        </div>
      </section>

      {r.taxableIncome > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-2 font-semibold text-slate-900">{t("bandsTitle")}</h3>
          <ul className="space-y-1 text-sm">
            {r.bands.map((b) => (
              <li key={b.from} className="flex justify-between gap-3">
                <span>
                  {b.to === Infinity
                    ? t("bandRowLast", { rate: percent(b.rate), from: lkr(b.from) })
                    : t("bandRow", { rate: percent(b.rate), from: lkr(b.from), to: lkr(b.to) })}
                  <span className="text-slate-500"> · {lkr(b.taxed)}</span>
                </span>
                <span className="tabular-nums">{lkr(b.tax)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(r.warnings.length > 0 || !r.inScope) && (
        <section className="space-y-3">
          {!r.inScope && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
              <p className="font-semibold">{t("outOfScopeTitle")}</p>
              <p className="text-sm">{t("outOfScopeText", { items: r.outOfScope.map((k) => t(k as MessageKey).toLowerCase()).join(", ") })}</p>
            </div>
          )}
          {r.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
              <p className="font-semibold">{t("warningsTitle")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {r.warnings.map((w) => (
                  <li key={w}>{t(`warn_${w}` as MessageKey, { amount: lkr(r.expectedPrimaryApit ?? 0) })}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4" data-testid="filing-sheet">
        <h3 className="font-semibold text-slate-900">{t("sheetTitle")}</h3>
        <p className="mb-3 text-sm text-slate-600">{t("sheetHelp", { year: r.rules.year })}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-2 py-1.5 font-medium">{t("cage")}</th>
                <th className="px-2 py-1.5 font-medium">{t("item")}</th>
                <th className="px-2 py-1.5 font-medium">{t("schedule")}</th>
                <th className="px-2 py-1.5 text-right font-medium">{t("amount")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {r.lines.map((l) => (
                <tr key={l.cage}>
                  <td className="px-2 py-1.5 font-mono font-semibold">{l.cage}</td>
                  <td className="px-2 py-1.5">{t(`line_${l.key}` as MessageKey)}</td>
                  <td className="px-2 py-1.5 text-slate-600">{l.schedule}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">{lkr(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
          <h3 className="mb-1 font-semibold text-slate-900">{t("documentsTitle")}</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>{t("docTin")}</li>
            {r.employmentIncome > 0 && <li>{t("docApit")}</li>}
            {r.interestIncome > 0 && <li>{t("docAit")}</li>}
            {r.solarRelief > 0 && <li>{t("docSolar")}</li>}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
          <h3 className="mb-1 font-semibold text-slate-900">{t("sourcesTitle")}</h3>
          <ul className="list-disc space-y-1 pl-5">
            {r.rules.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-emerald-800 underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
