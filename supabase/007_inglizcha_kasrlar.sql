-- =====================================================================
--  QuizMaster — 7-yangilanish: inglizcha variantlarda o'nli kasr
--
--  Nima qiladi: 7 ta savolning inglizcha variantlarida o'nli kasrdagi vergulni
--  nuqtaga almashtiradi (6,25 → 6.25). Inglizchada o'nli kasr nuqta bilan yoziladi.
--
--  Kimga kerak: 006_ingliz_tili.sql ni 2026-yil 27-dekabrgacha (tuzatishdan oldin) ishga tushirganlarga.
--  006 ni keyin ishga tushirgan bo'lsangiz, bu fayl hech narsani o'zgartirmaydi.
--
--  Qanday ishga tushiriladi:
--    Supabase Dashboard → SQL Editor → New query → shu faylni to'liq joylang → Run
--
--  Qayta ishga tushirish xavfsiz: faqat variantlari hali eski (vergulli) holatda turgan
--  savollar o'zgaradi; admin panelda tahrirlangan savolga tegilmaydi.
-- =====================================================================

update public.questions as qs
set options_en = v.new_options
from (values
  ('s5-math-06', array['6,25', '5,8', '6,30', '6,75'], array['6.25', '5.8', '6.30', '6.75']),
  ('s6-math-05', array['10', '12', '8', '22,5'], array['10', '12', '8', '22.5']),
  ('s7-algebra-01', array['x = 9', 'x = 3', 'x = 6,5', 'x = 4'], array['x = 9', 'x = 3', 'x = 6.5', 'x = 4']),
  ('s8-algebra-01', array['49', '24,5', '7', '8'], array['49', '24.5', '7', '8']),
  ('s8-it-06', array['2', '2,5', '3', '1'], array['2', '2.5', '3', '1']),
  ('s8-kimyo-04', array['6,02 · 10²³', '3,14 · 10²³', '1,6 · 10⁻¹⁹', '9,8 · 10²³'], array['6.02 · 10²³', '3.14 · 10²³', '1.6 · 10⁻¹⁹', '9.8 · 10²³']),
  ('s9-geometriya-04', array['28,26', '18,84', '9,42', '56,52'], array['28.26', '18.84', '9.42', '56.52'])
) as v (id, old_options, new_options)
where qs.id = v.id
  and qs.options_en = v.old_options;

-- Natija: inglizcha variantlarida vergulli o'nli kasr qolgan savollar soni (0 bo'lishi kerak)
select count(*) as vergulli_kasr_qoldi
from public.questions
where array_to_string(options_en, '|') ~ '[0-9],[0-9]{1,2}([^0-9]|$)';
