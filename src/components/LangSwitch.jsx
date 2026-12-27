/** Til almashtirgich: UZ | RU | EN */
import { LANGS, useI18n } from "../i18n";

export default function LangSwitch({ className = "" }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("Sayt tili")} className={`flex shrink-0 rounded-full bg-base-200 p-0.5 ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          aria-label={l.name}
          aria-pressed={lang === l.id}
          title={l.name}
          onClick={() => setLang(l.id)}
          className={`rounded-full px-2.5 py-1.5 text-xs font-black transition-colors ${
            lang === l.id ? "bg-primary text-primary-content" : "text-base-content/60 hover:text-base-content"
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
