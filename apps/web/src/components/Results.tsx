import type { TaxResult } from "@taxmate/tax-rules";
import { formatDate, lkr, percent } from "../lib/format";
import { useI18n, type MessageKey } from "../lib/i18n";
import { CalendarIcon, Callout, Card, CardTitle, ChartIcon, CheckCircleIcon, FileIcon, InfoIcon, ListIcon } from "./ui";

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

  const deducted = r.apitCredit + r.aitCredit;
  const effective = r.assessableIncome > 0 ? r.incomeTax / r.assessableIncome : 0;
  const stats: { label: string; value: string; testid?: string }[] = [
    { label: t("taxableIncome"), value: lkr(r.taxableIncome) },
    { label: t("incomeTax"), value: lkr(r.incomeTax) },
    { label: t("alreadyPaid"), value: lkr(deducted) },
    { label: t("effectiveRate"), value: `${(effective * 100).toFixed(1)}%` },
  ];
  const usedBands = r.bands.filter((b) => b.taxed > 0);
  const topRate = Math.max(...usedBands.map((b) => b.rate), 0.0001);

  const documents: MessageKey[] = ["docTin", ...(r.employmentIncome > 0 ? (["docApit"] as const) : []), ...(r.interestIncome > 0 ? (["docAit"] as const) : []), ...(r.solarRelief > 0 ? (["docSolar"] as const) : [])];

  return (
    <div className="space-y-6">
      {/* 1. The answer: decision, amount and deadline together, on the dark result card. */}
      <section className="result-surface relative overflow-hidden rounded-3xl text-white shadow-float ring-1 ring-white/10 print:ring-slate-300">
        <div aria-hidden className="hero-dots absolute inset-0" />
        <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[1.35fr_1fr] md:items-center">
          <div className="space-y-4" data-testid="decision">
            <h1 className="text-sm font-semibold tracking-wider text-gold-300 uppercase">{t("rTitle")}</h1>
            <div className="flex items-start gap-3">
              <span aria-hidden className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                {mustAct ? <InfoIcon className="size-5 text-brand-100" /> : <CheckCircleIcon className="size-5 text-brand-200" />}
              </span>
              <p className="text-2xl font-bold tracking-tight text-balance sm:text-title">{t(DECISION_TEXT[r.filing.decision])}</p>
            </div>
            <ul className="space-y-1 text-sm text-brand-100/85">
              {r.filing.reasons.map((k) => (
                <li key={k}>{t(`reason_${k}` as MessageKey)}</li>
              ))}
            </ul>
            {mustAct && (
              <p className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 px-3.5 py-1.5 text-sm font-semibold text-gold-200 ring-1 ring-gold-300/30">
                <CalendarIcon className="size-4" aria-hidden />
                {deadlineText}
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10 sm:p-6">
            <p className="text-sm text-brand-100/85">{t(pays ? "payTitle" : refund ? "refundTitle" : "settledTitle")}</p>
            <p className={`mt-1 text-display font-bold tracking-tight tabular-nums sm:text-hero ${refund ? "text-brand-200" : "text-white"}`} data-testid="balance">
              {lkr(Math.abs(r.balance))}
            </p>
            <p className="mt-3 border-t border-white/10 pt-3 text-xs text-brand-100/75">
              {t("effectiveRate")}: {(effective * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </section>

      {/* Key figures at a glance. */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map((st) => (
          <div key={st.label} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-900/5 sm:p-5 print:shadow-none">
            <dt className="text-xs font-medium text-slate-500 sm:text-sm">{st.label}</dt>
            <dd className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums sm:text-xl">{st.value}</dd>
          </div>
        ))}
      </dl>

      {mustAct && deadlinePassed && (
        <Callout tone="info">
          <p>{t("deadlinePassed", { date: formatDate(r.rules.filingDeadline, lang) })}</p>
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
        <CardTitle icon={ListIcon}>{t(mustAct ? "nextStepsTitle" : "keepRecordsTitle")}</CardTitle>
        {mustAct ? (
          <ol className="mt-6">
            {[
              t(r.returnType === "simplified" ? "returnSimplified" : "returnStandard"),
              `${t("documentsTitle")}: ${documents.map((d) => t(d)).join("; ")}.`,
              t("nextUseSheet"),
              ...(senior ? [t("seniorManual")] : []),
            ].map((text, i, all) => (
              <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                {i < all.length - 1 && <span aria-hidden className="absolute top-9 bottom-1 left-4 w-px bg-brand-100" />}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-b from-brand-600 to-brand-700 text-sm font-bold text-white shadow-brand">{i + 1}</span>
                <span className="pt-1 text-slate-700">{text}</span>
              </li>
            ))}
          </ol>
        ) : (
          <ul className="mt-5 list-disc space-y-1 pl-5 text-slate-700">
            {documents.map((d) => (
              <li key={d}>{t(d)}</li>
            ))}
          </ul>
        )}
      </Card>

      {/* 3. The working, for people who want to check it. */}
      <Card>
        <CardTitle icon={ChartIcon}>{t("summary")}</CardTitle>
        <div className={`mt-6 grid gap-8 ${usedBands.length > 0 ? "md:grid-cols-2" : ""}`}>
          <dl className="space-y-2.5 text-sm">
            {summaryRows.map(([label, amount, kind]) => (
              <div key={label} className={`flex justify-between gap-3 ${kind === "total" ? "border-t border-slate-100 pt-2.5 font-semibold text-slate-900" : "text-slate-600"}`}>
                <dt>{label}</dt>
                <dd className="whitespace-nowrap tabular-nums">
                  {kind === "minus" && amount > 0 ? "− " : ""}
                  {lkr(amount)}
                </dd>
              </div>
            ))}
            <div className="mt-1 flex justify-between gap-3 rounded-xl bg-brand-50 px-3 py-2.5 text-base font-bold text-brand-950 ring-1 ring-inset ring-brand-100">
              <dt>{t(refund ? "balanceRefund" : "balancePay")}</dt>
              <dd className="tabular-nums">{lkr(Math.abs(r.balance))}</dd>
            </div>
          </dl>

          {usedBands.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold tracking-wider text-brand-700 uppercase">{t("bandsTitle")}</h3>
              <ul className="mt-4 space-y-4 text-sm">
                {usedBands.map((b) => (
                  <li key={b.from}>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-600">
                        {b.to === Infinity
                          ? t("bandRowLast", { rate: percent(b.rate), from: lkr(b.from) })
                          : t("bandRow", { rate: percent(b.rate), from: lkr(b.from), to: lkr(b.to) })}
                      </span>
                      <span className="font-semibold whitespace-nowrap text-slate-900 tabular-nums">{lkr(b.tax)}</span>
                    </div>
                    <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-700"
                        style={{ width: `${Math.max(3, (b.taxed / r.taxableIncome) * 100)}%`, opacity: 0.45 + 0.55 * (b.rate / topRate) }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <Card data-testid="filing-sheet">
        <CardTitle icon={FileIcon} sub={t("sheetHelp", { year: r.rules.year })}>
          {t("sheetTitle")}
        </CardTitle>
        <div className="mt-6 overflow-x-auto rounded-xl ring-1 ring-slate-200">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">{t("cage")}</th>
                <th className="px-4 py-3 font-semibold">{t("item")}</th>
                <th className="px-4 py-3 font-semibold">{t("schedule")}</th>
                <th className="px-4 py-3 text-right font-semibold">{t("amount")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {r.lines.map((l) => (
                <tr key={l.cage}>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-md bg-brand-50 px-2 py-0.5 font-mono font-semibold text-brand-800 ring-1 ring-inset ring-brand-100">{l.cage}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-800">{t(`line_${l.key}` as MessageKey)}</td>
                  <td className="px-4 py-3 text-slate-500">{l.schedule}</td>
                  <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-slate-900 tabular-nums">{lkr(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">{t("cageHelp")}</p>
      </Card>

      <div className="px-1 text-sm text-slate-600">
        <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{t("sourcesTitle")}</h2>
        <ul className="mt-2 space-y-1">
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
