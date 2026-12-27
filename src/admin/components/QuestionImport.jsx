/**
 * QuestionImport — savollarni CSV/JSON fayldan qo'shish va CSV qilib yuklab olish.
 * Fayl avval tekshiriladi: nechta savol qo'shiladi, nechtasi takroriy, qaysi qatorlarda xato bor.
 *
 * @param {Function} onDone  import tugaganda: onDone(xabar)
 */
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useState } from "react";
import { t, useI18n } from "../../i18n";
import { downloadFile } from "../../utils/csv";
import { todayKey } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";
import { prepareImport, questionsCsv, templateCsv } from "../questionRules";

const MAX_FILE = 2 * 1024 * 1024; // 2 MB
const SHOWN_ERRORS = 8;

export default function QuestionImport({ onDone }) {
  const { categories, questions, importQuestions } = useAdmin();
  useI18n();
  const [preview, setPreview] = useState(null); // { fileName, valid, duplicates, errors, total }
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // o'sha faylni qayta tanlash mumkin bo'lsin
    if (!file) return;
    setError("");
    setPreview(null);
    if (file.size > MAX_FILE) return setError(t("Fayl juda katta: 2 MB dan oshmasin"));
    try {
      const result = prepareImport(file.name, await file.text(), categories, questions);
      if (result.total === 0) return setError(t("Faylda savol topilmadi"));
      setPreview({ fileName: file.name, ...result });
    } catch (err) {
      setError(err instanceof SyntaxError ? t("JSON fayl noto'g'ri tuzilgan") : err.message);
    }
  };

  const handleImport = async () => {
    setBusy(true);
    const result = await importQuestions(preview.valid);
    setBusy(false);
    setPreview(null);
    if (!result.ok) return setError(t("{n} ta savol qo'shildi, keyin xato chiqdi: {error}", { n: result.count, error: result.error }));
    onDone(t("{n} ta savol qo'shildi", { n: result.count }));
  };

  return (
    <details className="collapse collapse-arrow mb-8 rounded-[2rem] bg-base-100 ring-1 ring-base-300">
      <summary className="collapse-title flex items-center gap-2 text-lg font-black">
        <FileSpreadsheet className="h-5 w-5 text-primary" /> {t("Import va eksport (CSV, JSON)")}
      </summary>
      <div className="collapse-content">
        <p className="text-sm font-semibold text-base-content/70">
          {t("Ko'p savolni Excel yoki Google Sheets'da tayyorlab, bir yo'la qo'shing. Ustunlar: fan, daraja, savol, A, B, C, D, javob, izoh, sinf (izoh va sinf — ixtiyoriy).")}{" "}
          {t("Ruscha tarjima uchun: savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru (ixtiyoriy; to'ldirilsa, savol va 4 variant hammasi bo'lsin).")}{" "}
          {t("Inglizcha tarjima uchun: savol_en, A_en, B_en, C_en, D_en, izoh_en (xuddi shunday).")}{" "}
          {t("Olimpiada savoli bo'lsa, olimpiada ustuniga «ha» yozing.")}{" "}
          {t("Fan — id yoki nomi, daraja — oson / o'rta / qiyin, javob — A–D. Bazada bor savollar takror qo'shilmaydi.")}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <label className="btn btn-primary rounded-full">
            <Upload className="h-4 w-4" /> {t("Fayl tanlash")}
            <input type="file" accept=".csv,.json,.txt,text/csv,application/json" className="hidden" onChange={handleFile} />
          </label>
          <button type="button" className="btn btn-ghost rounded-full" onClick={() => downloadFile("quizmaster-namuna.csv", templateCsv())}>
            <Download className="h-4 w-4" /> {t("Namuna fayl")}
          </button>
          <button
            type="button"
            className="btn btn-ghost rounded-full"
            onClick={() => downloadFile(`quizmaster-savollar-${todayKey()}.csv`, questionsCsv(questions))}
            disabled={questions.length === 0}
          >
            <Download className="h-4 w-4" /> {t("Barcha savollar ({n})", { n: questions.length })}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-4 py-2.5 text-sm font-bold text-error">
            {error}
          </p>
        )}

        {preview && (
          <div className="mt-4 rounded-[1.5rem] bg-base-200 p-4">
            <p className="font-extrabold">{preview.fileName}</p>
            <ul className="mt-2 grid gap-1 text-sm font-semibold sm:grid-cols-3">
              <li>{t("Qo'shishga tayyor:")} <b className="text-success">{preview.valid.length}</b></li>
              <li>{t("Takroriy (o'tkaziladi):")} <b>{preview.duplicates}</b></li>
              <li>{t("Xato:")} <b className={preview.errors.length ? "text-error" : ""}>{preview.errors.length}</b></li>
            </ul>
            {preview.errors.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm font-semibold text-error">
                {preview.errors.slice(0, SHOWN_ERRORS).map((e) => (
                  <li key={`${e.line}-${e.message}`}>
                    {t("{line}-qator: {message}", { line: e.line, message: e.message })}
                  </li>
                ))}
                {preview.errors.length > SHOWN_ERRORS && <li>{t("…yana {n} ta xato", { n: preview.errors.length - SHOWN_ERRORS })}</li>}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary rounded-full" onClick={handleImport} disabled={busy || preview.valid.length === 0}>
                {busy && <span className="loading loading-spinner loading-sm" />}
                {t("{n} ta savolni qo'shish", { n: preview.valid.length })}
              </button>
              <button type="button" className="btn btn-ghost rounded-full" onClick={() => setPreview(null)} disabled={busy}>
                {t("Bekor qilish")}
              </button>
            </div>
          </div>
        )}
      </div>
    </details>
  );
}
