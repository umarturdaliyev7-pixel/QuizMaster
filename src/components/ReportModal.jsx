/**
 * ReportModal — savoldagi xato haqida adminga xabar berish oynasi.
 * Xabar Supabase'dagi question_reports jadvaliga yoziladi va admin panelning
 * "Shikoyatlar" bo'limida ko'rinadi.
 *
 * @param {object|null} question  { id, question } — null bo'lsa oyna yopiq
 * @param {Function}    onClose   oyna yopilganda
 */
import { CircleCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQuiz } from "../context/QuizContext";
import { REPORT_REASONS } from "../data/questions";
import { t } from "../i18n";

const MAX_COMMENT = 500;

export default function ReportModal({ question, onClose }) {
  const dialogRef = useRef(null);
  const open = Boolean(question);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal modal-bottom sm:modal-middle"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {/* key — har bir savol uchun forma holati yangidan boshlanadi */}
      {question && <ReportForm key={question.id} question={question} onClose={onClose} />}
      <div className="modal-backdrop" onClick={onClose} />
    </dialog>
  );
}

function ReportForm({ question, onClose }) {
  const { reportQuestion } = useQuiz();
  const [reason, setReason] = useState("wrong_answer");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState({ state: "idle", error: "" }); // idle | sending | sent | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (reason === "other" && !comment.trim()) {
      return setStatus({ state: "error", error: t("Sababni qisqacha yozing") });
    }
    setStatus({ state: "sending", error: "" });
    const result = await reportQuestion({ questionId: question.id, reason, comment });
    setStatus(result.ok ? { state: "sent", error: "" } : { state: "error", error: result.error });
  };

  if (status.state === "sent") {
    return (
      <div className="modal-box rounded-[2rem] text-center">
        <CircleCheck className="mx-auto h-12 w-12 text-success" />
        <h3 className="mt-3 text-xl font-black">{t("Rahmat!")}</h3>
        <p className="py-3 opacity-80">{t("Xabaringiz adminga yuborildi. Savol tekshirilib, kerak bo'lsa tuzatiladi.")}</p>
        <button type="button" className="btn btn-primary rounded-full px-8" onClick={onClose}>
          {t("Yopish")}
        </button>
      </div>
    );
  }

  return (
    <form className="modal-box rounded-[2rem]" onSubmit={handleSubmit} noValidate>
      <h3 className="text-xl font-black">{t("Savolda xato bormi?")}</h3>
      <p className="mt-2 line-clamp-3 rounded-2xl bg-base-200 px-4 py-3 text-sm font-bold">{question.question}</p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-extrabold">{t("Nima noto'g'ri?")}</legend>
        <div className="space-y-2">
          {REPORT_REASONS.map((r) => (
            <label key={r.id} className="flex cursor-pointer items-center gap-3 rounded-full px-1 py-1 font-semibold">
              <input
                type="radio"
                name="report-reason"
                className="radio radio-primary radio-sm"
                checked={reason === r.id}
                onChange={() => {
                  setReason(r.id);
                  setStatus({ state: "idle", error: "" });
                }}
              />
              {t(r.label)}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-extrabold">
          {t("Izoh")} {reason === "other" ? "" : <span className="font-semibold text-base-content/50">{t("(ixtiyoriy)")}</span>}
        </span>
        <textarea
          className="textarea h-24 w-full rounded-3xl"
          maxLength={MAX_COMMENT}
          placeholder={t("Masalan: to'g'ri javob B emas, C bo'lishi kerak")}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setStatus({ state: "idle", error: "" });
          }}
        />
      </label>

      {status.state === "error" && (
        <p role="alert" className="mt-3 rounded-2xl bg-error/15 px-4 py-2 text-sm font-bold text-error">
          {status.error}
        </p>
      )}

      <div className="modal-action">
        <button type="button" className="btn btn-ghost rounded-full" onClick={onClose}>
          {t("Bekor qilish")}
        </button>
        <button type="submit" className="btn btn-primary rounded-full px-6" disabled={status.state === "sending"}>
          {status.state === "sending" && <span className="loading loading-spinner loading-sm" />}
          {t("Adminga yuborish")}
        </button>
      </div>
    </form>
  );
}
