/** Inglizcha: kirish, ro'yxatdan o'tish, parol va server xabarlari */
import { enCount } from "../plural.js";

const chars = enCount("character", "characters");

export default {
  // Kirish
  "Email yoki login va parolni kiriting": "Enter your email or login and password",
  "Email yoki login": "Email or login",
  "Email yoki login noto'g'ri": "Incorrect email or login",
  "Login yoki parol noto'g'ri. Oddiy hisobga email bilan kiriladi.": "Incorrect login or password. Regular accounts sign in with email.",
  "Hisobga kirish": "Sign in to your account",
  "Testni boshlashdan oldin hisobingizga kiring.": "Sign in to your account before starting the quiz.",
  "QuizMaster'dan foydalanish uchun hisobingizga kiring yoki yangi hisob oching.":
    "Sign in or create an account to use QuizMaster.",
  Email: "Email",
  Parol: "Password",
  "Parolni unutdingizmi?": "Forgot your password?",
  "Kirish va testni boshlash": "Sign in and start the quiz",
  "Hisobingiz yo'qmi?": "Don't have an account?",
  "Ro'yxatdan o'ting": "Sign up",
  "Parolni yashirish": "Hide password",
  "Parolni ko'rsatish": "Show password",
  Zaif: "Weak",
  "O'rtacha": "Fair",
  Yaxshi: "Good",
  Kuchli: "Strong",

  // Ro'yxatdan o'tish
  "Pochtangizni tekshiring": "Check your inbox",
  "{email} manziliga tasdiqlash havolasi yuborildi. Havolani bosing, keyin shu yerdan hisobingizga kiring.":
    "We sent a confirmation link to {email}. Open the link, then sign in here.",
  "Xat kelmasa, «Spam» papkasini ham ko'ring.": "If the email doesn't arrive, check your Spam folder too.",
  "Kirish sahifasiga o'tish": "Go to sign in",
  "Hisob yaratish": "Create account",
  "Testni boshlash uchun hisob yarating. Natijalaringiz reytingda saqlanadi.":
    "Create an account to start the quiz. Your results are saved on the leaderboard.",
  "Natijalaringiz, darajangiz va XP ballaringiz hisobingizda saqlanadi.": "Your results, level and XP are saved to your account.",
  Ismingiz: "Your name",
  "Masalan: Aziz": "For example: Aziz",
  "Reytingda shu ism ko'rinadi": "This name is shown on the leaderboard",
  Login: "Login",
  "Lotin harflari, raqamlar va _ belgisi": "Latin letters, digits and _",
  "Kirish uchun ishlatiladi": "Used to sign in",
  "Kamida {n} ta belgi": (v) => `At least ${chars(v)}`,
  "Parolni takrorlang": "Repeat the password",
  "Hisobingiz bormi?": "Already have an account?",
  "Ro'yxatdan o'tib, maxfiylik siyosati bilan tanishganingizni tasdiqlaysiz.":
    "By signing up, you confirm that you have read the privacy policy.",

  // Parolni tiklash
  "Agar {email} bilan hisob ochilgan bo'lsa, unga parolni tiklash havolasi yuborildi. Xat bir necha daqiqada keladi; ko'rinmasa, «Spam» papkasini ham tekshiring.":
    "If an account exists for {email}, we sent it a password reset link. It should arrive within a few minutes; if you don't see it, check your Spam folder too.",
  "Kirish sahifasiga qaytish": "Back to sign in",
  "Hisobingiz emailini kiriting. Unga yangi parol o'rnatish havolasini yuboramiz.":
    "Enter your account email. We'll send you a link to set a new password.",
  "Havola yuborish": "Send link",
  "Parolingiz esingizga tushdimi?": "Remembered your password?",
  "Yangi havola so'rash": "Request a new link",
  "Kirish sahifasi": "Sign-in page",
  "Parol yangilandi": "Password updated",
  "Endi yangi parolingiz bilan kirasiz. Hisobingiz shu qurilmada ochiq.":
    "From now on, sign in with your new password. You're still signed in on this device.",
  "Saytga o'tish": "Go to the site",
  "Havola eskirgan": "The link has expired",
  "Parolni tiklash havolasi bir marta va qisqa vaqt ishlaydi. Yangi havola so'rang va eng oxirgi xatdagi havolani bosing.":
    "A password reset link works only once and for a short time. Request a new link and open the one in the latest email.",
  "Havola kerak": "A link is required",
  "Bu sahifa emailingizga kelgan parolni tiklash havolasi orqali ochiladi. Havolani hali olmagan bo'lsangiz, uni so'rang.":
    "This page opens from the password reset link sent to your email. If you haven't received the link yet, request one.",
  "Kamida {n} ta belgidan iborat yangi parol o'ylab toping.": (v) => `Choose a new password of at least ${chars(v)}.`,
  "Parolni saqlash": "Save password",

  // Forma tekshiruvi
  "Ism kamida 2 ta harfdan iborat bo'lsin": "The name must be at least 2 letters long",
  "Ism 20 ta harfdan oshmasin": "The name must not exceed 20 letters",
  "Emailingizni kiriting": "Enter your email",
  "Email manzili noto'g'ri. Masalan: aziz@gmail.com": "Invalid email address. For example: aziz@gmail.com",
  "Login 3–20 ta lotin harfi, raqam yoki _ belgisidan iborat bo'lsin": "The login must be 3–20 Latin letters, digits or _",
  "Parol kamida {n} ta belgidan iborat bo'lsin": (v) => `The password must be at least ${chars(v)} long`,
  "Parollar bir xil emas": "The passwords don't match",
  "Joriy parolni kiriting": "Enter your current password",
  "Yangi parol kamida {n} ta belgidan iborat bo'lsin": (v) => `The new password must be at least ${chars(v)} long`,
  "Yangi parol eskisidan farq qilsin": "The new password must differ from the old one",

  // Server xabarlari
  "Bu login band. Boshqasini tanlang": "This login is taken. Choose another one",
  "Bu email bilan hisob allaqachon bor": "An account with this email already exists",
  "Joriy parol noto'g'ri": "The current password is incorrect",
  "Havola eskirgan. Parolni tiklashni qaytadan so'rang.": "The link has expired. Request a password reset again.",
  "Profilingiz topilmadi. supabase/setup.sql ishga tushirilganini tekshiring.":
    "Your profile wasn't found. Check that supabase/setup.sql has been run.",
  "Bu savol haqida xabaringiz allaqachon adminga yuborilgan": "You have already reported this question to the admin",
  Foydalanuvchi: "User",
  "Natija juda tez yuborildi. Birozdan keyin qayta urining.": "The result was sent too quickly. Try again in a moment.",
  "Avval hisobga kiring": "Sign in first",
  "Faqat admin uchun": "Admins only",
  "O'z hisobingizni bu yerdan o'chira olmaysiz": "You can't delete your own account here",
  "Noma'lum xato": "Unknown error",
  "Supabase'da kerakli jadval yoki funksiya topilmadi. supabase/setup.sql faylini (yangilash uchun — 002_features.sql va 003_sinflar_va_oyinlar.sql) SQL Editor'da ishga tushiring.":
    "A required table or function wasn't found in Supabase. Run supabase/setup.sql (to update: 002_features.sql and 003_sinflar_va_oyinlar.sql) in the SQL Editor.",
  "Bazada kerakli ustun yo'q. supabase/ papkasidagi 002–006 SQL fayllarini SQL Editor'da ishga tushiring.":
    "A required column is missing in the database. Run the SQL files 002–006 from the supabase/ folder in the SQL Editor.",
  "Supabase ruxsatlari sozlanmagan. supabase/setup.sql faylining oxirgi versiyasini SQL Editor'da qayta ishga tushiring.":
    "Supabase permissions aren't set up. Run the latest supabase/setup.sql again in the SQL Editor.",
  "Bu amal uchun ruxsat yo'q": "You don't have permission for this action",
  "Bunday yozuv allaqachon mavjud": "This record already exists",
  "Bog'liq yozuv topilmadi (u o'chirilgan bo'lishi mumkin)": "A related record wasn't found (it may have been deleted)",
  "Ma'lumot talablarga mos emas": "The data doesn't meet the requirements",
  "Server bilan bog'lanib bo'lmadi. Internetni tekshiring.": "Couldn't reach the server. Check your internet connection.",
  "Email yoki parol noto'g'ri": "Incorrect email or password",
  "Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing.": "Your email isn't confirmed yet. Open the link in your inbox.",
  "Parol juda oddiy. Uzunroq va murakkabroq parol tanlang.": "The password is too simple. Choose a longer, more complex one.",
  "Bu email manzilini qabul qilib bo'lmadi": "This email address can't be accepted",
  "Ro'yxatdan o'tish vaqtincha yopilgan": "Sign-up is temporarily closed",
  "Juda ko'p xat yuborildi. Birozdan keyin qayta urining.": "Too many emails have been sent. Try again later.",
  "Juda ko'p urinish. Birozdan keyin qayta urining.": "Too many attempts. Try again later.",
  "Hisob yaratib bo'lmadi: login band bo'lishi yoki Supabase sozlanmagan bo'lishi mumkin (setup.sql).":
    "Couldn't create the account: the login may be taken or Supabase may not be set up (setup.sql).",
  "O'chirib bo'lmadi: yozuv topilmadi yoki ruxsat yo'q": "Couldn't delete: the record wasn't found or you don't have permission",
};
