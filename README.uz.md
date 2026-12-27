# QuizMaster

[English](README.md) | **O'zbekcha**

O'zbek, rus va ingliz tilidagi viktorina (quiz) veb-sayti. Frontend — React, backend — **Supabase** (hisoblar, fanlar, savollar, natijalar).

**Texnologiyalar:** React 19 (Vite), Tailwind CSS v4, daisyUI v5, react-router-dom v7, Supabase (`@supabase/supabase-js`), lucide-react (ikonkalar), Nunito shrifti.

## Birinchi marta sozlash (Supabase)

1. **Jadvallarni yaratish.** Supabase Dashboard → **SQL Editor** → *New query* → `supabase/setup.sql` faylini to'liq nusxalab joylang → **Run**.
   Fayl jadvallar, xavfsizlik qoidalari (RLS), funksiyalar va boshlang'ich 5 ta fan + 60 ta savolni (izohlari bilan) yaratadi. Qayta ishga tushirish xavfsiz.
   - **Baza avvalroq yaratilgan bo'lsa** (`setup.sql` oldin ishga tushirilgan), xuddi shu tarzda faqat `supabase/002_features.sql` ni ishga tushiring.
     U savol izohlarini, "Savolda xato bormi?" shikoyatlari jadvalini va reytingning jonli yangilanishini qo'shadi. Qayta ishga tushirish xavfsiz.
   - So'ng `supabase/003_sinflar_va_oyinlar.sql` ni ishga tushiring (yangi bazada ham: `setup.sql` → `002` → `003` tartibida).
     U 5–11-sinf testlarini (10 ta yangi fan, 664 ta savol, izohlari bilan) va o'yinlar reytingi jadvalini (`game_scores`) qo'shadi.
     Qayta ishga tushirish xavfsiz: bor savollar va fanlar takrorlanmaydi.
   - Oxirida `supabase/004_rus_tili.sql` ni ishga tushiring (`setup.sql` → `002` → `003` → `004`).
     U fanlar va savollarga ruscha ustunlarni qo'shadi va 15 ta fan hamda 724 ta savolning (izohlari bilan) ruscha tarjimasini yozadi.
     Admin tahrirlagan yoki ruschasi allaqachon bor savolga tegilmaydi; qayta ishga tushirish xavfsiz.
     Bu fayl ishga tushirilmaguncha sayt rus tilida ham ochiladi, faqat savollar va fan nomlari o'zbekcha qoladi.
   - So'ng `supabase/005_olimpiada.sql` ni ishga tushiring (`004` dan keyin). U savollarga `olympiad` belgisini va
     8 ta fandan 80 ta qiyin olimpiada savolini (o'zbekcha va ruscha, izohlari bilan) qo'shadi. Qayta ishga tushirish xavfsiz.
     Bu fayl ishga tushirilmaguncha «Olimpiada» sahifasi "savollar hali qo'shilmagan" deb ko'rsatadi, sayt esa odatdagidek ishlaydi.
   - Oxirida `supabase/006_ingliz_tili.sql` ni ishga tushiring (`005` dan keyin). U fanlar va savollarga inglizcha ustunlarni qo'shadi va
     15 ta fan hamda 804 ta savolning (sinf va olimpiada savollari bilan, izohlari bilan) inglizcha tarjimasini yozadi.
     Admin tahrirlagan yoki inglizchasi allaqachon bor savolga tegilmaydi; qayta ishga tushirish xavfsiz.
     Bu fayl ishga tushirilmaguncha sayt ingliz tilida ham ochiladi, faqat savollar va fan nomlari o'zbekcha qoladi.
   - `006_ingliz_tili.sql` ni 2026-yil 27-dekabrgacha ishga tushirgan bo'lsangiz, `supabase/007_inglizcha_kasrlar.sql` ni ham ishga tushiring.
     U 7 ta savolning inglizcha variantlarida o'nli kasrdagi vergulni nuqtaga almashtiradi (6,25 → 6.25). Yangi bazada hech narsani o'zgartirmaydi; qayta ishga tushirish xavfsiz.
2. **Ulanish ma'lumotlari.** `.env.example` ni `.env` nomi bilan nusxalang va to'ldiring:
   ```
   VITE_SUPABASE_URL=https://<loyiha-id>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Qiymatlar: Dashboard → **Project Settings → API**. Manzil `.supabase.co` bilan tugaydi.
   Faqat **publishable** kalitni yozing; `secret` / `service_role` kalitni frontendga hech qachon qo'ymang.
3. **Auth manzillari va email.** **Authentication → URL Configuration** bo'limida:
   - *Site URL* — sayt manzili (masalan, `http://localhost:5173` yoki haqiqiy domen).
   - *Redirect URLs* — `http://localhost:5173/**` va haqiqiy domen (`https://sizning-domen/**`).
     Busiz "Parolni unutdingizmi?" xatidagi havola `/reset-password` sahifasiga qaytmaydi, tasdiqlash havolasi esa noto'g'ri manzilga olib boradi.
   - Supabase standart holatda ro'yxatdan o'tganda emailni tasdiqlashni so'raydi. Sinov paytida o'chirib qo'yish qulay:
     **Authentication → Sign In / Providers → Email → Confirm email** (o'chirish).
   - Supabase'ning bepul pochta xizmati soatiga juda oz xat yuboradi. Haqiqiy saytda Authentication bo'limidagi SMTP sozlamalariga o'z pochta xizmatingizni ulang.
4. **Admin hisobi.** `supabase/create-admin.sql` faylidagi `v_login`, `v_password`, `v_name` qiymatlarini yozing va SQL Editor'da ishga tushiring.
   Admin panelga shu **login va parol** bilan kiriladi. Parolni faylda saqlab qo'ymang — faqat SQL Editor'da yozing.
   Saytdagi mavjud hisobni admin qilish ham mumkin:
   ```sql
   update public.profiles set role = 'admin' where username = 'sizning_loginingiz';
   ```

## Ishga tushirish

```bash
npm install      # paketlarni o'rnatish
npm run dev      # ishlab chiqish serveri (terminaldagi "Local:" manzilini oching)
npm run build    # production build (dist/ papkasi)
npm run preview  # build'ni ko'rish
npm run check:i18n   # har bir o'zbekcha matnning ruscha va inglizcha tarjimasi borligini tekshirish
npm test         # avtomatik testlar (ball, test tuzish, CSV import, o'yinlar, tarjima, kirish)
npm run check    # lint + tarjima + testlar — GitHub'ga yuklashdan oldin
npm run build:sql:ru # content/ru/ dagi tarjimalarni tekshirib, 004_rus_tili.sql ni qayta yasash
npm run build:sql:en # content/en/ dagi tarjimalarni tekshirib, 006_ingliz_tili.sql ni qayta yasash
npm run build:sql:olimpiada # content/olimpiada.mjs dagi savollarni tekshirib, 005_olimpiada.sql ni qayta yasash
```

`.env` o'zgartirilgandan keyin `npm run dev` ni qayta ishga tushiring.

Ilovani o'rnatish (PWA) va internetsiz ochilish faqat production build'da ishlaydi (`npm run build` + `npm run preview` yoki hosting):
ishlab chiqish serverida service worker ro'yxatdan o'tmaydi. Hostingda sayt **HTTPS** orqali ochilishi va barcha manzillar
`index.html` ga yo'naltirilishi kerak (SPA rewrite), aks holda `/profile` kabi sahifani yangilaganda 404 chiqadi.
Bu sozlama tayyor: Vercel uchun `vercel.json`, Netlify uchun `public/_redirects` va `public/_headers`.

## GitHub va Vercel'ga joylash

**1. GitHub.** Kompyuterda bosh papka (`C:\Users\<ism>`) ham git repozitoriy bo'lib qolgan bo'lishi mumkin — shuning uchun
`git init` ni albatta **loyiha papkasining o'zida** bajaring (aks holda butun bosh papka, jumladan maxfiy fayllar, repozitoriyga qo'shilishi mumkin):

```bash
cd <loyiha papkasi>
git init
git status        # ro'yxatda .env, node_modules, dist va supabase/.temp bo'lmasligi kerak
git add .
git commit -m "QuizMaster: trilingual quiz website (Uzbek, Russian, English)"
git branch -M main
git remote add origin https://github.com/<login>/quizmaster.git
git push -u origin main
```

`.env` GitHub'ga chiqmaydi (`.gitignore` da). Unda faqat publishable kalit bor, lekin baribir uni repozitoriyda saqlamang.

**2. Vercel.** [vercel.com](https://vercel.com) → **Add New → Project** → GitHub repozitoriyni tanlang. Framework avtomatik **Vite** bo'lib aniqlanadi
(build: `npm run build`, papka: `dist` — `vercel.json` da ham yozilgan). **Environment Variables** bo'limiga ikkita qiymat qo'shing:

| Nomi | Qiymati |
|---|---|
| `VITE_SUPABASE_URL` | `https://<loyiha-id>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |

So'ng **Deploy**. Qiymatlar build paytida saytga yoziladi: keyin o'zgartirsangiz, **Redeploy** qiling.
Har `git push` dan keyin Vercel saytni o'zi qayta yig'adi.

**3. Supabase'da yangi manzil.** **Authentication → URL Configuration**: *Site URL* ga Vercel manzilini
(`https://<loyiha>.vercel.app`) yozing, *Redirect URLs* ga `https://<loyiha>.vercel.app/**` qo'shing — busiz parolni tiklash xatidagi havola ishlamaydi.

**Eslatmalar:**
- Saytning yangi versiyasi chiqqanda eski sahifani ochiq qoldirgan foydalanuvchida sahifa bir marta o'zi yangilanadi
  (eski fayllar topilmasa); bo'lmasa "Sahifani yuklab bo'lmadi" xabari va "Qayta urinish" tugmasi chiqadi.
- Bepul Supabase loyihasi bir hafta ishlatilmasa "uxlab qoladi" (pause) — Dashboard'dan qayta yoqiladi.
- Ko'p foydalanuvchi bo'lsa, Supabase'ning bepul pochtasi yetmaydi: Authentication → SMTP ga o'z pochta xizmatingizni ulang.

## Tuzilma

```
supabase/
├── setup.sql          yangi baza: jadvallar, ruxsatlar, RLS qoidalari, funksiyalar, boshlang'ich fanlar, savollar va izohlar
├── 002_features.sql   mavjud bazani yangilash: savol izohlari, shikoyatlar jadvali, reytingning jonli yangilanishi
├── 003_sinflar_va_oyinlar.sql   5–11-sinf fanlari va savollari, o'yinlar reytingi (game_scores) — avtomatik yasaladi
├── 004_rus_tili.sql   fanlar va savollarning ruscha ustunlari va tarjimalari — avtomatik yasaladi
├── 005_olimpiada.sql  savollarga olympiad belgisi va olimpiada savollari — avtomatik yasaladi
├── 006_ingliz_tili.sql   fanlar va savollarning (olimpiada savollari bilan) inglizcha ustunlari va tarjimalari — avtomatik yasaladi
├── 007_inglizcha_kasrlar.sql   006 ni oldinroq ishga tushirgan baza uchun tuzatish: 7 ta inglizcha variantda kasr vergul o'rniga nuqta
├── content/           sinf savollarining manbasi: categories.mjs (yangi fanlar), sinf-05.mjs … sinf-11.mjs;
│                      ru/ — ruscha tarjimalar: categories.mjs, base.mjs (boshlang'ich 60 savol), sinf-05.mjs … sinf-11.mjs;
│                      olimpiada.mjs — olimpiada savollari (o'zbekcha va ruscha birga);
│                      en/ — inglizcha tarjimalar: categories.mjs, base.mjs, sinf-05.mjs … sinf-11.mjs, olimpiada.mjs
└── create-admin.sql   admin hisobini yaratish (login + parol)
scripts/
├── build-grade-sql.mjs   content/ dagi savollarni tekshirib, 003_sinflar_va_oyinlar.sql ni yasaydi (npm run build:sql)
├── build-ru-sql.mjs      content/ru/ dagi tarjimalarni tekshirib, 004_rus_tili.sql ni yasaydi (npm run build:sql:ru)
├── build-olympiad-sql.mjs   content/olimpiada.mjs ni tekshirib, 005_olimpiada.sql ni yasaydi (npm run build:sql:olimpiada)
├── build-en-sql.mjs      content/en/ dagi tarjimalarni tekshirib, 006_ingliz_tili.sql ni yasaydi (npm run build:sql:en)
└── check-i18n.mjs        t("…") matnlari ruscha va inglizcha lug'atlarda borligini va {o'zgaruvchi}lar mosligini tekshiradi (npm run check:i18n)
public/
├── manifest.webmanifest, sw.js   ilovani o'rnatish (PWA) va internetsiz ochilish
├── _redirects, _headers          Netlify uchun manzillar va sarlavhalar
└── icons/                        ilova ikonkalari
tests/              avtomatik testlar (npm test): node:test, qo'shimcha paketsiz; setup.mjs + resolve-hook.mjs —
                    kengaytmasiz importlarni (Vite'dagidek) Node'da ham ishlatish
vercel.json         Vercel: barcha manzillar index.html ga, keshlash va xavfsizlik sarlavhalari
src/
├── components/   Navbar, Footer, QuestionCard, Timer, CategoryCard, ConfirmModal, StatusScreen, Logo, CategoryIcon,
│                 Avatar, AuthField, AchievementBadge, Confetti, ProgressChart (natijalar grafigi), ReportModal (xato haqida xabar),
│                 ErrorBoundary (kutilmagan xatoda oq ekran o'rniga xabar)
├── pages/        Home, Categories, Quiz, Result, Leaderboard, Login, Register, ForgotPassword, ResetPassword,
│                 Profile, PublicProfile (/u/login), Challenge (bellashuv havolasi), Help, Privacy,
│                 Games (o'yinlar va ularning reytingi), GamePlay (/games/:o'yin), Olympiad (/olympiad)
├── games/        o'yinlar (alohida fayl bo'lib yuklanadi): SpeedMath, TrueFalse, MemoryMatch;
│                 gameData.js — misollar, da'volar va kartalar; useGameClock.js — o'yin soati; GameParts.jsx
├── admin/        alohida admin panel (alohida fayl bo'lib yuklanadi): AdminApp, AdminContext, AdminLayout,
│                 questionRules.js — savol tekshiruvi va import; components/QuestionImport;
│                 pages/ — AdminLogin, Dashboard, Categories, Questions, Reports, Users, Results, GameScores, Settings
├── i18n/         til tizimi: index.js — t(), useI18n(), localized(), tilni almashtirish va saqlash; plural.js — ko'plik shakllari;
│                 ru/, en/ — saytning ruscha va inglizcha lug'ati (kalit — o'zbekcha matn); admin/i18n/ru.js, en.js — admin panel lug'ati
├── lib/          supabase.js — Supabase mijozlari (sayt va admin uchun alohida sessiya)
├── services/     db.js — so'rovlar, ma'lumotlarni o'girish, xato xabarlari; games.js — o'yinlar ro'yxati va natijalari
├── data/         questions.js — qiyinlik darajalari, ikonka/rang ro'yxatlari, boshlang'ich savollar va izohlar, shikoyat sabablari
├── context/      QuizContext.jsx — saytning global holati
├── utils/        quizUtils.js — test tuzish, ball, daraja; auth.js — forma tekshiruvi; achievements.js — statistika,
│                 seriya, yutuqlar; challenge.js — bellashuv havolasi; csv.js — CSV o'qish va yozish;
│                 pwa.js — o'rnatish va service worker; sound.js — ovozlar; chunkReload.js — sayt yangilanganda bir marta qayta yuklash
├── App.jsx       maket, marshrutlar va sahifa sarlavhalari
└── main.jsx      kirish nuqtasi
```

## Imkoniyatlar

- **Uch til — o'zbek, rus va ingliz:** yuqoridagi **UZ | RU | EN** tugmasi (sayt menyusida, kirish sahifalarida va admin panelda) butun saytni
  bir zumda o'giradi: menyular, tugmalar, xabarlar, o'yinlar, natijalar, sanalar, Yordam va Maxfiylik sahifalari, shuningdek savollar,
  variantlar, izohlar va fan nomlari (bazadagi tarjimasidan). Tarjimasi yo'q savol o'zbekcha ko'rinadi. Tanlangan til eslab qolinadi
- **Kirish majburiy:** saytni ochgan foydalanuvchi avval Kirish / Ro'yxatdan o'tish sahifasini ko'radi
  (Yordam va Maxfiylik siyosati sahifalari hammaga ochiq)
- **Hisob (Supabase Auth):** ism, login (reytingdagi taxallus), email va parol; parolni email orqali tiklash;
  profil — ismni va parolni o'zgartirish, hisobni o'chirish
- **Testlar:** fanlar va savollar Supabase'dan olinadi; 3 ta qiyinlik darajasi; 5 / 10 / 15 / 20 ta savol;
  barcha fanlardan **aralash test**; kunlik test; boshlanishdan oldin 3-2-1 sanog'i; har savolga 20 soniya
- **Sinf testlari (5–11-sinf):** matematika, algebra, geometriya, ona tili, adabiyot, ingliz va rus tili, tarix,
  fizika, kimyo, biologiya, geografiya, informatika (IT) va huquq — har sinfga mos fanlar, har fandan 8 ta savol (izohlari bilan).
  Fanlar sahifasida sinf tanlanadi (tanlov eslab qolinadi), reytingni sinf bo'yicha saralash mumkin
- **Olimpiada (/olympiad):** olimpiadaga tayyorgarlik uchun alohida bo'lim — fanni tanlab, 10 ta qiyin savol yechiladi,
  har biriga **60 soniya**. Olimpiada savollari oddiy, kunlik va sinf testlariga aralashmaydi. Natija reytingda
  «Olimpiada: fan» nomi bilan saqlanadi va «Olimpiada» filtri bilan alohida ko'rinadi; har fan bo'yicha rekord sahifada ko'rsatiladi.
  Bosh sahifada olimpiada bo'limiga havola bor (savollar qo'shilgandan keyin)
- **O'yinlar (/games):** *Tezkor hisob* — 60 soniyada misollar, daraja oshib boradi, oxirida 60 soniyadagi to'g'ri javoblar soni; *Rost yoki yolg'on* — ko'rsatilgan javob
  to'g'rimi (savollar bankidan; 10, 15 yoki 20 ta savol, har biriga 6 soniya; sinf tanlash mumkin); *Juftini top* — xotira o'yini (davlat — poytaxt, element — belgisi va h.k.).
  Natijalar Supabase'da saqlanadi, har o'yinning o'z reytingi (top 10) va shaxsiy rekordi bor
- **Izohlar:** natija sahifasida har savolning to'g'ri javobi va qisqa tushuntirishi, faqat xatolarni ko'rsatish filtri
- **Xato haqida xabar:** "Xato bormi?" tugmasi bilan savoldagi xatoni adminga yuborish
- **Do'stni chaqirish:** natijadan bellashuv havolasi yasaladi; do'st aynan shu savollarni shu tartibda yechadi,
  test davomida raqib balli ko'rinadi, oxirida kim yutgani chiqadi
- **Yordamchilar:** har testda bir martadan 50/50 va +10 soniya
- **Klaviatura:** javobni 1–4 yoki A–D tugmalari bilan tanlash
- **Xatolar ustida ishlash:** xato javob berilgan savollar serverda saqlanadi, ulardan mashq qilish mumkin
- **Rivojlanish:** XP va daraja, kunlik seriya, 10 ta yutuq (nishon), natijalar dinamikasi grafigi
  (sichqoncha va klaviatura bilan ko'riladi, jadval ko'rinishi bor), testlar tarixi, fanlar bo'yicha statistika
- **Reyting:** natijalar jonli yangilanadi; podium, davr (bugun / hafta / barcha vaqt) va fan bo'yicha filtr;
  ismni bosib ishtirokchining ommaviy profilini (`/u/login`) ko'rish
- **Ilova (PWA):** telefon yoki kompyuterga o'rnatish (Profil → Sozlamalar), internet yo'qligida ham sahifa ochiladi
- **Boshqa:** natijani ulashish, ovoz effektlari, yorug' va qorong'i rejim, har sahifaning o'z sarlavhasi
- **Xatoga chidamli:** kutilmagan xatoda oq ekran o'rniga "Nimadir xato ketdi" xabari ("Qayta urinish" va "Bosh sahifa" tugmalari);
  sayt yangilangani sababli eski fayl topilmasa, sahifa bir marta o'zi yangilanadi (cheksiz qayta yuklanmaydi)

## Admin panel

- Manzil: **/admin**. Asosiy saytdan alohida maket, alohida kirish sahifasi va alohida sessiya (brauzer yopilganda tugaydi).
- **Chiqish:** admin paneldagi "Chiqish" tugmasi saytning oddiy **Kirish** sahifasiga (`/login`) qaytaradi va sayt sessiyasini ham yopadi;
  saytdan chiqilganda ham admin panel sessiyasi tugaydi (birida chiqib, ikkinchisida kirgan holda qolib ketilmaydi).
- Kirish: **login + parol** (`create-admin.sql` bilan yaratilgan) yoki admin qilingan sayt hisobining emaili. Faqat `role = 'admin'` bo'lgan hisob kira oladi.
- `/admin` ni yozish shart emas: saytning oddiy **Kirish** sahifasida ham "Email yoki login" maydoniga admin logini va parol yozilsa,
  admin panel to'g'ridan-to'g'ri ochiladi (sayt va panel sessiyalari ikkalasi ochiladi). Saytda admin hisobi menyusida **Admin panel** havolasi bor.
  Login bilan faqat admin hisoblari kiradi; oddiy foydalanuvchilar email bilan kiradi (login orqali emailni topish boshqalarning emailini oshkor qilardi).
- Login ichkarida texnik emailga aylanadi: `Admin01` → `admin01@quizmaster.invalid` (`.invalid` domeniga xat yuborilmaydi).
- Bo'limlar: Umumiy ko'rinish, **Fanlar** (qo'shish / tahrirlash / o'chirish, ikonka va rang),
  **Savollar** (izoh va sinf bilan; fan, sinf va matn bo'yicha qidirish; fayldan ko'plab qo'shish, hammasini CSV qilib yuklab olish),
  **Shikoyatlar** (foydalanuvchilar yuborgan xatolar: savolni tahrirlash, hal qilindi deb belgilash, o'chirish),
  Foydalanuvchilar (email bilan, hisobni o'chirish), Natijalar (filtr, CSV eksport, bittasini yoki hammasini o'chirish),
  **O'yin natijalari** (har o'yin bo'yicha natijalar soni, o'yinchilar va eng yuqori ball; o'yin va ism bo'yicha filtr, CSV;
  shubhali natijani bittalab yoki tanlangan o'yinning hammasini o'chirish — o'yin reytingidan ham o'chadi), Sozlamalar (parol).
- **Admin panel ham uch tilda.** Fan va savol formalarida ruscha va inglizcha maydonlar bor (fan nomi va tavsifi; savol, 4 variant va izoh).
  Tarjima ixtiyoriy, lekin to'ldirilsa savol va 4 variantning hammasi yozilishi kerak; variantlar o'zbekchasi bilan bir xil tartibda.
  Savollar ro'yxatida ruschasi yoki inglizchasi yo'q savollarni ajratib ko'rsatish mumkin.
- **Olimpiada savollari:** savol formasida "Olimpiada savoli" belgisi bor — belgilangan savol faqat Olimpiada bo'limida chiqadi.
  Savollar ro'yxatidagi sinf filtrida "Olimpiada savollari" tanlansa, faqat ular ko'rinadi (ro'yxatda «Olimpiada» belgisi bilan).
  Har fanga kamida 10 ta olimpiada savoli qo'shish tavsiya etiladi (bitta olimpiada testi 10 ta savoldan iborat).
- **Savollarni fayldan qo'shish:** Savollar → "Import va eksport (CSV, JSON)". Ustunlar: `fan, daraja, savol, A, B, C, D, javob, izoh, sinf`
  va ixtiyoriy tarjima ustunlari `savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru` hamda `savol_en, A_en, B_en, C_en, D_en, izoh_en`, olimpiada savoli uchun `olimpiada` ustuniga «ha»
  (ajratuvchi `,`, `;` yoki Tab — Excel'da saqlangan CSV ham o'qiladi). Fan — id yoki nomi (o'zbekcha, ruscha yoki inglizcha), daraja — oson / o'rta / qiyin,
  javob — A–D yoki 1–4, sinf — 5–11 (yoki bo'sh: umumiy savol). Qo'shishdan oldin nechta savol tayyor, takroriy yoki xato ekani ko'rsatiladi; bazada bor savol
  takror qo'shilmaydi. "Namuna fayl" tugmasi tayyor shablonni yuklab beradi. CSV eksportda ruscha, inglizcha va olimpiada ustunlari ham bo'ladi.
- **Ruscha tarjimalarni ko'plab o'zgartirish:** `supabase/content/ru/` fayllarini tahrirlang, `npm run build:sql:ru` bilan
  `004_rus_tili.sql` ni qayta yasang va SQL Editor'da ishga tushiring. SQL faqat ruschasi hali yo'q va o'zbekchasi o'zgarmagan savollarni to'ldiradi.
- **Inglizcha tarjimalarni ko'plab o'zgartirish:** xuddi shunday — `supabase/content/en/` va `npm run build:sql:en` → `006_ingliz_tili.sql`.
- **Sinf savollarini ko'plab o'zgartirish:** `supabase/content/sinf-XX.mjs` fayllarini tahrirlang, `npm run build:sql` bilan
  `003_sinflar_va_oyinlar.sql` ni qayta yasang (skript har savolni tekshiradi) va SQL Editor'da ishga tushiring.
  SQL faqat yangi savollarni qo'shadi; bor savolni o'zgartirish uchun admin paneldan foydalaning.
- **Olimpiada savollarini ko'plab qo'shish:** `supabase/content/olimpiada.mjs` ni tahrirlang, `npm run build:sql:olimpiada` bilan
  `005_olimpiada.sql` ni qayta yasang va SQL Editor'da ishga tushiring (yangi savollargina qo'shiladi).

## Supabase jadvallari

| Jadval | Ma'nosi | Kim o'zgartira oladi |
|---|---|---|
| `profiles` | ism, login, rol (`user` / `admin`) | foydalanuvchi — faqat o'z ismini |
| `categories` | fanlar: nomi, tavsifi, ikonka, rang; ruscha va inglizcha nomi va tavsifi (`name_ru`, `description_ru`, `name_en`, `description_en`) | faqat admin |
| `questions` | savollar: fan, qiyinlik, matn, 4 variant, to'g'ri javob, izoh, sinf (5–11 yoki bo'sh), olimpiada belgisi (`olympiad`); ruscha va inglizcha matn, variantlar va izoh (`question_ru`, `options_ru`, `explanation_ru`, `question_en`, `options_en`, `explanation_en`) | faqat admin |
| `results` | test natijalari (reyting), sinf testi bo'lsa — sinfi; olimpiada natijasining fani `olympiad:<fan>` ko'rinishida | foydalanuvchi — faqat o'z natijasini qo'shadi; admin o'chiradi |
| `game_scores` | o'yin natijalari: o'yin, ball, sana | foydalanuvchi — faqat o'zinikini qo'shadi (bitta o'yinga 5 soniyada bir marta); admin o'chiradi |
| `mistakes` | xato javob berilgan savollar | har kim faqat o'zinikini |
| `question_reports` | "Savolda xato bormi?" shikoyatlari | foydalanuvchi qo'shadi va o'zinikini ko'radi; admin ko'radi, hal qiladi, o'chiradi |

Ruxsatlarni server tekshiradi (RLS). Brauzerda faqat kirish sessiyasi, til (`qm_lang`), mavzu (`qm_theme`), ovoz (`qm_sound`),
savollar soni (`qm_quiz_length`), tanlangan sinf (`qm_grade`), «Rost yoki yolg'on»dagi savollar soni (`qm_tf_length`), faol test va oxirgi natija saqlanadi.

> Test va o'yin ballari brauzerda hisoblanadi, shuning uchun bilimdon foydalanuvchi natijani soxtalashtirishi mumkin. Jadvalda ball, foiz va
> javoblar soniga cheklovlar bor, lekin to'liq himoya uchun javoblarni server (Edge Function) tekshirishi kerak bo'ladi.

## Ball tizimi

- To'g'ri javob: **+10**
- Tezlik bonusi: qolgan vaqtga qarab **+0…+5** (olimpiadada 60 soniyaga nisbatan hisoblanadi)
- Streak: har 3 ta ketma-ket to'g'ri javob uchun **+15**
- Vaqt tugasa yoki xato javob — **0**

**O'yinlar:**

- Tezkor hisob: to'g'ri javob — **10 × daraja** (1–6-daraja, har 5 ta to'g'ri javobda oshadi), har 5 ta ketma-ket to'g'ri javobga **+25**; xato seriyani uzadi, vaqt kamaymaydi —
  o'yin roppa-rosa **60 soniya**; natijada 60 soniyada nechta to'g'ri javob berilgani ko'rsatiladi
- Rost yoki yolg'on: 10 / 15 / 20 ta savol, vaqt — har savolga **6 soniya** (60 / 90 / 120 soniya); to'g'ri qaror — **+10**,
  har 5 ta ketma-ket to'g'ri qarorga **+20**; xato — vaqtdan **−3 soniya**; hammasiga javob berilsa — qolgan har soniya uchun **+1**.
  Reyting bitta: ko'proq savolli o'yinda ko'proq ball to'plash mumkin
- Juftini top: **1000** dan har ortiqcha yurish uchun −30 va har soniya uchun −3 (kamida 50)
