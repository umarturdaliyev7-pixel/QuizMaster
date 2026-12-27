/**
 * ResetPassword — emaildagi "parolni tiklash" havolasi ochadigan sahifa.
 * Supabase havoladan vaqtinchalik sessiya yaratadi; shu sessiya bilan yangi parol o'rnatiladi.
 */
import { CircleCheck, LinkIcon } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthField from "../components/AuthField";
import { LogoMark } from "../components/Logo";
import { useQuiz } from "../context/QuizContext";
import { useI18n } from "../i18n";
import { MIN_PASSWORD } from "../utils/auth";

/** Sahifa kartasi */
function Card({ children, center = false }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className={`w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 ring-1 ring-base-300 sm:p-9 ${center ? "text-center" : ""}`}>
        {children}
      </div>
    </div>
  );
}

/** Havola ishlamaganda */
function LinkProblem({ title, text }) {
  const { t } = useI18n();
  return (
    <Card center>
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-peach text-[#1e1a3c]">
        <LinkIcon className="h-8 w-8" strokeWidth={2.2} />
      </span>
      <h1 className="mt-5 text-3xl font-black">{title}</h1>
      <p className="mt-3 font-semibold text-base-content/70">{text}</p>
      <Link to="/forgot-password" className="btn btn-primary btn-lg mt-6 w-full rounded-full">
        {t("Yangi havola so'rash")}
      </Link>
      <Link to="/login" className="btn btn-ghost mt-2 w-full rounded-full">
        {t("Kirish sahifasi")}
      </Link>
    </Card>
  );
}

export default function ResetPassword() {
  const { recoveryMode, isAuthenticated, linkError, setNewPassword } = useQuiz();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <Card center>
        <CircleCheck className="mx-auto h-14 w-14 text-success" />
        <h1 className="mt-4 text-3xl font-black">{t("Parol yangilandi")}</h1>
        <p className="mt-3 font-semibold text-base-content/70">{t("Endi yangi parolingiz bilan kirasiz. Hisobingiz shu qurilmada ochiq.")}</p>
        <button type="button" className="btn btn-primary btn-lg mt-6 w-full rounded-full" onClick={() => navigate("/", { replace: true })}>
          {t("Saytga o'tish")}
        </button>
      </Card>
    );
  }

  if (linkError) {
    return (
      <LinkProblem
        title={t("Havola eskirgan")}
        text={t("Parolni tiklash havolasi bir marta va qisqa vaqt ishlaydi. Yangi havola so'rang va eng oxirgi xatdagi havolani bosing.")}
      />
    );
  }

  if (!recoveryMode || !isAuthenticated) {
    return (
      <LinkProblem
        title={t("Havola kerak")}
        text={t("Bu sahifa emailingizga kelgan parolni tiklash havolasi orqali ochiladi. Havolani hali olmagan bo'lsangiz, uni so'rang.")}
      />
    );
  }

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => ({ ...err, [field]: undefined, form: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const result = await setNewPassword(form);
    setSaving(false);
    if (!result.ok) return setErrors(result.errors);
    setDone(true);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate>
        <LogoMark className="h-14 w-14" />
        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">{t("Yangi parol")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">{t("Kamida {n} ta belgidan iborat yangi parol o'ylab toping.", { n: MIN_PASSWORD })}</p>
        <AuthField
          label={t("Yangi parol")}
          password
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          autoFocus
        />
        <AuthField
          label={t("Parolni takrorlang")}
          password
          autoComplete="new-password"
          value={form.confirm}
          onChange={update("confirm")}
          error={errors.confirm}
        />
        {errors.form && (
          <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-5 py-2.5 text-sm font-bold text-error">
            {errors.form}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full rounded-full" disabled={saving}>
          {saving ? <span className="loading loading-spinner loading-sm" /> : t("Parolni saqlash")}
        </button>
      </form>
    </Card>
  );
}
