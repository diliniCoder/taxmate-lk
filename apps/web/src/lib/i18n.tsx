import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { en, type Messages } from "../i18n/en";
import { si } from "../i18n/si";

export type Lang = "en" | "si";
const DICTS: Record<Lang, Messages> = { en, si };
export type MessageKey = keyof Messages;

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: MessageKey, params?: Record<string, string | number>) => string;
}

const Ctx = createContext<I18n | null>(null);

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem("taxmate.lang");
    if (saved === "en" || saved === "si") return saved;
  } catch {
    /* storage unavailable: fall through */
  }
  return typeof navigator !== "undefined" && navigator.language?.startsWith("si") ? "si" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const value = useMemo<I18n>(() => {
    const dict = DICTS[lang];
    return {
      lang,
      setLang: (l) => {
        setLangState(l);
        try {
          localStorage.setItem("taxmate.lang", l); // only the language choice is remembered
        } catch {
          /* ignore */
        }
        document.documentElement.lang = l;
      },
      t: (key, params) => {
        let text = dict[key] ?? en[key] ?? String(key);
        if (params) for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
        return text;
      },
    };
  }, [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
