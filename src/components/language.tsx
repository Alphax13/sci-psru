"use client";
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import dictionary from "@/config/translations.json";

type Language = "th" | "en" | "zh-CN";
const LanguageContext = createContext<Language>("th");
export function useLanguage() {
  return useContext(LanguageContext);
}
const key = "sci-language";
let temporary: Language | undefined;
function read(): Language {
  try {
    const saved = temporary ?? localStorage.getItem(key);
    if (saved === "en" || saved === "zh-CN") return saved;
  } catch {
    return temporary ?? "th";
  }
  return "th";
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
function thai(): Language {
  return "th";
}
export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribe, read, thai);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return (
    <LanguageContext.Provider value={language}>
      {children}
    </LanguageContext.Provider>
  );
}
export function LanguagePicker() {
  const language = useContext(LanguageContext);
  return (
    <div
      className="language-picker"
      role="group"
      aria-label={{ th: "ภาษา", en: "Language", "zh-CN": "语言" }[language]}
    >
      {(["th", "en", "zh-CN"] as const).map((next) => (
        <button
          type="button"
          key={next}
          lang={next}
          aria-pressed={language === next}
          onClick={() => {
            try {
              localStorage.setItem(key, next);
              temporary = undefined;
            } catch {
              temporary = next;
            }
            window.dispatchEvent(new Event(key));
          }}
        >
          {{ th: "ไทย", en: "EN", "zh-CN": "中文" }[next]}
        </button>
      ))}
    </div>
  );
}
export function useTranslate() {
  const language = useContext(LanguageContext);
  return (text: string) => {
    if (language === "th" || !Object.hasOwn(dictionary, text)) return text;
    return (
      dictionary[text as keyof typeof dictionary][language === "en" ? 0 : 1] ??
      text
    );
  };
}
export function T({ text }: { text: string }) {
  const t = useTranslate();
  return t(text);
}

export function SearchInput(props: React.ComponentProps<"input">) {
  const t = useTranslate();
  return (
    <input {...props} placeholder={props.placeholder && t(props.placeholder)} />
  );
}
export function HeroTitle() {
  const lang = useContext(LanguageContext);
  if (lang === "zh-CN")
    return (
      <>
        以科学与技术
        <br />
        开创<span>未来</span>
      </>
    );
  if (lang === "en")
    return (
      <>
        Shape the <span>future</span> with
        <br /> science and technology
      </>
    );
  return (
    <>
      สร้าง<span>อนาคต</span>ด้วย
      <br className="hero-break" />
      วิทยาศาสตร์
      <br />
      และเทคโนโลยี
    </>
  );
}
