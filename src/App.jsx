/**
 * App — marshrutlar (routes).
 *
 * To'rt qism:
 *  - Sayt (/...)        — Navbar + Footer bilan, faqat hisobga kirganlar uchun (o'yinlar — /games)
 *  - Kirish sahifalari  — /login, /register, /forgot-password, /reset-password (hamma uchun ochiq)
 *  - Ma'lumot sahifalari — /help, /privacy (hamma uchun ochiq)
 *  - Admin (/admin/...) — o'z maketi va o'z login/paroli bilan
 */
import { Suspense, lazy, useEffect } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import LangSwitch from "./components/LangSwitch";
import Logo, { LogoMark } from "./components/Logo";
import Navbar from "./components/Navbar";
import { ErrorScreen, LoadingScreen, SetupScreen } from "./components/StatusScreen";
import { useQuiz } from "./context/QuizContext";
import { t, tk, useI18n } from "./i18n";
import { isSupabaseConfigured } from "./lib/supabase";
import Categories from "./pages/Categories";
import Challenge from "./pages/Challenge";
import ForgotPassword from "./pages/ForgotPassword";
import Help from "./pages/Help";
import Home from "./pages/Home";
import Leaderboard from "./pages/Leaderboard";
import Login from "./pages/Login";
import Olympiad from "./pages/Olympiad";
import Privacy from "./pages/Privacy";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import Quiz from "./pages/Quiz";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import Result from "./pages/Result";

/** Admin panel alohida yuklanadi (faqat /admin ochilganda) */
const AdminApp = lazy(() => import("./admin/AdminApp"));
/** O'yinlar ham alohida yuklanadi (faqat /games ochilganda) */
const Games = lazy(() => import("./pages/Games"));
const GamePlay = lazy(() => import("./pages/GamePlay"));

/** Brauzer yorlig'idagi sarlavhalar (manzil boshlanishi bo'yicha) */
const TITLES = [
  ["/admin", tk("Admin panel")],
  ["/categories", tk("Fanlar")],
  ["/olympiad", tk("Olimpiada")],
  ["/quiz", tk("Test")],
  ["/result", tk("Natija")],
  ["/leaderboard", tk("Reyting")],
  ["/games", tk("O'yinlar")],
  ["/profile", tk("Profil")],
  ["/u", tk("Ishtirokchi profili")],
  ["/challenge", tk("Bellashuv")],
  ["/login", tk("Kirish")],
  ["/register", tk("Ro'yxatdan o'tish")],
  ["/forgot-password", tk("Parolni tiklash")],
  ["/reset-password", tk("Yangi parol")],
  ["/help", tk("Yordam")],
  ["/privacy", tk("Maxfiylik siyosati")],
];

/** Sahifa almashganda: yuqoriga qaytarish; sahifa yoki til almashganda — yorliq sarlavhasi */
function RouteEffects() {
  const { pathname } = useLocation();
  const { lang } = useI18n();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  useEffect(() => {
    const match = TITLES.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
    document.title = match ? `${t(match[1])} — QuizMaster` : t("QuizMaster — o'zbek, rus va ingliz tilidagi viktorina");
  }, [pathname, lang]);
  return null;
}

/** 404 — sahifa topilmadi */
function NotFound() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <LogoMark className="h-16 w-16" />
      <h1 className="text-3xl font-black">{t("Bunday sahifa yo'q")}</h1>
      <p className="font-semibold text-base-content/60">{t("Manzilni tekshiring yoki bosh sahifaga qayting.")}</p>
      <Link to="/" className="btn btn-primary rounded-full px-6">{t("Bosh sahifaga qaytish")}</Link>
    </div>
  );
}

/** Saytning umumiy maketi: Navbar, sahifa, Footer (test paytida footer yo'q) */
function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-base-200 text-base-content">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {pathname !== "/quiz" && <Footer />}
    </div>
  );
}

/**
 * Himoyalangan qism: hisobga kirmagan foydalanuvchi Login sahifasiga yo'naltiriladi,
 * kirgandan keyin o'zi ochmoqchi bo'lgan sahifaga qaytadi.
 */
function RequireAuth() {
  const { authReady, isAuthenticated, dataStatus, dataError, reload, logout } = useQuiz();
  const location = useLocation();

  if (!isSupabaseConfigured) return <SetupScreen />;
  if (!authReady) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname + location.hash }} />;
  if (dataStatus === "error") return <ErrorScreen message={dataError} onRetry={reload} onLogout={logout} />;
  if (dataStatus !== "ready") return <LoadingScreen />;
  return <SiteLayout />;
}

/** Kirish, Ro'yxatdan o'tish va parolni tiklash sahifalari uchun alohida ekran (Navbar'siz) */
function AuthLayout() {
  const { authReady } = useQuiz();
  if (!isSupabaseConfigured) return <SetupScreen />;
  if (!authReady) return <LoadingScreen />;
  return (
    <main className="relative min-h-screen bg-base-200 text-base-content">
      <LangSwitch className="absolute right-4 top-4 z-10 bg-base-100 ring-1 ring-base-300" />
      <Outlet />
    </main>
  );
}

/** Yordam va Maxfiylik sahifalari: hisobga kirmasdan ham ochiladi */
function InfoLayout() {
  const { authReady, isAuthenticated } = useQuiz();
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen flex-col bg-base-200 text-base-content">
      <header className="sticky top-0 z-40 border-b border-base-300/60 bg-base-100/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="shrink-0 rounded-2xl" aria-label={t("QuizMaster bosh sahifa")}>
            {/* Tor ekranda faqat belgi: til almashtirgich va tugma bir qatorga sig'sin */}
            <Logo textClassName="hidden sm:inline" />
          </Link>
          <div className="flex items-center gap-2">
            <LangSwitch />
            {authReady &&
              (isAuthenticated ? (
                <Link to="/" className="btn btn-primary btn-sm rounded-full px-5">{t("Saytga qaytish")}</Link>
              ) : (
                <div className="flex gap-1">
                  <Link to="/login" className="btn btn-ghost btn-sm rounded-full px-4">{t("Kirish")}</Link>
                  <Link to="/register" className="btn btn-primary btn-sm hidden rounded-full px-5 sm:inline-flex">
                    {t("Ro'yxatdan o'tish")}
                  </Link>
                </div>
              ))}
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-base-300 bg-base-100">
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-6 text-sm font-bold sm:px-6" aria-label={t("Ma'lumot sahifalari")}>
          <Link to="/help" className="link-hover">{t("Yordam")}</Link>
          <Link to="/privacy" className="link-hover">{t("Maxfiylik siyosati")}</Link>
        </nav>
      </footer>
    </div>
  );
}

export default function App() {
  const { t } = useI18n();
  return (
    <>
      <RouteEffects />
      <Routes>
        {/* ───────── Admin panel (o'z sessiyasi va marshrutlari bilan, alohida yuklanadi) ───────── */}
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<LoadingScreen text={t("Admin panel yuklanmoqda…")} />}>
              <AdminApp />
            </Suspense>
          }
        />

        {/* ───────── Kirish / Ro'yxatdan o'tish / parolni tiklash (hamma uchun ochiq) ───────── */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* ───────── Ma'lumot sahifalari (hamma uchun ochiq) ───────── */}
        <Route element={<InfoLayout />}>
          <Route path="/help" element={<Help />} />
          <Route path="/privacy" element={<Privacy />} />
        </Route>

        {/* ───────── Sayt (faqat hisobga kirganlar uchun) ───────── */}
        <Route element={<RequireAuth />}>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/olympiad" element={<Olympiad />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/u/:username" element={<PublicProfile />} />
          <Route path="/challenge/:code" element={<Challenge />} />
          <Route
            path="/games"
            element={
              <Suspense fallback={<LoadingScreen text={t("O'yinlar yuklanmoqda…")} />}>
                <Games />
              </Suspense>
            }
          />
          <Route
            path="/games/:gameId"
            element={
              <Suspense fallback={<LoadingScreen text={t("O'yin yuklanmoqda…")} />}>
                <GamePlay />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
