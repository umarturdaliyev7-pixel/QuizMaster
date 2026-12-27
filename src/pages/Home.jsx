/**
 * Home — bosh sahifa.
 * Hero (salomlashish + daraja), sinf tanlash, kunlik test banneri, o'yinlar,
 * mashhur testlar va so'nggi natijalar.
 */
import { ChevronRight, Flame, Medal, Play, Star, Timer as TimerIcon, Trophy, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CategoryCard from "../components/CategoryCard";
import { GradeLaunchTiles } from "../components/GradeTiles";
import { dayStreak } from "../utils/achievements";
import CategoryIcon from "../components/CategoryIcon";
import { useQuiz } from "../context/QuizContext";
import { GAME_ICONS } from "../games/gameIcons";
import { tk, useI18n } from "../i18n";
import { supabase } from "../lib/supabase";
import { GAMES, fetchMyBests } from "../services/games";
import { GRADES, LEVEL_XP, OLYMPIAD_TIME, QUESTION_TIME, QUIZ_LENGTH, formatDate, getLevel, playerKey, todayKey } from "../utils/quizUtils";

/** Bosh sahifadagi o'yinlar qatori: har o'yin — ixcham plitka va shaxsiy rekord */
function GamesStrip({ userId }) {
  const { t } = useI18n();
  const [bests, setBests] = useState({});

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    fetchMyBests(supabase, userId)
      .then((b) => alive && setBests(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);

  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {GAMES.map((game) => {
        const Icon = GAME_ICONS[game.icon];
        const best = bests[game.id];
        return (
          <li key={game.id}>
            <Link
              to={`/games/${game.slug}`}
              className={`flex items-center gap-4 rounded-[1.75rem] p-4 text-[#1e1a3c] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none ${game.color}`}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/60">
                <Icon className="h-7 w-7" strokeWidth={2.4} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-black leading-tight">{t(game.title)}</span>
                <span className="mt-1 flex items-center gap-1 text-sm font-bold opacity-75">
                  <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {best === undefined ? t("Hali o'ynamagansiz") : t("Rekord: {n}", { n: best })}
                </span>
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1e1a3c] text-white" aria-hidden="true">
                <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Kunlik test banneridagi bezak: uchta katta savol belgisi */
function QuestionMarks() {
  return (
    <div className="pointer-events-none relative hidden h-40 w-48 shrink-0 sm:block select-none font-black text-[#1e1a3c]" aria-hidden="true">
      <span className="absolute left-0 top-6 flex h-24 w-24 -rotate-12 items-center justify-center rounded-full bg-lilac text-6xl">?</span>
      <span className="absolute left-16 top-0 flex h-28 w-28 rotate-6 items-center justify-center rounded-full bg-white text-7xl">?</span>
      <span className="absolute bottom-0 right-0 flex h-20 w-20 rotate-12 items-center justify-center rounded-full bg-mint text-5xl">?</span>
    </div>
  );
}

/** Ball tizimi qoidalari */
const RULES = [
  { icon: Star, color: "bg-lilac", title: tk("To'g'ri javob"), text: tk("+10 ball") },
  { icon: Zap, color: "bg-sun", title: tk("Tez javob"), text: tk("+5 ballgacha bonus") },
  { icon: Flame, color: "bg-peach", title: tk("3 ta ketma-ket"), text: tk("+15 ball streak") },
  { icon: TimerIcon, color: "bg-sky", title: tk("Vaqt tugasa"), text: tk("Javob xato hisoblanadi") },
];

export default function Home() {
  const { categories, questions, olympiadQuestions, leaderboard, user, account, startQuiz, getCategory, categoryLabel, grade, setGrade } =
    useQuiz();
  const olympiadSubjects = new Set(olympiadQuestions.map((q) => q.category)).size;
  const { t } = useI18n();
  const navigate = useNavigate();

  // Savollari bor sinflar (003 ishga tushirilmagan bo'lsa — bo'sh, bo'lim ko'rinmaydi)
  const grades = GRADES.filter((g) => questions.some((q) => q.grade === g));
  const subjectCount = (g) => new Set(questions.filter((q) => q.grade === g).map((q) => q.category)).size;
  const openGrade = (g) => {
    setGrade(g);
    navigate("/categories");
  };

  const me = account?.username;
  const level = getLevel(leaderboard, me);
  const streak = me ? dayStreak(leaderboard.filter((r) => playerKey(r) === me).map((r) => r.day)) : 0;
  const countFor = (id) => questions.filter((q) => q.category === id).length;

  /** Mashhur testlar: reytingda eng ko'p o'ynalgan 3 ta fan */
  const popular = [...categories]
    .map((c) => ({ ...c, plays: leaderboard.filter((r) => r.category === c.id).length }))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 3);

  /** Foydalanuvchining so'nggi 4 ta natijasi */
  const recent = user
    ? leaderboard.filter((r) => playerKey(r) === me).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)
    : [];

  /** Bugungi kunlik test natijasi */
  const today = todayKey();
  const todayResult = leaderboard.find((r) => r.category === "daily" && r.day === today && playerKey(r) === me);

  const launch = (config) => {
    if (startQuiz(config)) navigate("/quiz");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      {/* ───────── Hero ───────── */}
      <section className="hero place-items-stretch">
        <div className="hero-content grid w-full max-w-none gap-6 p-0 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <p className="text-lg font-bold text-base-content/60">{user ? t("Salom, {name}!", { name: user }) : t("Salom!")}</p>
            <h1 className="mt-1 max-w-xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
              {t("Keling, bilimingizni sinab ko'ramiz!")}
            </h1>
            <p className="mt-4 max-w-lg text-base font-semibold text-base-content/70">
              {t("{subjects} ta fan, {questions} ta savol va {games} ta o'yin.", {
                subjects: categories.length,
                questions: questions.length,
                games: GAMES.length,
              })}{" "}
              {t("Har savolga {n} soniya, tez va ketma-ket to'g'ri javoblar uchun bonus ball.", { n: QUESTION_TIME })}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/categories" className="btn btn-primary btn-lg rounded-full px-8">
                <Play className="h-5 w-5" fill="currentColor" /> {t("Boshlash")}
              </Link>
              <Link to="/leaderboard" className="btn btn-ghost btn-lg rounded-full">
                {t("Reytingni ko'rish")}
              </Link>
            </div>
          </div>

          {/* Daraja kartochkasi */}
          <div className="rounded-[2rem] bg-base-100 p-5 shadow-sm ring-1 ring-base-300">
            <div className="flex items-center justify-between">
              <span className="font-extrabold">{t("Mening darajam")}</span>
              <span className="flex items-center gap-1 font-black">
                <Star className="h-4 w-4 text-secondary" fill="currentColor" strokeWidth={0} />
                {level.xp} XP
              </span>
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              <span className="text-5xl font-black leading-none text-primary">{level.level}</span>
              <span className="pb-1 text-sm font-bold text-base-content/60">{t("-daraja")}</span>
            </div>
            <progress className="progress progress-primary mt-4 h-3 w-full" value={level.current} max={LEVEL_XP} />
            <p className="mt-2 text-sm font-semibold text-base-content/60">
              {user
                ? t("Keyingi darajagacha {n} XP", { n: LEVEL_XP - level.current })
                : t("Ball to'plash uchun hisobingizga kiring")}
            </p>
            {user && (
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-base-300 pt-4">
                <span className="flex items-center gap-2 text-sm font-extrabold">
                  <Flame className="h-5 w-5 text-accent" strokeWidth={2.6} />
                  {streak > 0 ? t("{n} kun ketma-ket", { n: streak }) : t("Bugun seriyani boshlang")}
                </span>
                <Link to="/profile#yutuqlar" className="text-sm font-extrabold text-primary">
                  {t("Yutuqlarim")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ───────── Sinf tanlash ───────── */}
      {grades.length > 0 && (
        <section aria-labelledby="grade-title" className="rounded-[2.25rem] bg-base-100 p-5 ring-1 ring-base-300 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="grade-title" className="text-3xl font-black tracking-tight sm:text-4xl">
                {t("Nechanchi sinfdasiz?")}
              </h2>
              <p className="mt-1 font-semibold text-base-content/60">{t("Sinfingizni bosing: shu sinf fanlaridan testlar ochiladi.")}</p>
            </div>
            {grades.includes(grade) && (
              <Link to="/categories" className="btn btn-primary rounded-full px-6">
                <Play className="h-4 w-4" fill="currentColor" /> {t("{grade}-sinf testlari", { grade })}
              </Link>
            )}
          </div>
          <GradeLaunchTiles grades={grades} current={grade} subjectCount={subjectCount} onSelect={openGrade} />
        </section>
      )}

      {/* ───────── Kunlik test ───────── */}
      <section className="relative overflow-hidden rounded-[2.25rem] bg-secondary p-6 text-[#1e1a3c] sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="text-4xl font-black tracking-tight sm:text-5xl">{t("Kunlik test")}</h2>
            <p className="mt-2 max-w-md font-bold opacity-75">
              {t("Bugun barcha fanlardan aralash {n} ta savol. Ertaga yangi savollar chiqadi.", { n: QUIZ_LENGTH })}
            </p>
            {todayResult && (
              <p className="mt-3 inline-flex rounded-full bg-white/60 px-3 py-1 text-sm font-extrabold">
                {t("Bugungi natijangiz: {score} ball, {percent}%", { score: todayResult.score, percent: todayResult.percent })}
              </p>
            )}
            <button
              type="button"
              className="btn mt-5 rounded-full border-0 bg-[#1e1a3c] px-7 text-white hover:bg-[#2d2858]"
              onClick={() => launch({ mode: "daily" })}
            >
              {todayResult ? t("Qayta ishlash") : t("Kunlik testni boshlash")}
            </button>
          </div>
          <QuestionMarks />
        </div>
      </section>

      {/* ───────── Olimpiada ───────── */}
      {olympiadQuestions.length > 0 && (
        <section className="rounded-[2.25rem] bg-[#1e1a3c] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-secondary">
                <Medal className="h-6 w-6" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="text-2xl font-black sm:text-3xl">{t("Olimpiada")}</h2>
                <p className="mt-1 max-w-md font-semibold text-white/70">
                  {t("{subjects} ta fandan {n} ta qiyin savol. Har biriga {sec} soniya — shoshilmasdan, o'ylab javob bering.", {
                    subjects: olympiadSubjects,
                    n: olympiadQuestions.length,
                    sec: OLYMPIAD_TIME,
                  })}
                </p>
              </div>
            </div>
            <Link to="/olympiad" className="btn shrink-0 rounded-full border-0 bg-secondary px-7 text-[#1e1a3c] hover:bg-secondary/85">
              {t("Olimpiadaga o'tish")}
            </Link>
          </div>
        </section>
      )}

      {/* ───────── O'yinlar ───────── */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-2">
          <h2 className="text-2xl font-black">{t("O'yinlar")}</h2>
          <Link to="/games" className="text-sm font-extrabold text-primary">
            {t("Barchasi")}
          </Link>
        </div>
        <GamesStrip userId={account?.id} />
      </section>

      {/* ───────── Mashhur testlar ───────── */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-2">
          <h2 className="text-2xl font-black">{t("Mashhur testlar")}</h2>
          <Link to="/categories" className="text-sm font-extrabold text-primary">
            {t("Barchasi")}
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              count={countFor(category.id)}
              note={category.plays > 0 ? t("{n} marta ishlangan", { n: category.plays }) : t("O'rta daraja")}
              onStart={() => launch({ category: category.id, difficulty: "medium" })}
            />
          ))}
        </div>
      </section>

      {/* ───────── So'nggi natijalar va qoidalar ───────── */}
      <section className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="mb-4 text-2xl font-black">{t("So'nggi natijalaringiz")}</h2>
          {recent.length === 0 ? (
            <div className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300">
              <p className="font-bold">{t("Hali test ishlamagansiz.")}</p>
              <p className="mt-1 text-sm text-base-content/60">{t("Birinchi testdan keyin natijalaringiz shu yerda chiqadi.")}</p>
              <Link to="/categories" className="btn btn-primary mt-4 rounded-full">
                {t("Fan tanlash")}
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {recent.map((r) => {
                const cat = getCategory(r.category);
                return (
                  <li key={r.id}>
                    <Link
                      to="/leaderboard"
                      className="flex items-center gap-4 rounded-[1.75rem] bg-base-100 p-3 pr-5 ring-1 ring-base-300 transition-colors hover:ring-primary"
                    >
                      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[#1e1a3c] ${cat?.color ?? "bg-secondary"}`}>
                        <CategoryIcon name={cat?.icon ?? "daily"} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-extrabold">{categoryLabel(r)}</span>
                        <span className="block text-sm text-base-content/60">
                          {t("{correct}/{total} to'g'ri, {date}", { correct: r.correct, total: r.total, date: formatDate(r.date) })}
                        </span>
                      </span>
                      <span className="font-black text-primary">{r.score}</span>
                      <ChevronRight className="h-5 w-5 text-base-content/40" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <h2 className="mb-4 text-2xl font-black">{t("Ball qanday beriladi")}</h2>
          <ul className="space-y-3">
            {RULES.map((rule) => (
              <li key={rule.title} className="flex items-center gap-4 rounded-[1.75rem] bg-base-100 p-3 ring-1 ring-base-300">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-[#1e1a3c] ${rule.color}`}>
                  <rule.icon className="h-5 w-5" strokeWidth={2.6} />
                </span>
                <span>
                  <span className="block font-extrabold">{t(rule.title)}</span>
                  <span className="text-sm text-base-content/60">{t(rule.text)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
