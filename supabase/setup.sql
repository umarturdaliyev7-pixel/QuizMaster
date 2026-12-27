-- =====================================================================
--  QuizMaster — Supabase sozlamasi
--  Jadvallar, xavfsizlik qoidalari (RLS), funksiyalar va boshlang'ich ma'lumotlar.
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: mavjud jadvallar va ma'lumotlar o'chirilmaydi.
-- =====================================================================


-- ─────────────────────────────────────────────────────────────────────
-- 1. Jadvallar
-- ─────────────────────────────────────────────────────────────────────

-- Foydalanuvchi profillari (auth.users bilan 1:1). Ro'yxatdan o'tganda trigger yaratadi.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name        text not null check (char_length(btrim(name)) between 2 and 30),
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- Fanlar
create table if not exists public.categories (
  id          text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name        text not null check (char_length(btrim(name)) between 2 and 40),
  description text not null default '',
  icon        text not null default 'sparkles',
  color       text not null default 'bg-lilac'
              check (color in ('bg-lilac', 'bg-sun', 'bg-peach', 'bg-sky', 'bg-mint')),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Savollar (answer — to'g'ri variant indeksi, 0–3)
create table if not exists public.questions (
  id          text primary key default gen_random_uuid()::text,
  category_id text not null references public.categories (id) on delete cascade,
  difficulty  text not null check (difficulty in ('easy', 'medium', 'hard')),
  question    text not null check (char_length(btrim(question)) >= 5),
  options     text[] not null check (array_length(options, 1) = 4),
  answer      smallint not null check (answer between 0 and 3),
  created_at  timestamptz not null default now()
);
create index if not exists questions_category_idx on public.questions (category_id, difficulty);

-- Test natijalari (reyting). category — fan id si yoki 'daily' (kunlik test).
create table if not exists public.results (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category      text not null,
  category_name text not null,
  difficulty    text not null check (difficulty in ('easy', 'medium', 'hard', 'mixed')),
  score         integer not null check (score between 0 and 1000),
  correct       integer not null check (correct >= 0),
  total         integer not null check (total between 1 and 50),
  percent       integer not null check (percent between 0 and 100),
  max_streak    integer not null default 0 check (max_streak >= 0),
  avg_time      numeric(5, 1) not null default 0 check (avg_time >= 0),
  created_at    timestamptz not null default now(),
  check (correct <= total)
);
create index if not exists results_user_idx on public.results (user_id);
create index if not exists results_created_idx on public.results (created_at desc);

-- "Xatolar ustida ishlash" uchun: foydalanuvchi xato javob bergan savollar
create table if not exists public.mistakes (
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, question_id)
);


-- ─────────────────────────────────────────────────────────────────────
-- 2. Funksiyalar
-- ─────────────────────────────────────────────────────────────────────

-- Joriy foydalanuvchi adminmi
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Ro'yxatdan o'tganda profil yaratish (ism va login signUp metama'lumotidan olinadi)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, name)
  values (
    new.id,
    lower(btrim(coalesce(
      new.raw_user_meta_data ->> 'username',
      'user_' || substr(replace(new.id::text, '-', ''), 1, 8)
    ))),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'name'), ''), 'Foydalanuvchi')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Login bandligini tekshirish (ro'yxatdan o'tish formasidan oldin)
create or replace function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where username = lower(btrim(p_username))
  );
$$;

-- Foydalanuvchi o'z hisobini o'chiradi (natijalari va xatolari ham o'chadi)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Avval hisobga kiring' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Admin: barcha foydalanuvchilar (email bilan)
create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  username text,
  name text,
  role text,
  created_at timestamptz,
  last_sign_in_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Faqat admin uchun' using errcode = '42501';
  end if;
  return query
    select p.id, u.email::text, p.username, p.name, p.role, p.created_at, u.last_sign_in_at
    from public.profiles p
    join auth.users u on u.id = p.id
    order by p.created_at desc;
end;
$$;

-- Admin: foydalanuvchini o'chirish
create or replace function public.admin_delete_user(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Faqat admin uchun' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'O''z hisobingizni bu yerdan o''chira olmaysiz' using errcode = '42501';
  end if;
  delete from auth.users where id = target;
end;
$$;

-- Funksiyalarga ruxsatlar
revoke execute on function public.delete_my_account() from public, anon;
revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;


-- ─────────────────────────────────────────────────────────────────────
-- 3. Xavfsizlik qoidalari (Row Level Security)
-- ─────────────────────────────────────────────────────────────────────

alter table public.profiles   enable row level security;
alter table public.categories enable row level security;
alter table public.questions  enable row level security;
alter table public.results    enable row level security;
alter table public.mistakes   enable row level security;

-- profiles: hamma kirganlar o'qiydi (reyting uchun), har kim faqat o'z ismini o'zgartiradi
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- role ustunini foydalanuvchi o'zi o'zgartira olmasin: faqat name ga ruxsat
revoke update on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;

-- categories: hamma o'qiydi, faqat admin o'zgartiradi
drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories
  for select to anon, authenticated using (true);

drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert on public.categories
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update on public.categories
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete on public.categories
  for delete to authenticated using ((select public.is_admin()));

-- questions: kirgan foydalanuvchilar o'qiydi, faqat admin o'zgartiradi
drop policy if exists questions_select on public.questions;
create policy questions_select on public.questions
  for select to authenticated using (true);

drop policy if exists questions_admin_insert on public.questions;
create policy questions_admin_insert on public.questions
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists questions_admin_update on public.questions;
create policy questions_admin_update on public.questions
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists questions_admin_delete on public.questions;
create policy questions_admin_delete on public.questions
  for delete to authenticated using ((select public.is_admin()));

-- results: kirganlar reytingni ko'radi, har kim faqat o'z natijasini qo'shadi, admin o'chiradi
drop policy if exists results_select on public.results;
create policy results_select on public.results
  for select to authenticated using (true);

drop policy if exists results_insert_own on public.results;
create policy results_insert_own on public.results
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists results_admin_delete on public.results;
create policy results_admin_delete on public.results
  for delete to authenticated using ((select public.is_admin()));

-- user_id va created_at ni mijoz yubora olmasin (server o'zi qo'yadi)
revoke insert on public.results from anon, authenticated;
grant insert (id, category, category_name, difficulty, score, correct, total, percent, max_streak, avg_time)
  on public.results to authenticated;

-- mistakes: har kim faqat o'zinikini ko'radi, qo'shadi va o'chiradi
drop policy if exists mistakes_select_own on public.mistakes;
create policy mistakes_select_own on public.mistakes
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists mistakes_insert_own on public.mistakes;
create policy mistakes_insert_own on public.mistakes
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists mistakes_delete_own on public.mistakes;
create policy mistakes_delete_own on public.mistakes
  for delete to authenticated using (user_id = (select auth.uid()));

revoke insert on public.mistakes from anon, authenticated;
grant insert (question_id) on public.mistakes to authenticated;


-- ─────────────────────────────────────────────────────────────────────
-- 3a. Jadval ruxsatlari (GRANT)
--     Yangi Supabase loyihalarida jadvallar API rollariga (anon, authenticated) avtomatik
--     ochilmaydi, shuning uchun ruxsatlar shu yerda aniq beriladi.
--     Qaysi qatorlarga ruxsat borligini yuqoridagi RLS qoidalari belgilaydi.
-- ─────────────────────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated;

-- fanlar: hamma o'qiydi; yozish — faqat admin (RLS)
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

-- savollar: kirganlar o'qiydi; yozish — faqat admin (RLS)
grant select, insert, update, delete on public.questions to authenticated;

-- profillar: o'qish; o'zgartirish faqat name ustuniga (yuqorida berilgan)
grant select on public.profiles to authenticated;

-- natijalar: o'qish; qo'shish faqat ruxsat etilgan ustunlarga (yuqorida); o'chirish — admin (RLS)
grant select, delete on public.results to authenticated;

-- xatolar: o'qish va o'chirish (faqat o'zinikini — RLS); qo'shish faqat question_id (yuqorida)
grant select, delete on public.mistakes to authenticated;


-- ─────────────────────────────────────────────────────────────────────
-- 4. Avval yaratilgan hisoblar uchun profil (trigger qo'shilishidan oldingilar)
-- ─────────────────────────────────────────────────────────────────────

insert into public.profiles (id, username, name)
select
  u.id,
  'user_' || substr(replace(u.id::text, '-', ''), 1, 8),
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'name'), ''), 'Foydalanuvchi')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;


-- ─────────────────────────────────────────────────────────────────────
-- 4a. Qo'shimcha imkoniyatlar (002_features.sql bilan bir xil)
-- ─────────────────────────────────────────────────────────────────────

-- ─────────────────────────────────────────────────────────────────────
-- Savol izohi: natija sahifasida "nega shu javob to'g'ri" ko'rinadi
-- ─────────────────────────────────────────────────────────────────────

alter table public.questions add column if not exists explanation text;
alter table public.questions drop constraint if exists questions_explanation_len;
alter table public.questions add constraint questions_explanation_len
  check (explanation is null or char_length(explanation) <= 1000);


-- ─────────────────────────────────────────────────────────────────────
-- Shikoyatlar: foydalanuvchi savoldagi xato haqida adminga xabar beradi
-- ─────────────────────────────────────────────────────────────────────

create table if not exists public.question_reports (
  id          uuid primary key default gen_random_uuid(),
  question_id text not null references public.questions (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason      text not null check (reason in ('wrong_answer', 'typo', 'unclear', 'other')),
  comment     text check (comment is null or char_length(comment) <= 500),
  status      text not null default 'open' check (status in ('open', 'resolved')),
  created_at  timestamptz not null default now()
);
create index if not exists question_reports_status_idx on public.question_reports (status, created_at desc);
create index if not exists question_reports_user_idx on public.question_reports (user_id);
-- Bitta foydalanuvchi bitta savol haqida bir vaqtda faqat bitta ochiq xabar qoldira oladi
create unique index if not exists question_reports_open_once
  on public.question_reports (question_id, user_id) where status = 'open';

alter table public.question_reports enable row level security;

-- har kim faqat o'z nomidan yuboradi; o'zinikini ko'radi; admin hammasini ko'radi va boshqaradi
drop policy if exists question_reports_insert_own on public.question_reports;
create policy question_reports_insert_own on public.question_reports
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists question_reports_select on public.question_reports;
create policy question_reports_select on public.question_reports
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists question_reports_admin_update on public.question_reports;
create policy question_reports_admin_update on public.question_reports
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists question_reports_admin_delete on public.question_reports;
create policy question_reports_admin_delete on public.question_reports
  for delete to authenticated using ((select public.is_admin()));

-- user_id, status va created_at ni foydalanuvchi o'zi yubora olmaydi; admin faqat status ni o'zgartiradi
revoke all on public.question_reports from anon, authenticated;
grant select, delete on public.question_reports to authenticated;
grant insert (question_id, reason, comment) on public.question_reports to authenticated;
grant update (status) on public.question_reports to authenticated;


-- ─────────────────────────────────────────────────────────────────────
-- Jonli reyting: yangi natijalar saytda sahifani yangilamasdan ko'rinadi
-- ─────────────────────────────────────────────────────────────────────

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'results'
     ) then
    alter publication supabase_realtime add table public.results;
  end if;
end $$;


-- ─────────────────────────────────────────────────────────────────────
-- 5. Boshlang'ich ma'lumotlar: fanlar va savollar
--    (mavjud yozuvlar o'zgartirilmaydi: on conflict do nothing)
-- ─────────────────────────────────────────────────────────────────────

insert into public.categories (id, name, description, icon, color, sort_order) values
  ('math', 'Matematika', 'Arifmetika, algebra va geometriya', 'calculator', 'bg-lilac', 1),
  ('history', 'Tarix', 'O''zbekiston va jahon tarixi', 'landmark', 'bg-sun', 2),
  ('english', 'Ingliz tili', 'Lug''at, grammatika va tarjima', 'languages', 'bg-peach', 3),
  ('it', 'IT', 'Kompyuter, dasturlash va internet', 'monitor', 'bg-sky', 4),
  ('general', 'Umumiy bilim', 'Geografiya, tabiat va qiziqarli faktlar', 'globe', 'bg-mint', 5)
on conflict (id) do nothing;

insert into public.questions (id, category_id, difficulty, question, options, answer) values
  ('math-1', 'math', 'easy', '7 × 8 nechaga teng?', array['54', '56', '64', '48'], 1),
  ('math-2', 'math', 'easy', '15 + 27 nechaga teng?', array['42', '32', '41', '52'], 0),
  ('math-3', 'math', 'easy', 'Uchburchak ichki burchaklarining yig''indisi necha gradus?', array['90°', '360°', '270°', '180°'], 3),
  ('math-4', 'math', 'easy', '100 ning 25 foizi nechaga teng?', array['20', '4', '25', '75'], 2),
  ('math-5', 'math', 'medium', '√144 nechaga teng?', array['12', '14', '11', '16'], 0),
  ('math-6', 'math', 'medium', '2 ning 10-darajasi nechaga teng?', array['512', '2048', '1024', '100'], 2),
  ('math-7', 'math', 'medium', '3x + 5 = 20 tenglamada x nechaga teng?', array['3', '5', '6', '15'], 1),
  ('math-8', 'math', 'medium', 'Quyidagilardan qaysi biri tub son?', array['15', '21', '27', '17'], 3),
  ('math-9', 'math', 'hard', 'log₂64 nechaga teng?', array['8', '6', '5', '32'], 1),
  ('math-10', 'math', 'hard', '5! (5 faktorial) nechaga teng?', array['25', '60', '120', '720'], 2),
  ('math-11', 'math', 'hard', 'Radiusi r bo''lgan doiraning yuzi qaysi formula bilan topiladi?', array['πr²', '2πr', 'πd', 'r²/2'], 0),
  ('math-12', 'math', 'hard', 'Arifmetik progressiyada a₁ = 3, d = 4 bo''lsa, a₁₀ nechaga teng?', array['43', '40', '36', '39'], 3),
  ('history-1', 'history', 'easy', 'O''zbekiston mustaqilligi qaysi yili e''lon qilingan?', array['1990', '1991', '1992', '1989'], 1),
  ('history-2', 'history', 'easy', 'Amir Temur qaysi yili tug''ilgan?', array['1336', '1370', '1405', '1220'], 0),
  ('history-3', 'history', 'easy', 'Ikkinchi jahon urushi qaysi yili tugagan?', array['1918', '1941', '1939', '1945'], 3),
  ('history-4', 'history', 'easy', 'Koinotga birinchi bo''lib uchgan inson kim?', array['Nil Armstrong', 'German Titov', 'Yuriy Gagarin', 'Valentina Tereshkova'], 2),
  ('history-5', 'history', 'medium', 'Mirzo Ulug''bek rasadxonasi qaysi shaharda joylashgan?', array['Buxoro', 'Samarqand', 'Xiva', 'Toshkent'], 1),
  ('history-6', 'history', 'medium', 'Hindistondagi Boburiylar sulolasiga kim asos solgan?', array['Zahiriddin Muhammad Bobur', 'Akbarshoh', 'Humoyun', 'Shoh Jahon'], 0),
  ('history-7', 'history', 'medium', '1492-yilda Amerika qit''asiga yetib kelgan sayyoh kim?', array['Vasko da Gama', 'Fernan Magellan', 'Marko Polo', 'Kristofor Kolumb'], 3),
  ('history-8', 'history', 'medium', 'Buyuk Ipak yo''li qaysi mamlakatdan boshlangan?', array['Hindiston', 'Eron', 'Xitoy', 'Misr'], 2),
  ('history-9', 'history', 'hard', 'Muhammad al-Xorazmiy qaysi fanning asoschisi hisoblanadi?', array['Algebra', 'Kimyo', 'Astronomiya', 'Tibbiyot'], 0),
  ('history-10', 'history', 'hard', 'Buyuk Fransuz inqilobi qaysi yili boshlangan?', array['1776', '1812', '1789', '1848'], 2),
  ('history-11', 'history', 'hard', 'Ibn Sinoning mashhur tibbiy asari qanday nomlanadi?', array['Boburnoma', 'Tib qonunlari', 'Qutadg''u bilig', 'Devonu lug''otit turk'], 1),
  ('history-12', 'history', 'hard', 'Rim imperiyasining birinchi imperatori kim bo''lgan?', array['Yuliy Sezar', 'Neron', 'Mark Antoniy', 'Avgust (Oktavian)'], 3),
  ('english-1', 'english', 'easy', '"Apple" so''zining tarjimasi qaysi?', array['Nok', 'Olma', 'Uzum', 'Shaftoli'], 1),
  ('english-2', 'english', 'easy', '"Kitob" ingliz tilida qanday bo''ladi?', array['Book', 'Pen', 'Desk', 'Bag'], 0),
  ('english-3', 'english', 'easy', '"Qizil" rang ingliz tilida qanday ataladi?', array['Blue', 'Green', 'Yellow', 'Red'], 3),
  ('english-4', 'english', 'easy', '"Go" fe''lining o''tgan zamon (Past Simple) shakli qaysi?', array['Goed', 'Gone', 'Went', 'Going'], 2),
  ('english-5', 'english', 'medium', 'She ___ to school every day.', array['go', 'goes', 'going', 'gone'], 1),
  ('english-6', 'english', 'medium', '"Child" so''zining ko''plik shakli qaysi?', array['Childs', 'Childes', 'Children', 'Childrens'], 2),
  ('english-7', 'english', 'medium', '"Expensive" so''zining antonimi qaysi?', array['Cheap', 'Rich', 'Costly', 'Large'], 0),
  ('english-8', 'english', 'medium', 'I have been living here ___ 2010.', array['for', 'from', 'at', 'since'], 3),
  ('english-9', 'english', 'hard', '"Write" fe''lining uchinchi shakli (Past Participle) qaysi?', array['Wrote', 'Written', 'Writed', 'Writing'], 1),
  ('english-10', 'english', 'hard', 'If I ___ you, I would study harder.', array['am', 'was being', 'were', 'be'], 2),
  ('english-11', 'english', 'hard', '"Enormous" so''zining sinonimi qaysi?', array['Huge', 'Tiny', 'Narrow', 'Quiet'], 0),
  ('english-12', 'english', 'hard', 'Neither John nor his friends ___ coming to the party.', array['is', 'was', 'be', 'are'], 3),
  ('it-1', 'it', 'easy', 'CPU nima?', array['Videokarta', 'Markaziy protsessor', 'Qattiq disk', 'Monitor'], 1),
  ('it-2', 'it', 'easy', '1 bayt necha bitga teng?', array['8', '4', '16', '1024'], 0),
  ('it-3', 'it', 'easy', 'RAM qanday xotira turi?', array['Doimiy xotira', 'Tashqi xotira', 'Operativ xotira', 'Bulutli xotira'], 2),
  ('it-4', 'it', 'easy', 'HTML nima?', array['Dasturlash tili', 'Ma''lumotlar bazasi', 'Operatsion tizim', 'Gipermatnni belgilash tili'], 3),
  ('it-5', 'it', 'medium', 'CSS asosan nima uchun ishlatiladi?', array['Ma''lumot saqlash uchun', 'Sahifa ko''rinishini bezash uchun', 'Server yaratish uchun', 'Rasm tahrirlash uchun'], 1),
  ('it-6', 'it', 'medium', 'HTTP 404 status kodi nimani bildiradi?', array['Sahifa topilmadi', 'Server xatosi', 'Muvaffaqiyatli so''rov', 'Ruxsat yo''q'], 0),
  ('it-7', 'it', 'medium', 'Git nima?', array['Matn muharriri', 'Brauzer', 'Antivirus', 'Versiyalarni boshqarish tizimi'], 3),
  ('it-8', 'it', 'medium', 'JavaScript''da massiv elementlari sonini qaysi xususiyat beradi?', array['size', 'count', 'length', 'total'], 2),
  ('it-9', 'it', 'hard', 'Ikkilik qidiruv (binary search) algoritmining vaqt murakkabligi qanday?', array['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1),
  ('it-10', 'it', 'hard', 'Stek (stack) ma''lumotlar tuzilmasi qaysi tamoyil asosida ishlaydi?', array['FIFO', 'Tasodifiy', 'LIFO', 'Ustuvorlik bo''yicha'], 2),
  ('it-11', 'it', 'hard', 'IPv4 manzili necha bitdan iborat?', array['32', '64', '128', '16'], 0),
  ('it-12', 'it', 'hard', 'React''da komponent holatini (state) boshqarish uchun qaysi hook ishlatiladi?', array['useEffect', 'useRef', 'useMemo', 'useState'], 3),
  ('general-1', 'general', 'easy', 'O''zbekistonning poytaxti qaysi shahar?', array['Samarqand', 'Toshkent', 'Buxoro', 'Namangan'], 1),
  ('general-2', 'general', 'easy', 'Quyosh tizimida nechta sayyora bor?', array['7', '9', '8', '10'], 2),
  ('general-3', 'general', 'easy', 'Dunyodagi eng katta okean qaysi?', array['Tinch okeani', 'Atlantika okeani', 'Hind okeani', 'Shimoliy Muz okeani'], 0),
  ('general-4', 'general', 'easy', 'Suv dengiz sathida necha gradusda qaynaydi?', array['90°C', '80°C', '120°C', '100°C'], 3),
  ('general-5', 'general', 'medium', 'Dunyodagi eng baland tog'' cho''qqisi qaysi?', array['K2', 'Everest', 'Elbrus', 'Monblan'], 1),
  ('general-6', 'general', 'medium', 'Inson tanasidagi eng katta a''zo qaysi?', array['Jigar', 'Yurak', 'Teri', 'O''pka'], 2),
  ('general-7', 'general', 'medium', 'Qaysi sayyora "Qizil sayyora" deb ataladi?', array['Mars', 'Venera', 'Yupiter', 'Merkuriy'], 0),
  ('general-8', 'general', 'medium', '"Mona Liza" kartinasining muallifi kim?', array['Pablo Pikasso', 'Vinsent van Gog', 'Mikelanjelo', 'Leonardo da Vinchi'], 3),
  ('general-9', 'general', 'hard', '"Au" qaysi kimyoviy elementning belgisi?', array['Kumush', 'Oltin', 'Alyuminiy', 'Mis'], 1),
  ('general-10', 'general', 'hard', 'Yorug''likning vakuumdagi tezligi taxminan qancha?', array['300 000 km/s', '150 000 km/s', '30 000 km/s', '1 000 000 km/s'], 0),
  ('general-11', 'general', 'hard', 'Katta yoshli inson skeletida nechta suyak bor?', array['186', '256', '206', '212'], 2),
  ('general-12', 'general', 'hard', 'Dunyodagi eng uzun daryolardan biri, Afrikadan oqib o''tadigan daryo qaysi?', array['Kongo', 'Niger', 'Zambezi', 'Nil'], 3)
on conflict (id) do nothing;

-- Boshlang'ich savollarga izohlar (admin o'zgartirgan izohlarga tegilmaydi)
update public.questions as qs
set explanation = v.explanation
from (values
  ('math-1', '7 × 8 = 56. Eslab qolish oson: 5, 6, 7, 8 — ya''ni 56 = 7 × 8.'),
  ('math-2', '15 + 27 = 42: avval 15 + 25 = 40, keyin yana 2 qo''shiladi.'),
  ('math-3', 'Har qanday uchburchakda ichki burchaklar yig''indisi 180° ga teng.'),
  ('math-4', '25% — bu to''rtdan bir qism: 100 : 4 = 25.'),
  ('math-5', '12 × 12 = 144, shuning uchun √144 = 12.'),
  ('math-6', '2¹⁰ = 1024: 2⁵ = 32, 32 × 32 = 1024.'),
  ('math-7', '3x = 20 − 5 = 15, demak x = 15 : 3 = 5.'),
  ('math-8', '17 faqat 1 ga va o''ziga bo''linadi. 15 = 3 × 5, 21 = 3 × 7, 27 = 3 × 9 — ular tub emas.'),
  ('math-9', '2⁶ = 64, shuning uchun log₂64 = 6.'),
  ('math-10', '5! = 1 × 2 × 3 × 4 × 5 = 120.'),
  ('math-11', 'Doira yuzi S = πr². 2πr esa aylana uzunligi formulasi.'),
  ('math-12', 'aₙ = a₁ + (n − 1)·d, ya''ni a₁₀ = 3 + 9 × 4 = 39.'),
  ('history-1', 'O''zbekiston mustaqilligi 1991-yil 31-avgustda e''lon qilingan, 1-sentyabr esa Mustaqillik kuni deb belgilangan.'),
  ('history-2', 'Amir Temur 1336-yil 9-aprelda Kesh (hozirgi Shahrisabz) yaqinidagi Xo''ja Ilg''or qishlog''ida tug''ilgan.'),
  ('history-3', 'Ikkinchi jahon urushi 1939-yilda boshlanib, 1945-yilda tugagan: Yevropada mayda, Osiyoda sentyabrda.'),
  ('history-4', 'Yuriy Gagarin 1961-yil 12-aprelda «Vostok-1» kemasida Yer atrofida birinchi parvozni amalga oshirgan.'),
  ('history-5', 'Ulug''bek rasadxonasi XV asrda, 1420-yillarda Samarqandda qurilgan.'),
  ('history-6', 'Zahiriddin Muhammad Bobur 1526-yilda Panipat jangida g''alaba qozonib, Hindistonda Boburiylar sulolasiga asos solgan.'),
  ('history-7', 'Kristofor Kolumb 1492-yilda Ispaniya homiyligida Atlantika okeanini kesib o''tib, Amerika qirg''oqlariga yetib kelgan.'),
  ('history-8', 'Buyuk Ipak yo''li Xitoydan boshlanib, O''rta Osiyo orqali O''rta Yer dengizigacha cho''zilgan.'),
  ('history-9', 'Al-Xorazmiyning «Al-jabr val-muqobala» asari algebraga asos solgan, «algebra» so''zi ham shu nomdan kelib chiqqan.'),
  ('history-10', 'Buyuk Fransuz inqilobi 1789-yilda Bastiliya qal''asining olinishi bilan boshlangan.'),
  ('history-11', 'Ibn Sinoning «Tib qonunlari» asari asrlar davomida Sharq va Yevropada asosiy tibbiyot darsligi bo''lgan.'),
  ('history-12', 'Oktavian miloddan avvalgi 27-yilda «Avgust» unvonini olib, Rimning birinchi imperatori bo''lgan. Yuliy Sezar imperator bo''lmagan.'),
  ('english-1', 'Apple — olma. Nok — pear, uzum — grapes, shaftoli — peach.'),
  ('english-2', 'Book — kitob. Pen — ruchka, desk — parta, bag — sumka.'),
  ('english-3', 'Red — qizil. Blue — ko''k, green — yashil, yellow — sariq.'),
  ('english-4', 'Go noto''g''ri fe''l: go — went — gone. O''tgan zamon shakli — went.'),
  ('english-5', 'Present Simple''da he, she, it bilan fe''lga -s yoki -es qo''shiladi: she goes.'),
  ('english-6', 'Child so''zining ko''pligi qoidadan tashqari yasaladi: child — children.'),
  ('english-7', 'Expensive — qimmat, cheap — arzon. Costly esa «qimmat»ning sinonimi.'),
  ('english-8', 'Since vaqt nuqtasi bilan (since 2010), for esa davomiylik bilan (for 5 years) ishlatiladi.'),
  ('english-9', 'Write — wrote — written. Uchinchi shakl (Past Participle) — written.'),
  ('english-10', 'Ikkinchi tur shart gapda barcha shaxslar uchun «were» ishlatiladi: If I were you.'),
  ('english-11', 'Enormous va huge — «ulkan, juda katta». Tiny esa aksincha — «juda kichik».'),
  ('english-12', 'Neither ... nor tuzilmasida fe''l o''ziga yaqin turgan egaga moslashadi: friends — ko''plik, shuning uchun are.'),
  ('it-1', 'CPU (Central Processing Unit) — markaziy protsessor, kompyuterdagi hisob-kitoblarni bajaradi.'),
  ('it-2', '1 bayt = 8 bit. Bit — eng kichik axborot birligi (0 yoki 1).'),
  ('it-3', 'RAM — operativ xotira: ishlayotgan dasturlar ma''lumotini vaqtincha saqlaydi, kompyuter o''chsa tozalanadi.'),
  ('it-4', 'HTML (HyperText Markup Language) — veb-sahifa tuzilishini belgilaydigan til, dasturlash tili emas.'),
  ('it-5', 'CSS veb-sahifaning ko''rinishini belgilaydi: ranglar, shriftlar, joylashuv.'),
  ('it-6', '404 Not Found — so''ralgan sahifa topilmadi. 500 — server xatosi, 200 — muvaffaqiyatli so''rov, 403 — ruxsat yo''q.'),
  ('it-7', 'Git — fayllardagi o''zgarishlar tarixini saqlaydigan va jamoada ishlashga yordam beradigan versiyalarni boshqarish tizimi.'),
  ('it-8', 'JavaScript''da massiv elementlari soni length xususiyatida: [1, 2, 3].length → 3.'),
  ('it-9', 'Ikkilik qidiruv har qadamda qidirish oralig''ini ikki baravar qisqartiradi, shuning uchun O(log n). U faqat saralangan ro''yxatda ishlaydi.'),
  ('it-10', 'Stek LIFO (Last In, First Out) tamoyilida ishlaydi: oxirgi qo''shilgan element birinchi olinadi. FIFO — navbat (queue) tamoyili.'),
  ('it-11', 'IPv4 manzili 32 bitdan iborat: masalan, 192.168.0.1 — to''rtta 8 bitli son. IPv6 esa 128 bit.'),
  ('it-12', 'useState komponent holatini saqlaydi va o''zgartiradi. useEffect — yon ta''sirlar uchun, useRef — qiymatni qayta chizmasdan saqlash uchun.'),
  ('general-1', 'Toshkent — O''zbekistonning poytaxti va eng katta shahri.'),
  ('general-2', 'Quyosh tizimida 8 ta sayyora bor: Merkuriy, Venera, Yer, Mars, Yupiter, Saturn, Uran, Neptun. Pluton 2006-yildan mitti sayyora hisoblanadi.'),
  ('general-3', 'Tinch okeani eng katta va eng chuqur okean: u Yer yuzasining qariyb uchdan bir qismini egallaydi.'),
  ('general-4', 'Dengiz sathida, normal atmosfera bosimida suv 100°C da qaynaydi. Tog''da bosim past bo''lgani uchun pastroq haroratda qaynaydi.'),
  ('general-5', 'Everest (Jomolungma) — dengiz sathidan qariyb 8849 metr balandlikdagi eng baland cho''qqi. K2 ikkinchi o''rinda.'),
  ('general-6', 'Teri — inson tanasidagi eng katta a''zo: katta yoshli odamda uning yuzasi taxminan 1,5–2 m².'),
  ('general-7', 'Mars yuzasidagi temir oksidi (zang) unga qizg''ish rang beradi, shuning uchun u «Qizil sayyora» deb ataladi.'),
  ('general-8', '«Mona Liza»ni Uyg''onish davri ustasi Leonardo da Vinchi XVI asr boshida chizgan, kartina Parijdagi Luvr muzeyida saqlanadi.'),
  ('general-9', 'Au — lotincha «aurum» (oltin) so''zidan. Kumush — Ag, mis — Cu, alyuminiy — Al.'),
  ('general-10', 'Yorug''lik vakuumda sekundiga taxminan 300 000 km (aniqrog''i 299 792 km) tezlikda tarqaladi.'),
  ('general-11', 'Katta yoshli odam skeletida 206 ta suyak bor. Chaqaloqlarda 300 ga yaqin — o''sish davomida ba''zilari qo''shilib ketadi.'),
  ('general-12', 'Nil — Afrikadagi eng uzun daryo (taxminan 6650 km), u O''rta Yer dengiziga quyiladi.')
) as v (id, explanation)
where qs.id = v.id and qs.explanation is null;


-- PostgREST sxema keshini yangilash (yangi ustun va jadval API'da darhol ko'rinishi uchun)
notify pgrst, 'reload schema';


-- ─────────────────────────────────────────────────────────────────────
-- 6. O'zingizni admin qilish (ro'yxatdan o'tgandan keyin alohida bajaring):
--
--    update public.profiles set role = 'admin' where username = 'sizning_loginingiz';
--
--    Yoki login/parol bilan alohida admin hisobi: supabase/create-admin.sql
-- ─────────────────────────────────────────────────────────────────────
