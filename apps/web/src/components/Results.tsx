import type { TaxResult } from "@taxmate/tax-rules";
import { formatDate, lkr, percent } from "../lib/format";
import { useI18n, type MessageKey } from "../lib/i18n";
import { Callout, Card, CheckCircleIcon, ChevronIcon, InfoIcon } from "./ui";

const DECISION_TEXT = { required: "decisionRequired", notRequired: "decisionNotRequired", recommended: "decisionRecommended" } as const;

/**
 * Results, in the order people need them: the answer, what to do next, then the working.
 * Colour follows meaning: needing to file is information, not a warning. Amber is kept for
 * things to check, and red for a missed deadline.
 */
export default function Results({ r, senior, today = new Date() }: { r: TaxResult; senior: boolean; today?: Date }) {
  const { t, lang } = useI18n();
  const deadlinePassed = new Date(r.rules.filingDeadline + "T23:59:59+05:30") < today;
  const pays = r.balance > 0;
  const refund = r.balance < 0;
  const mustAct = r.filing.decision !== "notRequired";
  const deadlineText = t(r.rules.deadlineExpected ? "deadlineExpected" : "deadline", { date: formatDate(r.rules.filingDeadline, lang) });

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

  const documents: MessageKey[] = ["docTin", ...(r.employmentIncome > 0 ? (["docApit"] as const) : []), ...(r.interestIncome > 0 ? (["docAit"] as const) : []), ...(r.solarRelief > 0 ? (["docSolar"] as const) : [])];

  return (
    <div className="space-y-6">
      <h1 className="text-title font-semibold tracking-tight text-slate-900">{t("rTitle")}</h1>

      {/* 1. The answer: decision, amount and deadline together. */}
      <Card className="p-0 sm:p-0">
        <div className="grid gap-0 sm:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3 p-5 sm:p-6" data-testid="decision">
            <div className="flex items-start gap-3">
              {mustAct ? (
                <InfoIcon className="mt-1 size-6 shrink-0 text-sky-700" aria-hidden />
              ) : (
                <CheckCircleIcon className="mt-1 size-6 shrink-0 text-brand-700" aria-hidden />
              )}
              <p className="text-xl font-semibold text-slate-900">{t(DECISION_TEXT[r.filing.decision])}</p>
            </div>
            <ul className="space-y-1 pl-9 text-sm text-slate-600">
              {r.filing.reasons.map((k) => (
                <li key={k}>{t(`reason_${k}` as MessageKey)}</li>
              ))}
            </ul>
            {mustAct && <p className="pl-9 font-medium text-slate-900">{deadlineText}</p>}
          </div>
          <div className="flex flex-col justify-center border-t border-slate-200 bg-slate-50 p-5 sm:rounded-r-xl sm:border-t-0 sm:border-l sm:p-6">
            <p className="text-sm text-slate-600">{t(pays ? "payTitle" : refund ? "refundTitle" : "settledTitle")}</p>
            <p className={`mt-1 text-display font-semibold tabular-nums ${refund ? "text-brand-800" : "text-slate-900"}`} data-testid="balance">
              {lkr(Math.abs(r.balance))}
            </p>
          </div>
        </div>
      </Card>

      {mustAct && deadlinePassed && (
        <Callout tone="danger" role="alert">
          <p className="font-medium">{t("deadlinePassed")}</p>
        </Callout>
      )}
      {!r.inScope && (
        <Callout tone="warning" role="alert" title={t("outOfScopeTitle")}>
          <p>{t("outOfScopeText", { items: r.outOfScope.map((k) => t(k as MessageKey).toLowerCase()).join(", ") })}</p>
        </Callout>
      )}
      {r.warnings.length > 0 && (
        <Callout tone="warning" title={t("warningsTitle")}>
          <ul className="list-disc space-y-1 pl-5">
            {r.warnings.map((w) => (
              <li key={w}>{t(`warn_${w}` as MessageKey, { amount: lkr(r.expectedPrimaryApit ?? 0) })}</li>
            ))}
          </ul>
        </Callout>
      )}

      {/* 2. What to do next, as numbered steps. */}
      <Card>
        <h2 className="text-xl font-semibold text-slate-900">{t(mustAct ? "nextStepsTitle" : "keepRecordsTitle")}</h2>
        {mustAct ? (
          <ol className="mt-4 space-y-4">
            {[
              t(r.returnType === "simplified" ? "returnSimplified" : "returnStandard"),
              `${t("documentsTitle")}: ${documents.map((d) => t(d)).join("; ")}.`,
              t("nextUseSheet"),
              ...(senior ? [t("seniorManual")] : []),
            ].map((text, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-800">{i + 1}</span>
                <span className="pt-0.5 text-slate-700">{text}</span>
              </li>
            ))}
          </ol>
        ) : (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
            {documents.map((d) => (
              <li key={d}>{t(d)}</li>
            ))}
          </ul>
        )}
      </Card>

      {/* 3. The working, for people who want to check it. */}
      <Card>
        <h2 className="text-xl font-semibold text-slate-900">{t("summary")}</h2>
        <dl className="mt-4 space-y-2 text-sm">
          {summaryRows.map(([label, amount, kind]) => (
            <div key={label} className={`flex justify-between gap-3 ${kind === "total" ? "border-t border-slate-200 pt-2 font-semibold text-slate-900" : "text-slate-700"}`}>
              <dt>{label}</dt>
              <dd className="whitespace-nowrap tabular-nums">
                {kind === "minus" && amount > 0 ? "− " : ""}
                {lkr(amount)}
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t-2 border-slate-300 pt-2 text-base font-semibold text-slate-900">
            <dt>{t(refund ? "balanceRefund" : "balancePay")}</dt>
            <dd className="tabular-nums">{lkr(Math.abs(r.balance))}</dd>
          </div>
        </dl>

        {r.taxableIncome > 0 && (
          <details className="group mt-5 border-t border-slate-200 pt-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-brand-800 [&::-webkit-details-marker]:hidden">
              <ChevronIcon className="size-4 transition-transform group-open:rotate-90" aria-hidden />
              {t("bandsTitle")}
            </summary>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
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
          </details>
        )}
      </Card>

      <Card data-testid="filing-sheet">
        <h2 className="text-xl font-semibold text-slate-900">{t("sheetTitle")}</h2>
        <p className="mt-1 text-sm text-slate-600">{t("sheetHelp", { year: r.rules.year })}</p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2 font-medium">{t("cage")}</th>
                <th className="px-3 py-2 font-medium">{t("item")}</th>
                <th className="px-3 py-2 font-medium">{t("schedule")}</th>
                <th className="px-3 py-2 text-right font-medium">{t("amount")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {r.lines.map((l) => (
                <tr key={l.cage}>
                  <td className="px-3 py-2 font-mono font-semibold">{l.cage}</td>
                  <td className="px-3 py-2">{t(`line_${l.key}` as MessageKey)}</td>
                  <td className="px-3 py-2 text-slate-600">{l.schedule}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{lkr(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">{t("cageHelp")}</p>
      </Card>

      <div className="text-sm text-slate-600">
        <h2 className="font-semibold text-slate-900">{t("sourcesTitle")}</h2>
        <ul className="mt-1 space-y-1">
          {r.rules.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-brand-800 underline underline-offset-2 hover:text-brand-950">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
