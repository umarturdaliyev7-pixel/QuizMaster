/**
 * AuthField — Kirish va Ro'yxatdan o'tish formalaridagi maydon.
 * Parol maydonida "ko'rsatish / yashirish" tugmasi bor.
 *
 * @param {string}   label     maydon nomi
 * @param {string}   [error]   xato matni
 * @param {string}   [hint]    yordamchi izoh (xato bo'lmaganda)
 * @param {boolean}  [password] parol maydonimi
 * Qolgan props to'g'ridan-to'g'ri <input> ga uzatiladi.
 */
import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { useI18n } from "../i18n";

export default function AuthField({ label, error, hint, password = false, ...inputProps }) {
  const { t } = useI18n();
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="mt-4">
      <label htmlFor={id} className="mb-1.5 block px-1 text-sm font-extrabold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={password && !visible ? "password" : "text"}
          className={`input input-lg w-full rounded-full px-6 font-bold ${password ? "pr-14" : ""} ${error ? "input-error" : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          {...inputProps}
        />
        {password && (
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm absolute right-3 top-1/2 -translate-y-1/2"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t("Parolni yashirish") : t("Parolni ko'rsatish")}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} className={`mt-1.5 px-5 text-sm font-semibold ${error ? "text-error" : "text-base-content/50"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
