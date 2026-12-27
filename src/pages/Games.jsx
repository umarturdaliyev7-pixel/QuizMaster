/**
 * Games — o'yinlar ro'yxati va har bir o'yin bo'yicha reyting (top 10).
 * Natijalar Supabase'dagi game_scores jadvalida saqlanadi (003_sinflar_va_oyinlar.sql).
 */
import { Play, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import { useQuiz } from "../context/QuizContext";
import { GAME_ICONS } from "../games/gameIcons";
import { t, useI18n } from "../i18n";
import { supabase } from "../lib/supabase";
import { GAMES, fetchGameBoard, fetchMyBests } from "../services/games";
import { formatDate } from "../utils/quizUtils";

const MEDALS = ["bg-secondary text-secondary-content", "bg-base-300", "bg-peach text-[#1e1a3c]"];

/** O'yin kartochkasi: nomi, qisqa tavsif, rekord va "O'ynash" */
function GameCard({ game, best }) {
  const Icon = GAME_ICONS[game.icon];
  return (
    <Link
      to={`/games/${game.slug}`}
      className={`group relative flex min-h-60 flex-col overflow-hidden rounded-[2rem] p-5 text-[#1e1a3c] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${game.color}`}
    >
      <Icon className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 opacity-15 transition-transform duration-300 group-hover:rotate-6" strokeWidth={1.6} aria-hidden="true" />
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/60">
        <Icon className="h-6 w-6" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className="relative mt-auto pt-6">
        <span className="block text-2xl font-black leading-tight">{t(game.title)}</span>
        <span className="mt-1 block text-sm font-semibold opacity-75">{t(game.text)}</span>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-sm font-extrabold">
          <Trophy className="h-4 w-4" aria-hidden="true" />
          {best === undefined ? t("Hali o'ynamagansiz") : t("Rekordingiz: {n}", { n: best })}
        </span>
      </span>
      <span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#1e1a3c] text-white" aria-hidden="true">
        <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
      </span>
    </Link>
  );
}

/** Tanlangan o'yin reytingi */
function Board({ game, account }) {
  const [state, setState] = useState({ status: "loading", rows: [] });

  useEffect(() => {
    let alive = true;
    fetchGameBoard(supabase, game.id)
      .then((res) => alive && setState(res))
      .catch(() => alive && setState({ status: "error", rows: [] }));
    return () => {
      alive = false;
    };
  }, [game.id]);

  if (state.status === "loading") {
    return (
      <ul className="space-y-2" aria-busy="true" aria-label={t("Reyting yuklanmoqda")}>
        {[0, 1, 2].map((i) => (
          <li key={i} className="skeleton h-14 rounded-full" />
        ))}
      </ul>
    );
  }
  if (state.status === "missing") {
    return (
      <p className="rounded-[2rem] bg-base-100 p-6 text-center font-semibold text-base-content/70 ring-1 ring-base-300">
        {t(
          "O'yinlar reytingi hali yoqilmagan. O'ynashingiz mumkin, lekin natijalar saqlanmaydi: admin Supabase'da 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak.",
        )}
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <p className="rounded-[2rem] bg-base-100 p-6 text-center font-semibold text-base-content/70 ring-1 ring-base-300">
        {t("Reytingni yuklab bo'lmadi. Internetni tekshirib, sahifani yangilang.")}
      </p>
    );
  }
  if (state.rows.length === 0) {
    return (
      <div className="rounded-[2rem] bg-base-100 p-8 text-center ring-1 ring-base-300">
        <p className="text-lg font-extrabold">{t("Bu o'yinda hali natija yo'q")}</p>
        <p className="mt-1 text-sm text-base-content/60">{t("Birinchi bo'lib o'ynang va reytingni boshlang.")}</p>
        <Link to={`/games/${game.slug}`} className="btn btn-primary mt-4 rounded-full px-6">
          {t("O'yinni boshlash")}
        </Link>
      </div>
    );
  }

  return (
    <ol className="space-y-2">
      {state.rows.map((r, i) => {
        const isMe = r.userId === account?.id;
        return (
          <li key={r.id} className={`flex items-center gap-3 rounded-full py-2 pl-2 pr-4 ${isMe ? "bg-primary/10" : "bg-base-100"}`}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${MEDALS[i] ?? "bg-base-200"}`}>{i + 1}</span>
            <Avatar name={r.name} size="w-9" textSize="text-sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-extrabold">
                {r.username ? (
                  <Link to={`/u/${r.username}`} className="link-hover">
                    {r.name}
                  </Link>
                ) : (
                  r.name
                )}
                {isMe && <span className="ml-1.5 text-xs font-bold text-primary">{t("(siz)")}</span>}
              </div>
              <div className="text-xs text-base-content/60">{formatDate(r.date)}</div>
            </div>
            <span className="rounded-full bg-primary px-3 py-1 font-black tabular-nums text-primary-content">{r.score}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Games() {
  const { account } = useQuiz();
  useI18n(); // til almashganda qayta chizish
  const [bests, setBests] = useState({});
  const [tab, setTab] = useState(GAMES[0].id);

  useEffect(() => {
    if (!account?.id) return;
    let alive = true;
    fetchMyBests(supabase, account.id)
      .then((b) => alive && setBests(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [account?.id]);

  const active = GAMES.find((g) => g.id === tab);

  /** Tablar orasida ← → bilan yurish */
  const onTabKey = (e) => {
    const i = GAMES.findIndex((g) => g.id === tab);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = GAMES[(i + step + GAMES.length) % GAMES.length];
    setTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
      <header>
        <h1 className="max-w-lg text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">{t("O'yinlar")}</h1>
        <p className="mt-3 max-w-xl font-semibold text-base-content/60">
          {t("Qisqa o'yinlar: tez hisoblang, to'g'ri javobni taniy oling va xotirangizni sinang. Eng yaxshi natijangiz reytingga tushadi.")}
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((game) => (
          <GameCard key={game.id} game={game} best={bests[game.id]} />
        ))}
      </div>

      <section className="mt-12" aria-labelledby="games-board-title">
        <h2 id="games-board-title" className="text-2xl font-black">
          {t("O'yinlar reytingi")}
        </h2>
        <p className="mt-1 text-sm font-semibold text-base-content/60">{t("Har bir ishtirokchining eng yaxshi natijasi, top 10.")}</p>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={t("O'yin")}>
          {GAMES.map((g) => (
            <button
              key={g.id}
              id={`tab-${g.id}`}
              type="button"
              role="tab"
              aria-selected={tab === g.id}
              aria-controls="games-board"
              tabIndex={tab === g.id ? 0 : -1}
              onClick={() => setTab(g.id)}
              onKeyDown={onTabKey}
              className={`rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition-colors ${
                tab === g.id ? "bg-secondary text-secondary-content ring-secondary" : "bg-base-100 ring-base-300 hover:ring-primary"
              }`}
            >
              {t(g.title)}
            </button>
          ))}
        </div>

        <div id="games-board" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-4 max-w-3xl">
          <Board key={active.id} game={active} account={account} />
        </div>
      </section>
    </div>
  );
}
