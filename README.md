# QuizMaster

**English** | [O'zbekcha](README.uz.md)

A quiz website in Uzbek, Russian and English. The frontend is React; the backend is **Supabase** (accounts, subjects, questions, results).

**Tech stack:** React 19 (Vite), Tailwind CSS v4, daisyUI v5, react-router-dom v7, Supabase (`@supabase/supabase-js`), lucide-react (icons), Nunito font.

## First-time setup (Supabase)

1. **Create the tables.** Supabase Dashboard → **SQL Editor** → *New query* → paste the whole `supabase/setup.sql` file → **Run**.
   It creates the tables, security rules (RLS), functions and the starter content: 5 subjects and 60 questions with explanations. It is safe to run again.
   - **If the database already exists** (`setup.sql` was run earlier), run only `supabase/002_features.sql` the same way.
     It adds question explanations, the table for "Found a mistake?" reports and live leaderboard updates. Safe to run again.
   - Then run `supabase/003_sinflar_va_oyinlar.sql` (on a new database too, in the order `setup.sql` → `002` → `003`).
     It adds the grade 5–11 quizzes (10 new subjects, 664 questions with explanations) and the games leaderboard table (`game_scores`).
     Safe to run again: existing questions and subjects are not duplicated.
   - Next, run `supabase/004_rus_tili.sql` (`setup.sql` → `002` → `003` → `004`).
     It adds Russian columns to subjects and questions and writes the Russian translation of 15 subjects and 724 questions, explanations included.
     Questions an admin has edited, or that already have Russian text, are left alone; safe to run again.
     Until this file is run, the site still opens in Russian, but questions and subject names stay in Uzbek.
   - Then run `supabase/005_olimpiada.sql` (after `004`). It adds the `olympiad` flag to questions and
     80 hard olympiad questions in 8 subjects (in Uzbek and Russian, with explanations). Safe to run again.
     Until this file is run, the Olympiad page says that no questions have been added yet; the rest of the site works as usual.
   - Finally, run `supabase/006_ingliz_tili.sql` (after `005`). It adds English columns to subjects and questions and writes
     the English translation of 15 subjects and 804 questions (grade and olympiad questions, explanations included).
     Questions an admin has edited, or that already have English text, are left alone; safe to run again.
     Until this file is run, the site still opens in English, but questions and subject names stay in Uzbek.
   - If you ran `006_ingliz_tili.sql` before 27 December 2026, also run `supabase/007_inglizcha_kasrlar.sql`.
     It replaces the decimal comma with a point in the English options of 7 questions (6,25 → 6.25). On a new database it changes nothing; safe to run again.
2. **Connection settings.** Copy `.env.example` to `.env` and fill it in:
   ```
   VITE_SUPABASE_URL=https://<project-id>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   You'll find the values under Dashboard → **Project Settings → API**. The URL ends with `.supabase.co`.
   Use only the **publishable** key; never put the `secret` / `service_role` key in the frontend.
3. **Auth URLs and email.** Under **Authentication → URL Configuration**:
   - *Site URL*: the site address (for example `http://localhost:5173` or your real domain).
   - *Redirect URLs*: `http://localhost:5173/**` and your real domain (`https://your-domain/**`).
     Without these, the link in the "Forgot your password?" email won't return to the `/reset-password` page, and the confirmation link leads to the wrong address.
   - By default Supabase asks new users to confirm their email. While testing, it is convenient to turn this off:
     **Authentication → Sign In / Providers → Email → Confirm email** (turn off).
   - Supabase's free email service sends very few emails per hour. For a real site, connect your own email provider in the SMTP settings under Authentication.
4. **Admin account.** Fill in `v_login`, `v_password` and `v_name` in `supabase/create-admin.sql` and run it in the SQL Editor.
   You sign in to the admin panel with this **login and password**. Don't save the password in the file; type it only in the SQL Editor.
   You can also make an existing site account an admin:
   ```sql
   update public.profiles set role = 'admin' where username = 'your_login';
   ```

## Running the project

```bash
npm install      # install packages
npm run dev      # development server (open the "Local:" address shown in the terminal)
npm run build    # production build (dist/ folder)
npm run preview  # preview the build
npm run check:i18n   # check that every Uzbek string has a Russian and an English translation
npm test         # automated tests (scoring, quiz building, CSV import, games, translations, sign-in)
npm run check    # lint + translations + tests; run before pushing to GitHub
npm run build:sql:ru # check the translations in content/ru/ and regenerate 004_rus_tili.sql
npm run build:sql:en # check the translations in content/en/ and regenerate 006_ingliz_tili.sql
npm run build:sql:olimpiada # check the questions in content/olimpiada.mjs and regenerate 005_olimpiada.sql
```

Restart `npm run dev` after changing `.env`.

Installing the app (PWA) and opening it offline work only in a production build (`npm run build` + `npm run preview`, or on hosting):
the development server doesn't register the service worker. On hosting, the site must be served over **HTTPS** and every path
must be rewritten to `index.html` (SPA rewrite); otherwise refreshing a page such as `/profile` returns 404.
This is already configured: `vercel.json` for Vercel, `public/_redirects` and `public/_headers` for Netlify.

## Deploying to GitHub and Vercel

**1. GitHub.** Your home folder (`C:\Users\<name>`) may itself be a git repository, so
run `git init` **inside the project folder** (otherwise the whole home folder, private files included, could end up in the repository):

```bash
cd <project folder>
git init
git status        # .env, node_modules, dist and supabase/.temp must not be listed
git add .
git commit -m "QuizMaster: trilingual quiz website (Uzbek, Russian, English)"
git branch -M main
git remote add origin https://github.com/<login>/quizmaster.git
git push -u origin main
```

`.env` is not uploaded to GitHub (it is in `.gitignore`). It holds only the publishable key, but still don't keep it in the repository.

**2. Vercel.** [vercel.com](https://vercel.com) → **Add New → Project** → choose the GitHub repository. The framework is detected as **Vite**
(build: `npm run build`, output folder: `dist`; both are also set in `vercel.json`). Add two values under **Environment Variables**:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://<project-id>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |

Then click **Deploy**. The values are built into the site, so if you change them later, click **Redeploy**.
Vercel rebuilds the site after every `git push`.

**3. The new address in Supabase.** In **Authentication → URL Configuration**, set *Site URL* to your Vercel address
(`https://<project>.vercel.app`) and add `https://<project>.vercel.app/**` to *Redirect URLs*. Without this, the password reset link won't work.

**Notes:**
- When a new version of the site is released, a user who still has the old page open gets one automatic reload
  (if the old files are gone); otherwise they see "Couldn't load the page" with a "Try again" button.
- A free Supabase project is paused after a week without use; you can resume it from the Dashboard.
- With many users, Supabase's free email service is not enough: connect your own email provider under Authentication → SMTP.

## Project structure

```
supabase/
├── setup.sql          new database: tables, permissions, RLS rules, functions, starter subjects, questions and explanations
├── 002_features.sql   upgrade an existing database: question explanations, reports table, live leaderboard updates
├── 003_sinflar_va_oyinlar.sql   grade 5–11 subjects and questions, games leaderboard (game_scores); generated
├── 004_rus_tili.sql   Russian columns and translations for subjects and questions; generated
├── 005_olimpiada.sql  olympiad flag on questions and the olympiad questions; generated
├── 006_ingliz_tili.sql   English columns and translations for subjects and questions (olympiad questions included); generated
├── 007_inglizcha_kasrlar.sql   fix for databases that ran 006 early: decimal point instead of comma in 7 English options
├── content/           source of the grade questions: categories.mjs (new subjects), sinf-05.mjs … sinf-11.mjs;
│                      ru/: Russian translations: categories.mjs, base.mjs (the 60 starter questions), sinf-05.mjs … sinf-11.mjs;
│                      olimpiada.mjs: olympiad questions (Uzbek and Russian together);
│                      en/: English translations: categories.mjs, base.mjs, sinf-05.mjs … sinf-11.mjs, olimpiada.mjs
└── create-admin.sql   create the admin account (login + password)
scripts/
├── build-grade-sql.mjs   checks the questions in content/ and generates 003_sinflar_va_oyinlar.sql (npm run build:sql)
├── build-ru-sql.mjs      checks the translations in content/ru/ and generates 004_rus_tili.sql (npm run build:sql:ru)
├── build-olympiad-sql.mjs   checks content/olimpiada.mjs and generates 005_olimpiada.sql (npm run build:sql:olimpiada)
├── build-en-sql.mjs      checks the translations in content/en/ and generates 006_ingliz_tili.sql (npm run build:sql:en)
└── check-i18n.mjs        checks that every t("…") string is in the Russian and English dictionaries with matching {placeholders} (npm run check:i18n)
public/
├── manifest.webmanifest, sw.js   app install (PWA) and offline access
├── _redirects, _headers          routes and headers for Netlify
└── icons/                        app icons
tests/              automated tests (npm test): node:test, no extra packages; setup.mjs + resolve-hook.mjs
                    let Node resolve extensionless imports the way Vite does
vercel.json         Vercel: every path to index.html, caching and security headers
src/
├── components/   Navbar, Footer, QuestionCard, Timer, CategoryCard, ConfirmModal, StatusScreen, Logo, CategoryIcon,
│                 Avatar, AuthField, AchievementBadge, Confetti, ProgressChart (results chart), ReportModal (report a mistake),
│                 ErrorBoundary (shows a message instead of a blank screen on an unexpected error)
├── pages/        Home, Categories, Quiz, Result, Leaderboard, Login, Register, ForgotPassword, ResetPassword,
│                 Profile, PublicProfile (/u/login), Challenge (challenge link), Help, Privacy,
│                 Games (games and their leaderboards), GamePlay (/games/:game), Olympiad (/olympiad)
├── games/        games (loaded as a separate chunk): SpeedMath, TrueFalse, MemoryMatch;
│                 gameData.js: math problems, statements and cards; useGameClock.js: game clock; GameParts.jsx
├── admin/        separate admin panel (loaded as a separate chunk): AdminApp, AdminContext, AdminLayout,
│                 questionRules.js: question validation and import; components/QuestionImport;
│                 pages/: AdminLogin, Dashboard, Categories, Questions, Reports, Users, Results, GameScores, Settings
├── i18n/         language system: index.js: t(), useI18n(), localized(), switching and saving the language; plural.js: plural forms;
│                 ru/, en/: the site's Russian and English dictionaries (the key is the Uzbek text); admin/i18n/ru.js, en.js: admin panel dictionaries
├── lib/          supabase.js: Supabase clients (separate sessions for the site and the admin panel)
├── services/     db.js: queries, data mapping, error messages; games.js: list of games and their results
├── data/         questions.js: difficulty levels, icon and color lists, starter questions and explanations, report reasons
├── context/      QuizContext.jsx: the site's global state
├── utils/        quizUtils.js: quiz building, scoring, levels; auth.js: form validation; achievements.js: statistics,
│                 streaks, achievements; challenge.js: challenge links; csv.js: CSV reading and writing;
│                 pwa.js: install and service worker; sound.js: sounds; chunkReload.js: one reload after a site update
├── App.jsx       layout, routes and page titles
└── main.jsx      entry point
```

## Features

- **Three languages: Uzbek, Russian and English.** The **UZ | RU | EN** switch at the top (in the site menu, on the sign-in pages and in the admin panel) translates
  the whole site instantly: menus, buttons, messages, games, results, dates, the Help and Privacy pages, and also questions,
  options, explanations and subject names (from their translations in the database). A question without a translation is shown in Uzbek. The chosen language is remembered.
- **Sign-in required:** a visitor first sees the Sign in / Sign up page
  (the Help and Privacy pages are open to everyone).
- **Accounts (Supabase Auth):** name, login (the nickname on the leaderboard), email and password; password reset by email;
  profile: change your name and password, delete your account.
- **Quizzes:** subjects and questions come from Supabase; 3 difficulty levels; 5 / 10 / 15 / 20 questions;
  a **mixed quiz** from all subjects; a daily quiz; a 3-2-1 countdown before the start; 20 seconds per question.
- **Grade quizzes (grades 5–11):** mathematics, algebra, geometry, Uzbek language, literature, English and Russian, history,
  physics, chemistry, biology, geography, computer science (IT) and law, with subjects matched to each grade and 8 questions per subject (with explanations).
  You pick your grade on the Subjects page (the choice is remembered), and the leaderboard can be filtered by grade.
- **Olympiad (/olympiad):** a separate section for olympiad practice: pick a subject and answer 10 hard questions,
  with **60 seconds** for each. Olympiad questions are never mixed into regular, daily or grade quizzes. The result is saved on the leaderboard
  as "Olympiad: subject" and shown separately under the "Olympiad" filter; the page shows your best score in each subject.
  The home page links to the Olympiad section once its questions have been added.
- **Games (/games):** *Quick math*: math problems for 60 seconds, the level goes up as you play, and at the end you see how many correct answers you gave in 60 seconds; *True or false*: is the shown answer
  correct? (from the question bank; 10, 15 or 20 questions, 6 seconds each; you can pick a grade); *Find the pair*: a memory game (country and capital, element and symbol, and so on).
  Results are saved in Supabase, and each game has its own leaderboard (top 10) and personal best.
- **Explanations:** the result page shows the correct answer and a short explanation for every question, with a filter that shows only mistakes.
- **Report a mistake:** the "Found a mistake?" button sends a mistake in a question to the admin.
- **Challenge a friend:** a challenge link is made from your result; your friend answers exactly the same questions in the same order,
  sees your score during the quiz, and at the end sees who won.
- **Lifelines:** one 50/50 and one +10 seconds in each quiz.
- **Keyboard:** pick an answer with keys 1–4 or A–D.
- **Review mistakes:** questions you answered wrong are saved on the server, and you can practice them.
- **Progress:** XP and levels, a daily streak, 10 achievements (badges), a chart of your results over time
  (works with mouse and keyboard, with a table view), quiz history, statistics by subject.
- **Leaderboard:** results update live; a podium, filters by period (today / week / all time) and by subject;
  click a name to see that player's public profile (`/u/login`).
- **App (PWA):** install it on a phone or computer (Profile → Settings); the page opens even without internet.
- **Other:** share your result, sound effects, light and dark mode, a separate title for every page.
- **Error resilience:** on an unexpected error you see "Something went wrong" (with "Try again" and "Home" buttons) instead of a blank screen;
  if an old file is missing after a site update, the page reloads itself once (never in an endless loop).

## Admin panel

- Address: **/admin**. It has its own layout, its own sign-in page and its own session, separate from the main site (the session ends when the browser is closed).
- **Sign out:** the "Sign out" button in the admin panel returns you to the site's regular **Sign in** page (`/login`) and closes the site session too;
  signing out of the site also ends the admin panel session (you can't stay signed in to one after signing out of the other).
- Sign in with the **login + password** created by `create-admin.sql`, or with the email of a site account that was made an admin. Only accounts with `role = 'admin'` can sign in.
- You don't have to type `/admin`: on the site's regular **Sign in** page, entering the admin login and password in the "Email or login" field
  opens the admin panel directly (both the site and the panel sessions are opened). Admin accounts also see an **Admin panel** link in the site menu.
  Only admin accounts can sign in with a login; regular users sign in with their email (looking up an email by login would expose other people's emails).
- Internally, the login is turned into a technical email: `Admin01` → `admin01@quizmaster.invalid` (no email is ever sent to the `.invalid` domain).
- Sections: Overview, **Subjects** (add / edit / delete, icon and color),
  **Questions** (with explanation and grade; search by subject, grade and text; bulk import from a file; download everything as CSV),
  **Reports** (mistakes reported by users: edit the question, mark as resolved, delete),
  Users (with email; delete an account), Results (filters, CSV export, delete one or all),
  **Game results** (number of results, players and the top score for each game; filter by game and name, CSV;
  delete a suspicious result one by one, or all results of the selected game, which also removes them from the game leaderboard), Settings (password).
- **The admin panel is in three languages too.** The subject and question forms have Russian and English fields (subject name and description; question, 4 options and explanation).
  Translations are optional, but if you fill one in, you must write the question and all 4 options, in the same order as the Uzbek options.
  The question list can show only the questions that have no Russian or no English translation.
- **Olympiad questions:** the question form has an "Olympiad question" checkbox; a checked question appears only in the Olympiad section.
  Choosing "Olympiad questions" in the grade filter of the question list shows only those (marked "Olympiad" in the list).
  We recommend at least 10 olympiad questions per subject (one olympiad quiz has 10 questions).
- **Importing questions from a file:** Questions → "Import and export (CSV, JSON)". Columns: `fan, daraja, savol, A, B, C, D, javob, izoh, sinf`
  (English header names also work: `category, difficulty, question, A, B, C, D, answer, explanation, grade`),
  plus the optional translation columns `savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru` and `savol_en, A_en, B_en, C_en, D_en, izoh_en`; for an olympiad question, put "ha" (or "yes") in the `olimpiada` column
  (the separator can be `,`, `;` or Tab, so a CSV saved from Excel works too). Subject: its id or name (Uzbek, Russian or English); difficulty: oson / o'rta / qiyin (or easy / medium / hard);
  answer: A–D or 1–4; grade: 5–11 (or empty for a general question). Before importing, you see how many questions are ready, duplicated or invalid; a question that is already in the database
  is not added again. The "Sample file" button downloads a ready-made template. The CSV export includes the Russian, English and olympiad columns too.
- **Bulk-editing Russian translations:** edit the files in `supabase/content/ru/`, regenerate `004_rus_tili.sql` with `npm run build:sql:ru`
  and run it in the SQL Editor. The SQL fills in only questions that have no Russian text yet and whose Uzbek text hasn't changed.
- **Bulk-editing English translations:** the same way, with `supabase/content/en/` and `npm run build:sql:en` → `006_ingliz_tili.sql`.
- **Bulk-editing grade questions:** edit the `supabase/content/sinf-XX.mjs` files, regenerate `003_sinflar_va_oyinlar.sql`
  with `npm run build:sql` (the script checks every question) and run it in the SQL Editor.
  The SQL only adds new questions; to change an existing question, use the admin panel.
- **Adding olympiad questions in bulk:** edit `supabase/content/olimpiada.mjs`, regenerate `005_olimpiada.sql` with `npm run build:sql:olimpiada`
  and run it in the SQL Editor (only new questions are added).

## Supabase tables

| Table | Contents | Who can change it |
|---|---|---|
| `profiles` | name, login, role (`user` / `admin`) | a user: only their own name |
| `categories` | subjects: name, description, icon, color; Russian and English name and description (`name_ru`, `description_ru`, `name_en`, `description_en`) | admins only |
| `questions` | questions: subject, difficulty, text, 4 options, correct answer, explanation, grade (5–11 or empty), olympiad flag (`olympiad`); Russian and English text, options and explanation (`question_ru`, `options_ru`, `explanation_ru`, `question_en`, `options_en`, `explanation_en`) | admins only |
| `results` | quiz results (leaderboard), with the grade for grade quizzes; an olympiad result's subject is stored as `olympiad:<subject>` | a user adds only their own results; admins delete |
| `game_scores` | game results: game, score, date | a user adds only their own (once every 5 seconds per game); admins delete |
| `mistakes` | questions answered wrong | each user only their own |
| `question_reports` | "Found a mistake?" reports | a user adds them and sees their own; admins see, resolve and delete them |

Permissions are checked on the server (RLS). The browser stores only the sign-in session, the language (`qm_lang`), theme (`qm_theme`), sound (`qm_sound`),
number of questions (`qm_quiz_length`), selected grade (`qm_grade`), number of questions in True or false (`qm_tf_length`), the active quiz and the last result.

> Quiz and game scores are calculated in the browser, so a skilled user could fake a result. The tables limit the score, percentage and
> number of answers, but full protection would need the server (an Edge Function) to check the answers.

## Scoring

- Correct answer: **+10**
- Speed bonus: **+0…+5** depending on the time left (in the olympiad it is calculated against 60 seconds)
- Streak: **+15** for every 3 correct answers in a row
- Time runs out or wrong answer: **0**

**Games:**

- Quick math: a correct answer gives **10 × level** (levels 1–6, going up every 5 correct answers), plus **+25** for every 5 correct answers in a row; a wrong answer breaks the streak but takes no time,
  so the game lasts exactly **60 seconds**; the result shows how many correct answers you gave in 60 seconds
- True or false: 10 / 15 / 20 questions with **6 seconds** per question (60 / 90 / 120 seconds); a correct decision gives **+10**,
  plus **+20** for every 5 correct decisions in a row; a mistake costs **−3 seconds**; if you answer every question, you get **+1** for each second left.
  There is one leaderboard, so a game with more questions can earn more points
- Find the pair: **1000** points, minus 30 for every extra move and 3 for every second (at least 50)
