/**
 * Uch til: o'zbekcha (asosiy), ruscha va inglizcha.
 *
 * Kalit — o'zbekcha matnning o'zi: t("Boshlash") ruscha tanlanganda "Начать", inglizcha — "Start" qaytaradi.
 * Tarjima topilmasa, o'zbekcha matn ko'rinadi. Yetishmayotgan tarjimalarni
 * `npm run check:i18n` (scripts/check-i18n.mjs) topadi.
 *
 *  - {n}, {name} kabi joylar qiymat bilan almashtiriladi: t("{n} ta savol", { n: 5 }).
 *  - Tarjima funksiya bo'lishi mumkin — ko'plik shakllari uchun (ruPlural, enCount).
 *  - Bazadagi matnlar (fan nomi, savol, variantlar, izoh) ham uch tilda: name / nameRu / nameEn ...
 *    Joriy tildagisini localized(obj, "name") qaytaradi.
 *  - tk("...") — matnni o'zgartirmaydi; ro'yxatlardagi (masalan, qiyinlik nomlari) matnlarni
 *    tekshiruv skripti topishi uchun belgi. Ko'rsatishda t(item.label) chaqiriladi.
 *
 * Tanlangan til localStorage'da (qm_lang) saqlanadi va <html lang> ga yoziladi.
 */
import { useSyncExternalStore } from "react";
import en from "./en.js";
import ru from "./ru.js";

export const LANGS = [
  { id: "uz", short: "UZ", name: "O'zbekcha" },
  { id: "ru", short: "RU", name: "Русский" },
  { id: "en", short: "EN", name: "English" },
];

/** Bazadagi matnlari tarjima qilinadigan tillar (o'zbekcha — asosiy ustunlar) */
export const CONTENT_LANGS = ["ru", "en"];

const STORAGE_KEY = "qm_lang";
const dicts = { uz: {}, ru: { ...ru }, en: { ...en } };

function initialLang() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved in dicts) return saved;
  } catch {
    // xotira yopiq yoki qiymat buzilgan — standart til
  }
  return "uz";
}

let lang = typeof window === "undefined" ? "uz" : initialLang();
const listeners = new Set();
if (typeof document !== "undefined") document.documentElement.lang = lang;

/** Joriy til: "uz" | "ru" | "en" */
export const getLang = () => lang;

/** Tilni almashtirish: barcha useI18n() ishlatgan komponentlar qayta chiziladi */
export function setLang(next) {
  if (next === lang || !(next in dicts)) return;
  lang = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // saqlab bo'lmasa ham til shu sessiyada almashadi
  }
  document.documentElement.lang = next;
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Qo'shimcha tarjimalar (admin panel o'z bo'lagi yuklanganda qo'shadi) */
export function addTranslations(language, entries) {
  Object.assign(dicts[language], entries);
}

const fill = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match)) : text;

/** Tarjima: joriy tildagi matn ({...} joylari to'ldirilgan) */
export function t(key, vars) {
  const entry = lang === "uz" ? undefined : dicts[lang][key];
  if (typeof entry === "function") return entry(vars ?? {});
  return fill(entry ?? key, vars);
}

/** Tarjima kaliti belgisi (matn o'zgarmaydi) */
export const tk = (key) => key;

/** Komponentlar uchun: til o'zgarganda komponent qayta chiziladi */
export function useI18n() {
  const current = useSyncExternalStore(subscribe, getLang, getLang);
  return { lang: current, setLang, t };
}

export { ruCount, ruPlural } from "./plural.js";

/** Maydon nomi qo'shimchasi: "ru" → "Ru" (nameRu), "en" → "En" (nameEn), "uz" → "" (name) */
export const langSuffix = (language) => (language === "uz" ? "" : language.charAt(0).toUpperCase() + language.slice(1));

/**
 * Bazadagi uch tilli matn joriy tilda: localized(category, "name") → nameRu / nameEn.
 * Tarjimasi bo'lmasa — o'zbekchasi.
 */
export const localized = (obj, field, language = lang) =>
  (language !== "uz" && obj?.[`${field}${langSuffix(language)}`]) || obj?.[field];
