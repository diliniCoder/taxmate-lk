import type { ButtonHTMLAttributes, ReactNode, SVGProps } from "react";

/* Small shared building blocks, so every screen uses the same sizes, colours and corners. */

type Variant = "primary" | "secondary" | "quiet" | "gold";
const VARIANT: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-brand-600 to-brand-700 text-white shadow-brand ring-1 ring-inset ring-white/10 hover:from-brand-700 hover:to-brand-800 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-600 disabled:shadow-none",
  secondary: "bg-white text-slate-800 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50",
  quiet: "text-brand-700 hover:bg-brand-50",
  gold: "bg-gradient-to-b from-gold-300 to-gold-400 text-brand-950 shadow-glow ring-1 ring-inset ring-white/40 hover:from-gold-200 hover:to-gold-300",
};

export function Button({ variant = "secondary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-semibold transition disabled:cursor-not-allowed ${VARIANT[variant]} ${className}`}
      {...props}
    />
  );
}

export function Card({ children, className = "", ...rest }: { children: ReactNode; className?: string; "data-testid"?: string }) {
  return (
    <section
      className={`rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-900/5 sm:p-7 print:shadow-none print:ring-slate-300 ${className}`}
      {...rest}
    >
      {children}
    </section>
  );
}

/** A heading with a small coloured icon tile, used to open each card. */
export function CardTitle({ icon: Icon, children, sub }: { icon: (p: SVGProps<SVGSVGElement>) => ReactNode; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <IconTile icon={Icon} />
      <div className="min-w-0 pt-0.5">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{children}</h2>
        {sub && <p className="mt-0.5 text-sm text-slate-600">{sub}</p>}
      </div>
    </div>
  );
}

export function IconTile({ icon: Icon, size = "md" }: { icon: (p: SVGProps<SVGSVGElement>) => ReactNode; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700 ring-1 ring-inset ring-brand-200/70 ${
        size === "lg" ? "size-12 rounded-2xl" : "size-10 rounded-xl"
      }`}
    >
      <Icon className={size === "lg" ? "size-6" : "size-5"} />
    </span>
  );
}

type Tone = "info" | "warning" | "danger" | "success";
const TONE: Record<Tone, string> = {
  info: "bg-sky-50 text-sky-950 ring-sky-200",
  warning: "bg-amber-50 text-amber-950 ring-amber-200",
  danger: "bg-red-50 text-red-950 ring-red-200",
  success: "bg-brand-50 text-brand-950 ring-brand-200",
};
const TONE_ICON: Record<Tone, (p: SVGProps<SVGSVGElement>) => ReactNode> = { info: InfoIcon, warning: AlertIcon, danger: AlertIcon, success: CheckCircleIcon };

export function Callout({ tone, title, children, role }: { tone: Tone; title?: string; children?: ReactNode; role?: "alert" }) {
  const Icon = TONE_ICON[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-2xl p-4 ring-1 ring-inset sm:p-5 ${TONE[tone]}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

/* Icons: simple 24px line icons (no icon library, nothing loaded from the network). */
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function LockIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
export function ClockIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
export function FileIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </svg>
  );
}
export function CheckIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
export function CheckCircleIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 10" />
    </svg>
  );
}
export function InfoIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}
export function AlertIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}
export function ArrowRightIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function ArrowLeftIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}
export function PrinterIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" />
    </svg>
  );
}
export function ChevronIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
export function CalendarIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}
export function ShieldIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
export function UserIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
export function WalletIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
      <path d="M3 7h16a2 2 0 0 1 2 2v3h-5a2 2 0 0 0 0 4h5" />
    </svg>
  );
}
export function BankIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18" />
    </svg>
  );
}
export function ChartIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}
export function ListIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}
export function SparkIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}
export function GlobeIcon(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

/** The TaxMate mark: a receipt on a deep green tile with a gold tick. Same shape as the favicon. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="tm-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f9882" />
          <stop offset="1" stopColor="#0b3f3a" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#tm-tile)" />
      <rect x="0.5" y="0.5" width="39" height="39" rx="10.5" fill="none" stroke="#fff" strokeOpacity=".18" />
      <path d="M12 9h16v22l-3.2-2-2.4 2-2.4-2-2.4 2-2.4-2L12 31z" fill="#effaf7" />
      <path d="M15.5 15h9M15.5 19.5h6" stroke="#0f6357" strokeWidth="2" strokeLinecap="round" />
      <circle cx="28.5" cy="28.5" r="6.5" fill="#e6b24f" stroke="#0b3f3a" strokeWidth="2" />
      <path d="M25.6 28.6l2 2 3.6-3.8" fill="none" stroke="#062723" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
