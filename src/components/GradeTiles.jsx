/**
 * Sinf tanlash plitkalari: katta raqam (5–11) va "sinf" yozuvi.
 *  - GradeLaunchTiles — bosh sahifada: bosilganda sinf saqlanadi va o'sha sinf fanlari ochiladi.
 *  - GradePickerTiles — Fanlar sahifasida: radio guruh ("Barcha savollar" + sinflar).
 */
import { useI18n } from "../i18n";
import { gradeLabel } from "../utils/quizUtils";

/** Har sinfning o'z pastel rangi (fanlar kartochkalari bilan bir palitra) */
const GRADE_COLORS = { 5: "bg-sun", 6: "bg-peach", 7: "bg-lilac", 8: "bg-sky", 9: "bg-mint", 10: "bg-peach", 11: "bg-sun" };

/**
 * @param {number[]} grades        savollari bor sinflar
 * @param {number|null} current    saqlangan sinf
 * @param {(g: number) => number} subjectCount  sinfdagi fanlar soni
 * @param {(g: number) => void} onSelect
 */
export function GradeLaunchTiles({ grades, current, subjectCount, onSelect }) {
  const { t } = useI18n();
  return (
    <ul className="grid grid-cols-4 gap-2.5 sm:grid-cols-7 sm:gap-3">
      {grades.map((g) => {
        const mine = g === current;
        const subjects = t("{n} ta fan", { n: subjectCount(g) });
        return (
          <li key={g}>
            <button
              type="button"
              onClick={() => onSelect(g)}
              aria-label={`${gradeLabel(g)}: ${subjects}`}
              aria-current={mine ? "true" : undefined}
              className={`relative flex w-full flex-col items-center justify-center rounded-[1.75rem] pb-3 pt-4 transition-transform duration-200 hover:-translate-y-1 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:pb-4 lg:pt-6 ${
                mine ? "bg-primary text-primary-content ring-4 ring-primary/25" : `text-[#1e1a3c] ${GRADE_COLORS[g]}`
              }`}
            >
              {mine && (
                <span className="absolute -top-2.5 whitespace-nowrap rounded-full bg-secondary px-2 py-0.5 text-[10px] font-black text-secondary-content lg:text-xs">
                  {t("Sizniki")}
                </span>
              )}
              <span className="text-5xl font-black leading-none tabular-nums tracking-tighter lg:text-6xl">{g}</span>
              <span className="mt-1 text-sm font-extrabold opacity-80">{t("sinf")}</span>
              <span className={`mt-2 hidden rounded-full px-2 py-0.5 text-xs font-bold lg:inline ${mine ? "bg-white/20" : "bg-white/60"}`}>
                {subjects}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * @param {number[]} grades
 * @param {number|null} value  null — barcha savollar
 * @param {(g: number|null) => void} onChange
 */
export function GradePickerTiles({ grades, value, onChange }) {
  const { t } = useI18n();
  const options = [
    { id: null, big: t("Barcha"), small: t("savollar"), name: t("Barcha savollar") },
    ...grades.map((g) => ({ id: g, big: String(g), small: t("sinf"), name: gradeLabel(g) })),
  ];
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-extrabold text-base-content/60">{t("Sinf")}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Sinf")}>
        {options.map((o) => {
          const active = value === o.id;
          return (
            <label
              key={o.id ?? "all"}
              className={`flex min-w-14 cursor-pointer flex-col items-center rounded-2xl px-3 py-1.5 ring-1 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-secondary ${
                active ? "bg-primary text-primary-content ring-primary" : "bg-base-100 text-base-content ring-base-300 hover:ring-primary"
              }`}
            >
              <input
                type="radio"
                name="grade"
                aria-label={o.name}
                className="sr-only"
                checked={active}
                onChange={() => onChange(o.id)}
              />
              <span className={`font-black leading-tight tabular-nums ${o.id === null ? "py-1 text-base" : "text-2xl"}`}>{o.big}</span>
              <span className={`text-[11px] font-bold ${active ? "opacity-80" : "text-base-content/55"}`}>{o.small}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
