/**
 * Results — barcha topshirilgan testlar natijalari.
 * Fan bo'yicha filtr, CSV qilib yuklab olish, bitta natijani yoki hammasini o'chirish.
 */
import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import ConfirmModal from "../../components/ConfirmModal";
import { getDifficulty } from "../../data/questions";
import { t, useI18n } from "../../i18n";
import { downloadFile, toCsv } from "../../utils/csv";
import { MIXED, formatDate, todayKey } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";
import { categoryTitle, resultLabel } from "../labels";

export default function Results() {
  const { categories, results, deleteResult, clearResults } = useAdmin();
  const { lang } = useI18n();
  const [category, setCategory] = useState("all");
  const [deleteId, setDeleteId] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [error, setError] = useState("");

  /** Amalni bajarish va xato bo'lsa ko'rsatish */
  const run = async (action) => {
    setError("");
    const result = await action();
    if (!result.ok) setError(result.error);
  };

  const rows = [...results]
    .filter((r) => category === "all" || r.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));

  /** Daraja nomi joriy tilda */
  const levelLabel = (r) => t(getDifficulty(r.difficulty)?.label ?? "Aralash");

  /** Ko'rinib turgan natijalarni CSV qilib yuklab olish (Excel'da ochiladi) */
  const exportCsv = () => {
    const header = [t("Ism"), t("Login"), t("Fan"), t("Daraja"), t("Ball"), t("To'g'ri"), t("Jami"), t("Foiz"), t("O'rtacha vaqt (s)"), t("Eng uzun seriya"), t("Sana")];
    const body = rows.map((r) => [
      r.name,
      r.username ?? "",
      resultLabel(r, categories, lang),
      levelLabel(r),
      r.score,
      r.correct,
      r.total,
      r.percent,
      r.avgTime,
      r.maxStreak,
      formatDate(r.date),
    ]);
    downloadFile(`quizmaster-natijalar-${todayKey()}.csv`, toCsv([header, ...body]));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">{t("Natijalar")}</h1>
          <p className="mt-2 font-semibold text-base-content/60">{t("Jami {n} ta natija", { n: results.length })}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <select className="select flex-1 rounded-full sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("Fan")}>
            <option value="all">{t("Barcha fanlar")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{categoryTitle(c, lang)}</option>
            ))}
            <option value={MIXED}>{t("Aralash test")}</option>
            <option value="daily">{t("Kunlik test")}</option>
          </select>
          <button type="button" className="btn btn-ghost rounded-full" onClick={exportCsv} disabled={rows.length === 0}>
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            type="button"
            className="btn btn-ghost rounded-full text-error"
            onClick={() => setClearOpen(true)}
            disabled={results.length === 0}
          >
            <Trash2 className="h-4 w-4" /> {t("Hammasini tozalash")}
          </button>
        </div>
      </header>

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
              <th>{t("Fan")}</th>
              <th className="text-right">{t("Ball")}</th>
              <th className="text-right">{t("Natija")}</th>
              <th className="hidden md:table-cell">{t("Sana")}</th>
              <th><span className="sr-only">{t("Amallar")}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <p className="font-extrabold">{r.name}</p>
                  {r.username && <p className="text-xs font-semibold text-base-content/50">@{r.username}</p>}
                </td>
                <td>
                  <p className="font-semibold">{resultLabel(r, categories, lang)}</p>
                  <p className="text-xs font-semibold text-base-content/50">{levelLabel(r)}</p>
                </td>
                <td className="text-right font-black tabular-nums">{r.score}</td>
                <td className="text-right font-bold tabular-nums">
                  {r.correct}/{r.total}
                  <span className={`ml-2 badge badge-sm ${r.percent >= 80 ? "badge-success" : r.percent >= 50 ? "badge-warning" : "badge-error"}`}>
                    {r.percent}%
                  </span>
                </td>
                <td className="hidden font-semibold text-base-content/60 md:table-cell">{formatDate(r.date)}</td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-circle text-error"
                    onClick={() => setDeleteId(r.id)}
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
          <p className="py-12 text-center font-semibold text-base-content/60">{t("Bu fan bo'yicha natija yo'q.")}</p>
        )}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title={t("Natijani o'chirasizmi?")}
        message={t("Bu natija reytingdan va foydalanuvchi tarixidan o'chiriladi.")}
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={() => {
          const id = deleteId;
          setDeleteId(null);
          run(() => deleteResult(id));
        }}
        onCancel={() => setDeleteId(null)}
      />
      <ConfirmModal
        open={clearOpen}
        title={t("Barcha natijalarni tozalaysizmi?")}
        message={t("Reyting butunlay bo'shatiladi. Foydalanuvchi hisoblari o'chmaydi.")}
        confirmText={t("Tozalash")}
        confirmClass="btn-error"
        onConfirm={() => {
          setClearOpen(false);
          run(clearResults);
        }}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
