/**
 * CategoryCard — pastel rangli fan kartochkasi (2- va 6-rasm uslubi).
 * Butun kartochka bitta tugma: bosilganda test boshlanadi.
 *
 * @param {object}   category  fan ({ name, description, icon, color })
 * @param {number}   count     savollar soni
 * @param {string}   [note]    qo'shimcha izoh (masalan, "Oson: 4 ta")
 * @param {"tall"|"wide"} [shape="tall"] kartochka shakli
 * @param {Function} onStart   bosilganda
 */
import { Play } from "lucide-react";
import { useI18n } from "../i18n";
import CategoryIcon from "./CategoryIcon";

export default function CategoryCard({ category, count, note, shape = "tall", onStart }) {
  const { t } = useI18n();
  const tall = shape === "tall";

  return (
    <button
      type="button"
      onClick={onStart}
      disabled={count === 0}
      className={`group relative flex w-full overflow-hidden rounded-[2rem] p-5 text-left text-[#1e1a3c] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50 ${
        category.color
      } ${tall ? "min-h-52 flex-col" : "min-h-36 flex-col sm:flex-row sm:items-center sm:gap-6"}`}
      aria-label={t("{name}: testni boshlash", { name: category.name })}
    >
      {/* Fon uchun katta, xira ikonka */}
      <CategoryIcon
        name={category.icon}
        className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 opacity-15 transition-transform duration-300 group-hover:rotate-6"
        strokeWidth={1.6}
      />

      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/60">
        <CategoryIcon name={category.icon} />
      </span>

      <span className={`relative flex-1 ${tall ? "mt-auto pt-6" : "mt-4 sm:mt-0"}`}>
        <span className="block text-2xl font-black leading-tight">{category.name}</span>
        <span className="mt-1 block text-sm font-semibold opacity-70">{category.description}</span>
        <span className="mt-3 flex items-center gap-2 text-sm font-extrabold">
          {t("{n} ta savol", { n: count })}
          {note && <span className="rounded-full bg-white/60 px-2.5 py-0.5 text-xs">{note}</span>}
        </span>
      </span>

      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1e1a3c] text-white ${
        tall ? "absolute right-5 top-5" : "absolute right-5 top-5 sm:static"
      }`}>
        <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
      </span>
    </button>
  );
}
