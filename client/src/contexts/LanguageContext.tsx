import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { en, fr, type Translations } from "@/i18n";

type Lang = "en" | "fr";

interface LanguageContextType {
  lang: Lang;
  t: Translations;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

const translations: Record<Lang, Translations> = { en, fr };

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tb-lang");
      if (saved === "en" || saved === "fr") return saved;
    }
    return "en";
  });

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang);
    localStorage.setItem("tb-lang", newLang);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState(prev => {
      const next = prev === "en" ? "fr" : "en";
      localStorage.setItem("tb-lang", next);
      return next;
    });
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang], setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
