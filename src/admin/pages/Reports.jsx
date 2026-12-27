/**
 * Reports — foydalanuvchilarning savollardagi xatolar haqidagi xabarlari (shikoyatlar).
 * Savolni tahrirlash, shikoyatni "hal qilindi" deb belgilash yoki o'chirish.
 */
import { CircleCheck, Flag, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import CategoryIcon from "../../components/CategoryIcon";
import ConfirmModal from "../../components/ConfirmModal";
import { getReportReason } from "../../data/questions";
import { t, tk, useI18n } from "../../i18n";
import { formatDate, localizeQuestion } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";
import { categoryTitle } from "../labels";

const TABS = [
  { id: "open", label: tk("Ochiq") },
  { id: "resolved", label: tk("Hal qilingan") },
  { id: "all", label: tk("Hammasi") },
];

export default function Reports() {
  const { reports, questions, categories, setReportStatus, deleteReport, reload } = useAdmin();
  const { lang } = useI18n();
  const [tab, setTab] = useState("open");
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");

  const run = async (action) => {
    setError("");
    const result = await action();
    if (!result.ok) setError(result.error);
  };

  if (reports.status === "missing" || reports.status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Flag className="mx-auto h-12 w-12 text-base-content/40" />
        <h1 className="mt-4 text-3xl font-black">
          {reports.status === "missing" ? t("Shikoyatlar bo'limi hali yoqilmagan") : t("Shikoyatlarni yuklab bo'lmadi")}
        </h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {reports.status === "missing"
            ? t("Supabase Dashboard → SQL Editor'da supabase/002_features.sql faylini ishga tushiring, keyin sahifani yangilang.")
            : reports.error}
        </p>
        <button type="button" className="btn btn-primary mt-6 rounded-full px-6" onClick={reload}>
          <RotateCcw className="h-4 w-4" /> {t("Qayta yuklash")}
        </button>
      </div>
    );
  }

  const counts = {
    open: reports.list.filter((r) => r.status === "open").length,
    resolved: reports.list.filter((r) => r.status === "resolved").length,
    all: reports.list.length,
  };
  const rows = reports.list.filter((r) => tab === "all" || r.status === tab);
  const questionById = new Map(questions.map((q) => [q.id, q]));
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">{t("Shikoyatlar")}</h1>
          <p className="mt-2 font-semibold text-base-content/60">{t("Foydalanuvchilar savollarda topgan xatolar")}</p>
        </div>
        <div className="flex rounded-full bg-base-100 p-1 ring-1 ring-base-300" role="tablist" aria-label={t("Holat")}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors ${
                tab === item.id ? "bg-primary text-primary-content" : "text-base-content/60 hover:text-base-content"
              }`}
            >
              {t(item.label)} ({counts[item.id]})
            </button>
          ))}
        </div>
      </header>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-4 py-2.5 text-sm font-bold text-error">
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-8 rounded-[2rem] bg-base-100 py-12 text-center font-semibold text-base-content/60 ring-1 ring-base-300">
          {tab === "open" ? t("Ochiq shikoyat yo'q. Hammasi joyida.") : t("Bu bo'limda shikoyat yo'q.")}
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => {
            const raw = questionById.get(r.questionId);
            const question = raw ? localizeQuestion(raw, lang) : null;
            const category = question ? categoryById.get(question.category) : null;
            return (
              <li key={r.id} className="rounded-[1.75rem] bg-base-100 p-5 ring-1 ring-base-300">
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  <span className={`badge ${r.status === "open" ? "badge-warning" : "badge-success"}`}>
                    {r.status === "open" ? t("Ochiq") : t("Hal qilingan")}
                  </span>
                  <span className="rounded-full bg-base-200 px-3 py-0.5">{getReportReason(r.reason)}</span>
                  {category && (
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[#1e1a3c] ${category.color}`}>
                      <CategoryIcon name={category.icon} className="h-3.5 w-3.5" /> {categoryTitle(category, lang)}
                    </span>
                  )}
                </div>
                <p className="mt-3 font-extrabold">{question ? question.question : t("Savol o'chirilgan")}</p>
                {r.comment && <p className="mt-2 rounded-2xl bg-base-200 px-4 py-2.5 text-sm font-semibold">«{r.comment}»</p>}
                <p className="mt-2 text-xs font-semibold text-base-content/60">
                  {r.name}
                  {r.username && ` (@${r.username})`}, {formatDate(r.date)}
                </p>
                <div className="mt-3 flex flex-wrap justify-end gap-1">
                  {question && (
                    <Link to={`/admin/questions?edit=${encodeURIComponent(question.id)}`} className="btn btn-ghost btn-sm rounded-full">
                      <Pencil className="h-4 w-4" /> {t("Savolni tahrirlash")}
                    </Link>
                  )}
                  {r.status === "open" ? (
                    <button type="button" className="btn btn-ghost btn-sm rounded-full text-success" onClick={() => run(() => setReportStatus(r.id, "resolved"))}>
                      <CircleCheck className="h-4 w-4" /> {t("Hal qilindi")}
                    </button>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm rounded-full" onClick={() => run(() => setReportStatus(r.id, "open"))}>
                      <RotateCcw className="h-4 w-4" /> {t("Qayta ochish")}
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm rounded-full text-error" onClick={() => setDeleteId(r.id)}>
                    <Trash2 className="h-4 w-4" /> {t("O'chirish")}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmModal
        open={deleteId !== null}
        title={t("Shikoyatni o'chirasizmi?")}
        message={t("Shikoyat ro'yxatdan butunlay o'chiriladi. Savolning o'ziga tegilmaydi.")}
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={() => {
          const id = deleteId;
          setDeleteId(null);
          run(() => deleteReport(id));
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
