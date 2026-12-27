/**
 * Settings — admin hisobi (parolni almashtirish) va Supabase ulanishi haqida ma'lumot.
 */
import { CircleCheck, Server } from "lucide-react";
import { useState } from "react";
import AuthField from "../../components/AuthField";
import { t, useI18n } from "../../i18n";
import { SUPABASE_URL } from "../../lib/supabase";
import { useAdmin } from "../AdminContext";

const EMPTY = { current: "", next: "", confirm: "" };

export default function Settings() {
  const { admin, changePassword } = useAdmin();
  useI18n(); // til almashganda qayta chizish
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await changePassword(form);
    setLoading(false);
    if (!result.ok) return setErrors(result.errors);
    setForm(EMPTY);
    setErrors({});
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-black tracking-tight">{t("Sozlamalar")}</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-8 rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 sm:p-8">
        <h2 className="text-xl font-black">{t("Admin paroli")}</h2>
        <p className="mt-1 text-sm font-semibold text-base-content/60">
          {t("Login: {login}. O'zgartirish uchun joriy parolni kiriting.", { login: admin.login })}
        </p>

        <AuthField label={t("Joriy parol")} password autoComplete="current-password" value={form.current} onChange={update("current")} error={errors.current} />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <AuthField label={t("Yangi parol")} password autoComplete="new-password" value={form.next} onChange={update("next")} error={errors.next} />
          <AuthField label={t("Yangi parolni takrorlang")} password autoComplete="new-password" value={form.confirm} onChange={update("confirm")} error={errors.confirm} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary rounded-full px-8" disabled={loading}>
            {loading && <span className="loading loading-spinner loading-sm" />}
            {t("Parolni saqlash")}
          </button>
          {saved && (
            <span role="status" className="flex items-center gap-1.5 font-bold text-success">
              <CircleCheck className="h-5 w-5" /> {t("Parol o'zgartirildi")}
            </span>
          )}
        </div>
      </form>

      <section className="mt-6 rounded-[2rem] bg-base-100 p-6 ring-1 ring-base-300 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-black">
          <Server className="h-5 w-5 text-primary" /> Supabase
        </h2>
        <p className="mt-2 font-semibold">
          {t("Ulangan:")} <code className="break-all rounded-lg bg-base-200 px-2 py-0.5 text-sm">{SUPABASE_URL}</code>
        </p>
        <p className="mt-2 text-sm font-semibold text-base-content/60">
          {t("Boshqa foydalanuvchini admin qilish uchun Supabase SQL Editor'da bajaring:")}
        </p>
        <pre className="mt-2 overflow-x-auto rounded-2xl bg-base-200 p-4 text-sm">
          {"update public.profiles set role = 'admin'\nwhere username = 'login';"}
        </pre>
      </section>
    </div>
  );
}
