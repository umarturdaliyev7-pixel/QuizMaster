/**
 * StatusScreen — to'liq ekranli holatlar:
 *  - LoadingScreen: ma'lumotlar yuklanmoqda
 *  - ErrorScreen:   yuklashda yoki sahifada xato (qayta urinish / bosh sahifa / chiqish tugmalari bilan)
 *  - SetupScreen:   Supabase sozlanmagan (.env yo'q)
 */
import { House, RotateCcw, TriangleAlert } from "lucide-react";
import { useI18n } from "../i18n";
import { LogoMark } from "./Logo";

/** Umumiy maket */
function Screen({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base-200 px-4 py-10 text-center text-base-content">
      {children}
    </div>
  );
}

export function LoadingScreen({ text }) {
  const { t } = useI18n();
  return (
    <Screen>
      <LogoMark className="h-14 w-14 motion-safe:animate-pulse" />
      <p role="status" className="flex items-center gap-2 font-bold text-base-content/70">
        <span className="loading loading-spinner loading-sm" /> {text ?? t("Yuklanmoqda…")}
      </p>
    </Screen>
  );
}

export function ErrorScreen({ title, message, onRetry, onHome, onLogout }) {
  const { t } = useI18n();
  return (
    <Screen>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-error/15 text-error">
        <TriangleAlert className="h-7 w-7" />
      </span>
      <h1 className="text-2xl font-black">{title ?? t("Ma'lumotlarni yuklab bo'lmadi")}</h1>
      <p className="max-w-md font-semibold text-base-content/70">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {onRetry && (
          <button type="button" className="btn btn-primary rounded-full px-6" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" /> {t("Qayta urinish")}
          </button>
        )}
        {onHome && (
          <button type="button" className="btn btn-ghost rounded-full px-6" onClick={onHome}>
            <House className="h-4 w-4" /> {t("Bosh sahifa")}
          </button>
        )}
        {onLogout && (
          <button type="button" className="btn btn-ghost rounded-full px-6" onClick={onLogout}>
            {t("Hisobdan chiqish")}
          </button>
        )}
      </div>
    </Screen>
  );
}

export function SetupScreen() {
  const { t } = useI18n();
  return (
    <Screen>
      <LogoMark className="h-14 w-14" />
      <h1 className="text-2xl font-black">{t("Supabase ulanmagan")}</h1>
      <div className="max-w-lg space-y-2 font-semibold text-base-content/70">
        <p>{t("Loyiha papkasida .env fayl yarating va unga Supabase manzili hamda publishable kalitni yozing:")}</p>
        <pre className="overflow-x-auto rounded-2xl bg-base-100 p-4 text-left text-sm">
          {"VITE_SUPABASE_URL=https://<loyiha>.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_..."}
        </pre>
        <p>{t("Keyin npm run dev ni qayta ishga tushiring.")}</p>
      </div>
    </Screen>
  );
}
