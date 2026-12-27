/** Ruscha: kirish, ro'yxatdan o'tish, parol, tekshiruv va server xatolari */
export default {
  // Kirish
  "Email yoki login va parolni kiriting": "Введите email или логин и пароль",
  "Email yoki login": "Email или логин",
  "Email yoki login noto'g'ri": "Неверный email или логин",
  "Login yoki parol noto'g'ri. Oddiy hisobga email bilan kiriladi.": "Неверный логин или пароль. В обычный аккаунт входят по email.",
  "Hisobga kirish": "Вход в аккаунт",
  "Testni boshlashdan oldin hisobingizga kiring.": "Войдите в аккаунт, чтобы начать тест.",
  "QuizMaster'dan foydalanish uchun hisobingizga kiring yoki yangi hisob oching.":
    "Войдите в аккаунт или создайте новый, чтобы пользоваться QuizMaster.",
  Email: "Email",
  Parol: "Пароль",
  "Parolni unutdingizmi?": "Забыли пароль?",
  "Kirish va testni boshlash": "Войти и начать тест",
  "Hisobingiz yo'qmi?": "Нет аккаунта?",
  "Ro'yxatdan o'ting": "Зарегистрируйтесь",
  "Parolni yashirish": "Скрыть пароль",
  "Parolni ko'rsatish": "Показать пароль",

  // Ro'yxatdan o'tish
  Zaif: "Слабый",
  "O'rtacha": "Средний",
  Yaxshi: "Хороший",
  Kuchli: "Надёжный",
  "Pochtangizni tekshiring": "Проверьте почту",
  "{email} manziliga tasdiqlash havolasi yuborildi. Havolani bosing, keyin shu yerdan hisobingizga kiring.":
    "На адрес {email} отправлена ссылка для подтверждения. Перейдите по ней, а затем войдите в аккаунт здесь.",
  "Xat kelmasa, «Spam» papkasini ham ko'ring.": "Если письма нет, проверьте папку «Спам».",
  "Kirish sahifasiga o'tish": "Перейти ко входу",
  "Hisob yaratish": "Создание аккаунта",
  "Testni boshlash uchun hisob yarating. Natijalaringiz reytingda saqlanadi.":
    "Создайте аккаунт, чтобы начать тест. Ваши результаты сохранятся в рейтинге.",
  "Natijalaringiz, darajangiz va XP ballaringiz hisobingizda saqlanadi.":
    "Ваши результаты, уровень и баллы XP сохраняются в аккаунте.",
  Ismingiz: "Ваше имя",
  "Masalan: Aziz": "Например: Азиз",
  "Reytingda shu ism ko'rinadi": "Это имя будет видно в рейтинге",
  Login: "Логин",
  "Lotin harflari, raqamlar va _ belgisi": "Латинские буквы, цифры и знак _",
  "Kirish uchun ishlatiladi": "Используется для входа",
  "Kamida {n} ta belgi": (v) => `Не менее ${v.n} символов`,
  "Parolni takrorlang": "Повторите пароль",
  "Hisobingiz bormi?": "Уже есть аккаунт?",
  "Ro'yxatdan o'tib, maxfiylik siyosati bilan tanishganingizni tasdiqlaysiz.":
    "Регистрируясь, вы подтверждаете, что ознакомились с политикой конфиденциальности.",

  // Parolni tiklash
  "Agar {email} bilan hisob ochilgan bo'lsa, unga parolni tiklash havolasi yuborildi. Xat bir necha daqiqada keladi; ko'rinmasa, «Spam» papkasini ham tekshiring.":
    "Если аккаунт с адресом {email} существует, на него отправлена ссылка для восстановления пароля. Письмо придёт в течение нескольких минут; если его нет, проверьте папку «Спам».",
  "Kirish sahifasiga qaytish": "Вернуться ко входу",
  "Hisobingiz emailini kiriting. Unga yangi parol o'rnatish havolasini yuboramiz.":
    "Введите email аккаунта — мы отправим на него ссылку для установки нового пароля.",
  "Havola yuborish": "Отправить ссылку",
  "Parolingiz esingizga tushdimi?": "Вспомнили пароль?",
  "Yangi havola so'rash": "Запросить новую ссылку",
  "Kirish sahifasi": "Страница входа",
  "Parol yangilandi": "Пароль обновлён",
  "Endi yangi parolingiz bilan kirasiz. Hisobingiz shu qurilmada ochiq.":
    "Теперь входите с новым паролем. На этом устройстве вы уже вошли в аккаунт.",
  "Saytga o'tish": "Перейти на сайт",
  "Havola eskirgan": "Ссылка устарела",
  "Parolni tiklash havolasi bir marta va qisqa vaqt ishlaydi. Yangi havola so'rang va eng oxirgi xatdagi havolani bosing.":
    "Ссылка для восстановления пароля действует один раз и недолго. Запросите новую и откройте ссылку из самого последнего письма.",
  "Havola kerak": "Нужна ссылка",
  "Bu sahifa emailingizga kelgan parolni tiklash havolasi orqali ochiladi. Havolani hali olmagan bo'lsangiz, uni so'rang.":
    "Эта страница открывается по ссылке для восстановления пароля из письма. Если вы ещё не получили ссылку, запросите её.",
  "Kamida {n} ta belgidan iborat yangi parol o'ylab toping.": (v) => `Придумайте новый пароль не короче ${v.n} символов.`,
  "Parolni saqlash": "Сохранить пароль",

  // Tekshiruv (utils/auth.js va QuizContext)
  "Ism kamida 2 ta harfdan iborat bo'lsin": "Имя должно содержать не менее 2 букв",
  "Ism 20 ta harfdan oshmasin": "Имя должно быть не длиннее 20 букв",
  "Emailingizni kiriting": "Введите email",
  "Email manzili noto'g'ri. Masalan: aziz@gmail.com": "Неверный адрес email. Пример: aziz@gmail.com",
  "Login 3–20 ta lotin harfi, raqam yoki _ belgisidan iborat bo'lsin": "Логин: 3–20 латинских букв, цифр или знаков _",
  "Parol kamida {n} ta belgidan iborat bo'lsin": (v) => `Пароль должен содержать не менее ${v.n} символов`,
  "Parollar bir xil emas": "Пароли не совпадают",
  "Joriy parolni kiriting": "Введите текущий пароль",
  "Yangi parol kamida {n} ta belgidan iborat bo'lsin": (v) => `Новый пароль должен содержать не менее ${v.n} символов`,
  "Yangi parol eskisidan farq qilsin": "Новый пароль должен отличаться от старого",
  "Bu login band. Boshqasini tanlang": "Этот логин занят. Выберите другой",
  "Bu email bilan hisob allaqachon bor": "Аккаунт с этим email уже существует",
  "Joriy parol noto'g'ri": "Неверный текущий пароль",
  "Havola eskirgan. Parolni tiklashni qaytadan so'rang.": "Ссылка устарела. Запросите восстановление пароля ещё раз.",
  "Profilingiz topilmadi. supabase/setup.sql ishga tushirilganini tekshiring.":
    "Профиль не найден. Проверьте, что supabase/setup.sql выполнен.",
  "Bu savol haqida xabaringiz allaqachon adminga yuborilgan": "Вы уже сообщили администратору об этом вопросе",

  // Server xatolari (services/db.js)
  Foydalanuvchi: "Пользователь",
  "Natija juda tez yuborildi. Birozdan keyin qayta urining.": "Результат отправлен слишком быстро. Попробуйте чуть позже.",
  "Avval hisobga kiring": "Сначала войдите в аккаунт",
  "Faqat admin uchun": "Только для администратора",
  "O'z hisobingizni bu yerdan o'chira olmaysiz": "Свой аккаунт отсюда удалить нельзя",
  "Noma'lum xato": "Неизвестная ошибка",
  "Supabase'da kerakli jadval yoki funksiya topilmadi. supabase/setup.sql faylini (yangilash uchun — 002_features.sql va 003_sinflar_va_oyinlar.sql) SQL Editor'da ishga tushiring.":
    "В Supabase не найдена нужная таблица или функция. Выполните supabase/setup.sql (для обновления — 002_features.sql и 003_sinflar_va_oyinlar.sql) в SQL Editor.",
  "Bazada kerakli ustun yo'q. supabase/ papkasidagi 002–006 SQL fayllarini SQL Editor'da ishga tushiring.":
    "В базе нет нужного столбца. Выполните SQL-файлы 002–006 из папки supabase/ в SQL Editor.",
  "Supabase ruxsatlari sozlanmagan. supabase/setup.sql faylining oxirgi versiyasini SQL Editor'da qayta ishga tushiring.":
    "Права доступа Supabase не настроены. Заново выполните последнюю версию supabase/setup.sql в SQL Editor.",
  "Bu amal uchun ruxsat yo'q": "Нет прав на это действие",
  "Bunday yozuv allaqachon mavjud": "Такая запись уже существует",
  "Bog'liq yozuv topilmadi (u o'chirilgan bo'lishi mumkin)": "Связанная запись не найдена (возможно, она удалена)",
  "Ma'lumot talablarga mos emas": "Данные не соответствуют требованиям",
  "Server bilan bog'lanib bo'lmadi. Internetni tekshiring.": "Не удалось связаться с сервером. Проверьте интернет.",
  "Email yoki parol noto'g'ri": "Неверный email или пароль",
  "Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing.": "Email ещё не подтверждён. Перейдите по ссылке из письма.",
  "Parol juda oddiy. Uzunroq va murakkabroq parol tanlang.": "Пароль слишком простой. Выберите более длинный и сложный.",
  "Bu email manzilini qabul qilib bo'lmadi": "Этот адрес email не принят",
  "Ro'yxatdan o'tish vaqtincha yopilgan": "Регистрация временно закрыта",
  "Juda ko'p xat yuborildi. Birozdan keyin qayta urining.": "Отправлено слишком много писем. Попробуйте чуть позже.",
  "Juda ko'p urinish. Birozdan keyin qayta urining.": "Слишком много попыток. Попробуйте чуть позже.",
  "Hisob yaratib bo'lmadi: login band bo'lishi yoki Supabase sozlanmagan bo'lishi mumkin (setup.sql).":
    "Не удалось создать аккаунт: логин может быть занят или Supabase не настроен (setup.sql).",
  "O'chirib bo'lmadi: yozuv topilmadi yoki ruxsat yo'q": "Не удалось удалить: запись не найдена или нет прав",
};
