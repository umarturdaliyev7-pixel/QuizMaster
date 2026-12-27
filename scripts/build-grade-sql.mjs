/**
 * supabase/content/ dagi 5–11-sinf savollarini tekshiradi va
 * supabase/003_sinflar_va_oyinlar.sql faylini yaratadi.
 *
 * Ishga tushirish:  npm run build:sql
 *
 * Savollar qo'lda tahrir qilinadigan joy — supabase/content/sinf-XX.mjs.
 * SQL faylni qo'lda tahrirlamang: keyingi ishga tushirishda qayta yoziladi.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import newCategories from "../supabase/content/categories.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(root, "supabase", "003_sinflar_va_oyinlar.sql");

const GRADES = [5, 6, 7, 8, 9, 10, 11];
const LEVELS = { e: "easy", m: "medium", h: "hard" };
const MAX_EXPLANATION = 500; // admin paneldagi chegara (src/admin/questionRules.js)
const COLORS = new Set(["bg-lilac", "bg-sun", "bg-peach", "bg-sky", "bg-mint"]);
const ICONS = new Set(["sigma", "shapes", "pen", "feather", "speech", "atom", "flask", "dna", "map", "scale"]);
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

/* ───────── Fanlarni tekshirish ───────── */

for (const c of newCategories) {
  if (!/^[a-z0-9-]{2,40}$/.test(c.id)) fail(`fan ${c.id}`, "id formati noto'g'ri");
  if (c.name.trim().length < 2 || c.name.trim().length > 40) fail(`fan ${c.id}`, "nomi 2–40 belgi bo'lsin");
  if (!COLORS.has(c.color)) fail(`fan ${c.id}`, `rang noto'g'ri: ${c.color}`);
  if (!ICONS.has(c.icon)) fail(`fan ${c.id}`, `belgi (icon) ro'yxatda yo'q: ${c.icon}`);
}

/* ───────── Savollarni o'qish va tekshirish ───────── */

const rows = [];
const perGrade = {};
for (const grade of GRADES) {
  const file = path.join(root, "supabase", "content", `sinf-${String(grade).padStart(2, "0")}.mjs`);
  const { default: data } = await import(pathToFileURL(file).href);
  perGrade[grade] = {};

  for (const [category, list] of Object.entries(data)) {
    if (!CATEGORY_IDS.has(category)) fail(`${grade}-sinf`, `noma'lum fan: ${category}`);
    const texts = new Set();
    perGrade[grade][category] = list.length;

    list.forEach((item, index) => {
      const id = `s${grade}-${category}-${String(index + 1).padStart(2, "0")}`;
      if (!Array.isArray(item) || item.length !== 7) {
        fail(id, "7 ta qiymat bo'lishi kerak: [daraja, savol, to'g'ri, xato1, xato2, xato3, izoh]");
        return;
      }
      const [level, rawQuestion, ...rest] = item;
      const question = rawQuestion.trim();
      const correct = rest[0].trim();
      const wrong = rest.slice(1, 4).map((o) => o.trim());
      const explanation = rest[4].trim();

      if (!LEVELS[level]) fail(id, `daraja e/m/h bo'lsin, berilgan: ${level}`);
      if (question.length < 5) fail(id, "savol juda qisqa");
      if (texts.has(question.toLowerCase())) fail(id, "shu fanda bunday savol bor");
      texts.add(question.toLowerCase());

      const options = [correct, ...wrong];
      if (options.some((o) => o.length === 0)) fail(id, "bo'sh variant bor");
      if (new Set(options.map((o) => o.toLowerCase())).size !== 4) fail(id, "variantlar takrorlangan");
      if (!explanation) fail(id, "izoh yo'q");
      if (explanation.length > MAX_EXPLANATION) fail(id, `izoh ${MAX_EXPLANATION} belgidan uzun (${explanation.length})`);
      // Rus tilidan boshqa fanlarda kirill harfi tasodifan aralashib qolmasin
      if (category !== "rus-tili" && [question, ...options, explanation].some((t) => CYRILLIC.test(t))) {
        fail(id, "kirill harfi aralashgan");
      }

      // To'g'ri javobni barqaror "tasodifiy" o'ringa qo'yamiz
      const answer = hashString(id) % 4;
      const shuffled = [...wrong];
      shuffled.splice(answer, 0, correct);
      rows.push({ id, category, grade, difficulty: LEVELS[level], question, options: shuffled, answer, explanation });
    });
  }
}

if (errors.length > 0) {
  console.error(`Xatolar (${errors.length}):\n  ` + errors.join("\n  "));
  process.exit(1);
}

/* ───────── SQL yozish ───────── */

const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const arr = (list) => `array[${list.map(q).join(", ")}]`;

const categoryValues = newCategories
  .map((c) => `  (${q(c.id)}, ${q(c.name)}, ${q(c.description)}, ${q(c.icon)}, ${q(c.color)}, ${c.sort_order})`)
  .join(",\n");

const questionValues = rows
  .map(
    (r) =>
      `  (${q(r.id)}, ${q(r.category)}, ${r.grade}, ${q(r.difficulty)}, ${q(r.question)}, ${arr(r.options)}, ${r.answer}, ${q(r.explanation)})`,
  )
  .join(",\n");

const sql = `-- =====================================================================
--  QuizMaster — 3-yangilanish: 5–11-sinf testlari va o'yinlar
--
--  Nima qo'shadi:
--    • savollar va natijalarga "grade" (sinf) ustuni
--    • yangi fanlar: ${newCategories.map((c) => c.name).join(", ")}
--    • 5–11-sinflar uchun ${rows.length} ta savol (izohlari bilan)
--    • o'yinlar reytingi uchun game_scores jadvali
--
--  Talab: supabase/setup.sql va supabase/002_features.sql avval ishga tushirilgan bo'lsin.
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: mavjud ma'lumotlar o'chirilmaydi va
--  admin tahrirlagan savollar qayta yozilmaydi.
--
--  DIQQAT: bu fayl scripts/build-grade-sql.mjs orqali yaratiladi.
--  Savollarni supabase/content/sinf-XX.mjs da tahrirlang va "npm run build:sql" ni ishga tushiring.
-- =====================================================================

-- ─────────────────────────────────────────────────────────────────────
-- Sinf ustuni: savol qaysi sinf uchun (bo'sh — umumiy savol)
-- ─────────────────────────────────────────────────────────────────────

alter table public.questions add column if not exists grade smallint;
alter table public.questions drop constraint if exists questions_grade_range;
alter table public.questions add constraint questions_grade_range
  check (grade is null or grade between 5 and 11);
create index if not exists questions_grade_idx on public.questions (grade, category_id);

-- Natija qaysi sinf testida olingani (reytingda sinf bo'yicha saralash uchun)
alter table public.results add column if not exists grade smallint;
alter table public.results drop constraint if exists results_grade_range;
alter table public.results add constraint results_grade_range
  check (grade is null or grade between 5 and 11);
grant insert (grade) on public.results to authenticated;


-- ─────────────────────────────────────────────────────────────────────
-- O'yinlar reytingi
-- ─────────────────────────────────────────────────────────────────────

create table if not exists public.game_scores (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game        text not null check (game in ('speed_math', 'true_false', 'memory')),
  score       integer not null check (score between 0 and 10000),
  created_at  timestamptz not null default now()
);
create index if not exists game_scores_game_idx on public.game_scores (game, score desc);
create index if not exists game_scores_user_idx on public.game_scores (user_id, game);

alter table public.game_scores enable row level security;

-- Kirganlar reytingni ko'radi, har kim faqat o'z natijasini qo'shadi, admin o'chiradi
drop policy if exists game_scores_select on public.game_scores;
create policy game_scores_select on public.game_scores
  for select to authenticated using (true);

drop policy if exists game_scores_insert_own on public.game_scores;
create policy game_scores_insert_own on public.game_scores
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists game_scores_admin_delete on public.game_scores;
create policy game_scores_admin_delete on public.game_scores
  for delete to authenticated using ((select public.is_admin()));

-- user_id va created_at ni mijoz yubora olmaydi (server o'zi qo'yadi)
revoke all on public.game_scores from anon, authenticated;
grant select, delete on public.game_scores to authenticated;
grant insert (game, score) on public.game_scores to authenticated;

-- Bitta o'yin natijasini 5 soniyada bir martadan ko'p yuborib bo'lmaydi
create or replace function public.game_scores_rate_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.game_scores g
    where g.user_id = new.user_id
      and g.game = new.game
      and g.created_at > now() - interval '5 seconds'
  ) then
    raise exception 'Natija juda tez yuborildi. Birozdan keyin qayta urining.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists game_scores_rate_limit on public.game_scores;
create trigger game_scores_rate_limit
  before insert on public.game_scores
  for each row execute function public.game_scores_rate_limit();


-- ─────────────────────────────────────────────────────────────────────
-- Yangi fanlar (bor bo'lsa — tegilmaydi)
-- ─────────────────────────────────────────────────────────────────────

insert into public.categories (id, name, description, icon, color, sort_order) values
${categoryValues}
on conflict (id) do nothing;


-- ─────────────────────────────────────────────────────────────────────
-- 5–11-sinf savollari (bor bo'lsa — tegilmaydi)
-- ─────────────────────────────────────────────────────────────────────

insert into public.questions (id, category_id, grade, difficulty, question, options, answer, explanation) values
${questionValues}
on conflict (id) do nothing;


-- PostgREST sxema keshini yangilash (yangi ustun va jadval API'da darhol ko'rinishi uchun)
notify pgrst, 'reload schema';
`;

writeFileSync(OUTPUT, sql);

/* ───────── Hisobot ───────── */

const byAnswer = [0, 0, 0, 0];
rows.forEach((r) => byAnswer[r.answer]++);
console.log(`Yozildi: ${path.relative(root, OUTPUT)} — ${rows.length} ta savol, ${newCategories.length} ta yangi fan`);
for (const grade of GRADES) {
  const parts = Object.entries(perGrade[grade]).map(([c, n]) => `${c} ${n}`);
  console.log(`  ${grade}-sinf: ${parts.join(", ")}`);
}
console.log(`  To'g'ri javob o'rni (A/B/C/D): ${byAnswer.join(" / ")}`);
