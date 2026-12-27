/**
 * Users — ro'yxatdan o'tgan foydalanuvchilar (Supabase).
 * Qidirish, har birining faolligi va hisobni o'chirish.
 */
import { Search, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import Avatar from "../../components/Avatar";
import ConfirmModal from "../../components/ConfirmModal";
import { t, useI18n } from "../../i18n";
import { displayLogin } from "../../utils/auth";
import { formatDate } from "../../utils/quizUtils";
import { useAdmin } from "../AdminContext";

export default function Users() {
  const { admin, users, results, deleteUser } = useAdmin();
  useI18n();
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null); // o'chirilayotgan hisob
  const [error, setError] = useState("");

  const rows = users
    .map((u) => {
      const list = results.filter((r) => r.userId === u.id);
      return {
        ...u,
        tests: list.length,
        xp: list.reduce((sum, r) => sum + r.score, 0),
        lastActive: list.reduce((last, r) => (r.date > last ? r.date : last), ""),
      };
    })
    .filter((u) => {
      const q = search.trim().toLowerCase();
      return !q || u.name.toLowerCase().includes(q) || u.username.includes(q) || (u.email ?? "").toLowerCase().includes(q);
    });

  const handleDelete = async () => {
    const target = deleting;
    setDeleting(null);
    setError("");
    const result = await deleteUser(target.id);
    if (!result.ok) setError(t("{name} hisobini o'chirib bo'lmadi: {error}", { name: target.name, error: result.error }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">{t("Foydalanuvchilar")}</h1>
          <p className="mt-2 font-semibold text-base-content/60">{t("Jami {n} ta hisob", { n: users.length })}</p>
        </div>
        <label className="input w-full rounded-full sm:w-72">
          <Search className="h-4 w-4 opacity-50" />
          <input type="search" placeholder={t("Ism, login yoki email")} aria-label={t("Foydalanuvchini qidirish")} value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </header>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-error/15 px-4 py-2.5 text-sm font-bold text-error">
          {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-[2rem] bg-base-100 ring-1 ring-base-300">
        <table className="table">
          <thead>
            <tr>
              <th>{t("Foydalanuvchi")}</th>
              <th className="hidden lg:table-cell">{t("Email")}</th>
              <th className="hidden sm:table-cell">{t("Ro'yxatdan o'tgan")}</th>
              <th className="text-right">{t("Testlar")}</th>
              <th className="text-right">XP</th>
              <th className="hidden md:table-cell">{t("Oxirgi test")}</th>
              <th><span className="sr-only">{t("Amallar")}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate font-extrabold">
                        {u.name}
                        {u.role === "admin" && (
                          <span className="badge badge-primary badge-sm gap-1">
                            <ShieldCheck className="h-3 w-3" /> {t("admin")}
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs font-semibold text-base-content/50">@{u.username}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden font-semibold text-base-content/70 lg:table-cell">{displayLogin(u.email)}</td>
                <td className="hidden font-semibold sm:table-cell">{u.createdAt ? formatDate(u.createdAt) : "—"}</td>
                <td className="text-right font-bold tabular-nums">{u.tests}</td>
                <td className="text-right font-black tabular-nums">{u.xp}</td>
                <td className="hidden font-semibold text-base-content/60 md:table-cell">
                  {u.lastActive ? formatDate(u.lastActive) : t("Test topshirmagan")}
                </td>
                <td className="text-right">
                  {u.id !== admin.id && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-circle text-error"
                      onClick={() => setDeleting(u)}
                      aria-label={t("{name} hisobini o'chirish", { name: u.name })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="py-12 text-center font-semibold text-base-content/60">
            {users.length === 0 ? t("Hali hech kim ro'yxatdan o'tmagan.") : t("Bu so'rov bo'yicha foydalanuvchi topilmadi.")}
          </p>
        )}
      </div>

      <ConfirmModal
        open={deleting !== null}
        title={t("Hisobni o'chirasizmi?")}
        message={deleting ? t("{name} (@{username}) hisobi, uning barcha natijalari va xatolar ro'yxati serverdan butunlay o'chiriladi.", { name: deleting.name, username: deleting.username }) : ""}
        confirmText={t("O'chirish")}
        confirmClass="btn-error"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
