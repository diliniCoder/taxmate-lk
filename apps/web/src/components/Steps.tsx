import { RULE_SETS } from "@taxmate/tax-rules";
import { OTHER_KEYS, primaryAnnual, type Answers } from "../lib/answers";
import { lkr, parseAmount } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Check, MoneyField } from "./fields";

type Props = { a: Answers; set: (patch: Partial<Answers>) => void };

const Title = ({ children }: { children: string }) => <h2 className="text-xl font-semibold text-slate-900">{children}</h2>;

export function AboutStep({ a, set }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-5">
      <Title>{t("s1Title")}</Title>
      <fieldset>
        <legend className="font-medium text-slate-800">{t("yearLabel")}</legend>
        <p className="text-sm text-slate-600">{t("yearHelp")}</p>
        <div className="mt-2 grid gap-2">
          {RULE_SETS.map((r) => (
            <label
              key={r.year}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${a.year === r.year ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
            >
              <input type="radio" name="year" value={r.year} checked={a.year === r.year} onChange={() => set({ year: r.year })} className="size-4 accent-emerald-700" />
              <span>{t(r.status === "proposal" ? "yearOptionProposal" : "yearOptionLaw", { year: r.year })}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <Check label={t("residentLabel")} checked={a.resident} onChange={(v) => set({ resident: v })} />
        <Check label={t("seniorLabel")} checked={a.senior} onChange={(v) => set({ senior: v })} />
      </div>
    </div>
  );
}

export function IncomeStep({ a, set }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-5">
      <div>
        <Title>{t("s2Title")}</Title>
        <p className="text-slate-600">{t("s2Help")}</p>
      </div>
      <div className="grid gap-2">
        <Check label={t("hasPrimary")} checked={a.hasPrimary} onChange={(v) => set({ hasPrimary: v })} />
        <Check label={t("hasSecondary")} checked={a.hasSecondary} onChange={(v) => set({ hasSecondary: v })} />
        <Check label={t("hasInterest")} checked={a.hasInterest} onChange={(v) => set({ hasInterest: v })} />
        <Check label={t("hasSolar")} checked={a.hasSolar} onChange={(v) => set({ hasSolar: v })} />
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-1 font-medium text-slate-800">{t("otherHeading")}</legend>
        {OTHER_KEYS.map((k) => (
          <Check key={k} label={t(k)} checked={a.other[k]} onChange={(v) => set({ other: { ...a.other, [k]: v } })} />
        ))}
      </fieldset>
    </div>
  );
}

export function SalaryStep({ a, set }: Props) {
  const { t } = useI18n();
  const annual = primaryAnnual(a);
  return (
    <div className="space-y-6">
      <Title>{t("s3Title")}</Title>
      {a.hasPrimary && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t("primaryTitle")}</h3>
          <Check label={t("monthlyToggle")} checked={a.primaryMonthlyMode} onChange={(v) => set({ primaryMonthlyMode: v })} />
          {a.primaryMonthlyMode ? (
            <>
              <MoneyField label={t("monthlyLabel")} value={a.primaryMonthly} onChange={(v) => set({ primaryMonthly: v })} />
              {!Number.isNaN(annual) && annual > 0 && <p className="text-sm text-slate-600">{t("monthlyResult", { amount: lkr(annual) })}</p>}
            </>
          ) : (
            <MoneyField label={t("grossLabel")} help={t("grossHelp")} value={a.primaryGross} onChange={(v) => set({ primaryGross: v })} />
          )}
          <MoneyField label={t("apitLabel")} help={t("apitHelp")} value={a.primaryApit} onChange={(v) => set({ primaryApit: v })} />
        </section>
      )}
      {a.hasSecondary && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{t("secondaryTitle")}</h3>
          <MoneyField label={t("grossLabel")} value={a.secondaryGross} onChange={(v) => set({ secondaryGross: v })} />
          <MoneyField label={t("apitLabel")} value={a.secondaryApit} onChange={(v) => set({ secondaryApit: v })} />
        </section>
      )}
    </div>
  );
}

export function InterestSolarStep({ a, set }: Props) {
  const { t } = useI18n();
  const interest = parseAmount(a.interest);
  return (
    <div className="space-y-6">
      <Title>{t("s4Title")}</Title>
      {a.hasInterest && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <MoneyField label={t("interestLabel")} help={t("interestHelp")} value={a.interest} onChange={(v) => set({ interest: v })} />
          <Check label={t("aitKnown")} checked={a.aitKnown} onChange={(v) => set({ aitKnown: v })} />
          {a.aitKnown ? (
            <MoneyField label={t("aitLabel")} value={a.ait} onChange={(v) => set({ ait: v })} />
          ) : (
            !Number.isNaN(interest) && interest > 0 && <p className="text-sm text-slate-600">{t("aitAssumed", { amount: lkr(interest * 0.1) })}</p>
          )}
        </section>
      )}
      {a.hasSolar && (
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <MoneyField label={t("solarLabel")} help={t("solarHelp")} value={a.solar} onChange={(v) => set({ solar: v })} />
        </section>
      )}
    </div>
  );
}
