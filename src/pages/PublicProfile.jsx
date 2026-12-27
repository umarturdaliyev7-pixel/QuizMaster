/**
 * PublicProfile — boshqa ishtirokchining ommaviy profili (/u/:login).
 * Reytingdagi ismga bosilganda ochiladi: daraja, statistika, yutuqlar va so'nggi natijalar.
 * Faqat ommaviy ma'lumotlar ko'rsatiladi (ism, login, natijalar) — email ko'rinmaydi.
 */
import { ChevronLeft, Flame, Star, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AchievementBadge from "../components/AchievementBadge";
import Avatar from "../components/Avatar";
import CategoryIcon from "../components/CategoryIcon";
import { useQuiz } from "../context/QuizContext";
import { t, useI18n } from "../i18n";
import { supabase } from "../lib/supabase";
import { fetchProfileByUsername, friendlyError } from "../services/db";
import { computeStats, getAchievements } from "../utils/achievements";
import { LEVEL_XP, MIXED, formatDate, getLevel } from "../utils/quizUtils";

/** Oxirgi natijalardan nechtasi ko'rsatiladi */
const RECENT = 6;

export default function PublicProfile() {
  const { username = "" } = useParams();
  const handle = username.toLowerCase();
  const { account, leaderboard, categories, categoryLabel } = useQuiz();
  useI18n(); // til almashganda qayta chizish
  const navigate = useNavigate();

  // Yuklangan profil qaysi login uchunligi bilan birga saqlanadi (holat renderda aniqlanadi)
  const [loaded, setLoaded] = useState({ handle: null, profile: null, error: "" });

  const isMe = handle === account?.username;

  useEffect(() => {
    if (isMe) return;
    let cancelled = false;
    fetchProfileByUsername(supabase, handle)
      .then((profile) => !cancelled && setLoaded({ handle, profile, error: "" }))
      .catch((err) => !cancelled && setLoaded({ handle, profile: null, error: friendlyError(err) }));
    return () => {
      cancelled = true;
    };
  }, [handle, isMe]);

  // O'z profilingiz — to'liq Profil sahifasida
  if (isMe) return <Navigate to="/profile" replace />;

  const loading = loaded.handle !== handle;
  const back = (
    <button type="button" className="btn btn-ghost btn-sm mb-4 rounded-full" onClick={() => navigate(-1)}>
      <ChevronLeft className="h-4 w-4" /> {t("Orqaga")}
    </button>
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <span className="loading loading-spinner loading-lg text-primary" />
        <span className="sr-only">{t("Profil yuklanmoqda")}</span>
      </div>
    );
  }

  if (!loaded.profile) {
    return (
      <div className="mx-auto max-w-xl px-4 pb-28 pt-8 text-center sm:px-6">
        <UserX className="mx-auto h-14 w-14 text-base-content/40" />
        <h1 className="mt-4 text-3xl font-black">{loaded.error ? t("Profilni yuklab bo'lmadi") : t("Bunday ishtirokchi yo'q")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {loaded.error || t("@{login} loginli hisob topilmadi. U o'chirilgan bo'lishi mumkin.", { login: handle })}
        </p>
        <Link to="/leaderboard" className="btn btn-primary mt-6 rounded-full px-6">
          {t("Reytingga qaytish")}
        </Link>
      </div>
    );
  }

  const profile = loaded.profile;
  const rows = leaderboard.filter((r) => r.username === profile.username).sort((a, b) => new Date(b.date) - new Date(a.date));
  const stats = computeStats(rows);
  const level = getLevel(leaderboard, profile.username);
  const achievements = getAchievements(stats).filter((a) => a.unlocked);

  /** Fanlar bo'yicha eng yaxshi natija (faqat ishlangan fanlar) */
  const perCategory = [
    ...categories,
    { id: MIXED, name: t("Aralash test"), icon: "sparkles", color: "bg-secondary" },
    { id: "daily", name: t("Kunlik test"), icon: "daily", color: "bg-secondary" },
  ]
    .map((c) => {
      const list = rows.filter((r) => r.category === c.id);
      return { ...c, tests: list.length, best: list.length ? Math.max(...list.map((r) => r.percent)) : 0 };
    })
    .filter((c) => c.tests > 0);

  const tiles = [
    { label: t("Testlar"), value: stats.tests, color: "bg-lilac" },
    { label: t("O'rtacha natija"), value: `${stats.avgPercent}%`, color: "bg-mint" },
    { label: t("Eng yaxshi ball"), value: stats.bestScore, color: "bg-sun" },
    { label: t("To'g'ri javoblar"), value: stats.totalCorrect, color: "bg-peach" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      <div>
        {back}
        {/* ───────── Sarlavha ───────── */}
        <section className="quiz-stage rounded-[2.25rem] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar name={profile.name} size="w-24" textSize="text-4xl" ring="ring-4 ring-white/40" />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-3xl font-black sm:text-4xl">{profile.name}</h1>
              <p className="font-bold opacity-75">
                {t("@{login}, {date} dan beri a'zo", { login: profile.username, date: formatDate(profile.createdAt).split(",")[0] })}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
                  <Star className="h-4 w-4 text-secondary" fill="currentColor" strokeWidth={0} /> {level.xp} XP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
                  <Flame className="h-4 w-4 text-secondary" /> {t("{n} kunlik seriya", { n: stats.dayStreak })}
                </span>
              </div>
            </div>
            <div className="w-full rounded-[1.5rem] bg-white/15 p-4 sm:w-56">
              <div className="flex items-end gap-1">
                <span className="text-4xl font-black leading-none text-secondary">{level.level}</span>
                <span className="pb-0.5 text-sm font-bold opacity-80">{t("-daraja")}</span>
              </div>
              <progress className="progress mt-3 h-2.5 w-full bg-white/20 text-secondary" value={level.current} max={LEVEL_XP} />
            </div>
          </div>
        </section>
      </div>

      {/* ───────── Statistika ───────── */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t("Statistika")}>
        {tiles.map((tile) => (
          <div key={tile.label} className={`rounded-[1.5rem] p-5 text-[#1e1a3c] ${tile.color}`}>
            <div className="text-3xl font-black">{tile.value}</div>
            <div className="text-sm font-extrabold opacity-70">{tile.label}</div>
          </div>
        ))}
      </section>

      {rows.length === 0 ? (
        <p className="rounded-[2rem] bg-base-100 p-6 font-semibold text-base-content/60 ring-1 ring-base-300">
          {t("{name} hali test ishlamagan.", { name: profile.name })}
        </p>
      ) : (
        <>
          {/* ───────── Fanlar bo'yicha ───────── */}
          <section>
            <h2 className="mb-4 text-2xl font-black">{t("Fanlar bo'yicha")}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {perCategory.map((c) => (
                <li key={c.id} className="flex items-center gap-4 rounded-[1.75rem] bg-base-100 p-4 ring-1 ring-base-300">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[#1e1a3c] ${c.color}`}>
                    <CategoryIcon name={c.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold">{c.name}</p>
                    <p className="text-xs font-bold text-base-content/60">
                      {t("{n} ta test, eng yaxshisi {best}%", { n: c.tests, best: c.best })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────── Yutuqlar ───────── */}
          {achievements.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-black">{t("Yutuqlar")}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {achievements.map((a) => (
                  <AchievementBadge key={a.id} achievement={a} />
                ))}
              </ul>
            </section>
          )}

          {/* ───────── So'nggi natijalar ───────── */}
          <section>
            <h2 className="mb-4 text-2xl font-black">{t("So'nggi natijalar")}</h2>
            <ul className="space-y-2">
              {rows.slice(0, RECENT).map((r) => (
                <li key={r.id} className="flex items-center gap-4 rounded-[1.5rem] bg-base-100 px-4 py-3 ring-1 ring-base-300">
                  <span className="w-12 shrink-0 text-center text-sm font-black tabular-nums">{r.percent}%</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold">{categoryLabel(r)}</p>
                    <p className="text-xs text-base-content/60">
                      {t("{correct}/{total} to'g'ri, {date}", { correct: r.correct, total: r.total, date: formatDate(r.date) })}
                    </p>
                  </div>
                  <span className="font-black text-primary">{t("{n} ball", { n: r.score })}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
