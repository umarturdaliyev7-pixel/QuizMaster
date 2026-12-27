/** Ruscha: test, natija, bellashuv va ular bilan bog'liq oynalar */
import { ruCount, ruPlural } from "../plural.js";

const questions = ruCount("вопрос", "вопроса", "вопросов");
const points = ruCount("балл", "балла", "баллов");
/** "5 секунд" — vinitelniy kelishik: "за 1 секунду", "добавить 2 секунды" */
const secondsAcc = (n) => `${n} ${ruPlural(n, "секунду", "секунды", "секунд")}`;

export default {
  // Test sahnasi
  "Testdan chiqish": "Выйти из теста",
  "Aralash savollar": "Смешанные вопросы",
  "Savol {n}": "Вопрос {n}",
  "{done} ta savol yakunlandi, jami {total} ta": "Пройдено вопросов: {done} из {total}",
  "Ikki xato variantni olib tashlash (bir marta)": "Убрать два неверных варианта (один раз)",
  "Vaqtga {n} soniya qo'shish (bir marta)": (v) => `Добавить ${secondsAcc(v.n)} (один раз)`,
  "+{n} s": "+{n} с",
  "Ovozni o'chirish": "Выключить звук",
  "Ovozni yoqish": "Включить звук",
  "Sizni chaqirgan do'stingizning natijasi": "Результат друга, который бросил вам вызов",
  "{n} ketma-ket": "{n} подряд",
  "{n} ta savol, har biriga {sec} soniya": (v) => `${questions(v)}, ${v.sec} с на каждый`,
  "Hoziroq boshlash": "Начать сразу",
  "To'g'ri! +{n} ball": (v) => `Верно! +${points(v)}`,
  "Vaqt tugadi. To'g'ri javob yashil rangda.": "Время вышло. Правильный ответ выделен зелёным.",
  "Noto'g'ri. To'g'ri javob yashil rangda.": "Неверно. Правильный ответ выделен зелёным.",
  "Tezlik +{n}": "Скорость +{n}",
  "Streak +{n}": "Серия +{n}",
  "Javob berish uchun 1–4 yoki A–D tugmalarini bosing": "Для ответа нажимайте клавиши 1–4 или A–D",
  "Testdan chiqasizmi?": "Выйти из теста?",
  "Bu testdagi natija saqlanmaydi va reytingga qo'shilmaydi.": "Результат этого теста не сохранится и не попадёт в рейтинг.",
  "Ha, chiqish": "Да, выйти",
  "Davom etish": "Продолжить",
  "Javobni tanlang": "Выберите ответ",
  "Qolgan vaqt: {n} soniya": "Осталось времени: {n} с",

  // Tasdiqlash oynasi
  Tasdiqlash: "Подтвердить",
  "Bekor qilish": "Отмена",

  // Savoldagi xato haqida xabar
  "Sababni qisqacha yozing": "Кратко опишите причину",
  "Rahmat!": "Спасибо!",
  "Xabaringiz adminga yuborildi. Savol tekshirilib, kerak bo'lsa tuzatiladi.":
    "Сообщение отправлено администратору. Вопрос проверят и при необходимости исправят.",
  Yopish: "Закрыть",
  "Savolda xato bormi?": "Есть ошибка в вопросе?",
  "Nima noto'g'ri?": "Что не так?",
  Izoh: "Комментарий",
  "(ixtiyoriy)": "(необязательно)",
  "Masalan: to'g'ri javob B emas, C bo'lishi kerak": "Например: правильный ответ не B, а C",
  "Adminga yuborish": "Отправить администратору",

  // Natija
  "Siz yutdingiz!": "Вы победили!",
  "{name} yutdi": "Победа: {name}",
  "Durrang!": "Ничья!",
  Siz: "Вы",
  "Bellashuv natijasi": "Итог состязания",
  "Ikkalangiz ham aynan bir xil savollarga javob berdingiz.": "Вы оба отвечали на одни и те же вопросы.",
  "ball, {correct}/{total} to'g'ri": "баллы, верно {correct}/{total}",
  'QuizMaster: "{name}" testida {correct}/{total} to\'g\'ri javob, {score} ball ({percent}%).': (v) =>
    `QuizMaster: тест «${v.name}» — верно ${v.correct} из ${v.total}, ${ruCount("балл", "балла", "баллов", "score")(v)} (${v.percent}%).`,
  "QuizMaster natijam": "Мой результат в QuizMaster",
  "Natija nusxalandi": "Результат скопирован",
  "Nusxalab bo'lmadi": "Не удалось скопировать",
  'QuizMaster\'da "{name}" testida {score} ball to\'pladim. Shu savollarda meni yengib ko\'r!': (v) =>
    `Мой результат в тесте «${v.name}» на QuizMaster — ${ruCount("балл", "балла", "баллов", "score")(v)}. Сможешь обыграть меня на тех же вопросах?`,
  "QuizMaster bellashuvi": "Вызов в QuizMaster",
  "Havola nusxalandi": "Ссылка скопирована",
  "Havolani o'zingiz nusxalang": "Скопируйте ссылку вручную",
  "Jami ball": "Всего баллов",
  "Xato javob": "Неверно",
  "Natija: {n} foiz": "Результат: {n}%",
  "{name}, {level} daraja": "{name}, {level} уровень",
  aralash: "смешанный",
  "Mashq natijasi reytingga qo'shilmaydi.": "Результат тренировки не идёт в рейтинг.",
  "Do'stni chaqirish": "Бросить вызов другу",
  Ulashish: "Поделиться",
  "Bellashuv havolasi:": "Ссылка на состязание:",
  "Natija reytingga saqlanmoqda…": "Результат сохраняется в рейтинг…",
  "Natija reytingga saqlanmadi: {error}": "Результат не сохранён в рейтинге: {error}",
  "Qayta saqlash": "Сохранить снова",
  "Xatolar ustida ishlang": "Поработайте над ошибками",
  "Sizda {n} ta xato javob berilgan savol bor. To'g'ri javob bersangiz, ro'yxatdan chiqadi.": (v) =>
    `У вас ${questions(v)} с неверным ответом. Ответите правильно — вопрос уйдёт из списка.`,
  "Savollar tahlili": "Разбор вопросов",
  "Qaysi savollar ko'rinsin": "Какие вопросы показать",
  "Hammasi ({n})": "Все ({n})",
  "Xatolar ({n})": "Ошибки ({n})",
  "To'g'ri": "Верно",
  "Vaqt tugagan": "Время вышло",
  Xato: "Неверно",
  "Sizning javobingiz:": "Ваш ответ:",
  "vaqt tugadi": "время вышло",
  "To'g'ri javob:": "Правильный ответ:",
  "Savol izohi": "Пояснение к вопросу",
  "{n} soniyada javob berildi": (v) => `Ответ за ${secondsAcc(v.n)}`,
  "Xato bormi?": "Есть ошибка?",

  // Bellashuv
  "O'zim test tanlayman": "Выбрать тест самому",
  "Havola ishlamayapti": "Ссылка не работает",
  "Bellashuv havolasi buzilgan yoki to'liq nusxalanmagan. Do'stingizdan havolani qayta yuborishini so'rang.":
    "Ссылка на состязание повреждена или скопирована не полностью. Попросите друга отправить её ещё раз.",
  "Bu fan endi yo'q": "Этого предмета больше нет",
  "Do'stingiz ishlagan fan o'chirilgan. Boshqa fandan test tanlab, unga o'zingiz bellashuv yuboring.":
    "Предмет, по которому проходил тест ваш друг, удалён. Выберите тест по другому предмету и отправьте вызов сами.",
  "Bellashuvga chaqiruv": "Вызов на состязание",
  "{name} sizni chaqirdi": "{name} бросает вам вызов",
  "{name} natijasi": "Результат: {name}",
  "ball, {correct}/{total} to'g'ri javob": "баллы, правильных ответов: {correct} из {total}",
  "{level} daraja": "{level} уровень",
  "Aralash daraja": "Смешанный уровень",
  "har biriga {n} soniya": "{n} с на вопрос",
  "Bellashuvni boshlash": "Принять вызов",
  "Siz ham aynan shu savollarni oling. Ko'proq ball to'plagan g'olib bo'ladi, natijangiz reytingga ham qo'shiladi.":
    "Вы получите те же самые вопросы. Побеждает тот, кто наберёт больше баллов, а ваш результат попадёт и в рейтинг.",
  "Do'stingiz test ishlagandan keyin bu fandagi savollar o'zgargan. Savollaringiz uning savollaridan biroz farq qilishi mumkin.":
    "После того как ваш друг прошёл тест, вопросы по этому предмету изменились. Ваши вопросы могут немного отличаться.",
};
