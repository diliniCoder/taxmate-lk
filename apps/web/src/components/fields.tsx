import { useId, type ReactNode } from "react";
import { formatTyping, parseAmount } from "../lib/format";
import { useI18n } from "../lib/i18n";

/** Rupee amount input: groups digits as you type and explains errors in words. */
export function MoneyField({ label, help, value, onChange }: { label: string; help?: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const { t } = useI18n();
  const invalid = Number.isNaN(parseAmount(value));
  const describedBy = [help && `${id}-help`, invalid && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium text-slate-900">
        {label}
      </label>
      {help && (
        <p id={`${id}-help`} className="text-sm text-slate-600">
          {help}
        </p>
      )}
      <div
        className={`flex max-w-xs items-center rounded-lg border bg-white transition-colors focus-within:ring-4 ${
          invalid ? "border-red-600 focus-within:ring-red-600/15" : "border-slate-300 focus-within:border-brand-700 focus-within:ring-brand-700/15"
        }`}
      >
        <span className="pl-3 text-sm font-medium text-slate-500">Rs</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          onChange={(e) => onChange(formatTyping(e.target.value))}
          className="w-full rounded-lg bg-transparent px-2 py-2.5 text-lg tabular-nums outline-none"
          placeholder="0"
        />
      </div>
      {invalid && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-700">
          {t("errorAmount")}
        </p>
      )}
    </div>
  );
}

/** A tick-box row. Only ticked rows are highlighted, so the eye goes to what you chose. */
export function Check({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
        checked ? "border-brand-700 bg-brand-50/60" : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand-700" />
      <span className="min-w-0">
        <span className="text-slate-900">{label}</span>
        {hint && <span className="block text-sm text-slate-600">{hint}</span>}
      </span>
    </label>
  );
}

/** Pick one of a few short options, shown side by side (wraps on small screens). */
export function Segmented<T extends string>({
  legend,
  help,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  help?: string;
  name: string;
  value: T;
  options: { value: T; label: string; note?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium text-slate-900">{legend}</legend>
      {help && <p className="text-sm text-slate-600">{help}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={`relative flex min-h-11 min-w-20 cursor-pointer flex-col justify-center rounded-lg border px-4 py-2 text-center transition-colors ${
                on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
              }`}
            >
              <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="peer sr-only" />
              <span className="font-medium tabular-nums">{o.label}</span>
              {o.note && <span className={`text-xs ${on ? "text-brand-100" : "text-slate-500"}`}>{o.note}</span>}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-px rounded-lg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700"
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** A yes/no question as two options, which reads more naturally than a lone tick box. */
export function YesNo({ legend, help, name, value, onChange }: { legend: string; help?: string; name: string; value: boolean; onChange: (v: boolean) => void }) {
  const { t } = useI18n();
  return (
    <Segmented
      legend={legend}
      help={help}
      name={name}
      value={value ? "yes" : "no"}
      options={[
        { value: "yes", label: t("yes") },
        { value: "no", label: t("no") },
      ]}
      onChange={(v) => onChange(v === "yes")}
    />
  );
}
