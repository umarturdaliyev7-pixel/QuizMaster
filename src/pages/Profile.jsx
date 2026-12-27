/**
 * Profile — foydalanuvchi profili.
 *  - Sarlavha: avatar, ism, login, daraja va XP, kunlik seriya
 *  - Statistika, natijalar grafigi, xatolar ustida ishlash, fanlar bo'yicha natijalar
 *  - Yutuqlar (nishonlar)
 *  - Testlar tarixi
 *  - Sozlamalar: ism, parol, ovoz, mavzu, savollar soni, ilovani o'rnatish, chiqish, hisobni o'chirish
 */
import { Download, Flame, LogOut, Repeat, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AchievementBadge from "../components/AchievementBadge";
import AuthField from "../components/AuthField";
import Avatar from "../components/Avatar";
import CategoryIcon from "../components/CategoryIcon";
import ConfirmModal from "../components/ConfirmModal";
import ProgressChart from "../components/ProgressChart";
import { useQuiz } from "../context/QuizContext";
import { t, useI18n } from "../i18n";
import { computeStats, getAchievements } from "../utils/achievements";
import { MIN_PASSWORD } from "../utils/auth";
import { isIos, isStandalone, promptInstall, useInstallPrompt } from "../utils/pwa";
import { LEVEL_XP, MIXED, QUIZ_LENGTHS, formatDate, getLevel, playerKey } from "../utils/quizUtils";

/** Tarixda birinchi ko'rsatiladigan yozuvlar soni */
const HISTORY_PAGE = 8;

/** Sozlamalardagi bo'lim sarlavhasi */
function SectionTitle({ children, id }) {
  return (
    <h2 id={id} className="mb-4 scroll-mt-24 text-2xl font-black">
      {children}
    </h2>
  );
}

/** Ismni o'zgartirish formasi */
function NameForm() {
  const { user, updateName } = useQuiz();
  const [name, setName] = useState(user);
  const [message, setMessage] = useState({ text: "", ok: false });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const result = await updateName(name);
    setSaving(false);
    setMessage(result.ok ? { text: t("Ism saqlandi"), ok: true } : { text: result.error, ok: false });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300" noValidate>
      <h3 className="text-lg font-black">{t("Ism")}</h3>
      <p className="text-sm font-semibold text-base-content/60">{t("Reytingda va natijalarda shu ism ko'rinadi.")}</p>
      <AuthField
        label={t("Ismingiz")}
        value={name}
        maxLength={20}
        onChange={(e) => {
          setName(e.target.value);
          setMessage({ text: "", ok: false });
        }}
        error={!message.ok ? message.text : ""}
        hint={message.ok ? message.text : ""}
      />
      <button type="submit" className="btn btn-primary mt-4 rounded-full px-6" disabled={saving || name.trim() === user}>
        {saving && <span className="loading loading-spinner loading-sm" />}
        {t("Ismni saqlash")}
      </button>
    </form>
  );
}

/** Parolni o'zgartirish formasi */
function PasswordForm() {
  const { changePassword } = useQuiz();
  const empty = { current: "", next: "", confirm: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => ({ ...err, [field]: undefined }));
    setDone(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const result = await changePassword(form);
    setSaving(false);
    if (!result.ok) return setErrors(result.errors);
    setForm(empty);
    setDone(true);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300" noValidate>
      <h3 className="text-lg font-black">{t("Parol")}</h3>
      <p className="text-sm font-semibold text-base-content/60">{t("Yangi parol kamida {n} ta belgidan iborat bo'lsin.", { n: MIN_PASSWORD })}</p>
      <AuthField label={t("Joriy parol")} password autoComplete="current-password" value={form.current} onChange={update("current")} error={errors.current} />
      <AuthField label={t("Yangi parol")} password autoComplete="new-password" value={form.next} onChange={update("next")} error={errors.next} />
      <AuthField label={t("Yangi parolni takrorlang")} password autoComplete="new-password" value={form.confirm} onChange={update("confirm")} error={errors.confirm} />
      {done && <p role="status" className="mt-3 px-1 text-sm font-bold text-success">{t("Parol o'zgartirildi")}</p>}
      <button type="submit" className="btn btn-primary mt-4 rounded-full px-6" disabled={saving}>
        {saving && <span className="loading loading-spinner loading-sm" />}
        {t("Parolni o'zgartirish")}
      </button>
    </form>
  );
}

/** Ilovani o'rnatish: brauzer taklif bergan bo'lsa — tugma, iPhone'da — yo'riqnoma */
function InstallRow() {
  const available = useInstallPrompt();
  const [note, setNote] = useState("");

  let text = t("Brauzer menyusidan «Ilovani o'rnatish» yoki «Bosh ekranga qo'shish»ni tanlang.");
  if (isStandalone()) text = t("QuizMaster ilova sifatida o'rnatilgan.");
  else if (available) text = t("Bosh ekrandan bir bosishda oching, alohida oynada ishlaydi.");
  else if (isIos()) text = t("Safari'da «Ulashish» tugmasini bosing, keyin «Bosh ekranga qo'shish»ni tanlang.");

  const install = async () => {
    const outcome = await promptInstall();
    if (outcome === "accepted") setNote(t("Ilova o'rnatilmoqda"));
  };

  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <span>
        <span className="block font-extrabold">{t("Ilovani o'rnatish")}</span>
        <span className="text-sm text-base-content/60">{note || text}</span>
      </span>
      {available && (
        <button type="button" className="btn btn-primary btn-sm shrink-0 rounded-full px-4" onClick={install}>
          <Download className="h-4 w-4" /> {t("O'rnatish")}
        </button>
      )}
    </div>
  );
}

export default function Profile() {
  const {
    user,
    account,
    leaderboard,
    categories,
    mistakes,
    sound,
    toggleSound,
    theme,
    toggleTheme,
    quizLength,
    setQuizLength,
    startQuiz,
    logout,
    deleteAccount,
    categoryLabel,
  } = useQuiz();
  useI18n(); // til almashganda qayta chizish
  const navigate = useNavigate();
  const location = useLocation();
  const [showAll, setShowAll] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // "/profile#tarix" kabi havola bosilganda kerakli bo'limga o'tish
  useEffect(() => {
    if (!location.hash) return;
    const timer = setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 50);
    return () => clearTimeout(timer);
  }, [location.hash]);

  if (!user) return <Navigate to="/login" state={{ from: "/profile" }} replace />;

  const rows = leaderboard.filter((r) => playerKey(r) === account.username).sort((a, b) => new Date(b.date) - new Date(a.date));
  const stats = computeStats(rows);
  const level = getLevel(leaderboard, account.username);
  const achievements = getAchievements(stats);
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const history = showAll ? rows : rows.slice(0, HISTORY_PAGE);

  /** Fanlar bo'yicha: testlar soni, eng yaxshi va o'rtacha foiz */
  const perCategory = [
    ...categories,
    { id: MIXED, name: t("Aralash test"), icon: "sparkles", color: "bg-secondary" },
    { id: "daily", name: t("Kunlik test"), icon: "daily", color: "bg-secondary" },
  ].map((c) => {
    const list = rows.filter((r) => r.category === c.id);
    return {
      ...c,
      tests: list.length,
      best: list.length ? Math.max(...list.map((r) => r.percent)) : 0,
      avg: list.length ? Math.round(list.reduce((s, r) => s + r.percent, 0) / list.length) : 0,
    };
  });

  const tiles = [
    { label: t("Testlar"), value: stats.tests, color: "bg-lilac" },
    { label: t("O'rtacha natija"), value: `${stats.avgPercent}%`, color: "bg-mint" },
    { label: t("Eng yaxshi ball"), value: stats.bestScore, color: "bg-sun" },
    { label: t("To'g'ri javoblar"), value: stats.totalCorrect, color: "bg-peach" },
  ];

  const startReview = () => {
    if (startQuiz({ mode: "review" })) navigate("/quiz");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      {/* ───────── Sarlavha ───────── */}
      <section className="quiz-stage rounded-[2.25rem] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={user} size="w-24" textSize="text-4xl" ring="ring-4 ring-white/40" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-3xl font-black sm:text-4xl">{user}</h1>
            <p className="font-bold opacity-75">
              {t("@{login}, {date} dan beri a'zo", { login: account.username, date: formatDate(account.createdAt).split(",")[0] })}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
                <Star className="h-4 w-4 text-secondary" fill="currentColor" strokeWidth={0} /> {level.xp} XP
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
                <Flame className="h-4 w-4 text-secondary" /> {t("{n} kunlik seriya", { n: stats.dayStreak })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold">
                {t("{done}/{total} yutuq", { done: unlocked, total: achievements.length })}
              </span>
            </div>
          </div>
          <div className="w-full rounded-[1.5rem] bg-white/15 p-4 sm:w-56">
            <div className="flex items-end gap-1">
              <span className="text-4xl font-black leading-none text-secondary">{level.level}</span>
              <span className="pb-0.5 text-sm font-bold opacity-80">{t("-daraja")}</span>
            </div>
            <progress className="progress mt-3 h-2.5 w-full bg-white/20 text-secondary" value={level.current} max={LEVEL_XP} />
            <p className="mt-1 text-xs font-bold opacity-75">{t("Keyingi darajagacha {n} XP", { n: LEVEL_XP - level.current })}</p>
          </div>
        </div>
      </section>

      {/* ───────── Statistika ───────── */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t("Statistika")}>
        {tiles.map((tile) => (
          <div key={tile.label} className={`rounded-[1.5rem] p-5 text-[#1e1a3c] ${tile.color}`}>
            <div className="text-3xl font-black">{tile.value}</div>
            <div className="text-sm font-extrabold opacity-70">{tile.label}</div>
          </div>
        ))}
      </section>

      {/* ───────── Natijalar grafigi ───────── */}
      <section className="rounded-[2rem] bg-base-100 p-5 ring-1 ring-base-300 sm:p-6">
        <h2 className="text-2xl font-black">{t("Natijalar dinamikasi")}</h2>
        <p className="mb-4 text-sm font-semibold text-base-content/60">{t("Oxirgi testlaringizdagi to'g'ri javoblar foizi")}</p>
        {rows.length >= 2 ? (
          <ProgressChart rows={rows.map((r) => ({ ...r, categoryName: categoryLabel(r) }))} />
        ) : (
          <p className="rounded-2xl bg-base-200 px-4 py-6 text-center text-sm font-semibold text-base-content/60">
            {t("Grafik ikkinchi testdan keyin paydo bo'ladi.")}
          </p>
        )}
      </section>

      {/* ───────── Xatolar ustida ishlash ───────── */}
      <section className="flex flex-col gap-4 rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 sm:flex-row sm:items-center">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-peach text-[#1e1a3c]">
          <Repeat className="h-6 w-6" strokeWidth={2.4} />
        </span>
        <div className="flex-1">
          <h2 className="text-xl font-black">{t("Xatolar ustida ishlash")}</h2>
          <p className="text-sm font-semibold text-base-content/60">
            {mistakes.length > 0
              ? t("{n} ta savolga xato javob bergansiz. To'g'ri javob bersangiz, savol ro'yxatdan chiqadi.", { n: mistakes.length })
              : t("Hozircha xato javob bergan savolingiz yo'q. Test ishlang — xatolar shu yerda to'planadi.")}
          </p>
        </div>
        <button type="button" className="btn btn-primary rounded-full px-6" onClick={startReview} disabled={mistakes.length === 0}>
          {t("Mashq qilish")}
        </button>
      </section>

      {/* ───────── Fanlar bo'yicha ───────── */}
      <section>
        <SectionTitle>{t("Fanlar bo'yicha")}</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2">
          {perCategory.map((c) => (
            <li key={c.id} className="flex items-center gap-4 rounded-[1.75rem] bg-base-100 p-4 ring-1 ring-base-300">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[#1e1a3c] ${c.color}`}>
                <CategoryIcon name={c.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-extrabold">{c.name}</span>
                  <span className="shrink-0 text-xs font-bold text-base-content/60">
                    {c.tests > 0 ? t("{n} ta test, eng yaxshisi {best}%", { n: c.tests, best: c.best }) : t("Hali ishlanmagan")}
                  </span>
                </div>
                <progress className="progress progress-primary mt-2 h-2 w-full" value={c.avg} max={100} aria-label={t("O'rtacha natija {n}%", { n: c.avg })} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── Yutuqlar ───────── */}
      <section>
        <SectionTitle id="yutuqlar">
          {t("Yutuqlar")} <span className="text-base-content/40">{unlocked}/{achievements.length}</span>
        </SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </ul>
      </section>

      {/* ───────── Tarix ───────── */}
      <section>
        <SectionTitle id="tarix">{t("Testlar tarixi")}</SectionTitle>
        {rows.length === 0 ? (
          <div className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300">
            <p className="font-bold">{t("Hali test ishlamagansiz.")}</p>
            <Link to="/categories" className="btn btn-primary mt-4 rounded-full">
              {t("Fan tanlash")}
            </Link>
          </div>
        ) : (
          <>
            <ul className="space-y-2">
              {history.map((r) => (
                <li key={r.id} className="flex items-center gap-4 rounded-[1.5rem] bg-base-100 px-4 py-3 ring-1 ring-base-300">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                      r.percent >= 80 ? "bg-success text-success-content" : r.percent >= 50 ? "bg-warning text-warning-content" : "bg-error text-error-content"
                    }`}
                  >
                    {r.percent}%
                  </span>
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
            {rows.length > HISTORY_PAGE && (
              <button type="button" className="btn btn-ghost mt-3 w-full rounded-full" onClick={() => setShowAll((v) => !v)}>
                {showAll ? t("Kamroq ko'rsatish") : t("Barchasini ko'rsatish ({n})", { n: rows.length })}
              </button>
            )}
          </>
        )}
      </section>

      {/* ───────── Sozlamalar ───────── */}
      <section>
        <SectionTitle id="sozlamalar">{t("Sozlamalar")}</SectionTitle>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <NameForm />
            <div className="rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300">
              <h3 className="text-lg font-black">{t("Ilova")}</h3>
              <label className="mt-4 flex cursor-pointer items-center justify-between gap-4">
                <span>
                  <span className="block font-extrabold">{t("Ovoz effektlari")}</span>
                  <span className="text-sm text-base-content/60">{t("To'g'ri va xato javob signallari")}</span>
                </span>
                <input type="checkbox" className="toggle toggle-primary" checked={sound} onChange={toggleSound} />
              </label>
              <label className="mt-4 flex cursor-pointer items-center justify-between gap-4">
                <span>
                  <span className="block font-extrabold">{t("Qorong'i rejim")}</span>
                  <span className="text-sm text-base-content/60">{t("Ko'zni charchatmaydigan qora fon")}</span>
                </span>
                <input type="checkbox" className="toggle toggle-primary" checked={theme === "dark"} onChange={toggleTheme} />
              </label>
              <label className="mt-4 flex items-center justify-between gap-4">
                <span>
                  <span className="block font-extrabold">{t("Savollar soni")}</span>
                  <span className="text-sm text-base-content/60">{t("Fan va aralash testlardagi savollar")}</span>
                </span>
                <select
                  className="select select-sm w-auto min-w-28 shrink-0 rounded-full font-bold"
                  value={quizLength}
                  onChange={(e) => setQuizLength(Number(e.target.value))}
                >
                  {QUIZ_LENGTHS.map((n) => (
                    <option key={n} value={n}>
                      {t("{n} ta", { n })}
                    </option>
                  ))}
                </select>
              </label>
              <InstallRow />
            </div>
          </div>
          <PasswordForm />
        </div>

        <div className="mt-4 flex flex-wrap gap-3 rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300">
          <button type="button" className="btn rounded-full px-6" onClick={logout}>
            <LogOut className="h-4 w-4" /> {t("Hisobdan chiqish")}
          </button>
          <button type="button" className="btn btn-ghost rounded-full px-6 text-error" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" /> {t("Hisobni o'chirish")}
          </button>
          {deleteError && (
            <p role="alert" className="w-full rounded-2xl bg-error/15 px-4 py-2 text-sm font-bold text-error">
              {deleteError}
            </p>
          )}
        </div>
        <p className="mt-4 flex flex-wrap gap-5 px-2 text-sm font-bold text-base-content/60">
          <Link to="/help" className="link-hover">
            {t("Yordam")}
          </Link>
          <Link to="/privacy" className="link-hover">
            {t("Maxfiylik siyosati")}
          </Link>
        </p>
      </section>

      <ConfirmModal
        open={deleteOpen}
        title={t("Hisobni o'chirasizmi?")}
        message={t("Hisobingiz, barcha natijalaringiz va yutuqlaringiz butunlay o'chiriladi. Bu amalni ortga qaytarib bo'lmaydi.")}
        confirmText={t("Hisobni o'chirish")}
        confirmClass="btn-error"
        onConfirm={async () => {
          // O'chirilgach himoya qatlami foydalanuvchini Kirish sahifasiga yuboradi
          setDeleteOpen(false);
          setDeleteError("");
          const result = await deleteAccount();
          if (!result.ok) setDeleteError(t("Hisobni o'chirib bo'lmadi: {error}", { error: result.error }));
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
