/**
 * Supabase mijozlari.
 *
 * Sozlash: loyiha ildizidagi .env faylida
 *   VITE_SUPABASE_URL=https://<loyiha>.supabase.co
 *   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
 *
 * Publishable kalit brauzer uchun mo'ljallangan (ochiq bo'lishi mumkin).
 * Ma'lumotlar himoyasi supabase/setup.sql dagi RLS qoidalari orqali ta'minlanadi.
 * secret / service_role kalitni HECH QACHON frontendga qo'ymang.
 */
import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "").trim();

/** .env to'g'ri to'ldirilganmi */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

/*
 * Emaildagi havola (parolni tiklash, email tasdiqlash) bilan kelinganda Supabase URL'ga
 * #access_token=...&type=recovery yoki #error=... qo'shadi va o'qigach URL'dan o'chiradi.
 * Shuning uchun URL mijoz yaratilishidan OLDIN, bir marta o'qib qo'yiladi.
 */
const initialHash = new URLSearchParams(window.location.hash.replace(/^#/, ""));

/** Sayt parolni tiklash havolasi orqali ochildimi */
export const openedFromRecoveryLink = initialHash.get("type") === "recovery";

/** Havola eskirgan yoki noto'g'ri bo'lsa — Supabase bergan xato kodi (masalan, "otp_expired") */
export const authLinkError = initialHash.get("error_code") ?? initialHash.get("error") ?? "";

/** Sayt (foydalanuvchilar) uchun mijoz. Sessiya localStorage'da saqlanadi. */
export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        storageKey: "qm-user-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true, // email tasdiqlash havolasidan qaytganda sessiyani olish
      },
    })
  : null;

let adminClient = null;

/**
 * Admin panel uchun alohida mijoz: o'z sessiyasi bor (boshqa storageKey, sessionStorage),
 * shuning uchun saytdagi hisob bilan aralashmaydi va brauzer yopilganda tugaydi.
 * Faqat admin sahifalari ochilganda yaratiladi.
 */
export function getAdminClient() {
  if (!isSupabaseConfigured) return null;
  adminClient ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      storageKey: "qm-admin-auth",
      storage: window.sessionStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  return adminClient;
}
