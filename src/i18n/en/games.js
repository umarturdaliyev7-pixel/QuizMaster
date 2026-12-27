/** Inglizcha: o'yinlar (ro'yxat, qoidalar, o'yin ekrani, natija va reyting) */
import { enCount } from "../plural.js";

const seconds = enCount("second", "seconds");

export default {
  // O'yinlar ro'yxati va qoidalar
  "Tezkor hisob": "Quick math",
  "60 soniyada iloji boricha ko'p misol yeching. Har 5 ta to'g'ri javobdan keyin misollar qiyinlashadi.":
    "Solve as many problems as you can in 60 seconds. They get harder after every 5 correct answers.",
  "Misolning javobini 4 ta variantdan tanlang (klaviaturada 1–4).": "Pick the answer from 4 options (keys 1–4).",
  "To'g'ri javob: 10 × daraja ball. Har 5 ta ketma-ket to'g'ri javobga +25 bonus.":
    "Correct answer: 10 × level points. +25 bonus for every 5 correct answers in a row.",
  "Xato javob seriyani uzadi, vaqt esa kamaymaydi: o'yin roppa-rosa 60 soniya davom etadi.":
    "A wrong answer breaks your streak but doesn't cost time: the game lasts exactly 60 seconds.",
  "Oxirida 60 soniyada nechta to'g'ri javob berganingiz ko'rsatiladi.": "At the end you'll see how many correct answers you gave in 60 seconds.",
  "Rost yoki yolg'on": "True or false",
  "Savol va javob ko'rsatiladi — javob to'g'rimi? 10, 15 yoki 20 ta savolga tez va aniq qaror qiling.":
    "You see a question and an answer — is the answer right? Decide quickly and accurately on 10, 15 or 20 questions.",
  "Savollar sonini tanlang: 10, 15 yoki 20. Har savolga 6 soniyadan vaqt beriladi.":
    "Choose the number of questions: 10, 15 or 20. You get 6 seconds per question.",
  "Javob to'g'ri bo'lsa «Rost», noto'g'ri bo'lsa «Yolg'on»ni bosing (klaviaturada ← va →).":
    "Press “True” if the answer is right and “False” if it's wrong (← and → on the keyboard).",
  "To'g'ri qaror: 10 ball. Har 5 ta ketma-ket to'g'ri qarorga +20 bonus.": "Correct decision: 10 points. +20 bonus for every 5 correct decisions in a row.",
  "Xato qaror vaqtdan 3 soniya oladi. Hammasiga javob bersangiz, qolgan har soniya uchun +1 ball.":
    "A wrong decision costs 3 seconds. Answer them all and get +1 point for every second left.",
  "Juftini top": "Find the pair",
  "Kartalarni ochib, mos juftlarni toping: davlat — poytaxt, element — belgisi, so'z — tarjimasi.":
    "Flip the cards and find matching pairs: country — capital, element — symbol, word — translation.",
  "Bir yurishda ikkita karta ochiladi. Mos kelsa — ochiq qoladi.": "Each move flips two cards. If they match, they stay open.",
  "6 ta juftning hammasini toping. Yurish va vaqt qancha kam bo'lsa, ball shuncha ko'p.":
    "Find all 6 pairs. The fewer moves and the less time, the more points.",
  "Eng yuqori ball — 1000.": "The maximum is 1000 points.",
  "O'yinlar reytingi hali yoqilmagan (admin 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak).":
    "The games leaderboard isn't enabled yet (the admin needs to run 003_sinflar_va_oyinlar.sql).",

  // Juftini top: to'plamlar
  "Davlat va poytaxt": "Country and capital",
  "Element va belgisi": "Element and symbol",
  "So'z va tarjimasi": "Word and translation",
  "Asar va muallif": "Work and author",
  "Karra jadvali": "Times table",

  // Umumiy qismlar
  "O'yindan chiqish": "Leave the game",
  "Qolgan vaqt": "Time left",
  "{n} soniya qoldi": (v) => `${seconds(v)} left`,
  "−{n} s": "−{n} s",
  "Bunday o'yin yo'q": "No such game",
  "O'yinlar ro'yxatidan birini tanlang.": "Choose one from the list of games.",
  "O'yinlar ro'yxati": "List of games",
  "Natija saqlanmoqda…": "Saving the result…",
  "Natija saqlandi va reytingga qo'shildi.": "The result was saved and added to the leaderboard.",
  "0 ball saqlanmaydi. Yana urinib ko'ring!": "A score of 0 isn't saved. Try again!",
  "Natija saqlanmadi: {error}": "The result wasn't saved: {error}",
  "{grade}-sinf savollari": "Grade {grade} questions",
  "Tayyorlaning: {n} soniya": (v) => `Get ready: ${seconds(v)}`,
  ball: "points",
  "Birinchi rekordingiz!": "Your first record!",
  "Yangi rekord!": "New record!",
  "Rekordingiz: {n}": "Your record: {n}",
  "Yana o'ynash": "Play again",
  "O'yinlar va reyting": "Games and leaderboard",
  "Rekord yuklanmoqda…": "Loading your record…",
  "Hali o'ynamagansiz": "You haven't played yet",
  Qoidalar: "Rules",
  "Qaysi savollar bilan o'ynaysiz?": "Which questions do you want to play with?",
  "O'ynash uchun kamida {min} ta savol kerak, hozir {n} ta.": (v) =>
    `You need at least ${enCount("question", "questions", "min")(v)} to play; there ${Number(v.n) === 1 ? "is" : "are"} ${v.n} now.`,
  "{n} ta savoldan tasodifiy tartibda.": (v) => `In random order from ${enCount("question", "questions")(v)}.`,
  "Har savolga {sec} soniya, jami {total} soniya.": (v) =>
    `${enCount("second", "seconds", "sec")(v)} per question, ${enCount("second", "seconds", "total")(v)} in total.`,
  "Kartalar to'plami": "Card set",
  Tasodifiy: "Random",
  "O'yinni boshlash": "Start the game",

  // Reyting
  "Reyting yuklanmoqda": "Loading the leaderboard",
  "O'yinlar reytingi hali yoqilmagan. O'ynashingiz mumkin, lekin natijalar saqlanmaydi: admin Supabase'da 003_sinflar_va_oyinlar.sql ni ishga tushirishi kerak.":
    "The games leaderboard isn't enabled yet. You can play, but results won't be saved: the admin needs to run 003_sinflar_va_oyinlar.sql in Supabase.",
  "Reytingni yuklab bo'lmadi. Internetni tekshirib, sahifani yangilang.": "Couldn't load the leaderboard. Check your connection and reload the page.",
  "Bu o'yinda hali natija yo'q": "No results in this game yet",
  "Birinchi bo'lib o'ynang va reytingni boshlang.": "Be the first to play and start the leaderboard.",
  "Qisqa o'yinlar: tez hisoblang, to'g'ri javobni taniy oling va xotirangizni sinang. Eng yaxshi natijangiz reytingga tushadi.":
    "Short games: count fast, spot the right answer and test your memory. Your best result goes on the leaderboard.",
  "O'yinlar reytingi": "Games leaderboard",
  "Har bir ishtirokchining eng yaxshi natijasi, top 10.": "Each player's best result, top 10.",
  "O'yin": "Game",

  // Tezkor hisob
  "Xato javoblar": "Wrong answers",
  "Erishilgan daraja": "Level reached",
  "Eng uzun seriya": "Longest streak",
  "To'g'ri! +{n} ball. Endi {level}-daraja": (v) => `Correct! +${enCount("point", "points")(v)}. Now level ${v.level}`,
  "Xato: {expr} = {answer}": "Wrong: {expr} = {answer}",
  "{sec} soniyada {n} ta to'g'ri javob": (v) => `${enCount("correct answer", "correct answers")(v)} in ${enCount("second", "seconds", "sec")(v)}`,
  "Misol {n}": "Problem {n}",
  "Javob berish uchun 1–4 tugmalarini bosing": "Press 1–4 to answer",

  // Rost yoki yolg'on
  "To'g'ri qarorlar": "Correct decisions",
  "Xato qarorlar": "Wrong decisions",
  Aniqlik: "Accuracy",
  "Vaqt bonusi": "Time bonus",
  "Savol {i} / {n}": "Question {i} / {n}",
  "To'g'ri! +{n} va seriya uchun +{bonus}": "Correct! +{n} and +{bonus} for the streak",
  "Xato: bu javob to'g'ri edi. −3 soniya": "Wrong: this answer was right. −3 seconds",
  "Xato. To'g'ri javob: {answer}. −3 soniya": "Wrong. Correct answer: {answer}. −3 seconds",
  "{n} to'g'ri": "{n} correct",
  "Ko'rsatilgan javob": "Shown answer",
  Rost: "True",
  "Yolg'on": "False",
  "← yoki 1 — Rost, → yoki 2 — Yolg'on": "← or 1 — True, → or 2 — False",

  // Juftini top
  "Ochildi: {text}": "Opened: {text}",
  "Juft topildi: {a} — {b}. {n} / {total}": "Pair found: {a} — {b}. {n} / {total}",
  "To'plam": "Set",
  Yurishlar: "Moves",
  Vaqt: "Time",
  "{n} soniya": seconds,
  "Mos emas: {a} va {b}": "No match: {a} and {b}",
  "{n} / {total} juft": "{n} / {total} pairs",
  "{n} yurish": enCount("move", "moves"),
  Kartalar: "Cards",
  "Yopiq karta {n}": "Face-down card {n}",
  "{text}, topilgan": "{text}, matched",
  "{text}, ochiq": "{text}, face up",
  "Barakalla! Hamma juftlar topildi.": "Well done! All pairs found.",
  "Ikki kartani oching. Mos juftlar ochiq qoladi.": "Flip two cards. Matching pairs stay open.",
};
