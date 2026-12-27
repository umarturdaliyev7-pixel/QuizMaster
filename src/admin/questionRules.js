/**
 * Savollarni tekshirish va CSV/JSON importini tayyorlash (admin panel).
 *
 * CSV ustunlari (birinchi qator — sarlavha):
 *   fan, daraja, savol, A, B, C, D, javob, izoh, sinf, savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru, olimpiada,
 *   savol_en, A_en, B_en, C_en, D_en, izoh_en
 *  - fan:    fan id si (math) yoki nomi (Matematika)
 *  - daraja: oson / o'rta / qiyin (yoki easy / medium / hard)
 *  - javob:  A, B, C, D (yoki 1–4)
 *  - izoh:   ixtiyoriy — natija sahifasida ko'rsatiladi
 *  - sinf:   ixtiyoriy — 5 dan 11 gacha; bo'sh bo'lsa umumiy (sinfsiz) savol
 *  - *_ru, *_en: ixtiyoriy — ruscha va inglizcha tarjima; variantlar o'zbekchasi bilan bir xil tartibda
 *            (to'g'ri javob harfi hamma tillarda bir xil)
 *  - olimpiada: ixtiyoriy — "ha" (yoki 1, да) bo'lsa, savol faqat Olimpiada bo'limida chiqadi
 * JSON: [{ "category": "math", "difficulty": "easy", "question": "...",
 *          "options": ["", "", "", ""], "answer": 0, "explanation": "", "grade": 7,
 *          "questionRu": "...", "optionsRu": ["", "", "", ""], "explanationRu": "",
 *          "questionEn": "...", "optionsEn": ["", "", "", ""], "explanationEn": "" }]
 */
import { difficulties } from "../data/questions";
import { t, tk } from "../i18n";
import { parseCsv, toCsv } from "../utils/csv";
import { GRADES, parseGrade } from "../utils/quizUtils";

export const LETTERS = ["A", "B", "C", "D"];
export const MAX_EXPLANATION = 500;

/**
 * Savol tarjima qilinadigan tillar: maydon qo'shimchasi (questionRu, optionsEn ...) va xato xabarlari.
 * label — admin paneldagi qisqa belgi (RU, EN).
 */
export const TRANSLATIONS = [
  {
    lang: "ru",
    suffix: "Ru",
    label: "RU",
    errors: {
      question: tk("Ruscha savol matni kamida 5 ta belgidan iborat bo'lsin"),
      options: tk("Ruscha tarjimada ham 4 ta variantni to'ldiring"),
      unique: tk("Ruscha variantlar ham bir-biridan farq qilishi kerak"),
      explanation: tk("Ruscha izoh {n} ta belgidan oshmasin"),
    },
  },
  {
    lang: "en",
    suffix: "En",
    label: "EN",
    errors: {
      question: tk("Inglizcha savol matni kamida 5 ta belgidan iborat bo'lsin"),
      options: tk("Inglizcha tarjimada ham 4 ta variantni to'ldiring"),
      unique: tk("Inglizcha variantlar ham bir-biridan farq qilishi kerak"),
      explanation: tk("Inglizcha izoh {n} ta belgidan oshmasin"),
    },
  },
];

/** Shu tildagi tarjima boshlanganmi (savol, biror variant yoki izoh yozilgan bo'lsa — ha). suffix: "Ru" | "En" */
export const hasTranslationInput = (q, suffix) =>
  Boolean(String(q[`question${suffix}`] ?? "").trim()) ||
  (q[`options${suffix}`] ?? []).some((o) => String(o ?? "").trim()) ||
  Boolean(String(q[`explanation${suffix}`] ?? "").trim());

/** Savolning shu tildagi tarjimasi bazada bormi (standart — ruscha) */
export const isTranslated = (q, suffix = "Ru") => Boolean(q[`question${suffix}`] && q[`options${suffix}`]);

/** Bitta savolni tekshirish. Xato bo'lsa — matn, aks holda null. */
export function validateQuestion(q) {
  if (!q.category) return t("Fanni tanlang");
  if (!difficulties.some((d) => d.id === q.difficulty)) return t("Qiyinlik: oson, o'rta yoki qiyin");
  if (q.question.trim().length < 5) return t("Savol matni kamida 5 ta belgidan iborat bo'lsin");
  const opts = q.options.map((o) => String(o ?? "").trim());
  if (opts.length !== 4 || opts.some((o) => !o)) return t("Barcha 4 ta variantni to'ldiring");
  if (new Set(opts.map((o) => o.toLowerCase())).size !== 4) return t("Variantlar bir-biridan farq qilishi kerak");
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return t("To'g'ri javob: A, B, C yoki D");
  if (q.grade != null && !GRADES.includes(q.grade)) return t("Sinf 5 dan 11 gacha bo'lsin (yoki bo'sh qoldiring)");
  if ((q.explanation ?? "").trim().length > MAX_EXPLANATION) return t("Izoh {n} ta belgidan oshmasin", { n: MAX_EXPLANATION });

  // Tarjimalar ixtiyoriy, lekin boshlangan bo'lsa — to'liq bo'lsin
  for (const { suffix, errors } of TRANSLATIONS) {
    if (!hasTranslationInput(q, suffix)) continue;
    if (String(q[`question${suffix}`] ?? "").trim().length < 5) return t(errors.question);
    const list = (q[`options${suffix}`] ?? []).map((o) => String(o ?? "").trim());
    if (list.length !== 4 || list.some((o) => !o)) return t(errors.options);
    if (new Set(list.map((o) => o.toLowerCase())).size !== 4) return t(errors.unique);
    if (String(q[`explanation${suffix}`] ?? "").trim().length > MAX_EXPLANATION) return t(errors.explanation, { n: MAX_EXPLANATION });
  }
  return null;
}

/** Solishtirish uchun: kichik harf, ortiqcha bo'shliqsiz, turli apostroflar bir xil */
const norm = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[‘’ʻʼ`´]/g, "'")
    .replace(/\s+/g, " ");

const DIFFICULTY_ALIASES = {
  easy: "easy",
  oson: "easy",
  лёгкий: "easy",
  легкий: "easy",
  medium: "medium",
  "o'rta": "medium",
  orta: "medium",
  средний: "medium",
  hard: "hard",
  qiyin: "hard",
  сложный: "hard",
};

/** "A" / "b" / "3" → 0..3 (noto'g'ri bo'lsa — NaN) */
function parseAnswer(value) {
  const text = norm(value);
  if (/^[a-d]$/.test(text)) return text.charCodeAt(0) - 97;
  if (/^[1-4]$/.test(text)) return Number(text) - 1;
  return Number.NaN;
}

/** Sarlavha nomlari (o'zbekcha, ruscha va inglizcha) */
const HEADER_NAMES = {
  category: ["fan", "category", "kategoriya", "предмет"],
  difficulty: ["daraja", "qiyinlik", "difficulty", "уровень"],
  question: ["savol", "question", "вопрос"],
  a: ["a", "variant a", "option a"],
  b: ["b", "variant b", "option b"],
  c: ["c", "variant c", "option c"],
  d: ["d", "variant d", "option d"],
  answer: ["javob", "to'g'ri javob", "answer", "correct", "ответ"],
  explanation: ["izoh", "tushuntirish", "explanation", "пояснение"],
  grade: ["sinf", "grade", "class", "класс"],
  questionRu: ["savol_ru", "question_ru"],
  aRu: ["a_ru"],
  bRu: ["b_ru"],
  cRu: ["c_ru"],
  dRu: ["d_ru"],
  explanationRu: ["izoh_ru", "explanation_ru"],
  olympiad: ["olimpiada", "olympiad", "олимпиада"],
  // Inglizcha ustunlar oxirida: sarlavhasiz eski fayllardagi ustunlar tartibi o'zgarmaydi
  questionEn: ["savol_en", "question_en"],
  aEn: ["a_en"],
  bEn: ["b_en"],
  cEn: ["c_en"],
  dEn: ["d_en"],
  explanationEn: ["izoh_en", "explanation_en"],
};

/** "ha" / "1" / "true" / "да" → true (olimpiada savoli); bo'sh yoki boshqasi → false */
const parseFlag = (value) => ["ha", "1", "true", "yes", "да", "+"].includes(norm(value));
const DEFAULT_ORDER = Object.keys(HEADER_NAMES);

/**
 * Sinf ustuni: bo'sh — null (umumiy savol), 5–11 — sinf, boshqasi — NaN (xato).
 * "7-sinf" yoki "7 sinf" ko'rinishi ham qabul qilinadi.
 */
function parseGradeCell(value) {
  const text = norm(value).replace(/[-\s]*(sinf|класс)$/, "");
  if (text === "") return null;
  return parseGrade(text) ?? Number.NaN;
}

/** CSV → xom yozuvlar ({ line, category, difficulty, question, options, answer, explanation, ... }) */
function recordsFromCsv(text) {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];
  const header = rows[0].map(norm);
  const hasHeader = header.includes("savol") || header.includes("question") || header.includes("вопрос");
  const index = {};
  DEFAULT_ORDER.forEach((field, i) => {
    index[field] = hasHeader ? header.findIndex((h) => HEADER_NAMES[field].includes(h)) : i;
  });
  const get = (row, field) => (index[field] >= 0 ? (row[index[field]] ?? "") : "");
  return rows.slice(hasHeader ? 1 : 0).map((row, i) => ({
    line: i + (hasHeader ? 2 : 1),
    category: get(row, "category"),
    difficulty: get(row, "difficulty"),
    question: get(row, "question"),
    options: [get(row, "a"), get(row, "b"), get(row, "c"), get(row, "d")],
    answer: parseAnswer(get(row, "answer")),
    explanation: get(row, "explanation"),
    grade: parseGradeCell(get(row, "grade")),
    questionRu: get(row, "questionRu"),
    optionsRu: [get(row, "aRu"), get(row, "bRu"), get(row, "cRu"), get(row, "dRu")],
    explanationRu: get(row, "explanationRu"),
    questionEn: get(row, "questionEn"),
    optionsEn: [get(row, "aEn"), get(row, "bEn"), get(row, "cEn"), get(row, "dEn")],
    explanationEn: get(row, "explanationEn"),
    olympiad: parseFlag(get(row, "olympiad")),
  }));
}

/** JSON → xom yozuvlar */
function recordsFromJson(text) {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
  if (!list) throw new Error(t("JSON fayl savollar massividan iborat bo'lishi kerak"));
  return list.map((o, i) => ({
    line: i + 1,
    category: o?.category ?? o?.category_id ?? o?.fan ?? "",
    difficulty: o?.difficulty ?? o?.daraja ?? "",
    question: o?.question ?? o?.savol ?? "",
    options: Array.isArray(o?.options) ? o.options : [o?.A ?? o?.a, o?.B ?? o?.b, o?.C ?? o?.c, o?.D ?? o?.d],
    answer: typeof o?.answer === "number" ? o.answer : parseAnswer(o?.answer ?? o?.javob),
    explanation: o?.explanation ?? o?.izoh ?? "",
    grade: parseGradeCell(o?.grade ?? o?.sinf ?? ""),
    questionRu: o?.questionRu ?? o?.question_ru ?? o?.savol_ru ?? "",
    optionsRu: Array.isArray(o?.optionsRu) ? o.optionsRu : Array.isArray(o?.options_ru) ? o.options_ru : ["", "", "", ""],
    explanationRu: o?.explanationRu ?? o?.explanation_ru ?? o?.izoh_ru ?? "",
    questionEn: o?.questionEn ?? o?.question_en ?? o?.savol_en ?? "",
    optionsEn: Array.isArray(o?.optionsEn) ? o.optionsEn : Array.isArray(o?.options_en) ? o.options_en : ["", "", "", ""],
    explanationEn: o?.explanationEn ?? o?.explanation_en ?? o?.izoh_en ?? "",
    olympiad: o?.olympiad === true || parseFlag(o?.olympiad ?? o?.olimpiada ?? ""),
  }));
}

/**
 * Faylni o'qib, qo'shishga tayyor savollar ro'yxatini tuzish.
 * Takroriy savollar (shu fan va sinfda matni bir xil — bazada yoki fayl ichida) o'tkazib yuboriladi.
 * @returns {{ valid: object[], duplicates: number, errors: {line: number, message: string}[], total: number }}
 */
export function prepareImport(fileName, text, categories, existing) {
  const records = /\.json$/i.test(fileName) ? recordsFromJson(text) : recordsFromCsv(text);

  const byId = new Map(categories.map((c) => [c.id, c.id]));
  const byName = new Map(
    categories.flatMap((c) => [[norm(c.name), c.id], ...[c.nameRu, c.nameEn].filter(Boolean).map((name) => [norm(name), c.id])]),
  );
  const keyOf = (q) => `${q.category}|${q.grade ?? ""}|${norm(q.question)}`;
  const seen = new Set(existing.map(keyOf));

  const valid = [];
  const errors = [];
  let duplicates = 0;

  for (const r of records) {
    const category = byId.get(norm(r.category)) ?? byName.get(norm(r.category));
    if (!category) {
      errors.push({ line: r.line, message: t('"{name}" degan fan topilmadi', { name: String(r.category).trim() || "—" }) });
      continue;
    }
    const question = {
      category,
      difficulty: DIFFICULTY_ALIASES[norm(r.difficulty)] ?? "",
      question: String(r.question ?? "").trim(),
      options: r.options.map((o) => String(o ?? "").trim()),
      answer: r.answer,
      explanation: String(r.explanation ?? "").trim(),
      grade: r.grade,
      questionRu: String(r.questionRu ?? "").trim(),
      optionsRu: (r.optionsRu ?? []).map((o) => String(o ?? "").trim()),
      explanationRu: String(r.explanationRu ?? "").trim(),
      questionEn: String(r.questionEn ?? "").trim(),
      optionsEn: (r.optionsEn ?? []).map((o) => String(o ?? "").trim()),
      explanationEn: String(r.explanationEn ?? "").trim(),
      olympiad: r.olympiad === true,
    };
    const problem = Number.isNaN(question.grade)
      ? t("Sinf 5 dan 11 gacha bo'lsin (yoki bo'sh qoldiring)")
      : validateQuestion(question);
    if (problem) {
      errors.push({ line: r.line, message: problem });
      continue;
    }
    const key = keyOf(question);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    valid.push(question);
  }

  return { valid, duplicates, errors, total: records.length };
}

const CSV_HEADER = [
  "fan", "daraja", "savol", "A", "B", "C", "D", "javob", "izoh", "sinf",
  "savol_ru", "A_ru", "B_ru", "C_ru", "D_ru", "izoh_ru", "olimpiada",
  "savol_en", "A_en", "B_en", "C_en", "D_en", "izoh_en",
];

/** Namuna fayl (import qilish uchun shablon) */
export const templateCsv = () =>
  toCsv([
    CSV_HEADER,
    [
      "math",
      "oson",
      "12 × 3 nechaga teng?",
      "36",
      "33",
      "39",
      "32",
      "A",
      "12 ni 3 ga ko'paytirsak 36 chiqadi.",
      "5",
      "Сколько будет 12 × 3?",
      "36",
      "33",
      "39",
      "32",
      "12 умножить на 3 — это 36.",
      "",
      "What is 12 × 3?",
      "36",
      "33",
      "39",
      "32",
      "12 multiplied by 3 is 36.",
    ],
    ["Tarix", "o'rta", "Samarqand qaysi daryo vodiysida joylashgan?", "Amudaryo", "Zarafshon", "Sirdaryo", "Chirchiq", "B", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ]);

/** Barcha savollar — import formatining o'zida (qayta import qilish mumkin) */
export const questionsCsv = (questions) =>
  toCsv([
    CSV_HEADER,
    ...questions.map((q) => [
      q.category,
      q.difficulty,
      q.question,
      ...q.options,
      LETTERS[q.answer],
      q.explanation ?? "",
      q.grade ?? "",
      q.questionRu ?? "",
      ...(q.optionsRu ?? ["", "", "", ""]),
      q.explanationRu ?? "",
      q.olympiad ? "ha" : "",
      q.questionEn ?? "",
      ...(q.optionsEn ?? ["", "", "", ""]),
      q.explanationEn ?? "",
    ]),
  ]);
