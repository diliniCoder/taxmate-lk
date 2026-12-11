import { RULE_SETS } from "@taxmate/tax-rules";
import type { ReactNode, SVGProps } from "react";
import { OTHER_KEYS, primaryAnnual, type Answers } from "../lib/answers";
import { lkr, parseAmount } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Check, MoneyField, Segmented, YesNo } from "./fields";
import { BankIcon, IconTile, ListIcon, UserIcon, WalletIcon } from "./ui";

type Props = { a: Answers; set: (patch: Partial<Answers>) => void };

/** Each step opens with one clear heading and, where useful, one line saying why we ask. */
function StepHeader({ title, help, icon }: { title: string; help?: string; icon: (p: SVGProps<SVGSVGElement>) => ReactNode }) {
  return (
    <div className="flex items-start gap-4 border-b border-slate-100 pb-6">
      <IconTile icon={icon} size="lg" />
      <div className="min-w-0 space-y-1">
        <h2 className="text-title font-bold tracking-tight text-balance text-slate-900">{title}</h2>
        {help && <p className="text-pretty text-slate-600">{help}</p>}
      </div>
    </div>
  );
}

/** A titled group inside a step. More space between groups than inside them. */
function Group({ title, help, children }: { title?: string; help?: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      {title && (
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-brand-700 uppercase">{title}</h3>
          {help && <p className="text-sm text-slate-600">{help}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function AboutStep({ a, set }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <StepHeader icon={UserIcon} title={t("s1Title")} help={t("s1Help")} />
      <Segmented
        legend={t("yearLabel")}
        help={t("yearHelp")}
        name="year"
        value={a.year}
        options={RULE_SETS.map((r) => ({ value: r.year, label: r.year, note: r.status === "proposal" ? t("yearProposalNote") : undefined }))}
        onChange={(year) => set({ year })}
      />
      <YesNo legend={t("residentQuestion")} help={t("residentHelp")} name="resident" value={a.resident} onChange={(v) => set({ resident: v })} />
      <YesNo legend={t("seniorQuestion")} name="senior" value={a.senior} onChange={(v) => set({ senior: v })} />
    </div>
  );
}

export function IncomeStep({ a, set }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <StepHeader icon={ListIcon} title={t("s2Title")} help={t("s2Help")} />
      <Group title={t("supportedHeading")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Check label={t("hasPrimary")} checked={a.hasPrimary} onChange={(v) => set({ hasPrimary: v })} />
          <Check label={t("hasSecondary")} checked={a.hasSecondary} onChange={(v) => set({ hasSecondary: v })} />
          <Check label={t("hasInterest")} checked={a.hasInterest} onChange={(v) => set({ hasInterest: v })} />
          <Check label={t("hasSolar")} checked={a.hasSolar} onChange={(v) => set({ hasSolar: v })} />
        </div>
      </Group>
      <Group title={t("otherHeading")} help={t("otherHelp")}>
        <div className="grid gap-3 sm:grid-cols-2">
          {OTHER_KEYS.map((k) => (
            <Check key={k} label={t(k)} checked={a.other[k]} onChange={(v) => set({ other: { ...a.other, [k]: v } })} />
          ))}
        </div>
      </Group>
    </div>
  );
}

export function SalaryStep({ a, set }: Props) {
  const { t } = useI18n();
  const annual = primaryAnnual(a);
  return (
    <div className="space-y-8">
      <StepHeader icon={WalletIcon} title={t("s3Title")} help={t("s3Help")} />
      {a.hasPrimary && (
        <Group title={t("primaryTitle")}>
          <div className="space-y-5">
            <Check label={t("monthlyToggle")} checked={a.primaryMonthlyMode} onChange={(v) => set({ primaryMonthlyMode: v })} />
            {a.primaryMonthlyMode ? (
              <div className="space-y-2">
                <MoneyField label={t("monthlyLabel")} value={a.primaryMonthly} onChange={(v) => set({ primaryMonthly: v })} />
                {!Number.isNaN(annual) && annual > 0 && <p className="text-sm text-slate-600">{t("monthlyResult", { amount: lkr(annual) })}</p>}
              </div>
            ) : (
              <MoneyField label={t("grossLabel")} help={t("grossHelp")} value={a.primaryGross} onChange={(v) => set({ primaryGross: v })} />
            )}
            <MoneyField label={t("apitLabel")} help={t("apitHelp")} value={a.primaryApit} onChange={(v) => set({ primaryApit: v })} />
          </div>
        </Group>
      )}
      {a.hasPrimary && a.hasSecondary && <hr className="border-slate-100" />}
      {a.hasSecondary && (
        <Group title={t("secondaryTitle")}>
          <div className="space-y-5">
            <MoneyField label={t("grossLabel")} value={a.secondaryGross} onChange={(v) => set({ secondaryGross: v })} />
            <MoneyField label={t("apitLabel")} value={a.secondaryApit} onChange={(v) => set({ secondaryApit: v })} />
          </div>
        </Group>
      )}
    </div>
  );
}

export function InterestSolarStep({ a, set }: Props) {
  const { t } = useI18n();
  const interest = parseAmount(a.interest);
  return (
    <div className="space-y-8">
      <StepHeader icon={BankIcon} title={t("s4Title")} />
      {a.hasInterest && (
        <Group title={t("interestIncome")}>
          <div className="space-y-5">
            <MoneyField label={t("interestLabel")} help={t("interestHelp")} value={a.interest} onChange={(v) => set({ interest: v })} />
            <Check label={t("aitKnown")} checked={a.aitKnown} onChange={(v) => set({ aitKnown: v })} />
            {a.aitKnown ? (
              <MoneyField label={t("aitLabel")} value={a.ait} onChange={(v) => set({ ait: v })} />
            ) : (
              !Number.isNaN(interest) && interest > 0 && <p className="text-sm text-slate-600">{t("aitAssumed", { amount: lkr(interest * 0.1) })}</p>
            )}
          </div>
        </Group>
      )}
      {a.hasInterest && a.hasSolar && <hr className="border-slate-100" />}
      {a.hasSolar && (
        <Group title={t("solarRelief")}>
          <MoneyField label={t("solarLabel")} help={t("solarHelp")} value={a.solar} onChange={(v) => set({ solar: v })} />
        </Group>
      )}
    </div>
  );
}
