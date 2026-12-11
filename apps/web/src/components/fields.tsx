import { useId, type ReactNode } from "react";
import { formatTyping, parseAmount } from "../lib/format";
import { useI18n } from "../lib/i18n";

/** Rupee amount input: groups digits as you type and explains errors in words. */
export function MoneyField({ label, help, value, onChange }: { label: string; help?: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const { t } = useI18n();
  const invalid = Number.isNaN(parseAmount(value));
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-slate-800">
        {label}
      </label>
      {help && (
        <p id={`${id}-help`} className="text-sm text-slate-600">
          {help}
        </p>
      )}
      <div className="mt-1 flex max-w-sm items-center rounded-lg border border-slate-300 bg-white focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
        <span className="pl-3 text-slate-500">Rs</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-describedby={help ? `${id}-help` : undefined}
          aria-invalid={invalid}
          onChange={(e) => onChange(formatTyping(e.target.value))}
          className="w-full rounded-lg bg-transparent px-2 py-2.5 text-lg tabular-nums outline-none"
          placeholder="0"
        />
      </div>
      {invalid && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {t("errorAmount")}
        </p>
      )}
    </div>
  );
}

export function Check({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${checked ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-4 accent-emerald-700" />
      <span>
        <span className="text-slate-900">{label}</span>
        {hint && <span className="block text-sm text-slate-600">{hint}</span>}
      </span>
    </label>
  );
}
