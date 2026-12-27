/**
 * AdminLayout — admin panelining alohida maketi.
 * Asosiy saytning Navbar va Footer'i bu yerda ko'rinmaydi.
 * Kirmagan (yoki admin bo'lmagan) foydalanuvchi /admin/login sahifasiga yo'naltiriladi.
 */
import { ExternalLink, FileQuestion, Flag, Gamepad2, Gauge, LayoutGrid, ListOrdered, LogOut, Settings, Users } from "lucide-react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import Avatar from "../components/Avatar";
import LangSwitch from "../components/LangSwitch";
import { LogoMark } from "../components/Logo";
import { ErrorScreen, LoadingScreen, SetupScreen } from "../components/StatusScreen";
import { t, tk, useI18n } from "../i18n";
import { isSupabaseConfigured } from "../lib/supabase";
import { useAdmin } from "./AdminContext";

const links = [
  { to: "/admin", label: tk("Umumiy ko'rinish"), icon: Gauge, end: true },
  { to: "/admin/categories", label: tk("Fanlar"), icon: LayoutGrid },
  { to: "/admin/questions", label: tk("Savollar"), icon: FileQuestion },
  { to: "/admin/reports", label: tk("Shikoyatlar"), icon: Flag, badge: "reports" },
  { to: "/admin/users", label: tk("Foydalanuvchilar"), icon: Users },
  { to: "/admin/results", label: tk("Natijalar"), icon: ListOrdered },
  { to: "/admin/game-scores", label: tk("O'yin natijalari"), icon: Gamepad2 },
  { to: "/admin/settings", label: tk("Sozlamalar"), icon: Settings },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-extrabold whitespace-nowrap transition-colors ${
    isActive ? "bg-primary text-primary-content" : "text-base-content/70 hover:bg-base-200"
  }`;

export default function AdminLayout() {
  const { authReady, isAuthenticated, signedOut, status, error, reload, admin, logout, reports } = useAdmin();
  const location = useLocation();
  useI18n(); // til almashganda qayta chizish

  if (!isSupabaseConfigured) return <SetupScreen />;
  if (!authReady) return <LoadingScreen />;
  // "Chiqish" bosilgan bo'lsa — oddiy kirish sahifasi; sessiya tugagan bo'lsa — panelning kirish sahifasi
  if (!isAuthenticated) {
    return signedOut ? <Navigate to="/login" replace /> : <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  if (status === "error") return <ErrorScreen message={error} onRetry={reload} onLogout={logout} />;
  if (status !== "ready") return <LoadingScreen text={t("Admin panel yuklanmoqda…")} />;

  const openReports = reports.list.filter((r) => r.status === "open").length;

  return (
    <div className="min-h-screen bg-base-200 text-base-content lg:flex">
      {/* ───────── Yon panel (desktop) / yuqori panel (mobil) ───────── */}
      <aside className="sticky top-0 z-30 border-b border-base-300 bg-base-100 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-3 lg:px-5 lg:py-6">
          <Link to="/admin" className="flex items-center gap-2.5 rounded-2xl">
            <LogoMark className="h-9 w-9" />
            <span className="leading-tight">
              <span className="block font-black">QuizMaster</span>
              <span className="block text-xs font-bold text-primary">{t("Admin panel")}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <button type="button" className="btn btn-ghost btn-sm rounded-full lg:hidden" onClick={logout}>
              <LogOut className="h-4 w-4" /> {t("Chiqish")}
            </button>
          </div>
        </div>

        <nav aria-label={t("Admin navigatsiya")} className="overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:flex-1 lg:overflow-visible lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {links.map(({ to, label, icon: Icon, end, badge }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={linkClass}>
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                  {t(label)}
                  {badge === "reports" && openReports > 0 && (
                    <span className="badge badge-sm badge-warning ml-auto font-black" aria-label={t("{n} ta ochiq shikoyat", { n: openReports })}>
                      {openReports}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden border-t border-base-300 p-4 lg:block">
          <div className="flex items-center gap-3">
            <Avatar name={admin.name} />
            <div className="min-w-0">
              <p className="truncate font-extrabold">{admin.name}</p>
              <p className="truncate text-xs font-semibold text-base-content/50">@{admin.login}</p>
            </div>
          </div>
          <div className="mt-3 grid gap-1">
            <Link to="/" className="btn btn-ghost btn-sm justify-start rounded-full">
              <ExternalLink className="h-4 w-4" /> {t("Saytni ochish")}
            </Link>
            <button type="button" className="btn btn-ghost btn-sm justify-start rounded-full text-error" onClick={logout}>
              <LogOut className="h-4 w-4" /> {t("Chiqish")}
            </button>
          </div>
        </div>
      </aside>

      {/* ───────── Kontent ───────── */}
      <main className="min-w-0 flex-1">
        <div key={location.pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
