/**
 * Navbar — navigatsiya.
 *  - Yuqori panel: logo, havolalar (desktop), XP, mavzu almashtirgich, foydalanuvchi.
 *  - Mobil qurilmada havolalar pastki tab-barga ko'chadi, o'rtada katta "Test boshlash" tugmasi.
 */
import { CircleHelp, CircleUser, Flame, Gamepad2, Gauge, House, LayoutGrid, LogOut, Medal, Moon, Play, ShieldCheck, Star, Sun, Trophy } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuiz } from "../context/QuizContext";
import { t, tk, useI18n } from "../i18n";
import { dayStreak } from "../utils/achievements";
import { getLevel, playerKey } from "../utils/quizUtils";
import Avatar from "./Avatar";
import LangSwitch from "./LangSwitch";
import Logo from "./Logo";

/** Navigatsiya havolalari */
const links = [
  { to: "/", label: tk("Bosh sahifa"), icon: House, end: true },
  { to: "/categories", label: tk("Fanlar"), icon: LayoutGrid },
  { to: "/olympiad", label: tk("Olimpiada"), icon: Medal },
  { to: "/games", label: tk("O'yinlar"), icon: Gamepad2 },
  { to: "/leaderboard", label: tk("Reyting"), icon: Trophy },
];

/** Mobil pastki paneldagi profil havolasi */
const profileLink = { to: "/profile", label: tk("Profil"), icon: CircleUser };

/** Ochiq dropdown menyuni yopish */
const closeDropdown = () => document.activeElement?.blur();

/** Mavzu almashtirgich (daisyUI theme-controller + swap) */
function ThemeToggle() {
  const { theme, toggleTheme } = useQuiz();
  return (
    <label className="swap swap-rotate btn btn-circle btn-ghost" title={t("Mavzuni almashtirish")}>
      <input
        type="checkbox"
        className="theme-controller"
        value="dark"
        checked={theme === "dark"}
        onChange={toggleTheme}
        aria-label={t("Qorong'i rejim")}
      />
      <Sun className="swap-off h-5 w-5" strokeWidth={2.4} />
      <Moon className="swap-on h-5 w-5" strokeWidth={2.4} />
    </label>
  );
}

/** Pastki tab-bar elementi */
function Tab({ link }) {
  const Icon = link.icon;
  return (
    <NavLink
      to={link.to}
      end={link.end}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold transition-colors ${
          isActive ? "text-primary" : "text-base-content/50"
        }`
      }
    >
      <Icon className="h-5 w-5" strokeWidth={2.4} />
      {t(link.label)}
    </NavLink>
  );
}

/**
 * Mobil pastki tab-bar (2-rasm uslubi).
 * Fanlarga o'rtadagi katta "Test boshlash" tugmasi olib boradi, shuning uchun alohida tab yo'q.
 */
function BottomBar() {
  // Fanlar va Olimpiada — o'rtadagi katta tugma va bosh sahifa orqali
  const [home, , , games, leaderboard] = links;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-base-300 bg-base-100 pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label={t("Asosiy navigatsiya")}
    >
      <div className="mx-auto flex max-w-md items-end px-2">
        <Tab link={home} />
        <Tab link={games} />
        <div className="flex flex-1 justify-center">
          <Link
            to="/categories"
            className="btn btn-circle btn-primary -mt-7 h-16 w-16 border-4 border-base-100 shadow-lg shadow-primary/30"
            aria-label={t("Test boshlash")}
          >
            <Play className="ml-0.5 h-7 w-7" fill="currentColor" />
          </Link>
        </div>
        <Tab link={leaderboard} />
        <Tab link={profileLink} />
      </div>
    </nav>
  );
}

export default function Navbar() {
  const { user, account, logout, leaderboard } = useQuiz();
  useI18n(); // til almashganda navbar ham qayta chiziladi
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { xp } = getLevel(leaderboard, account?.username);
  const streak = account ? dayStreak(leaderboard.filter((r) => playerKey(r) === account.username).map((r) => r.day)) : 0;

  const handleLogout = () => {
    closeDropdown();
    logout();
    navigate("/");
  };

  return (
    <>
      <header className="navbar sticky top-0 z-40 gap-2 border-b border-base-300/60 bg-base-100/90 px-3 backdrop-blur sm:px-6">
        {/* Havolalar logotip va o'ngdagi tugmalar orasidagi bo'sh joy markazida (50/50 bo'linganda tugmalarga kirib qolardi) */}
        <div className="navbar-start w-auto shrink-0">
          <Link to="/" className="shrink-0 rounded-2xl" aria-label={t("QuizMaster bosh sahifa")}>
            {/* Telefonda va 1024–1279 px da (havolalar qatori sig'ishi uchun) faqat belgi */}
            <Logo textClassName="hidden sm:inline lg:hidden xl:inline" />
          </Link>
        </div>

        {/* Desktop havolalar: pill ko'rinishidagi guruh */}
        <nav className="navbar-center hidden min-w-0 flex-1 justify-center lg:flex" aria-label={t("Asosiy navigatsiya")}>
          <ul className="flex gap-1 rounded-full bg-base-200 p-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold transition-colors xl:px-4 ${
                      isActive ? "bg-primary text-primary-content" : "text-base-content/70 hover:text-base-content"
                    }`
                  }
                >
                  <link.icon className="h-4 w-4" strokeWidth={2.6} />
                  {t(link.label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end w-auto flex-1 gap-1 lg:flex-none">
          {user && streak > 0 && (
            <Link to="/profile" className="badge badge-lg gap-1 border-0 bg-peach/40 font-extrabold text-base-content" title={t("Ketma-ket test ishlagan kunlar")}>
              <Flame className="h-4 w-4 text-accent" strokeWidth={2.6} />
              {streak}
            </Link>
          )}
          {user && (
            <span className="badge badge-lg hidden gap-1.5 border-0 bg-secondary/25 font-extrabold text-base-content sm:inline-flex" title={t("To'plangan ballar (XP)")}>
              <Star className="h-4 w-4 text-secondary" fill="currentColor" strokeWidth={0} />
              {xp} XP
            </span>
          )}

          <LangSwitch />
          <ThemeToggle />

          {user ? (
            <div className="dropdown dropdown-end">
              <button tabIndex={0} className="btn btn-circle btn-ghost" aria-label={t("Profil: {name}", { name: user })}>
                <Avatar name={user} size="w-9" />
              </button>
              <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl">
                <li className="menu-title">
                  <span className="block truncate text-base font-black text-base-content">{user}</span>
                  <span className="block truncate font-semibold">@{account?.username}</span>
                </li>
                <li>
                  <Link to="/profile" onClick={closeDropdown}>
                    <CircleUser className="h-4 w-4" /> {t("Profil")}
                  </Link>
                </li>
                <li>
                  <Link to="/profile#tarix" onClick={closeDropdown}>
                    <Gauge className="h-4 w-4" /> {t("Natijalarim")}
                  </Link>
                </li>
                <li>
                  <Link to="/help" onClick={closeDropdown}>
                    <CircleHelp className="h-4 w-4" /> {t("Yordam")}
                  </Link>
                </li>
                {account?.role === "admin" && (
                  <li>
                    <Link to="/admin" onClick={closeDropdown}>
                      <ShieldCheck className="h-4 w-4" /> {t("Admin panel")}
                    </Link>
                  </li>
                )}
                <li>
                  <button onClick={handleLogout} className="text-error">
                    <LogOut className="h-4 w-4" /> {t("Chiqish")}
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm rounded-full px-4">
                {t("Kirish")}
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm hidden rounded-full px-5 sm:inline-flex">
                {t("Ro'yxatdan o'tish")}
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Test va o'yin paytida pastki panel chalg'itmasligi uchun yashiriladi */}
      {pathname !== "/quiz" && !pathname.startsWith("/games/") && <BottomBar />}
    </>
  );
}
