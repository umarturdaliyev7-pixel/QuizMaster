/**
 * ForgotPassword — parolni tiklash: emailga havola yuboriladi.
 * Havola /reset-password sahifasini ochadi, u yerda yangi parol o'rnatiladi.
 */
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthField from "../components/AuthField";
import { LogoMark } from "../components/Logo";
import { useQuiz } from "../context/QuizContext";
import { useI18n } from "../i18n";

export default function ForgotPassword() {
  const { requestPasswordReset } = useQuiz();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const result = await requestPasswordReset(email);
    setSending(false);
    if (!result.ok) return setError(result.error);
    setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 text-center ring-1 ring-base-300 sm:p-9">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-mint text-[#1e1a3c]">
            <MailCheck className="h-8 w-8" strokeWidth={2.2} />
          </span>
          <h1 className="mt-5 text-3xl font-black">{t("Pochtangizni tekshiring")}</h1>
          <p className="mt-3 font-semibold text-base-content/70">
            {t(
              "Agar {email} bilan hisob ochilgan bo'lsa, unga parolni tiklash havolasi yuborildi. Xat bir necha daqiqada keladi; ko'rinmasa, «Spam» papkasini ham tekshiring.",
              { email: sentTo },
            )}
          </p>
          <Link to="/login" className="btn btn-primary btn-lg mt-6 w-full rounded-full">
            {t("Kirish sahifasiga qaytish")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <form className="w-full max-w-md rounded-[2.25rem] bg-base-100 p-7 ring-1 ring-base-300 sm:p-9" onSubmit={handleSubmit} noValidate>
        <LogoMark className="h-14 w-14" />
        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">{t("Parolni tiklash")}</h1>
        <p className="mt-2 font-semibold text-base-content/60">
          {t("Hisobingiz emailini kiriting. Unga yangi parol o'rnatish havolasini yuboramiz.")}
        </p>

        <AuthField
          label={t("Email")}
          type="email"
          inputMode="email"
          placeholder="aziz@gmail.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          error={error}
          autoFocus
        />

        <button type="submit" className="btn btn-primary btn-lg mt-6 w-full rounded-full" disabled={sending}>
          {sending ? <span className="loading loading-spinner loading-sm" /> : t("Havola yuborish")}
        </button>

        <p className="mt-5 text-center text-sm font-semibold text-base-content/60">
          {t("Parolingiz esingizga tushdimi?")}{" "}
          <Link to="/login" className="font-extrabold text-primary">
            {t("Kirish")}
          </Link>
        </p>
      </form>
    </div>
  );
}
