/**
 * Viktorina uchun yordamchi (sof) funksiyalar.
 * Komponentlardan mustaqil — shu sababli istalgan joyda qayta ishlatiladi.
 */
import { getLang, langSuffix, t } from "../i18n";

/** Test sozlamalari */
export const QUIZ_LENGTH = 10; // bitta testdagi savollar soni (standart)
export const QUIZ_LENGTHS = [5, 10, 15, 20]; // foydalanuvchi tanlay oladigan savollar soni
export const QUESTION_TIME = 20; // har bir savolga ajratilgan vaqt (soniya)
export const NEXT_DELAY = 1500; // javobdan keyin keyingi savolgacha kutish (ms)

/** Aralash test (barcha fanlardan) uchun maxsus "fan" identifikatori */
export const MIXED = "mixed";

/**
 * Olimpiada: alohida, qiyinroq savollar (questions.olympiad = true, 005_olimpiada.sql).
 * Oddiy testlar, o'yinlar va kunlik testga aralashmaydi.
 * Natija reytingga "olympiad:<fan>" ko'rinishida yoziladi (masalan, "olympiad:math").
 */
export const OLYMPIAD = "olympiad";
export const OLYMPIAD_TIME = 60; // har bir olimpiada savoliga (soniya)
export const OLYMPIAD_LENGTH = 10; // bitta olimpiada testidagi savollar soni
/** Fan id → natijadagi olimpiada "fani": "math" → "olympiad:math" */
export const olympiadCategory = (subject) => `${OLYMPIAD}:${subject}`;
/** "olympiad:math" → "math"; olimpiada bo'lmasa — null */
export const olympiadSubject = (category) =>
  typeof category === "string" && category.startsWith(`${OLYMPIAD}:`) ? category.slice(OLYMPIAD.length + 1) : null;

/** Ball tizimi */
export const POINTS = {
  correct: 10, // to'g'ri javob uchun
  maxSpeedBonus: 5, // tez javob uchun maksimal bonus
  streakEvery: 3, // har necha ketma-ket to'g'ri javobda streak bonusi beriladi
  streakBonus: 15, // streak bonusi miqdori
};

/** Seed asosida tasodifiy son generatori (mulberry32) — kunlik test uchun */
export function seededRandom(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Satrdan butun son (hash) hosil qilish */
export function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Massivni aralashtirish (Fisher–Yates). Asl massiv o'zgarmaydi. */
export function shuffle(array, random = Math.random) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Savol variantlarini aralashtirib, to'g'ri javob indeksini qayta hisoblash.
 * Ruscha va inglizcha variantlar ham xuddi shu tartibda aralashadi — test paytida til almashsa ham javoblar mos qoladi.
 */
export function prepareQuestion(question, random = Math.random) {
  const order = shuffle([0, 1, 2, 3], random);
  const reorder = (list) => (list ? order.map((i) => list[i]) : null);
  return {
    ...question,
    options: reorder(question.options),
    optionsRu: reorder(question.optionsRu),
    optionsEn: reorder(question.optionsEn),
    answer: order.indexOf(question.answer),
  };
}

/**
 * Savol joriy tilda: question / options / explanation — tanlangan tildagi matn.
 * Shu tildagi tarjimasi bo'lmasa (yoki eski saqlangan testda), o'zbekchasi qoladi.
 */
export function localizeQuestion(q, lang = getLang()) {
  if (!q || lang === "uz") return q;
  const s = langSuffix(lang);
  const question = q[`question${s}`];
  const options = q[`options${s}`];
  if (!question || !options) return q;
  return { ...q, question, options, explanation: q[`explanation${s}`] || q.explanation };
}

/**
 * Savollarni id bo'yicha saralash: bir xil seed bilan har doim bir xil tartib chiqishi uchun.
 * localeCompare ishlatilmaydi — u brauzer tiliga qarab farq qilishi mumkin.
 */
const sortById = (list) =>
  [...list].sort((a, b) => {
    const x = String(a.id);
    const y = String(b.id);
    return x < y ? -1 : x > y ? 1 : 0;
  });

/** Tasodifiy seed (do'stni chaqirish havolasi shu seed bilan aynan shu testni qayta tuzadi) */
export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/** Maktab sinflari (5–11). Sinfsiz savollar — umumiy savollar. */
export const GRADES = [5, 6, 7, 8, 9, 10, 11];

/** "8" / 8 → 8; noto'g'ri yoki bo'sh qiymat → null */
export function parseGrade(value) {
  const n = Number(value);
  return Number.isInteger(n) && GRADES.includes(n) ? n : null;
}

/** Sinf nomi joriy tilda: "8-sinf" / "8 класс" */
export const gradeLabel = (grade) => t("{grade}-sinf", { grade });

/** Fan nomi va sinf joriy tilda: "Fizika, 8-sinf" / "Физика, 8 класс" */
export const withGrade = (name, grade) => (grade ? `${name}, ${gradeLabel(grade)}` : name);

/**
 * Test tuziladigan savollar to'plami: bitta fan yoki aralash test uchun barcha fanlar.
 * grade berilsa — faqat shu sinf savollari.
 */
export const questionPool = (allQuestions, category, grade = null) =>
  allQuestions.filter((q) => (category === MIXED || q.category === category) && (grade == null || q.grade === grade));

/**
 * Savollar to'plamining "barmoq izi": do'st ochgan havoladagi test bilan
 * bazadagi savollar bir xilmi (admin savol qo'shmagan/o'chirmagan) — shuni tekshirish uchun.
 */
export const poolFingerprint = (pool) => hashString(sortById(pool).map((q) => q.id).join("|"));

/**
 * Fan (yoki aralash), sinf va qiyinlik bo'yicha test tuzish.
 * Agar tanlangan qiyinlikda savollar yetmasa, boshqa darajadagi savollar bilan to'ldiriladi.
 * seed berilsa, natija har doim bir xil (savollar ham, variantlar tartibi ham).
 */
export function buildQuiz(
  allQuestions,
  { category, difficulty = "easy", count = QUIZ_LENGTH, seed = randomSeed(), grade = null } = {},
) {
  const random = seededRandom(seed);
  const pool = sortById(questionPool(allQuestions, category, grade));
  const primary = shuffle(pool.filter((q) => q.difficulty === difficulty), random);
  const extra = shuffle(pool.filter((q) => q.difficulty !== difficulty), random);
  return [...primary, ...extra].slice(0, count).map((q) => prepareQuestion(q, random));
}

/** Kunlik test: sana asosida har kuni bir xil 10 ta tasodifiy savol */
export function buildDailyQuiz(allQuestions, dateKey = todayKey(), count = QUIZ_LENGTH) {
  const random = seededRandom(hashString(dateKey));
  // Tartib barqaror bo'lishi uchun avval id bo'yicha saralaymiz
  return shuffle(sortById(allQuestions), random)
    .slice(0, count)
    .map((q) => prepareQuestion(q, random));
}

/** Bugungi sana kaliti: YYYY-MM-DD (mahalliy vaqt bo'yicha) */
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Bitta javob uchun ball hisoblash.
 * @param {boolean} isCorrect  javob to'g'rimi
 * @param {number} timeLeft    qolgan vaqt (soniya)
 * @param {number} streak      shu javobni hisobga olgan holdagi ketma-ket to'g'ri javoblar soni
 * @param {number} questionTime savolga berilgan vaqt (oddiy test — 20, olimpiada — 60 soniya)
 */
export function calcPoints(isCorrect, timeLeft, streak, questionTime = QUESTION_TIME) {
  if (!isCorrect) return { base: 0, speedBonus: 0, streakBonus: 0, total: 0 };
  const base = POINTS.correct;
  // +10 soniya yordamchisidan keyin ham bonus maksimaldan oshmaydi
  const speedBonus = Math.round(Math.min(1, timeLeft / questionTime) * POINTS.maxSpeedBonus);
  const streakBonus = streak > 0 && streak % POINTS.streakEvery === 0 ? POINTS.streakBonus : 0;
  return { base, speedBonus, streakBonus, total: base + speedBonus + streakBonus };
}

/** Foizga qarab natija xabari */
export function getResultMessage(percent) {
  if (percent >= 80) return { title: t("Ajoyib!"), text: t("Siz haqiqiy bilimdonsiz. Shunday davom eting."), color: "text-success" };
  if (percent >= 60) {
    return { title: t("Yaxshi natija!"), text: t("Bilimingiz mustahkam, ozgina mashq qilsangiz a'lo bo'ladi."), color: "text-info" };
  }
  if (percent >= 40) return { title: t("Yomon emas"), text: t("Asosiy tushunchalarni bilasiz, lekin takrorlash kerak."), color: "text-warning" };
  return { title: t("Taslim bo'lmang!"), text: t("Har bir urinish yangi bilim beradi. Yana bir bor sinab ko'ring."), color: "text-error" };
}

/** Bitta darajaga kerak bo'ladigan XP (ball) */
export const LEVEL_XP = 200;

/** Reyting yozuvining egasi: login (hisob bo'lsa), aks holda ism (eski yozuvlar uchun) */
export const playerKey = (row) => row.username ?? row.name;

/**
 * Foydalanuvchi darajasi: barcha testlarda to'plagan ballari yig'indisi asosida.
 * @param {string} key  o'yinchi kaliti (playerKey)
 * @returns {{ xp: number, level: number, current: number, percent: number }}
 */
export function getLevel(leaderboard, key) {
  const xp = leaderboard.filter((r) => playerKey(r) === key).reduce((sum, r) => sum + r.score, 0);
  const current = xp % LEVEL_XP;
  return { xp, level: Math.floor(xp / LEVEL_XP) + 1, current, percent: Math.round((current / LEVEL_XP) * 100) };
}

/** Sana: 15.12.2026, 14:30 (ikkala tilda bir xil) */
export function formatDate(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Tasodifiy UUID (v4). Natija id si sifatida Supabase'ga yuboriladi.
 * crypto.randomUUID faqat https/localhost da bor, shuning uchun zaxira usul ham bor.
 */
export function uuid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
