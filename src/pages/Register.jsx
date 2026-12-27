/**
 * Register — ro'yxatdan o'tish (hisob yaratish) sahifasi.
 * Ism, login (reytingdagi taxallus), email va parol so'raladi. Hisob Supabase Auth'da yaratiladi.
 * Supabase'da email tasdiqlash yoqilgan bo'lsa, "pochtangizni tekshiring" xabari ko'rsatiladi.
 */
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../components/AuthField";
import { LogoMark } from "../components/Logo";
import { useQuiz } from "../context/QuizContext";
import { tk, useI18n } from "../i18n";
import { MIN_PASSWORD, passwordStrength } from "../utils/auth";

const STRENGTH = [
  { label: tk("Zaif"), color: "bg-error" },
  { label: tk("O'rtacha"), color: "bg-warning" },
  { label: tk("Yaxshi"), color: "bg-info" },
  { label: tk("Kuchli"), color: "bg-success" },
];

export default function Register() {
  const { isAuthenticated, register } = useQuiz();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState(""); // tasdiqlash xati yuborilgan email

  // Allaqachon kirgan foydalanuvchi bu sahifaga kirmaydi
  if (isAuthenticated && !submitting) return <Navigate to={from ?? "/"} replace />;

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => ({ ...err, [field]: undefined, form: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await register(form);
    if (!result.ok) {
      setErrors(result.errors);
      setSubmitting(false);
      return;
    }
    if (result.needsConfirm) {
      setSentTo(form.email.trim());
      setSubmitting(false);
      return;
    }
    navigate(from ?? "/", { replace: true });
  };

  const strength = form.password ? STRENGTH[passwordStrength(form.password)] : null;

  // Email tasdiqlash kerak bo'lganda
  if (sentTo) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 text-center ring-1 ring-base-300 sm:p-9">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-mint text-[#1e1a3c]">
            <MailCheck className="h-8 w-8" />
          </span>
          <h1 className="mt-5 text-3xl font-black">{t("Pochtangizni tekshiring")}</h1>
          <p className="mt-3 font-semibold text-base-content/70">
            {t("{email} manziliga tasdiqlash havolasi yuborildi. Havolani bosing, keyin shu yerdan hisobingizga kiring.", {
              email: sentTo,
            })}
          </p>
          <p className="mt-2 text-sm font-semibold text-base-content/50">{t("Xat kelmasa, «Spam» papkasini ham ko'ring.")}</p>
          <Link to="/login" state={location.state} className="btn btn-primary btn-lg mt-6 w-full rounded-full">
            {t("Kirish sahifasiga o'tish")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <form
        className="w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 ring-1 ring-base-300 sm:p-9"
        onSubmit={handleSubmit}
        noValidate
      >
        <LogoMark className="h-14 w-14" />
        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">{t("Hisob yaratish")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {from === "/quiz"
            ? t("Testni boshlash uchun hisob yarating. Natijalaringiz reytingda saqlanadi.")
            : t("Natijalaringiz, darajangiz va XP ballaringiz hisobingizda saqlanadi.")}
        </p>

        <AuthField
          label={t("Ismingiz")}
          placeholder={t("Masalan: Aziz")}
          autoComplete="name"
          maxLength={20}
          value={form.name}
          onChange={update("name")}
          error={errors.name}
          hint={t("Reytingda shu ism ko'rinadi")}
          autoFocus
        />
        <AuthField
          label={t("Login")}
          placeholder="aziz_2026"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          value={form.username}
          onChange={update("username")}
          error={errors.username}
          hint={t("Lotin harflari, raqamlar va _ belgisi")}
        />
        <AuthField
          label={t("Email")}
          type="email"
          inputMode="email"
          placeholder="aziz@gmail.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={form.email}
          onChange={update("email")}
          error={errors.email}
          hint={t("Kirish uchun ishlatiladi")}
        />
        <AuthField
          label={t("Parol")}
          password
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          hint={t("Kamida {n} ta belgi", { n: MIN_PASSWORD })}
        />

        {/* Parol kuchi ko'rsatkichi */}
        {strength && !errors.password && (
          <div className="mt-2 flex items-center gap-3 px-5" aria-live="polite">
            <div className="flex flex-1 gap-1">
              {STRENGTH.map((s, i) => (
                <span
                  key={s.label}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i <= STRENGTH.indexOf(strength) ? strength.color : "bg-base-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-extrabold text-base-content/60">{t(strength.label)}</span>
          </div>
        )}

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

        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full rounded-full" disabled={submitting}>
          {submitting ? <span className="loading loading-spinner loading-sm" /> : t("Ro'yxatdan o'tish")}
        </button>

        <p className="mt-5 text-center text-sm font-semibold text-base-content/60">
          {t("Hisobingiz bormi?")}{" "}
          <Link to="/login" state={location.state} className="font-extrabold text-primary">
            {t("Kirish")}
          </Link>
        </p>
        <p className="mt-4 text-center text-xs font-semibold text-base-content/50">
          {t("Ro'yxatdan o'tib, maxfiylik siyosati bilan tanishganingizni tasdiqlaysiz.")}{" "}
          <Link to="/privacy" className="font-bold underline">
            {t("Maxfiylik siyosati")}
          </Link>{" "}
          ·{" "}
          <Link to="/help" className="font-bold underline">
            {t("Yordam")}
          </Link>
        </p>
      </form>
    </div>
  );
}
