/**
 * Leaderboard — reyting sahifasi (1-rasm uslubi).
 * Vaqt bo'yicha tablar, top-3 uchun podium, fan bo'yicha filtr va daisyUI jadvali.
 * Ishtirokchi ismiga bosilsa, uning ommaviy profili ochiladi.
 * Yangi natijalar jonli (realtime) qo'shiladi — sahifani yangilash shart emas.
 */
import { Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import { useQuiz } from "../context/QuizContext";
import { t, tk, useI18n } from "../i18n";
import { GRADES, MIXED, OLYMPIAD, formatDate, getLevel, gradeLabel, olympiadSubject, playerKey, todayKey } from "../utils/quizUtils";

/** Oltin, kumush, bronza ranglari */
const MEDALS = [
  { label: tk("Oltin"), color: "bg-[#ffc93c] text-[#3a2a00]" },
  { label: tk("Kumush"), color: "bg-[#cfd4de] text-[#2a2e38]" },
  { label: tk("Bronza"), color: "bg-[#e9a36b] text-[#3a1e08]" },
];

const PERIODS = [
  { id: "today", label: tk("Bugun") },
  { id: "week", label: tk("Bu hafta") },
  { id: "all", label: tk("Barcha vaqt") },
];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Ishtirokchi profiliga havola (eski yozuvlarda login bo'lmasa — oddiy matn) */
function PlayerLink({ row, className = "", children }) {
  if (!row.username) return <span className={className}>{children}</span>;
  return (
    <Link to={`/u/${row.username}`} className={`${className} hover:underline`}>
      {children}
    </Link>
  );
}

/** Podium ustuni: o'rin (1–3), natija va ustun balandligi */
function PodiumColumn({ place, row, leaderboard, height, delay }) {
  const medal = MEDALS[place - 1];
  return (
    <div className="flex flex-1 flex-col items-center justify-end">
      {row ? (
        <>
          <div className="relative">
            {place === 1 && (
              <Crown
                className="absolute -top-6 left-1/2 h-7 w-7 -translate-x-1/2 text-secondary"
                fill="currentColor"
                strokeWidth={1.5}
                aria-label={t("Birinchi o'rin")}
              />
            )}
            <Avatar
              name={row.name}
              size={place === 1 ? "w-20" : "w-14"}
              textSize={place === 1 ? "text-3xl" : "text-xl"}
              ring={`ring-4 ${place === 1 ? "ring-secondary" : "ring-white/40"}`}
            />
          </div>
          <PlayerLink row={row} className="mt-2 block max-w-full truncate px-1 text-sm font-extrabold sm:text-base">
            {row.name}
          </PlayerLink>
          <p className="text-xs font-bold opacity-70">{t("{n}-daraja", { n: getLevel(leaderboard, playerKey(row)).level })}</p>
          <span className={`mt-1 rounded-full px-3 py-0.5 text-sm font-black ${medal.color}`}>{row.score}</span>
        </>
      ) : (
        <p className="pb-2 text-sm font-bold opacity-60">{t("Bo'sh o'rin")}</p>
      )}
      <div
        className={`animate-podium mt-3 flex w-full items-start justify-center rounded-t-3xl bg-gradient-to-b from-white/35 to-white/10 pt-3 text-5xl font-black text-white/90 ${height}`}
        style={{ animationDelay: delay }}
        aria-hidden="true"
      >
        {place}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const { leaderboard, categories, questions, user, account, refreshResults, categoryLabel } = useQuiz();
  useI18n(); // til almashganda qayta chizish
  const [period, setPeriod] = useState("all");
  const [filter, setFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState(null); // null — barcha sinflar

  const today = todayKey();
  // Sahifa ochilgan vaqt ("Bu hafta" filtri uchun); renderda Date.now() chaqirilmaydi
  const [now] = useState(() => Date.now());

  // Sahifa ochilganda boshqa ishtirokchilarning yangi natijalarini olish
  useEffect(() => {
    refreshResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtrlash va ball bo'yicha saralash (teng bo'lsa — avvalroq erishgan yuqorida)
  const rows = leaderboard
    .filter((r) => filter === "all" || (filter === OLYMPIAD ? olympiadSubject(r.category) != null : r.category === filter))
    .filter((r) => gradeFilter === null || r.grade === gradeFilter)
    .filter((r) => (period === "today" ? r.day === today : period === "week" ? now - new Date(r.date) < WEEK_MS : true))
    .sort((a, b) => b.score - a.score || new Date(a.date) - new Date(b.date));

  const [first, second, third] = rows;
  const myIndex = account ? rows.findIndex((r) => playerKey(r) === account.username) : -1;

  const chips = [
    { id: "all", label: t("Hammasi") },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
    { id: MIXED, label: t("Aralash test") },
    { id: "daily", label: t("Kunlik test") },
    // Olimpiada natijalari (faqat bor bo'lsa)
    ...(leaderboard.some((r) => olympiadSubject(r.category) != null) ? [{ id: OLYMPIAD, label: t("Olimpiada") }] : []),
  ];

  // Sinf filtri faqat sinf savollari bo'lganda ko'rinadi (003_sinflar_va_oyinlar.sql dan keyin)
  const grades = GRADES.filter((g) => questions.some((q) => q.grade === g) || leaderboard.some((r) => r.grade === g));

  return (
    <div className="mx-auto max-w-4xl px-4 pb-32 pt-6 sm:px-6 lg:pb-10">
      {/* ───────── Podium ───────── */}
      <section className="quiz-stage overflow-hidden rounded-[2.25rem] px-4 pt-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black sm:text-4xl">{t("Reyting")}</h1>
          <div className="flex rounded-full bg-white/15 p-1" role="tablist" aria-label={t("Davr")}>
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={period === p.id}
                onClick={() => setPeriod(p.id)}
                className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors ${
                  period === p.id ? "bg-white text-[#1e1a3c]" : "text-current opacity-80 hover:opacity-100"
                }`}
              >
                {t(p.label)}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-lg items-end gap-2 sm:gap-4">
          <PodiumColumn place={2} row={second} leaderboard={leaderboard} height="h-28" delay="120ms" />
          <PodiumColumn place={1} row={first} leaderboard={leaderboard} height="h-40" delay="0ms" />
          <PodiumColumn place={3} row={third} leaderboard={leaderboard} height="h-20" delay="240ms" />
        </div>
      </section>

      {/* ───────── Sinf bo'yicha filtr ───────── */}
      {grades.length > 0 && (
        <label className="mt-6 flex items-center justify-end gap-3 text-sm font-extrabold text-base-content/70">
          {t("Sinf")}
          <select
            className="select select-sm w-44 rounded-full font-bold"
            value={gradeFilter ?? ""}
            onChange={(e) => setGradeFilter(e.target.value === "" ? null : Number(e.target.value))}
          >
            <option value="">{t("Barcha natijalar")}</option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {gradeLabel(g)}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* ───────── Fan bo'yicha filtr ───────── */}
      <div
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        role="radiogroup"
        aria-label={t("Fan bo'yicha filtr")}
      >
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition-colors ${
              filter === c.id ? "bg-secondary text-secondary-content ring-secondary" : "bg-base-100 ring-base-300 hover:ring-primary"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* ───────── Jadval ───────── */}
      {rows.length === 0 ? (
        <div className="mt-6 rounded-[2rem] bg-base-100 p-8 text-center ring-1 ring-base-300">
          <p className="text-lg font-extrabold">{t("Bu filtr bo'yicha natija yo'q")}</p>
          <p className="mt-1 text-sm text-base-content/60">{t("Test ishlang va reytingda birinchi o'rinni egallang.")}</p>
          <Link to="/categories" className="btn btn-primary mt-4 rounded-full">
            {t("Test boshlash")}
          </Link>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table border-separate border-spacing-y-2">
            <thead>
              <tr className="text-base-content/60">
                <th className="w-14">{t("O'rin")}</th>
                <th>{t("Ism")}</th>
                <th className="hidden sm:table-cell">{t("Fan")}</th>
                <th className="text-right">{t("Ball")}</th>
                <th className="hidden md:table-cell">{t("Sana")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const medal = MEDALS[i];
                const isMe = Boolean(account) && playerKey(r) === account.username;
                const subject = categoryLabel(r);
                return (
                  <tr key={r.id} className={`${isMe ? "bg-primary/10" : "bg-base-100"} [&>td:first-child]:rounded-l-full [&>td:last-child]:rounded-r-full`}>
                    <td>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-black ${medal ? medal.color : "bg-base-200"}`}
                        title={medal ? t(medal.label) : undefined}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={r.name} size="w-9" textSize="text-sm" />
                        <div className="min-w-0">
                          <div className="truncate font-extrabold">
                            <PlayerLink row={r}>{r.name}</PlayerLink>
                            {isMe && <span className="ml-1.5 text-xs font-bold text-primary">{t("(siz)")}</span>}
                          </div>
                          <div className="text-xs text-base-content/60">
                            {t("{n}-daraja", { n: getLevel(leaderboard, playerKey(r)).level })}
                            {/* Mobilda fan nomi shu yerda ko'rsatiladi */}
                            <span className="sm:hidden">, {subject}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell">
                      <div className="font-bold">{subject}</div>
                      <div className="text-xs text-base-content/60">{t("{correct}/{total} to'g'ri", { correct: r.correct, total: r.total })}</div>
                    </td>
                    <td className="text-right">
                      <span className="rounded-full bg-primary px-3 py-1 font-black text-primary-content">{r.score}</span>
                    </td>
                    <td className="hidden whitespace-nowrap text-sm text-base-content/60 md:table-cell">{formatDate(r.date)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ───────── Mening o'rnim (1-rasmdagi "You" paneli) ───────── */}
      {myIndex >= 0 && (
        <div className="sticky bottom-24 mt-4 flex items-center gap-3 rounded-full bg-primary py-2 pl-2 pr-5 text-primary-content shadow-lg shadow-primary/30 lg:bottom-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 font-black">{myIndex + 1}</span>
          <Avatar name={user} size="w-9" textSize="text-sm" />
          <span className="flex-1 truncate font-extrabold">{t("Siz, {name}", { name: user })}</span>
          <span className="font-black">{t("{n} ball", { n: rows[myIndex].score })}</span>
        </div>
      )}
    </div>
  );
}
