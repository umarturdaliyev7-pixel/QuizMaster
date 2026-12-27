/**
 * AdminLogin — admin paneliga kirish sahifasi (login + parol).
 * Login texnik emailga aylantiriladi (utils/auth → loginToEmail); email bilan ham kirish mumkin.
 * Panel faqat profiles.role = 'admin' bo'lgan hisobni qabul qiladi. Sessiya saytdagidan alohida.
 */
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthField from "../../components/AuthField";
import LangSwitch from "../../components/LangSwitch";
import { LogoMark } from "../../components/Logo";
import { LoadingScreen, SetupScreen } from "../../components/StatusScreen";
import { t, useI18n } from "../../i18n";
import { isSupabaseConfigured } from "../../lib/supabase";
import { useAdmin } from "../AdminContext";

export default function AdminLogin() {
  const { authReady, isAuthenticated, login } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  useI18n(); // til almashganda qayta chizish
  const from = location.state?.from ?? "/admin";

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isSupabaseConfigured) return <SetupScreen />;
  if (!authReady) return <LoadingScreen />;
  if (isAuthenticated && !loading) return <Navigate to={from} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginValue.trim() || !password) return setError(t("Login va parolni kiriting"));
    setLoading(true);
    const result = await login(loginValue, password);
    if (result.ok) {
      navigate(from, { replace: true });
      return;
    }
    setLoading(false);
    setError(result.error);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-200 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link to="/" className="btn btn-ghost btn-sm rounded-full">
            <ArrowLeft className="h-4 w-4" /> {t("Saytga qaytish")}
          </Link>
          <LangSwitch />
        </div>

        <form onSubmit={handleSubmit} noValidate className="animate-rise rounded-[2rem] bg-base-100 p-7 shadow-xl shadow-primary/5 ring-1 ring-base-300 sm:p-9">
          <div className="flex items-center gap-3">
            <LogoMark className="h-12 w-12" />
            <div>
              <p className="text-lg font-black leading-tight">QuizMaster</p>
              <p className="flex items-center gap-1 text-sm font-bold text-primary">
                <ShieldCheck className="h-4 w-4" /> {t("Boshqaruv paneli")}
              </p>
            </div>
          </div>

          <h1 className="mt-7 text-3xl font-black tracking-tight">{t("Admin sifatida kirish")}</h1>
          <p className="mt-1 font-semibold text-base-content/60">{t("Bu sahifa faqat administratorlar uchun.")}</p>

          <AuthField
            label={t("Login")}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={loginValue}
            onChange={(e) => {
              setLoginValue(e.target.value);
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

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-4 py-2.5 text-sm font-bold text-error">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg mt-6 w-full rounded-full" disabled={loading}>
            {loading && <span className="loading loading-spinner loading-sm" />}
            {t("Kirish")}
          </button>
        </form>
      </div>
    </div>
  );
}
