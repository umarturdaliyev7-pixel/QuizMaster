/**
 * Admin panel uchun nomlar: natija qaysi testga tegishli ekani joriy tilda.
 * Bazadagi category_name o'zbekcha saqlanadi; ko'rsatishda fan nomi tanlangan tildan olinadi.
 */
import { localized, t } from "../i18n";
import { MIXED, withGrade } from "../utils/quizUtils";

/** Fan nomi joriy tilda (tarjimasi bo'lmasa — o'zbekchasi) */
export const categoryTitle = (category, lang) => localized(category, "name", lang);

/** Natija yozuvi uchun test nomi: "Matematika, 7-sinf", "Kunlik test" va h.k. */
export function resultLabel(row, categories, lang) {
  if (row.category === "daily") return t("Kunlik test");
  if (row.category === "review") return t("Xatolar ustida ishlash");
  const category = categories.find((c) => c.id === row.category);
  const name = row.category === MIXED ? t("Aralash test") : category ? categoryTitle(category, lang) : null;
  return name ? withGrade(name, row.grade ?? null) : (row.categoryName ?? row.category ?? "");
}
