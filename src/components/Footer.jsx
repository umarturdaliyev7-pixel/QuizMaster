/**
 * Footer — sahifa pastki qismi (faqat desktopda; mobilda pastki tab-bar bor).
 */
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import Logo from "./Logo";

/** Joriy yil (modul yuklanganda bir marta hisoblanadi) */
const YEAR = new Date().getFullYear();

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 hidden border-t border-base-300 bg-base-100 lg:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-8">
        <div>
          <Logo className="h-8 w-8" />
          <p className="mt-2 text-sm text-base-content/60">{t("© {year} QuizMaster. Har kuni bir oz ko'proq bilim.", { year: YEAR })}</p>
        </div>
        <nav className="flex gap-6 text-sm font-bold">
          <Link to="/categories" className="link-hover">{t("Fanlar")}</Link>
          <Link to="/leaderboard" className="link-hover">{t("Reyting")}</Link>
          <Link to="/help" className="link-hover">{t("Yordam")}</Link>
          <Link to="/privacy" className="link-hover">{t("Maxfiylik")}</Link>
          <Link to="/admin" className="link-hover">{t("Admin")}</Link>
        </nav>
      </div>
    </footer>
  );
}
