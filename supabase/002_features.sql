-- =====================================================================
--  QuizMaster — 2-yangilanish: savol izohlari, shikoyatlar, jonli reyting
--
--  Kimga kerak: supabase/setup.sql ni bu yangilanishdan OLDIN ishga tushirganlarga.
--  (Yangi o'rnatishda setup.sql ning o'zi yetarli — bu o'zgarishlar unda ham bor.)
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: mavjud ma'lumotlar o'chirilmaydi.
-- =====================================================================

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
