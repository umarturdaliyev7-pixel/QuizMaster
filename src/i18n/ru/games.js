/** Ruscha: o'yinlar (ro'yxat, qoidalar, o'yin sahnalari, natija) */
import { ruCount, ruPlural } from "../plural.js";

const points = ruCount("балл", "балла", "баллов");
const seconds = ruCount("секунда", "секунды", "секунд");

export default {
  // O'yinlar ro'yxati (services/games.js)
  "Tezkor hisob": "Быстрый счёт",
  "60 soniyada iloji boricha ko'p misol yeching. Har 5 ta to'g'ri javobdan keyin misollar qiyinlashadi.":
    "Решите как можно больше примеров за 60 секунд. После каждых 5 правильных ответов примеры усложняются.",
  "Misolning javobini 4 ta variantdan tanlang (klaviaturada 1–4).": "Выберите ответ из 4 вариантов (на клавиатуре 1–4).",
  "To'g'ri javob: 10 × daraja ball. Har 5 ta ketma-ket to'g'ri javobga +25 bonus.":
    "Правильный ответ: 10 × уровень баллов. За каждые 5 правильных ответов подряд +25 бонуса.",
  "Xato javob seriyani uzadi, vaqt esa kamaymaydi: o'yin roppa-rosa 60 soniya davom etadi.":
    "Неверный ответ прерывает серию, но время не отнимает: игра длится ровно 60 секунд.",
  "Oxirida 60 soniyada nechta to'g'ri javob berganingiz ko'rsatiladi.": "В конце вы увидите, сколько правильных ответов дали за 60 секунд.",
  "Rost yoki yolg'on": "Правда или ложь",
  "Savol va javob ko'rsatiladi — javob to'g'rimi? 10, 15 yoki 20 ta savolga tez va aniq qaror qiling.":
    "Показаны вопрос и ответ — верен ли ответ? Быстро и точно решите 10, 15 или 20 вопросов.",
  "Savollar sonini tanlang: 10, 15 yoki 20. Har savolga 6 soniyadan vaqt beriladi.":
    "Выберите число вопросов: 10, 15 или 20. На каждый вопрос даётся 6 секунд.",
  "Javob to'g'ri bo'lsa «Rost», noto'g'ri bo'lsa «Yolg'on»ni bosing (klaviaturada ← va →).":
    "Если ответ верный, нажмите «Правда», если нет — «Ложь» (на клавиатуре ← и →).",
  "To'g'ri qaror: 10 ball. Har 5 ta ketma-ket to'g'ri qarorga +20 bonus.":
    "Верное решение: 10 баллов. За каждые 5 верных решений подряд +20 бонуса.",
  "Xato qaror vaqtdan 3 soniya oladi. Hammasiga javob bersangiz, qolgan har soniya uchun +1 ball.":
    "Ошибочное решение отнимает 3 секунды. Если ответите на все вопросы, каждая оставшаяся секунда даёт +1 балл.",
  "Juftini top": "Найди пару",
  "Kartalarni ochib, mos juftlarni toping: davlat — poytaxt, element — belgisi, so'z — tarjimasi.":
    "Открывайте карты и находите пары: страна — столица, элемент — символ, слово — перевод.",
  "Bir yurishda ikkita karta ochiladi. Mos kelsa — ochiq qoladi.": "За ход открываются две карты. Если они совпали, то остаются открытыми.",
  "6 ta juftning hammasini toping. Yurish va vaqt qancha kam bo'lsa, ball shuncha ko'p.":
    "Найдите все 6 пар. Чем меньше ходов и времени, тем больше баллов.",
  "Eng yuqori ball — 1000.": "Максимум — 1000 баллов.",
  "O'yinlar reytingi hali yoqilmagan (admin 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak).":
    "Рейтинг игр ещё не включён (администратору нужно запустить 003_sinflar_va_oyinlar.sql).",

  // Juftini top: to'plamlar (games/gameData.js)
  "Davlat va poytaxt": "Страна и столица",
  "Element va belgisi": "Элемент и символ",
  "So'z va tarjimasi": "Слово и перевод",
  "Asar va muallif": "Произведение и автор",
  "Karra jadvali": "Таблица умножения",

  // Umumiy qismlar (games/GameParts.jsx)
  "O'yindan chiqish": "Выйти из игры",
  "Qolgan vaqt": "Оставшееся время",
  "{n} soniya qoldi": "Осталось секунд: {n}",
  "−{n} s": "−{n} с",

  // O'yin sahifasi
  "Bunday o'yin yo'q": "Такой игры нет",
  "O'yinlar ro'yxatidan birini tanlang.": "Выберите игру из списка.",
  "O'yinlar ro'yxati": "Список игр",
  "Natija saqlanmoqda…": "Результат сохраняется…",
  "Natija saqlandi va reytingga qo'shildi.": "Результат сохранён и добавлен в рейтинг.",
  "0 ball saqlanmaydi. Yana urinib ko'ring!": "Результат 0 баллов не сохраняется. Попробуйте ещё раз!",
  "Natija saqlanmadi: {error}": "Результат не сохранён: {error}",
  "{grade}-sinf savollari": "Вопросы для {grade} класса",
  "Tayyorlaning: {n} soniya": (v) => `Приготовьтесь: ${seconds(v)}`,
  ball: "баллы",
  "Birinchi rekordingiz!": "Ваш первый рекорд!",
  "Yangi rekord!": "Новый рекорд!",
  "Rekordingiz: {n}": "Ваш рекорд: {n}",
  "Yana o'ynash": "Играть ещё",
  "O'yinlar va reyting": "Игры и рейтинг",
  "Rekord yuklanmoqda…": "Рекорд загружается…",
  "Hali o'ynamagansiz": "Вы ещё не играли",
  Qoidalar: "Правила",
  "Qaysi savollar bilan o'ynaysiz?": "С какими вопросами играем?",
  "O'ynash uchun kamida {min} ta savol kerak, hozir {n} ta.": (v) =>
    `Для игры нужно минимум ${v.min} ${ruPlural(v.min, "вопрос", "вопроса", "вопросов")}, сейчас ${v.n}.`,
  "{n} ta savoldan tasodifiy tartibda.": (v) => `Из ${v.n} ${ruPlural(v.n, "вопроса", "вопросов", "вопросов")}, в случайном порядке.`,
  "Har savolga {sec} soniya, jami {total} soniya.": (v) =>
    `На каждый вопрос ${v.sec} ${ruPlural(v.sec, "секунда", "секунды", "секунд")}, всего ${v.total} ${ruPlural(v.total, "секунда", "секунды", "секунд")}.`,
  "Kartalar to'plami": "Набор карт",
  Tasodifiy: "Случайный",
  "O'yinni boshlash": "Начать игру",

  // O'yinlar sahifasi
  "Reyting yuklanmoqda": "Рейтинг загружается",
  "O'yinlar reytingi hali yoqilmagan. O'ynashingiz mumkin, lekin natijalar saqlanmaydi: admin Supabase'da 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak.":
    "Рейтинг игр ещё не включён. Играть можно, но результаты не сохраняются: администратору нужно запустить 003_sinflar_va_oyinlar.sql в Supabase.",
  "Reytingni yuklab bo'lmadi. Internetni tekshirib, sahifani yangilang.": "Не удалось загрузить рейтинг. Проверьте интернет и обновите страницу.",
  "Bu o'yinda hali natija yo'q": "В этой игре пока нет результатов",
  "Birinchi bo'lib o'ynang va reytingni boshlang.": "Сыграйте — и откройте рейтинг этой игры.",
  "Qisqa o'yinlar: tez hisoblang, to'g'ri javobni taniy oling va xotirangizni sinang. Eng yaxshi natijangiz reytingga tushadi.":
    "Короткие игры: считайте быстро, узнавайте правильный ответ и тренируйте память. Лучший результат попадает в рейтинг.",
  "O'yinlar reytingi": "Рейтинг игр",
  "Har bir ishtirokchining eng yaxshi natijasi, top 10.": "Лучший результат каждого участника, топ-10.",
  "O'yin": "Игра",

  // Tezkor hisob
  "Xato javoblar": "Неверные ответы",
  "Erishilgan daraja": "Достигнутый уровень",
  "Eng uzun seriya": "Самая длинная серия",
  "To'g'ri! +{n} ball. Endi {level}-daraja": (v) => `Верно! +${points(v)}. Теперь уровень ${v.level}`,
  "Xato: {expr} = {answer}": "Ошибка: {expr} = {answer}",
  "{sec} soniyada {n} ta to'g'ri javob": (v) =>
    `${v.n} ${ruPlural(v.n, "правильный ответ", "правильных ответа", "правильных ответов")} за ${v.sec} ${ruPlural(v.sec, "секунду", "секунды", "секунд")}`,
  "Misol {n}": "Пример {n}",
  "Javob berish uchun 1–4 tugmalarini bosing": "Для ответа нажимайте клавиши 1–4",

  // Rost yoki yolg'on
  "To'g'ri qarorlar": "Верные решения",
  "Xato qarorlar": "Ошибочные решения",
  Aniqlik: "Точность",
  "Vaqt bonusi": "Бонус за время",
  "Savol {i} / {n}": "Вопрос {i} / {n}",
  "To'g'ri! +{n} va seriya uchun +{bonus}": "Верно! +{n} и +{bonus} за серию",
  "Xato: bu javob to'g'ri edi. −3 soniya": "Ошибка: этот ответ был верным. −3 секунды",
  "Xato. To'g'ri javob: {answer}. −3 soniya": "Ошибка. Правильный ответ: {answer}. −3 секунды",
  "{n} to'g'ri": "{n} верно",
  "Ko'rsatilgan javob": "Показанный ответ",
  Rost: "Правда",
  "Yolg'on": "Ложь",
  "← yoki 1 — Rost, → yoki 2 — Yolg'on": "← или 1 — Правда, → или 2 — Ложь",

  // Juftini top
  "Ochildi: {text}": "Открыта: {text}",
  "Juft topildi: {a} — {b}. {n} / {total}": "Пара найдена: {a} — {b}. {n} из {total}",
  "To'plam": "Набор",
  Yurishlar: "Ходы",
  Vaqt: "Время",
  "{n} soniya": seconds,
  "Mos emas: {a} va {b}": "Не пара: {a} и {b}",
  "{n} / {total} juft": "{n} из {total} пар",
  "{n} yurish": ruCount("ход", "хода", "ходов"),
  Kartalar: "Карты",
  "Yopiq karta {n}": "Закрытая карта {n}",
  "{text}, topilgan": "{text}, найдена",
  "{text}, ochiq": "{text}, открыта",
  "Barakalla! Hamma juftlar topildi.": "Отлично! Все пары найдены.",
  "Ikki kartani oching. Mos juftlar ochiq qoladi.": "Откройте две карты. Совпавшие пары остаются открытыми.",
};
