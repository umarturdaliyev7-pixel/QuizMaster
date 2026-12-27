/**
 * Inglizcha tarjimalarni tekshiradi va supabase/006_ingliz_tili.sql faylini yaratadi.
 *
 * Ishga tushirish:  npm run build:sql:en
 *
 * Tarjimalar qo'lda tahrir qilinadigan joy — supabase/content/en/:
 *   categories.mjs — fanlar nomi va tavsifi;
 *   base.mjs       — setup.sql dagi 60 ta asosiy savol;
 *   sinf-XX.mjs    — 5–11-sinf savollari (supabase/content/sinf-XX.mjs bilan bir xil tartibda);
 *   olimpiada.mjs  — olimpiada savollari (supabase/content/olimpiada.mjs bilan bir xil tartibda).
 *
 * SQL faqat o'zbekchasi o'zgarmagan savollarga tarjima yozadi (admin tahrirlagan savolga
 * eski tarjima tushib qolmasin) va tarjimasi bor savolga tegmaydi.
 * SQL faylni qo'lda tahrirlamang: keyingi ishga tushirishda qayta yoziladi.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(root, "supabase", "006_ingliz_tili.sql");
const GRADES = [5, 6, 7, 8, 9, 10, 11];
const PARTIAL = process.argv.includes("--partial");
const MAX_EXPLANATION = 500; // admin paneldagi chegara (src/admin/questionRules.js)
const MAX_NAME = 50;
const MAX_DESCRIPTION = 100;
const CYRILLIC = /[\u0400-\u04FF]/;
const LATIN = /[A-Za-z]/;
// Inglizcha matnda qolib ketgan o'zbekcha so'zlar (ona tili, adabiyot va til fanlarida misol sifatida bo'lishi mumkin)
const UZBEK_WORDS = /\b(nechaga|qaysi|qanday|nechta|bo'l\w*|teng|savol|javob|ta|va|bilan|uchun|yil\w*|emas|hisoblanadi)\b/i;
// Kirill harfi faqat rus tili fanida (misol so'zlar) bo'lishi mumkin
const CYRILLIC_ALLOWED = new Set(["rus-tili"]);
const EXAMPLE_CATEGORIES = new Set(["ona-tili", "adabiyot", "english", "rus-tili"]);
// O'nli kasr vergul bilan (6,25). Inglizchada nuqta yoziladi (6.25); 300,000 kabi minglik ajratgich bunga kirmaydi
const DECIMAL_COMMA = /(\d),(\d{1,2})(?!\d)/g;
const toDecimalPoint = (text) => text.replace(DECIMAL_COMMA, "$1.$2");

const load = async (file) => (await import(pathToFileURL(path.join(root, file)).href)).default;
const md5 = (question, options) => createHash("md5").update(`${question}|${options.join("|")}`, "utf8").digest("hex");

/** Ilovadagi hashString bilan bir xil (src/utils/quizUtils.js, scripts/build-grade-sql.mjs) */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const errors = [];
const warnings = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);

/* ───────── Fanlar ───────── */

const enCategories = await load("supabase/content/en/categories.mjs");
const uzCategories = await load("supabase/content/categories.mjs");
const categoryIds = ["math", "history", "english", "it", "general", ...uzCategories.map((c) => c.id)];
for (const id of categoryIds) {
  const entry = enCategories[id];
  if (!entry) {
    fail(`fan ${id}`, "inglizcha nomi yo'q");
    continue;
  }
  const [name, description] = entry;
  if (name.trim().length < 2 || name.trim().length > MAX_NAME) fail(`fan ${id}`, `nomi 2–${MAX_NAME} belgi bo'lsin`);
  if (description.length > MAX_DESCRIPTION) fail(`fan ${id}`, `tavsifi ${MAX_DESCRIPTION} belgidan uzun`);
  if (CYRILLIC.test(name + description)) fail(`fan ${id}`, "inglizcha nomda kirill harfi bor");
}
for (const id of Object.keys(enCategories)) if (!categoryIds.includes(id)) fail(`fan ${id}`, "bunday fan yo'q");

/* ───────── Savol tarjimasini tekshirish ───────── */

const rows = [];

/**
 * @param uz  { id, category, question, options (bazadagi tartibda), answer }
 * @param en  [savol, variantlar | null, izoh]; variantlar — bazadagi tartibda
 */
function addRow(uz, en) {
  const { id, category } = uz;
  if (!Array.isArray(en) || en.length !== 3) return fail(id, "3 ta qiymat bo'lishi kerak: [savol, variantlar | null, izoh]");
  const [rawQuestion, rawOptions, rawExplanation] = en;
  const question = String(rawQuestion ?? "").trim();
  const explanation = String(rawExplanation ?? "").trim();
  // Variantlar berilmasa, o'zbekchasi olinadi — o'nli kasrdagi vergul nuqtaga almashtiriladi
  const options = rawOptions === null ? uz.options.map(toDecimalPoint) : rawOptions.map((o) => String(o).trim());

  if (question.length < 5) fail(id, "savol juda qisqa");
  if ([question, ...options, explanation].some((t) => new RegExp(DECIMAL_COMMA.source).test(t))) {
    fail(id, "o'nli kasrda vergul bor: inglizchada nuqta yozing (6,25 → 6.25)");
  }
  if (!LATIN.test(question)) fail(id, "savolda lotin harfi yo'q");
  if (!CYRILLIC_ALLOWED.has(category) && [question, ...options, explanation].some((t) => CYRILLIC.test(t))) {
    fail(id, "inglizcha matnda kirill harfi bor");
  }
  if (options.length !== 4 || options.some((o) => !o)) fail(id, "4 ta to'liq variant bo'lsin");
  if (new Set(options.map((o) => o.toLowerCase())).size !== 4) fail(id, "variantlar takrorlangan");
  if (!explanation) fail(id, "izoh yo'q");
  if (explanation.length > MAX_EXPLANATION) fail(id, `izoh ${MAX_EXPLANATION} belgidan uzun (${explanation.length})`);
  if (explanation && !LATIN.test(explanation)) warn(id, "izohda lotin harfi yo'q (faqat formula bo'lsa — to'g'ri)");
  if (question === uz.question && !EXAMPLE_CATEGORIES.has(category) && LATIN.test(question)) warn(id, "savol o'zbekchasi bilan bir xil");

  if (!EXAMPLE_CATEGORIES.has(category)) {
    if ([question, ...options, explanation].some((s) => UZBEK_WORDS.test(s))) warn(id, "o'zbekcha so'z qolgan bo'lishi mumkin");
    // Variantlar o'zbekchasidan olinsa, ularda so'z (sm, km, ta ...) bo'lmasligi kerak
    if (rawOptions === null && uz.options.some((o) => /[a-z]{2,}/i.test(o))) {
      warn(id, `variantlar o'zbekchasi bilan bir xil: ${uz.options.join(" | ")}`);
    }
  }
  rows.push({ id, uzMd5: md5(uz.question, uz.options), question, options, explanation });
}

/* ───────── Asosiy savollar (setup.sql) ───────── */

const unquote = (s) => s.replaceAll("''", "'");
const setup = readFileSync(path.join(root, "supabase", "setup.sql"), "utf8");
const lineRe = /^\s*\('([^']+)', '([^']+)', '(?:easy|medium|hard)', '((?:[^']|'')*)', array\[(.*)\], ([0-3])\),?$/;
const baseUz = [];
for (const line of setup.split(/\r?\n/)) {
  const m = line.match(lineRe);
  if (!m) continue;
  const options = [...m[4].matchAll(/'((?:[^']|'')*)'/g)].map((o) => unquote(o[1]));
  baseUz.push({ id: m[1], category: m[2], question: unquote(m[3]), options, answer: Number(m[5]) });
}
if (baseUz.length !== 60) fail("setup.sql", `60 ta asosiy savol kutilgan, topildi: ${baseUz.length}`);

const enBase = await load("supabase/content/en/base.mjs");
for (const uz of baseUz) {
  if (!enBase[uz.id]) fail(uz.id, "inglizcha tarjimasi yo'q");
  else addRow(uz, enBase[uz.id]);
}
for (const id of Object.keys(enBase)) if (!baseUz.some((q) => q.id === id)) fail(id, "setup.sql da bunday savol yo'q");

/* ───────── 5–11-sinf savollari ───────── */

const perGrade = {};
for (const grade of GRADES) {
  const name = `sinf-${String(grade).padStart(2, "0")}.mjs`;
  const uzData = await load(`supabase/content/${name}`);
  let enData;
  try {
    enData = await load(`supabase/content/en/${name}`);
  } catch (err) {
    if (err.code !== "ERR_MODULE_NOT_FOUND") throw err;
    // --partial: tarjima hali tugamagan bo'lsa, borini tekshirish uchun
    (PARTIAL ? warn : fail)(`en/${name}`, "fayl topilmadi");
    continue;
  }
  perGrade[grade] = 0;

  for (const [category, list] of Object.entries(uzData)) {
    const enList = enData[category];
    if (!enList) {
      fail(`${grade}-sinf ${category}`, "inglizcha tarjimasi yo'q");
      continue;
    }
    if (enList.length !== list.length) fail(`${grade}-sinf ${category}`, `savollar soni mos emas: ${list.length} ↔ ${enList.length}`);

    list.forEach((item, index) => {
      const id = `s${grade}-${category}-${String(index + 1).padStart(2, "0")}`;
      const [, rawQuestion, ...rest] = item;
      const correct = rest[0].trim();
      const wrong = rest.slice(1, 4).map((o) => o.trim());
      const answer = hashString(id) % 4;
      const place = (four) => {
        const shuffled = four.slice(1);
        shuffled.splice(answer, 0, four[0]);
        return shuffled;
      };
      const uz = { id, category, question: rawQuestion.trim(), options: place([correct, ...wrong]), answer };
      const en = enList[index];
      if (!en) return;
      const enOptions = en[1] === null ? null : Array.isArray(en[1]) && en[1].length === 4 ? place(en[1].map((o) => String(o).trim())) : [];
      addRow(uz, [en[0], enOptions, en[2]]);
      perGrade[grade]++;
    });
  }
  for (const category of Object.keys(enData)) if (!uzData[category]) fail(`${grade}-sinf ${category}`, "o'zbekchasida bunday fan yo'q");
}

/* ───────── Olimpiada savollari (005_olimpiada.sql) ───────── */

let olympiadCount = 0;
{
  const uzOlympiad = await load("supabase/content/olimpiada.mjs");
  let enOlympiad = null;
  try {
    enOlympiad = await load("supabase/content/en/olimpiada.mjs");
  } catch (err) {
    if (err.code !== "ERR_MODULE_NOT_FOUND") throw err;
    (PARTIAL ? warn : fail)("en/olimpiada.mjs", "fayl topilmadi");
  }
  if (enOlympiad) {
    for (const [category, list] of Object.entries(uzOlympiad)) {
      const enList = enOlympiad[category];
      if (!enList) {
        fail(`olimpiada ${category}`, "inglizcha tarjimasi yo'q");
        continue;
      }
      if (enList.length !== list.length) fail(`olimpiada ${category}`, `savollar soni mos emas: ${list.length} ↔ ${enList.length}`);
      list.forEach((item, index) => {
        // build-olympiad-sql.mjs bilan bir xil: id va to'g'ri javob o'rni
        const id = `olymp-${category}-${String(index + 1).padStart(2, "0")}`;
        const answer = hashString(id) % 4;
        const place = (list4) => {
          const [correct, ...wrong] = list4.map((o) => String(o).trim());
          wrong.splice(answer, 0, correct);
          return wrong;
        };
        const uz = { id, category, question: item[0].trim(), options: place(item[1]), answer };
        const en = enList[index];
        if (!en) return;
        const enOptions = en[1] === null ? null : Array.isArray(en[1]) && en[1].length === 4 ? place(en[1]) : [];
        addRow(uz, [en[0], enOptions, en[2]]);
        olympiadCount++;
      });
    }
    for (const category of Object.keys(enOlympiad)) if (!uzOlympiad[category]) fail(`olimpiada ${category}`, "o'zbekchasida bunday fan yo'q");
  }
}

if (errors.length > 0) {
  console.error(`Xatolar (${errors.length}):\n  ` + errors.join("\n  "));
  process.exit(1);
}

/* ───────── SQL yozish ───────── */

const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const arr = (list) => `array[${list.map(q).join(", ")}]`;

const categoryValues = categoryIds.map((id) => `  (${q(id)}, ${q(enCategories[id][0].trim())}, ${q(enCategories[id][1].trim())})`).join(",\n");
const questionValues = rows
  .map((r) => `  (${q(r.id)}, ${q(r.uzMd5)}, ${q(r.question)}, ${arr(r.options)}, ${q(r.explanation)})`)
  .join(",\n");

const sql = `-- =====================================================================
--  QuizMaster — 6-yangilanish: ingliz tili
--
--  Nima qo'shadi:
--    • fanlarga name_en, description_en ustunlari
--    • savollarga question_en, options_en, explanation_en ustunlari
--    • ${categoryIds.length} ta fan va ${rows.length} ta savolning (olimpiada savollari bilan) inglizcha tarjimasi
--
--  Talab: setup.sql va 002–005 fayllari avval ishga tushirilgan bo'lsin.
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: tarjimasi bor savol va fanlarga tegilmaydi,
--  o'zbekcha matni admin tomonidan o'zgartirilgan savolga tarjima yozilmaydi.
--
--  DIQQAT: bu fayl scripts/build-en-sql.mjs orqali yaratiladi.
--  Tarjimalarni supabase/content/en/ da tahrirlang va "npm run build:sql:en" ni ishga tushiring.
-- =====================================================================

-- ─────────────────────────────────────────────────────────────────────
-- Yangi ustunlar (bo'sh — tarjima yo'q, saytda o'zbekchasi ko'rinadi)
-- ─────────────────────────────────────────────────────────────────────

alter table public.categories add column if not exists name_en text;
alter table public.categories add column if not exists description_en text;
alter table public.categories drop constraint if exists categories_name_en_len;
alter table public.categories add constraint categories_name_en_len
  check (name_en is null or char_length(btrim(name_en)) between 2 and ${MAX_NAME});
alter table public.categories drop constraint if exists categories_description_en_len;
alter table public.categories add constraint categories_description_en_len
  check (description_en is null or char_length(description_en) <= ${MAX_DESCRIPTION});

alter table public.questions add column if not exists question_en text;
alter table public.questions add column if not exists options_en text[];
alter table public.questions add column if not exists explanation_en text;
alter table public.questions drop constraint if exists questions_en_complete;
alter table public.questions add constraint questions_en_complete
  check ((question_en is null) = (options_en is null));
alter table public.questions drop constraint if exists questions_question_en_len;
alter table public.questions add constraint questions_question_en_len
  check (question_en is null or char_length(btrim(question_en)) >= 5);
alter table public.questions drop constraint if exists questions_options_en_len;
alter table public.questions add constraint questions_options_en_len
  check (options_en is null or array_length(options_en, 1) = 4);
alter table public.questions drop constraint if exists questions_explanation_en_len;
alter table public.questions add constraint questions_explanation_en_len
  check (explanation_en is null or char_length(explanation_en) <= 1000);


-- ─────────────────────────────────────────────────────────────────────
-- Fanlarning inglizcha nomlari (nomi bor fanga tegilmaydi)
-- ─────────────────────────────────────────────────────────────────────

update public.categories as c
set name_en = v.name_en, description_en = v.description_en
from (values
${categoryValues}
) as v (id, name_en, description_en)
where c.id = v.id and c.name_en is null;


-- ─────────────────────────────────────────────────────────────────────
-- Savollarning inglizcha tarjimasi.
-- uz_md5 — o'zbekcha savol va variantlarning izi: savol admin panelda o'zgartirilgan
-- bo'lsa, eski tarjima yozilmaydi (uni admin paneldan qo'shish mumkin).
-- ─────────────────────────────────────────────────────────────────────

update public.questions as qs
set question_en = v.question_en, options_en = v.options_en, explanation_en = v.explanation_en
from (values
${questionValues}
) as v (id, uz_md5, question_en, options_en, explanation_en)
where qs.id = v.id
  and qs.question_en is null
  and md5(qs.question || '|' || array_to_string(qs.options, '|')) = v.uz_md5;


-- PostgREST sxema keshini yangilash (yangi ustunlar API'da darhol ko'rinishi uchun)
notify pgrst, 'reload schema';

-- Natija: nechta savolda inglizcha tarjima bor
select count(*) filter (where question_en is not null) as tarjimasi_bor, count(*) as jami_savollar
from public.questions;
`;

if (PARTIAL) console.log("--partial: SQL yozilmadi (faqat tekshiruv)");
else writeFileSync(OUTPUT, sql);

/* ───────── Hisobot ───────── */

console.log(`${PARTIAL ? "Tekshirildi" : "Yozildi"}: ${path.relative(root, OUTPUT)} — ${categoryIds.length} ta fan, ${rows.length} ta savol (${Math.round(sql.length / 1024)} KB)`);
console.log(`  Asosiy: ${baseUz.length}; sinflar: ${GRADES.map((g) => `${g}: ${perGrade[g] ?? 0}`).join(", ")}; olimpiada: ${olympiadCount}`);
if (warnings.length > 0) console.log(`Ogohlantirishlar (${warnings.length}):\n  ` + warnings.join("\n  "));
