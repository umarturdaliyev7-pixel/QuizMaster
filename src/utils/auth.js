/**
 * Hisob formalarini tekshirish uchun yordamchi funksiyalar.
 *
 * Parollar Supabase Auth'da saqlanadi va server tomonida xeshlanadi —
 * bu yerda faqat formadagi qiymatlar oldindan tekshiriladi.
 * Xato matnlari joriy tilda qaytadi.
 */
import { t } from "../i18n";

/** Login qoidasi: 3–20 ta lotin harfi, raqam yoki pastki chiziq */
export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
/** Oddiy email tekshiruvi (to'liq tekshiruvni Supabase qiladi) */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD = 6;

/** Login'ni solishtirish uchun yagona ko'rinishga keltirish */
export const normalizeUsername = (username) => username.trim().toLowerCase();

/**
 * Admin hisoblari login bilan kiradi. Supabase Auth email talab qilgani uchun
 * login texnik emailga aylantiriladi: "Admin01" → "admin01@quizmaster.invalid".
 * ".invalid" domeni hech qachon mavjud bo'lmaydi — unga xat yuborilmaydi.
 */
export const ADMIN_EMAIL_DOMAIN = "quizmaster.invalid";

/** Admin kirish maydonidagi qiymat → email ("@" bo'lsa — o'zi email) */
export const loginToEmail = (login) =>
  login.includes("@") ? login.trim() : `${normalizeUsername(login)}@${ADMIN_EMAIL_DOMAIN}`;

/** Email → ko'rsatish uchun login (texnik email bo'lsa, faqat login qismi) */
export const displayLogin = (email = "") =>
  email.endsWith(`@${ADMIN_EMAIL_DOMAIN}`) ? email.slice(0, -(ADMIN_EMAIL_DOMAIN.length + 1)) : email;

/** Ismni tekshirish. Xato bo'lsa — matn, aks holda null. */
export function validateName(name) {
  const trimmed = name.trim();
  if (trimmed.length < 2) return t("Ism kamida 2 ta harfdan iborat bo'lsin");
  if (trimmed.length > 20) return t("Ism 20 ta harfdan oshmasin");
  return null;
}

/** Emailni tekshirish. Xato bo'lsa — matn, aks holda null. */
export function validateEmail(email) {
  if (!email.trim()) return t("Emailingizni kiriting");
  if (!EMAIL_RE.test(email.trim())) return t("Email manzili noto'g'ri. Masalan: aziz@gmail.com");
  return null;
}

/**
 * Ro'yxatdan o'tish formasini tekshirish.
 * @returns {object} maydon bo'yicha xatolar ({} — xato yo'q)
 */
export function validateRegister({ name, username, email, password, confirm }) {
  const errors = {};
  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  if (!USERNAME_RE.test(username.trim())) {
    errors.username = t("Login 3–20 ta lotin harfi, raqam yoki _ belgisidan iborat bo'lsin");
  }

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (password.length < MIN_PASSWORD) errors.password = t("Parol kamida {n} ta belgidan iborat bo'lsin", { n: MIN_PASSWORD });
  if (confirm !== password) errors.confirm = t("Parollar bir xil emas");

  return errors;
}

/**
 * Parolni almashtirish formasini tekshirish.
 * @returns {object} maydon bo'yicha xatolar ({} — xato yo'q)
 */
export function validatePasswordChange({ current, next, confirm }) {
  const errors = {};
  if (!current) errors.current = t("Joriy parolni kiriting");
  if (next.length < MIN_PASSWORD) errors.next = t("Yangi parol kamida {n} ta belgidan iborat bo'lsin", { n: MIN_PASSWORD });
  else if (next === current) errors.next = t("Yangi parol eskisidan farq qilsin");
  if (confirm !== next) errors.confirm = t("Parollar bir xil emas");
  return errors;
}

/**
 * Yangi parolni tekshirish (parolni tiklash sahifasi).
 * @returns {object} maydon bo'yicha xatolar ({} — xato yo'q)
 */
export function validateNewPassword({ password, confirm }) {
  const errors = {};
  if (password.length < MIN_PASSWORD) errors.password = t("Parol kamida {n} ta belgidan iborat bo'lsin", { n: MIN_PASSWORD });
  if (confirm !== password) errors.confirm = t("Parollar bir xil emas");
  return errors;
}

/** Parol kuchi: 0 (zaif) – 3 (kuchli) */
export function passwordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^a-zA-Z0-9]/.test(password)) score++;
  else if (/\d/.test(password)) score += 0.5;
  return Math.min(3, Math.floor(score));
}
