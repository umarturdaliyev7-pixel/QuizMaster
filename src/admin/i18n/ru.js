/**
 * Admin panelning ruscha tarjimalari (inglizchasi — en.js). Faqat admin bo'limi yuklanganda qo'shiladi
 * (AdminApp.jsx: addTranslations("ru", ru)), shuning uchun saytning asosiy faylini og'irlashtirmaydi.
 * Kalit — o'zbekcha matn. Yetishmayotganini `npm run check:i18n` ko'rsatadi.
 */
import { ruCount, ruPlural } from "../../i18n/plural.js";

const questions = ruCount("вопрос", "вопроса", "вопросов");

export default {
  // Kirish va umumiy qism
  "Admin navigatsiya": "Навигация админки",
  "Admin paroli": "Пароль администратора",
  "Admin sifatida kirish": "Войти как администратор",
  "Bu hisobda admin huquqi yo'q": "У этой учётной записи нет прав администратора",
  "Bu sahifa faqat administratorlar uchun.": "Эта страница только для администраторов.",
  "Login va parolni kiriting": "Введите логин и пароль",
  "Login yoki parol noto'g'ri": "Неверный логин или пароль",
  "Boshqaruv paneli": "Панель управления",
  "Saytni ochish": "Открыть сайт",
  admin: "админ",

  // Umumiy tugma va so'zlar
  Amallar: "Действия",
  Daraja: "Уровень",
  Foiz: "Процент",
  Holat: "Статус",
  Jami: "Всего",
  "O'chirish": "Удалить",
  Qidirish: "Поиск",
  "Qo'shish": "Добавить",
  Saqlash: "Сохранить",
  Savol: "Вопрос",
  Tahrirlash: "Изменить",
  Tozalash: "Очистить",
  "Qayta yuklash": "Перезагрузить",
  "Qayta ochish": "Открыть снова",

  // Bosh sahifa (Dashboard)
  "Umumiy ko'rinish": "Обзор",
  "QuizMaster'dagi asosiy ko'rsatkichlar": "Основные показатели QuizMaster",
  "{n} ta fanda, ruschasi: {ru}, inglizchasi: {en}": (v) =>
    `В ${v.n} ${ruPlural(v.n, "предмете", "предметах", "предметах")}, на русском: ${v.ru}, на английском: ${v.en}`,
  "Bugun +{n}": "Сегодня +{n}",
  "Bugun yangi yo'q": "Сегодня новых нет",
  "Bugun: {n}": "Сегодня: {n}",
  "Test topshirildi": "Пройдено тестов",
  "{q} savol, {n} test": (v) => `${ruCount("вопрос", "вопроса", "вопросов", "q")(v)}, ${ruCount("тест", "теста", "тестов")(v)}`,
  "Barcha testlar bo'yicha": "По всем тестам",
  "Oxirgi natijalar": "Последние результаты",
  "Hali hech kim test topshirmagan.": "Пока никто не прошёл тест.",
  "{n} ta ochiq shikoyat": (v) => `${v.n} ${ruPlural(v.n, "открытая жалоба", "открытые жалобы", "открытых жалоб")}`,
  "{n} ta ochiq shikoyat bor — ko'rib chiqing": (v) =>
    `${v.n} ${ruPlural(v.n, "открытая жалоба", "открытые жалобы", "открытых жалоб")} — просмотрите`,
  "Yangi imkoniyatlar (savol izohlari, shikoyatlar, jonli reyting) uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.":
    "Для новых функций (пояснения к вопросам, жалобы, живой рейтинг) один раз запустите файл {file} в Supabase SQL Editor.",
  "5–11-sinf testlari (664 ta savol, 10 ta yangi fan) va o'yinlar reytingi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.":
    "Для тестов 5–11 классов (664 вопроса, 10 новых предметов) и рейтинга игр один раз запустите файл {file} в Supabase SQL Editor.",
  "Savollar va fanlarning ruscha tarjimasi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.":
    "Для русского перевода вопросов и предметов один раз запустите файл {file} в Supabase SQL Editor.",
  "Savollar va fanlarning inglizcha tarjimasi uchun Supabase SQL Editor'da {file} faylini bir marta ishga tushiring.":
    "Для английского перевода вопросов и предметов один раз запустите файл {file} в Supabase SQL Editor.",
  "Bazada {n} ta savol bor, tarjimasi bor: ruscha {ru} ta, inglizcha {en} ta": (v) =>
    `В базе ${questions(v)}, с переводом: на русский ${v.ru}, на английский ${v.en}`,

  // Fanlar
  "Fanlar ro'yxati": "Список предметов",
  "Yangi fan": "Новый предмет",
  "Fanni tahrirlash": "Изменить предмет",
  "Nomi (o'zbekcha)": "Название (на узбекском)",
  "Nomi (ruscha)": "Название (на русском)",
  "Nomi (inglizcha)": "Название (на английском)",
  "Fan nomi": "Название предмета",
  "Tavsif (o'zbekcha)": "Описание (на узбекском)",
  "Tavsif (ruscha)": "Описание (на русском)",
  "Tavsif (inglizcha)": "Описание (на английском)",
  "Qisqa tavsif": "Краткое описание",
  "Tavsif yo'q": "Нет описания",
  Ikonka: "Иконка",
  Rang: "Цвет",
  "Masalan: Biologiya": "Например: Биология",
  "Masalan: Hujayra, o'simliklar va hayvonlar": "Например: Клетка, растения и животные",
  "Tarjima bo'lmasa, o'sha tilda ham o'zbekcha nom ko'rinadi.": "Если перевода нет, на этом языке будет показано узбекское название.",
  "Ruscha nomi yo'q: {n} ta.": "Без русского названия: {n}.",
  "Inglizcha nomi yo'q: {n} ta.": "Без английского названия: {n}.",
  "Fan nomi kamida 2 ta harfdan iborat bo'lsin": "Название предмета — не короче 2 букв",
  "Fan nomi {n} ta harfdan oshmasin": "Название предмета — не длиннее {n} символов",
  "Tavsif {n} ta belgidan oshmasin": "Описание — не длиннее {n} символов",
  "Ruscha nom kamida 2 ta harfdan iborat bo'lsin": "Русское название — не короче 2 букв",
  "Ruscha nom {n} ta harfdan oshmasin": "Русское название — не длиннее {n} символов",
  "Ruscha tavsif {n} ta belgidan oshmasin": "Русское описание — не длиннее {n} символов",
  "Ruscha tavsif uchun ruscha nomni ham yozing": "Для русского описания укажите и русское название",
  "Inglizcha nom kamida 2 ta harfdan iborat bo'lsin": "Английское название — не короче 2 букв",
  "Inglizcha nom {n} ta harfdan oshmasin": "Английское название — не длиннее {n} символов",
  "Inglizcha tavsif {n} ta belgidan oshmasin": "Английское описание — не длиннее {n} символов",
  "Inglizcha tavsif uchun inglizcha nomni ham yozing": "Для английского описания укажите и английское название",
  "Fan qo'shildi": "Предмет добавлен",
  "Fan saqlandi": "Предмет сохранён",
  "Fan o'chirildi": "Предмет удалён",
  "Fanni o'chirasizmi?": "Удалить предмет?",
  '"{name}" fani va undagi {n} ta savol butunlay o\'chiriladi. Natijalar reytingda qoladi.': (v) =>
    `Предмет «${v.name}» и ${questions(v)} в нём будут удалены навсегда. Результаты останутся в рейтинге.`,
  "{name} fanini tahrirlash": "Изменить предмет «{name}»",
  "{name} fanini o'chirish": "Удалить предмет «{name}»",
  "Hali fan yo'q. Chapdagi forma orqali birinchi fanni qo'shing.": "Предметов пока нет. Добавьте первый через форму слева.",
  '{n} ta fan. Foydalanuvchilar fanni "Fanlar" sahifasida tanlaydi.': (v) =>
    `${ruCount("предмет", "предмета", "предметов")(v)}. Пользователи выбирают предмет на странице «Предметы».`,
  "Saqlab bo'lmadi: fan topilmadi yoki ruxsat yo'q": "Не удалось сохранить: предмет не найден или нет доступа",

  // Savollar
  Savollar: "Вопросы",
  "Savollar ro'yxati": "Список вопросов",
  "Yangi savol": "Новый вопрос",
  "Savolni tahrirlash": "Изменить вопрос",
  "Savol matni (o'zbekcha)": "Текст вопроса (на узбекском)",
  "Savol matni (ruscha)": "Текст вопроса (на русском)",
  "Savol matni (inglizcha)": "Текст вопроса (на английском)",
  "Masalan: 9 × 6 nechaga teng?": "Например: Сколько будет 9 × 6?",
  "Variantlar — to'g'risini doiracha bilan belgilang": "Варианты — отметьте правильный кружком",
  "Variantlar (ruscha)": "Варианты (на русском)",
  "Variantlar (inglizcha)": "Варианты (на английском)",
  "{letter} variant": "Вариант {letter}",
  "{letter} variant (ruscha)": "Вариант {letter} (на русском)",
  "{letter} variant (inglizcha)": "Вариант {letter} (на английском)",
  "{letter} variant to'g'ri javob": "Вариант {letter} — правильный ответ",
  "to'g'ri javob": "правильный ответ",
  "Izoh (ixtiyoriy) — natija sahifasida ko'rinadi": "Пояснение (необязательно) — видно на странице результата",
  "Izoh (ruscha, ixtiyoriy)": "Пояснение (на русском, необязательно)",
  "Izoh (inglizcha, ixtiyoriy)": "Пояснение (на английском, необязательно)",
  "Nega aynan shu javob to'g'ri? Qisqa tushuntirish": "Почему верен именно этот ответ? Коротко объясните",
  "Ruscha tarjima": "Русский перевод",
  "Inglizcha tarjima": "Английский перевод",
  "Ixtiyoriy. Variantlar o'zbekchasi bilan bir xil tartibda: to'g'ri javob harfi hamma tillarda bir xil.":
    "Необязательно. Варианты идут в том же порядке, что и на узбекском: буква правильного ответа во всех языках одна.",
  Qiyinlik: "Сложность",
  "Fanni tanlang": "Выберите предмет",
  "Avval fan qo'shing": "Сначала добавьте предмет",
  "Fanlar bo'limiga o'tish": "Перейти к предметам",
  "Savollar fanlarga bog'lanadi. Hozircha birorta ham fan yo'q.": "Вопросы привязаны к предметам. Пока нет ни одного предмета.",
  "Barcha fanlar": "Все предметы",
  "Barcha darajalar": "Все уровни",
  "Barcha sinflar": "Все классы",
  Sinfsiz: "Без класса",
  "Umumiy (sinfsiz)": "Без класса",
  Tarjima: "Перевод",
  "Tarjima: hammasi": "Перевод: все",
  "Ruscha tarjimasi bor": "Есть русский перевод",
  "Ruschasi yo'q": "Без русского",
  "Inglizcha tarjimasi bor": "Есть английский перевод",
  "Inglizchasi yo'q": "Без английского",
  Tarjimasiz: "Без перевода",
  "Savol matni bo'yicha qidirish": "Поиск по тексту вопроса",
  "Topildi: {n} ta": "Найдено: {n}",
  "Topildi: {n} ta, ko'rsatilmoqda: {shown} ta": "Найдено: {n}, показано: {shown}",
  "Yana {n} ta ko'rsatish": "Показать ещё {n}",
  "Bu filtr bo'yicha savol topilmadi. Filtrni o'zgartiring yoki yangi savol qo'shing.":
    "По этому фильтру вопросов нет. Измените фильтр или добавьте новый вопрос.",
  "Savol qo'shildi": "Вопрос добавлен",
  "Savol saqlandi": "Вопрос сохранён",
  "Savol o'chirildi": "Вопрос удалён",
  "Savolni o'chirasizmi?": "Удалить вопрос?",
  "Bu savol bazadan butunlay o'chiriladi.": "Этот вопрос будет навсегда удалён из базы.",
  "Saqlab bo'lmadi: savol topilmadi yoki ruxsat yo'q": "Не удалось сохранить: вопрос не найден или нет доступа",

  // Savol tekshiruvi (questionRules.js)
  "Savol matni kamida 5 ta belgidan iborat bo'lsin": "Текст вопроса — не короче 5 символов",
  "Barcha 4 ta variantni to'ldiring": "Заполните все 4 варианта",
  "Variantlar bir-biridan farq qilishi kerak": "Варианты должны отличаться друг от друга",
  "To'g'ri javob: A, B, C yoki D": "Правильный ответ: A, B, C или D",
  "Qiyinlik: oson, o'rta yoki qiyin": "Сложность: лёгкий, средний или сложный",
  "Sinf 5 dan 11 gacha bo'lsin (yoki bo'sh qoldiring)": "Класс — от 5 до 11 (или оставьте пустым)",
  "Izoh {n} ta belgidan oshmasin": "Пояснение — не длиннее {n} символов",
  "Ruscha savol matni kamida 5 ta belgidan iborat bo'lsin": "Русский текст вопроса — не короче 5 символов",
  "Ruscha tarjimada ham 4 ta variantni to'ldiring": "В русском переводе тоже заполните 4 варианта",
  "Ruscha variantlar ham bir-biridan farq qilishi kerak": "Русские варианты тоже должны отличаться друг от друга",
  "Ruscha izoh {n} ta belgidan oshmasin": "Русское пояснение — не длиннее {n} символов",
  "Inglizcha savol matni kamida 5 ta belgidan iborat bo'lsin": "Английский текст вопроса — не короче 5 символов",
  "Inglizcha tarjimada ham 4 ta variantni to'ldiring": "В английском переводе тоже заполните 4 варианта",
  "Inglizcha variantlar ham bir-biridan farq qilishi kerak": "Английские варианты тоже должны отличаться друг от друга",
  "Inglizcha izoh {n} ta belgidan oshmasin": "Английское пояснение — не длиннее {n} символов",
  '"{name}" degan fan topilmadi': "Предмет «{name}» не найден",
  "JSON fayl savollar massividan iborat bo'lishi kerak": "JSON-файл должен содержать массив вопросов",

  // Import va eksport
  "Import va eksport (CSV, JSON)": "Импорт и экспорт (CSV, JSON)",
  "Ko'p savolni Excel yoki Google Sheets'da tayyorlab, bir yo'la qo'shing. Ustunlar: fan, daraja, savol, A, B, C, D, javob, izoh, sinf (izoh va sinf — ixtiyoriy).":
    "Подготовьте много вопросов в Excel или Google Sheets и добавьте их за раз. Столбцы: fan, daraja, savol, A, B, C, D, javob, izoh, sinf (izoh и sinf — необязательны).",
  "Ruscha tarjima uchun: savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru (ixtiyoriy; to'ldirilsa, savol va 4 variant hammasi bo'lsin).":
    "Для русского перевода: savol_ru, A_ru, B_ru, C_ru, D_ru, izoh_ru (необязательно; если заполняете — нужны вопрос и все 4 варианта).",
  "Inglizcha tarjima uchun: savol_en, A_en, B_en, C_en, D_en, izoh_en (xuddi shunday).":
    "Для английского перевода: savol_en, A_en, B_en, C_en, D_en, izoh_en (так же).",
  "Fan — id yoki nomi, daraja — oson / o'rta / qiyin, javob — A–D. Bazada bor savollar takror qo'shilmaydi.":
    "fan — id или название предмета, daraja — oson / o'rta / qiyin (или лёгкий / средний / сложный), javob — A–D. Вопросы, которые уже есть в базе, повторно не добавляются.",
  "Fayl tanlash": "Выбрать файл",
  "Namuna fayl": "Файл-образец",
  "Barcha savollar ({n})": "Все вопросы ({n})",
  "Fayl juda katta: 2 MB dan oshmasin": "Файл слишком большой: не более 2 МБ",
  "Faylda savol topilmadi": "В файле нет вопросов",
  "JSON fayl noto'g'ri tuzilgan": "JSON-файл составлен неверно",
  "Qo'shishga tayyor:": "Готово к добавлению:",
  "Takroriy (o'tkaziladi):": "Повторы (пропускаются):",
  "Xato:": "Ошибки:",
  "{line}-qator: {message}": "Строка {line}: {message}",
  "…yana {n} ta xato": (v) => `…и ещё ${ruCount("ошибка", "ошибки", "ошибок")(v)}`,
  "{n} ta savolni qo'shish": (v) => `Добавить ${questions(v)}`,
  "{n} ta savol qo'shildi": (v) => `${ruPlural(v.n, "Добавлен", "Добавлено", "Добавлено")} ${questions(v)}`,
  "{n} ta savol qo'shildi, keyin xato chiqdi: {error}": (v) =>
    `${ruPlural(v.n, "Добавлен", "Добавлено", "Добавлено")} ${questions(v)}, затем возникла ошибка: ${v.error}`,

  // Natijalar
  Natijalar: "Результаты",
  "Jami {n} ta natija": (v) => `Всего ${ruCount("результат", "результата", "результатов")(v)}`,
  Ishtirokchi: "Участник",
  "O'rtacha vaqt (s)": "Среднее время (с)",
  "Hammasini tozalash": "Очистить всё",
  "Natijani o'chirish": "Удалить результат",
  "Bu fan bo'yicha natija yo'q.": "По этому предмету результатов нет.",
  "Natijani o'chirasizmi?": "Удалить результат?",
  "Bu natija reytingdan va foydalanuvchi tarixidan o'chiriladi.": "Результат будет удалён из рейтинга и истории пользователя.",
  "Barcha natijalarni tozalaysizmi?": "Очистить все результаты?",
  "Reyting butunlay bo'shatiladi. Foydalanuvchi hisoblari o'chmaydi.": "Рейтинг будет полностью очищен. Учётные записи пользователей не удаляются.",

  // O'yin natijalari
  "O'yin natijalari": "Результаты игр",
  "O'yinlar reytingi hali yoqilmagan": "Рейтинг игр ещё не включён",
  "O'yin natijalarini yuklab bo'lmadi": "Не удалось загрузить результаты игр",
  "Supabase Dashboard → SQL Editor'da supabase/003_sinflar_va_oyinlar.sql faylini ishga tushiring, keyin sahifani yangilang.":
    "Выполните файл supabase/003_sinflar_va_oyinlar.sql в Supabase Dashboard → SQL Editor, затем обновите страницу.",
  "O'yinlar bo'yicha": "По играм",
  "{n} ta natija, {p} ta o'yinchi": (v) =>
    `${ruCount("результат", "результата", "результатов")(v)}, ${ruCount("игрок", "игрока", "игроков", "p")(v)}`,
  "Eng yuqori ball": "Лучший результат",
  "Ism yoki login bo'yicha qidirish": "Поиск по имени или логину",
  "Barcha o'yinlar": "Все игры",
  "Shu o'yinni tozalash": "Очистить эту игру",
  "Hali hech kim o'yin o'ynamagan.": "Пока никто не играл.",
  "Bu filtr bo'yicha natija yo'q.": "По этому фильтру результатов нет.",
  "Yana ko'rsatish ({n} ta qoldi)": (v) => `Показать ещё (осталось ${v.n})`,
  "Bu natija o'yin reytingidan o'chiriladi.": "Результат будет удалён из рейтинга игры.",
  "Barcha o'yin natijalarini tozalaysizmi?": "Очистить все результаты игр?",
  '"{name}" natijalarini tozalaysizmi?': "Очистить результаты «{name}»?",
  "{n} ta natija o'chiriladi. Foydalanuvchi hisoblari o'chmaydi.": (v) =>
    `${ruPlural(v.n, "Будет удалён", "Будут удалены", "Будет удалено")} ${ruCount("результат", "результата", "результатов")(v)}. Учётные записи пользователей не удаляются.`,

  // Foydalanuvchilar
  Foydalanuvchilar: "Пользователи",
  "Jami {n} ta hisob": (v) => `Всего ${ruCount("учётная запись", "учётные записи", "учётных записей")(v)}`,
  "Ism, login yoki email": "Имя, логин или email",
  "Foydalanuvchini qidirish": "Поиск пользователя",
  "Ro'yxatdan o'tgan": "Зарегистрирован",
  "Oxirgi test": "Последний тест",
  "Test topshirmagan": "Тестов не проходил",
  "Hali hech kim ro'yxatdan o'tmagan.": "Пока никто не зарегистрировался.",
  "Bu so'rov bo'yicha foydalanuvchi topilmadi.": "По этому запросу пользователей не найдено.",
  "{name} hisobini o'chirish": "Удалить учётную запись {name}",
  "{name} hisobini o'chirib bo'lmadi: {error}": "Не удалось удалить учётную запись {name}: {error}",
  "{name} (@{username}) hisobi, uning barcha natijalari va xatolar ro'yxati serverdan butunlay o'chiriladi.":
    "Учётная запись {name} (@{username}), все её результаты и список ошибок будут навсегда удалены с сервера.",

  // Shikoyatlar
  Shikoyatlar: "Жалобы",
  "Foydalanuvchilar savollarda topgan xatolar": "Ошибки в вопросах, найденные пользователями",
  Ochiq: "Открыто",
  "Hal qilingan": "Решено",
  "Hal qilindi": "Отметить решённой",
  "Shikoyatlar bo'limi hali yoqilmagan": "Раздел жалоб ещё не включён",
  "Shikoyatlarni yuklab bo'lmadi": "Не удалось загрузить жалобы",
  "Supabase Dashboard → SQL Editor'da supabase/002_features.sql faylini ishga tushiring, keyin sahifani yangilang.":
    "Запустите файл supabase/002_features.sql в Supabase Dashboard → SQL Editor, затем обновите страницу.",
  "Ochiq shikoyat yo'q. Hammasi joyida.": "Открытых жалоб нет. Всё в порядке.",
  "Bu bo'limda shikoyat yo'q.": "В этом разделе жалоб нет.",
  "Savol o'chirilgan": "Вопрос удалён",
  "Shikoyatni o'chirasizmi?": "Удалить жалобу?",
  "Shikoyat ro'yxatdan butunlay o'chiriladi. Savolning o'ziga tegilmaydi.": "Жалоба будет удалена из списка навсегда. Сам вопрос не изменится.",
  "Saqlab bo'lmadi: shikoyat topilmadi yoki ruxsat yo'q": "Не удалось сохранить: жалоба не найдена или нет доступа",

  // Sozlamalar
  "Login: {login}. O'zgartirish uchun joriy parolni kiriting.": "Логин: {login}. Для изменения введите текущий пароль.",
  "Boshqa foydalanuvchini admin qilish uchun Supabase SQL Editor'da bajaring:":
    "Чтобы сделать другого пользователя администратором, выполните в Supabase SQL Editor:",
  "Ulangan:": "Подключено:",
  // Olimpiada
  "Olimpiada savoli bo'lsa, olimpiada ustuniga «ha» yozing.": "Для олимпиадного вопроса напишите «ha» в столбце olimpiada.",
  "Olimpiada savoli": "Олимпиадный вопрос",
  "Faqat Olimpiada bo'limida chiqadi, oddiy testlarga qo'shilmaydi": "Показывается только в разделе «Олимпиада», в обычные тесты не попадает",
  "Olimpiada savollari": "Олимпиадные вопросы",
};
