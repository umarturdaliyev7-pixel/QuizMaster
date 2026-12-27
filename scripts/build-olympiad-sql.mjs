/**
 * supabase/content/olimpiada.mjs dagi olimpiada savollarini tekshiradi va
 * supabase/005_olimpiada.sql faylini yaratadi.
 *
 * Ishga tushirish:  npm run build:sql:olimpiada
 *
 * Savollar qo'lda tahrir qilinadigan joy — supabase/content/olimpiada.mjs.
 * SQL faylni qo'lda tahrirlamang: keyingi ishga tushirishda qayta yoziladi.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import olympiad from "../supabase/content/olimpiada.mjs";
import newCategories from "../supabase/content/categories.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(root, "supabase", "005_olimpiada.sql");

const PER_SUBJECT = 10; // ilovadagi OLYMPIAD_LENGTH bilan bir xil (src/utils/quizUtils.js)
const MAX_EXPLANATION = 500; // admin paneldagi chegara (src/admin/questionRules.js)
const CATEGORY_IDS = new Set(["math", "history", "english", "it", "general", ...newCategories.map((c) => c.id)]);
const CYRILLIC = /[\u0400-\u04FF]/;

/** Ilovadagi hashString bilan bir xil (src/utils/quizUtils.js) — javob o'rni barqaror bo'lishi uchun */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const checkOptions = (id, options, lang) => {
  if (!Array.isArray(options) || options.length !== 4) {
    fail(id, `${lang}: 4 ta variant bo'lishi kerak`);
    return false;
  }
  if (options.some((o) => typeof o !== "string" || o.trim().length === 0)) fail(id, `${lang}: bo'sh variant bor`);
  else if (new Set(options.map((o) => o.trim().toLowerCase())).size !== 4) fail(id, `${lang}: variantlar takrorlangan`);
  return true;
};

/* ───────── Savollarni tekshirish ───────── */

const rows = [];
for (const [category, list] of Object.entries(olympiad)) {
  if (!CATEGORY_IDS.has(category)) fail(category, "noma'lum fan");
  if (list.length !== PER_SUBJECT) fail(category, `${PER_SUBJECT} ta savol bo'lishi kerak, berilgan: ${list.length}`);
  const texts = new Set();

  list.forEach((item, index) => {
    const id = `olymp-${category}-${String(index + 1).padStart(2, "0")}`;
    if (!Array.isArray(item) || item.length !== 6) {
      fail(id, "6 ta qiymat bo'lishi kerak: [savol, variantlar, izoh, savol_ru, variantlar_ru | null, izoh_ru]");
      return;
    }
    const [rawQuestion, rawOptions, rawExplanation, rawQuestionRu, rawOptionsRu, rawExplanationRu] = item;
    const question = rawQuestion.trim();
    const explanation = rawExplanation.trim();
    const questionRu = rawQuestionRu.trim();
    const explanationRu = rawExplanationRu.trim();

    if (question.length < 5) fail(id, "savol juda qisqa");
    if (questionRu.length < 5) fail(id, "ruscha savol juda qisqa");
    if (texts.has(question.toLowerCase())) fail(id, "shu fanda bunday savol bor");
    texts.add(question.toLowerCase());

    if (!checkOptions(id, rawOptions, "uz")) return;
    const options = rawOptions.map((o) => o.trim());
    const optionsRu = rawOptionsRu === null ? options : rawOptionsRu;
    if (!checkOptions(id, optionsRu, "ru")) return;

    if (!explanation || !explanationRu) fail(id, "izoh yo'q");
    if (explanation.length > MAX_EXPLANATION) fail(id, `izoh ${MAX_EXPLANATION} belgidan uzun (${explanation.length})`);
    if (explanationRu.length > MAX_EXPLANATION) fail(id, `ruscha izoh ${MAX_EXPLANATION} belgidan uzun (${explanationRu.length})`);

    // O'zbekcha matnga kirill harfi aralashmasin, ruschasi esa haqiqatan ruscha bo'lsin
    if ([question, ...options, explanation].some((t) => CYRILLIC.test(t))) fail(id, "o'zbekcha matnda kirill harfi bor");
    if (!CYRILLIC.test(questionRu)) fail(id, "ruscha savolda kirill harfi yo'q");
    if (!CYRILLIC.test(explanationRu)) fail(id, "ruscha izohda kirill harfi yo'q");

    // To'g'ri javob (ro'yxatda birinchi) barqaror "tasodifiy" o'ringa qo'yiladi — ikkala tilda bir xil
    const answer = hashString(id) % 4;
    const place = (list4) => {
      const [correct, ...wrong] = list4.map((o) => o.trim());
      wrong.splice(answer, 0, correct);
      return wrong;
    };
    rows.push({
      id,
      category,
      question,
      options: place(options),
      answer,
      explanation,
      questionRu,
      optionsRu: place(optionsRu),
      explanationRu,
    });
  });
}

if (errors.length > 0) {
  console.error(`Xatolar (${errors.length}):\n  ` + errors.join("\n  "));
  process.exit(1);
}

/* ───────── SQL yozish ───────── */

const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const arr = (list) => `array[${list.map(q).join(", ")}]`;

const values = rows
  .map(
    (r) =>
      `  (${q(r.id)}, ${q(r.category)}, ${q(r.question)}, ${arr(r.options)}, ${r.answer}, ${q(r.explanation)},\n` +
      `   ${q(r.questionRu)}, ${arr(r.optionsRu)}, ${q(r.explanationRu)})`,
  )
  .join(",\n");

const subjects = Object.keys(olympiad);

const sql = `-- =====================================================================
--  QuizMaster — 5-yangilanish: olimpiada testlari
--
--  Nima qo'shadi:
--    • savollarga "olympiad" belgisi (olimpiada savollari oddiy testlarga aralashmaydi)
--    • ${subjects.length} ta fandan ${rows.length} ta qiyin olimpiada savoli (o'zbekcha va ruscha, izohlari bilan)
--
--  Talab: setup.sql, 002_features.sql, 003_sinflar_va_oyinlar.sql va 004_rus_tili.sql
--  avval ishga tushirilgan bo'lsin (ruscha ustunlar 004 da qo'shiladi).
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: mavjud ma'lumotlar o'chirilmaydi va
--  admin tahrirlagan savollar qayta yozilmaydi.
--
--  DIQQAT: bu fayl scripts/build-olympiad-sql.mjs orqali yaratiladi.
--  Savollarni supabase/content/olimpiada.mjs da tahrirlang va
--  "npm run build:sql:olimpiada" ni ishga tushiring.
-- =====================================================================

-- ─────────────────────────────────────────────────────────────────────
-- Olimpiada belgisi: true — savol faqat «Olimpiada» bo'limida chiqadi
-- ─────────────────────────────────────────────────────────────────────

alter table public.questions add column if not exists olympiad boolean not null default false;
create index if not exists questions_olympiad_idx on public.questions (category_id) where olympiad;


-- ─────────────────────────────────────────────────────────────────────
-- Olimpiada savollari (bor bo'lsa — tegilmaydi; fani o'chirilgan bo'lsa — o'tkazib yuboriladi)
-- ─────────────────────────────────────────────────────────────────────

insert into public.questions
  (id, category_id, difficulty, olympiad, question, options, answer, explanation,
   question_ru, options_ru, explanation_ru)
select v.id, v.category_id, 'hard', true, v.question, v.options, v.answer, v.explanation,
       v.question_ru, v.options_ru, v.explanation_ru
from (values
${values}
) as v (id, category_id, question, options, answer, explanation, question_ru, options_ru, explanation_ru)
where exists (select 1 from public.categories c where c.id = v.category_id)
on conflict (id) do nothing;


-- PostgREST sxema keshini yangilash (yangi ustun API'da darhol ko'rinishi uchun)
notify pgrst, 'reload schema';

-- Natija: fanlar bo'yicha olimpiada savollari soni
select category_id, count(*) as olimpiada_savollari
from public.questions
where olympiad
group by category_id
order by category_id;
`;

writeFileSync(OUTPUT, sql);

/* ───────── Hisobot ───────── */

const byAnswer = [0, 0, 0, 0];
rows.forEach((r) => byAnswer[r.answer]++);
console.log(`Yozildi: ${path.relative(root, OUTPUT)} — ${rows.length} ta savol, ${subjects.length} ta fan`);
console.log(`  Fanlar: ${subjects.map((s) => `${s} ${olympiad[s].length}`).join(", ")}`);
console.log(`  To'g'ri javob o'rni (A/B/C/D): ${byAnswer.join(" / ")}`);
