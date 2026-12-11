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
      <label htmlFor={id} className="block font-semibold text-slate-900">
        {label}
      </label>
      {help && (
        <p id={`${id}-help`} className="text-sm text-slate-600">
          {help}
        </p>
      )}
      <div
        className={`flex max-w-sm items-stretch overflow-hidden rounded-xl bg-white shadow-sm ring-1 transition focus-within:ring-4 ${
          invalid ? "ring-red-500 focus-within:ring-red-500/20" : "ring-slate-300 focus-within:ring-brand-600/20 focus-within:ring-offset-0"
        }`}
      >
        <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-500">Rs</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          onChange={(e) => onChange(formatTyping(e.target.value))}
          className="w-full bg-transparent px-3.5 py-3 text-lg font-medium tabular-nums outline-none placeholder:text-slate-300"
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
      className={`flex cursor-pointer items-start gap-3 rounded-xl px-4 py-3.5 transition ${
        checked
          ? "bg-gradient-to-br from-brand-50 to-white shadow-sm ring-2 ring-brand-600"
          : "bg-white ring-1 ring-slate-200 hover:shadow-sm hover:ring-slate-300"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand-700" />
      <span className="min-w-0">
        <span className={checked ? "font-medium text-slate-900" : "text-slate-800"}>{label}</span>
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
      <legend className="font-semibold text-slate-900">{legend}</legend>
      {help && <p className="text-sm text-slate-600">{help}</p>}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={`relative flex min-h-11 min-w-24 cursor-pointer flex-col justify-center rounded-xl px-5 py-2 text-center transition ${
                on ? "bg-white text-brand-800 shadow-card ring-1 ring-slate-900/5" : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="peer sr-only" />
              <span className={`tabular-nums ${on ? "font-semibold" : "font-medium"}`}>{o.label}</span>
              {o.note && <span className={`text-xs ${on ? "text-brand-600" : "text-slate-500"}`}>{o.note}</span>}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-px rounded-xl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700"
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
