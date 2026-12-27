/**
 * Login — hisobga kirish sahifasi (email yoki admin logini + parol, Supabase Auth).
 * Saytni ochgan, lekin kirmagan foydalanuvchi shu yerga yo'naltiriladi
 * va kirgandan keyin o'zi ochmoqchi bo'lgan sahifaga qaytariladi.
 * Admin hisobi bilan kirilsa — to'g'ridan-to'g'ri admin panel ochiladi.
 */
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../components/AuthField";
import { LogoMark } from "../components/Logo";
import { useQuiz } from "../context/QuizContext";
import { useI18n } from "../i18n";
import { USERNAME_RE, validateEmail } from "../utils/auth";

export default function Login() {
  const { isAuthenticated, login } = useQuiz();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Allaqachon kirgan foydalanuvchi bu sahifaga kirmaydi
  if (isAuthenticated && !submitting) return <Navigate to={from ?? "/"} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = identifier.trim();
    if (!value || !password) return setError(t("Email yoki login va parolni kiriting"));
    // "@" bor — email, yo'q — login (admin hisoblari login bilan kiradi)
    if (value.includes("@")) {
      const emailError = validateEmail(value);
      if (emailError) return setError(emailError);
    } else if (!USERNAME_RE.test(value)) {
      return setError(t("Email yoki login noto'g'ri"));
    }

    setSubmitting(true);
    const result = await login(value, password);
    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }
    navigate(result.isAdmin ? "/admin" : (from ?? "/"), { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <form
        className="w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 ring-1 ring-base-300 sm:p-9"
        onSubmit={handleSubmit}
        noValidate
      >
        <LogoMark className="h-14 w-14" />
        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">{t("Hisobga kirish")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {from === "/quiz"
            ? t("Testni boshlashdan oldin hisobingizga kiring.")
            : t("QuizMaster'dan foydalanish uchun hisobingizga kiring yoki yangi hisob oching.")}
        </p>

        <AuthField
          label={t("Email yoki login")}
          type="text"
          inputMode="email"
          placeholder="aziz@gmail.com"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            setError("");
          }}
          autoFocus
        />
        <AuthField
          label={t("Parol")}
          password
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
        <p className="mt-2 px-1 text-right text-sm">
          <Link to="/forgot-password" className="font-extrabold text-primary">
            {t("Parolni unutdingizmi?")}
          </Link>
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-5 py-2.5 text-sm font-bold text-error">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full rounded-full" disabled={submitting}>
          {submitting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : from === "/quiz" ? (
            t("Kirish va testni boshlash")
          ) : (
            t("Kirish")
          )}
        </button>

        <p className="mt-5 text-center text-sm font-semibold text-base-content/60">
          {t("Hisobingiz yo'qmi?")}{" "}
          {/* "from" holati saqlanadi: ro'yxatdan o'tgach ham o'sha sahifaga qaytadi */}
          <Link to="/register" state={location.state} className="font-extrabold text-primary">
            {t("Ro'yxatdan o'ting")}
          </Link>
        </p>
        <p className="mt-4 flex justify-center gap-5 text-xs font-bold text-base-content/50">
          <Link to="/help" className="link-hover">{t("Yordam")}</Link>
          <Link to="/privacy" className="link-hover">{t("Maxfiylik siyosati")}</Link>
        </p>
      </form>
    </div>
  );
}
