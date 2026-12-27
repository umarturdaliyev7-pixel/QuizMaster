/**
 * GameScores — o'yinlar (Tezkor hisob, Rost yoki yolg'on, Xotira) natijalari.
 * O'yin va ism bo'yicha filtr, CSV, bitta natijani yoki tanlangan o'yinning hammasini o'chirish.
 * Shubhali (juda katta) natijani o'chirsangiz, u o'yin reytingidan ham yo'qoladi.
 */
import { Download, Gamepad2, RotateCcw, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmModal from "../../components/ConfirmModal";
import { t, useI18n } from "../../i18n";
import { GAMES, getGameById } from "../../services/games";
import { downloadFile, toCsv } from "../../utils/csv";
import { formatDate, todayKey } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";

/** Jadvalda birdaniga ko'rsatiladigan qatorlar soni */
const PAGE = 100;

const gameTitle = (id) => t(getGameById(id)?.title ?? id);

export default function GameScores() {
  const { gameScores, deleteGameScore, clearGameScores, reload } = useAdmin();
  useI18n();
  const [game, setGame] = useState("all");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [deleteId, setDeleteId] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [error, setError] = useState("");

  if (gameScores.status === "missing" || gameScores.status === "error") {
    const missing = gameScores.status === "missing";
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Gamepad2 className="mx-auto h-12 w-12 text-base-content/40" />
        <h1 className="mt-4 text-3xl font-black">
          {missing ? t("O'yinlar reytingi hali yoqilmagan") : t("O'yin natijalarini yuklab bo'lmadi")}
        </h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {missing
            ? t("Supabase Dashboard → SQL Editor'da supabase/003_sinflar_va_oyinlar.sql faylini ishga tushiring, keyin sahifani yangilang.")
            : gameScores.error}
        </p>
        <button type="button" className="btn btn-primary mt-6 rounded-full px-6" onClick={reload}>
          <RotateCcw className="h-4 w-4" /> {t("Qayta yuklash")}
        </button>
      </div>
    );
  }

  /** Amalni bajarish va xato bo'lsa ko'rsatish */
  const run = async (action) => {
    setError("");
    const result = await action();
    if (!result.ok) setError(result.error);
  };

  /** Filtr o'zgarsa, ro'yxat yana boshidan ko'rsatiladi */
  const changeFilter = (setter) => (value) => {
    setter(value);
    setVisible(PAGE);
  };

  const query = search.trim().toLowerCase();
  const rows = gameScores.list.filter(
    (g) =>
      (game === "all" || g.game === game) &&
      (!query || g.name.toLowerCase().includes(query) || (g.username ?? "").toLowerCase().includes(query)),
  );
  const inGame = game === "all" ? gameScores.list : gameScores.list.filter((g) => g.game === game);

  /** Har bir o'yin bo'yicha qisqa ma'lumot: natijalar soni, o'yinchilar soni, eng yuqori ball */
  const summary = GAMES.map((g) => {
    const list = gameScores.list.filter((s) => s.game === g.id);
    return {
      id: g.id,
      count: list.length,
      players: new Set(list.map((s) => s.userId)).size,
      best: list.reduce((max, s) => Math.max(max, s.score), 0),
    };
  });

  const exportCsv = () => {
    const header = [t("Ism"), t("Login"), t("O'yin"), t("Ball"), t("Sana")];
    const body = rows.map((g) => [g.name, g.username ?? "", gameTitle(g.game), g.score, formatDate(g.date)]);
    downloadFile(`quizmaster-oyinlar-${todayKey()}.csv`, toCsv([header, ...body]));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-4xl font-black tracking-tight">{t("O'yin natijalari")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">{t("Jami {n} ta natija", { n: gameScores.list.length })}</p>
      </header>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3" aria-label={t("O'yinlar bo'yicha")}>
        {summary.map((s) => (
          <li key={s.id} className="rounded-3xl bg-base-100 px-5 py-4 ring-1 ring-base-300">
            <p className="font-extrabold">{gameTitle(s.id)}</p>
            <p className="mt-1 text-sm font-semibold text-base-content/60">
              {t("{n} ta natija, {p} ta o'yinchi", { n: s.count, p: s.players })}
            </p>
            <p className="mt-2 text-2xl font-black tabular-nums">{s.count ? s.best : "—"}</p>
            <p className="text-xs font-bold text-base-content/50">{t("Eng yuqori ball")}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-2">
        <label className="input min-w-0 flex-1 rounded-full sm:max-w-xs">
          <Search className="h-4 w-4 opacity-50" />
          <input
            type="search"
            placeholder={t("Qidirish")}
            aria-label={t("Ism yoki login bo'yicha qidirish")}
            value={search}
            onChange={(e) => changeFilter(setSearch)(e.target.value)}
          />
        </label>
        <select
          className="select flex-1 rounded-full sm:w-56 sm:flex-none"
          value={game}
          onChange={(e) => changeFilter(setGame)(e.target.value)}
          aria-label={t("O'yin")}
        >
          <option value="all">{t("Barcha o'yinlar")}</option>
          {GAMES.map((g) => (
            <option key={g.id} value={g.id}>{t(g.title)}</option>
          ))}
        </select>
        <button type="button" className="btn btn-ghost rounded-full" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="h-4 w-4" /> CSV
        </button>
        <button
          type="button"
          className="btn btn-ghost rounded-full text-error"
          onClick={() => setClearOpen(true)}
          disabled={inGame.length === 0}
        >
          <Trash2 className="h-4 w-4" /> {game === "all" ? t("Hammasini tozalash") : t("Shu o'yinni tozalash")}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-4 py-2.5 text-sm font-bold text-error">
          {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-[2rem] bg-base-100 ring-1 ring-base-300">
        <table className="table">
          <thead>
            <tr>
              <th>{t("Ishtirokchi")}</th>
              <th>{t("O'yin")}</th>
              <th className="text-right">{t("Ball")}</th>
              <th className="hidden md:table-cell">{t("Sana")}</th>
              <th><span className="sr-only">{t("Amallar")}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, visible).map((g) => (
              <tr key={g.id}>
                <td>
                  <p className="font-extrabold">{g.name}</p>
                  {g.username && <p className="text-xs font-semibold text-base-content/50">@{g.username}</p>}
                </td>
                <td className="font-semibold">{gameTitle(g.game)}</td>
                <td className="text-right font-black tabular-nums">{g.score}</td>
                <td className="hidden font-semibold text-base-content/60 md:table-cell">{formatDate(g.date)}</td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-circle text-error"
                    onClick={() => setDeleteId(g.id)}
                    aria-label={t("Natijani o'chirish")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="py-12 text-center font-semibold text-base-content/60">
            {gameScores.list.length === 0 ? t("Hali hech kim o'yin o'ynamagan.") : t("Bu filtr bo'yicha natija yo'q.")}
          </p>
        )}
      </div>

      {rows.length > visible && (
        <div className="mt-4 text-center">
          <button type="button" className="btn btn-ghost rounded-full" onClick={() => setVisible((v) => v + PAGE)}>
            {t("Yana ko'rsatish ({n} ta qoldi)", { n: rows.length - visible })}
          </button>
        </div>
      )}

      <ConfirmModal
        open={deleteId !== null}
        title={t("Natijani o'chirasizmi?")}
        message={t("Bu natija o'yin reytingidan o'chiriladi.")}
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={() => {
          const id = deleteId;
          setDeleteId(null);
          run(() => deleteGameScore(id));
        }}
        onCancel={() => setDeleteId(null)}
      />
      <ConfirmModal
        open={clearOpen}
        title={game === "all" ? t("Barcha o'yin natijalarini tozalaysizmi?") : t("\"{name}\" natijalarini tozalaysizmi?", { name: gameTitle(game) })}
        message={t("{n} ta natija o'chiriladi. Foydalanuvchi hisoblari o'chmaydi.", { n: inGame.length })}
        confirmText={t("Tozalash")}
        confirmClass="btn-error"
        onConfirm={() => {
          setClearOpen(false);
          run(() => clearGameScores(game));
        }}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
