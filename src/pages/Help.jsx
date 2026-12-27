/**
 * Help — "Yordam": qanday o'ynaladi, ball tizimi, rejimlar va ko'p beriladigan savollar.
 * Hisobga kirmasdan ham ochiladi.
 *
 * Matn uzun bo'lgani uchun har til o'z bloki bilan yozilgan (t() kalitlari o'rniga).
 */
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { LEVEL_XP, POINTS, QUESTION_TIME, QUIZ_LENGTH, QUIZ_LENGTHS } from "../utils/quizUtils";

const lengths = QUIZ_LENGTHS.join(", ");

const CONTENT = {
  uz: {
    title: "Yordam",
    lead: "QuizMaster qanday ishlashi, ball qanday hisoblanishi va ko'p beriladigan savollarga javoblar.",
    stepsTitle: "Qanday o'ynaladi",
    steps: [
      {
        title: "Fan va darajani tanlang",
        text: `Fanlar sahifasida sinfni (5–11-sinf yoki barcha savollar), qiyinlikni (Oson, O'rta, Qiyin) va savollar sonini (${lengths}) tanlang, keyin fan kartochkasini bosing. "Aralash test" barcha fanlardan savol beradi.`,
      },
      {
        title: `Har savolga ${QUESTION_TIME} soniya`,
        text: "To'rtta variantdan birini tanlang. Kompyuterda 1–4 yoki A–D tugmalari ham ishlaydi. Vaqt tugasa, javob xato hisoblanadi.",
      },
      {
        title: "Yordamchilardan foydalaning",
        text: "Har testda bir martadan: 50/50 ikkita xato variantni olib tashlaydi, +10 soniya esa vaqt qo'shadi.",
      },
      {
        title: "Natijani tahlil qiling",
        text: "Test oxirida har bir savol bo'yicha to'g'ri javob va izoh chiqadi. Xato javob bergan savollaringiz alohida mashq uchun saqlanadi.",
      },
    ],
    pointsTitle: "Ball qanday hisoblanadi",
    points: [
      ["To'g'ri javob", `+${POINTS.correct}`],
      ["Tez javob (qancha tez bo'lsa, shuncha ko'p)", `+${POINTS.maxSpeedBonus} gacha`],
      [`Har ${POINTS.streakEvery} ta ketma-ket to'g'ri javob`, `+${POINTS.streakBonus}`],
      ["Xato javob yoki vaqt tugashi", "0"],
    ],
    xpNote: `Barcha testlardagi ballaringiz yig'indisi — XP. Har ${LEVEL_XP} XP yangi darajani ochadi.`,
    modesTitle: "Rejimlar",
    modes: [
      { title: "Kunlik test", text: `Hamma uchun bir xil ${QUIZ_LENGTH} ta savol, har kuni yangilanadi. Bosh sahifadan boshlanadi.` },
      {
        title: "Xatolar ustida ishlash",
        text: "Faqat xato javob bergan savollaringiz. To'g'ri javob bersangiz, savol ro'yxatdan chiqadi. Natija reytingga qo'shilmaydi.",
      },
      {
        title: "Do'stni chaqirish",
        text: "Natija sahifasidagi tugma havola beradi. Do'stingiz aynan shu savollarni oladi va natijalaringiz solishtiriladi.",
      },
      {
        title: "Sinf testlari",
        text: "5–11-sinf maktab dasturi bo'yicha savollar: matematika, algebra, geometriya, ona tili, adabiyot, ingliz va rus tili, tarix, fizika, kimyo, biologiya, geografiya, informatika va huquq. Sinfni Fanlar sahifasida tanlang.",
      },
      {
        title: "Reyting",
        text: "Bugungi, haftalik va barcha vaqtdagi eng yaxshi natijalar. Sinf va fan bo'yicha saralash mumkin. Ishtirokchi ismini bossangiz, uning profili ochiladi.",
      },
      {
        title: "O'yinlar",
        text: "Tezkor hisob (60 soniyada misollar), Rost yoki yolg'on (javob to'g'rimi?) va Juftini top (xotira o'yini). Har o'yinning o'z reytingi bor: unda har bir ishtirokchining eng yaxshi natijasi turadi.",
      },
    ],
    faqTitle: "Ko'p beriladigan savollar",
    faq: [
      {
        q: "Saytni rus yoki ingliz tilida qanday ochaman?",
        a: "Yuqoridagi UZ | RU | EN tugmasidan RU yoki EN ni bosing. Menyular, savollar, izohlar va o'yinlar o'sha tilda chiqadi. Tanlangan til shu qurilmada eslab qolinadi.",
      },
      {
        q: "Natijam reytingda ko'rinmayapti",
        a: "Natija test tugashi bilan serverga yuboriladi. Internet uzilgan bo'lsa, natija sahifasida \"Qayta saqlash\" tugmasi chiqadi. \"Xatolar ustida ishlash\" natijalari reytingga atayin qo'shilmaydi.",
      },
      {
        q: "Parolimni unutdim",
        a: "Kirish sahifasida \"Parolni unutdingizmi?\" havolasini bosing va emailingizni kiriting. Xatdagi havola orqali yangi parol o'rnatasiz.",
      },
      {
        q: "Ilovani telefonga qanday o'rnataman?",
        a: "Android va kompyuterda: Profil → Sozlamalar → \"Ilovani o'rnatish\" tugmasi yoki brauzer menyusidagi \"Bosh ekranga qo'shish\". iPhone'da: Safari'da \"Ulashish\" tugmasini bosib, \"Bosh ekranga qo'shish\"ni tanlang.",
      },
      {
        q: "Savolda xato topdim",
        a: "Natija sahifasida o'sha savol yonidagi \"Xato bormi?\" tugmasini bosing va sababini tanlang. Xabar adminga boradi va savol tekshiriladi.",
      },
      {
        q: "Ismim yoki parolimni qanday o'zgartiraman?",
        a: "Profil sahifasining \"Sozlamalar\" bo'limida. Yangi ism reytingdagi barcha natijalaringizda ham ko'rinadi.",
      },
      {
        q: "Hisobimni o'chirsam nima bo'ladi?",
        a: "Hisobingiz, barcha natijalaringiz va xatolar ro'yxatingiz serverdan butunlay o'chiriladi. Buni ortga qaytarib bo'lmaydi.",
      },
      {
        q: "O'yin natijam saqlanmadi",
        a: "0 ballik natija saqlanmaydi. Bitta o'yindan natijani 5 soniyada bir martadan ko'p yuborib bo'lmaydi. Agar \"O'yinlar reytingi hali yoqilmagan\" degan xabar chiqsa, buni admin sozlashi kerak.",
      },
      { q: "Kunlik test qachon yangilanadi?", a: "Har kuni yarim tunda, qurilmangizdagi vaqt bo'yicha." },
    ],
    privacyBefore: "Shaxsiy ma'lumotlar qanday saqlanishi haqida — ",
    privacyLink: "Maxfiylik siyosati",
  },

  ru: {
    title: "Помощь",
    lead: "Как устроен QuizMaster, как начисляются баллы и ответы на частые вопросы.",
    stepsTitle: "Как играть",
    steps: [
      {
        title: "Выберите предмет и уровень",
        text: `На странице «Предметы» выберите класс (5–11 класс или все вопросы), сложность (лёгкий, средний, сложный) и число вопросов (${lengths}), затем нажмите на карточку предмета. «Смешанный тест» задаёт вопросы по всем предметам.`,
      },
      {
        title: `${QUESTION_TIME} секунд на вопрос`,
        text: "Выберите один из четырёх вариантов. На компьютере работают и клавиши 1–4 или A–D. Если время вышло, ответ засчитывается как неверный.",
      },
      {
        title: "Пользуйтесь подсказками",
        text: "По одному разу за тест: 50/50 убирает два неверных варианта, а +10 секунд добавляет время.",
      },
      {
        title: "Разберите результат",
        text: "В конце теста по каждому вопросу показываются правильный ответ и пояснение. Вопросы, где вы ошиблись, сохраняются для отдельной тренировки.",
      },
    ],
    pointsTitle: "Как начисляются баллы",
    points: [
      ["Правильный ответ", `+${POINTS.correct}`],
      ["Быстрый ответ (чем быстрее, тем больше)", `до +${POINTS.maxSpeedBonus}`],
      [`Каждые ${POINTS.streakEvery} правильных ответа подряд`, `+${POINTS.streakBonus}`],
      ["Неверный ответ или истёкшее время", "0"],
    ],
    xpNote: `Сумма баллов за все тесты — это XP. Каждые ${LEVEL_XP} XP открывают новый уровень.`,
    modesTitle: "Режимы",
    modes: [
      { title: "Тест дня", text: `${QUIZ_LENGTH} одинаковых для всех вопросов, обновляется каждый день. Запускается с главной страницы.` },
      {
        title: "Работа над ошибками",
        text: "Только вопросы, на которые вы ответили неверно. Ответите правильно — вопрос уйдёт из списка. Результат не идёт в рейтинг.",
      },
      {
        title: "Вызов другу",
        text: "Кнопка на странице результата даёт ссылку. Друг получит те же самые вопросы, и ваши результаты сравнятся.",
      },
      {
        title: "Тесты по классам",
        text: "Вопросы по школьной программе 5–11 классов: математика, алгебра, геометрия, родной язык, литература, английский и русский языки, история, физика, химия, биология, география, информатика и право. Класс выбирается на странице «Предметы».",
      },
      {
        title: "Рейтинг",
        text: "Лучшие результаты за сегодня, за неделю и за всё время. Можно отфильтровать по классу и предмету. Нажмите на имя участника, чтобы открыть его профиль.",
      },
      {
        title: "Игры",
        text: "Быстрый счёт (примеры за 60 секунд), Правда или ложь (верен ли ответ?) и Найди пару (игра на память). У каждой игры свой рейтинг: в нём лучший результат каждого участника.",
      },
    ],
    faqTitle: "Частые вопросы",
    faq: [
      {
        q: "Как переключить язык сайта?",
        a: "Нажмите UZ, RU или EN на переключателе UZ | RU | EN вверху страницы. Меню, вопросы, пояснения и игры появятся на выбранном языке. Он запоминается на этом устройстве.",
      },
      {
        q: "Мой результат не виден в рейтинге",
        a: "Результат отправляется на сервер сразу после теста. Если пропал интернет, на странице результата появится кнопка «Сохранить снова». Результаты «Работы над ошибками» в рейтинг не идут намеренно.",
      },
      {
        q: "Я забыл пароль",
        a: "На странице входа нажмите «Забыли пароль?» и введите email. По ссылке из письма вы установите новый пароль.",
      },
      {
        q: "Как установить приложение на телефон?",
        a: "На Android и компьютере: Профиль → Настройки → кнопка «Установить приложение» или пункт «Добавить на главный экран» в меню браузера. На iPhone: в Safari нажмите «Поделиться» и выберите «На экран «Домой»».",
      },
      {
        q: "Я нашёл ошибку в вопросе",
        a: "На странице результата нажмите «Есть ошибка?» рядом с этим вопросом и выберите причину. Сообщение получит администратор и проверит вопрос.",
      },
      {
        q: "Как сменить имя или пароль?",
        a: "В разделе «Настройки» на странице профиля. Новое имя появится и во всех ваших результатах в рейтинге.",
      },
      {
        q: "Что будет, если удалить аккаунт?",
        a: "Аккаунт, все результаты и список ошибок будут полностью удалены с сервера. Отменить это нельзя.",
      },
      {
        q: "Результат игры не сохранился",
        a: "Результат с 0 баллов не сохраняется. Отправлять результат одной игры можно не чаще раза в 5 секунд. Если появилось сообщение «Рейтинг игр ещё не включён», это должен настроить администратор.",
      },
      { q: "Когда обновляется тест дня?", a: "Каждый день в полночь по времени вашего устройства." },
    ],
    privacyBefore: "Как хранятся личные данные — ",
    privacyLink: "Политика конфиденциальности",
  },

  en: {
    title: "Help",
    lead: "How QuizMaster works, how points are counted, and answers to common questions.",
    stepsTitle: "How to play",
    steps: [
      {
        title: "Choose a subject and level",
        text: `On the Subjects page, choose a grade (grades 5–11 or all questions), a difficulty (Easy, Medium, Hard) and the number of questions (${lengths}), then tap a subject card. "Mixed quiz" asks questions from every subject.`,
      },
      {
        title: `${QUESTION_TIME} seconds per question`,
        text: "Pick one of the four options. On a computer, the 1–4 or A–D keys work too. If time runs out, the answer counts as wrong.",
      },
      {
        title: "Use the helpers",
        text: "Once per quiz each: 50/50 removes two wrong options, and +10 seconds adds time.",
      },
      {
        title: "Review your result",
        text: "At the end of the quiz you see the correct answer and an explanation for every question. Questions you got wrong are saved for separate practice.",
      },
    ],
    pointsTitle: "How points are counted",
    points: [
      ["Correct answer", `+${POINTS.correct}`],
      ["Fast answer (the faster, the more)", `up to +${POINTS.maxSpeedBonus}`],
      [`Every ${POINTS.streakEvery} correct answers in a row`, `+${POINTS.streakBonus}`],
      ["Wrong answer or time out", "0"],
    ],
    xpNote: `The sum of your points across all quizzes is your XP. Every ${LEVEL_XP} XP unlocks a new level.`,
    modesTitle: "Modes",
    modes: [
      { title: "Daily quiz", text: `The same ${QUIZ_LENGTH} questions for everyone, new every day. Start it from the home page.` },
      {
        title: "Review mistakes",
        text: "Only the questions you answered wrong. Answer one correctly and it leaves the list. These results don't go on the leaderboard.",
      },
      {
        title: "Challenge a friend",
        text: "The button on the results page gives you a link. Your friend gets exactly the same questions, and your results are compared.",
      },
      {
        title: "Grade tests",
        text: "Questions from the grade 5–11 school curriculum: math, algebra, geometry, Uzbek language, literature, English and Russian, history, physics, chemistry, biology, geography, computer science and law. Choose the grade on the Subjects page.",
      },
      {
        title: "Leaderboard",
        text: "The best results today, this week and of all time. You can filter by grade and subject. Tap a participant's name to open their profile.",
      },
      {
        title: "Games",
        text: "Quick math (sums in 60 seconds), True or false (is the answer right?) and Find the pair (a memory game). Each game has its own leaderboard showing every player's best result.",
      },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "How do I change the site language?",
        a: "Tap UZ, RU or EN on the UZ | RU | EN switch at the top. Menus, questions, explanations and games appear in that language. Your choice is remembered on this device.",
      },
      {
        q: "My result isn't on the leaderboard",
        a: "Your result is sent to the server as soon as the quiz ends. If the internet dropped, the results page shows a \"Save again\" button. \"Review mistakes\" results are kept off the leaderboard on purpose.",
      },
      {
        q: "I forgot my password",
        a: "On the sign-in page, tap \"Forgot your password?\" and enter your email. The link in the email lets you set a new password.",
      },
      {
        q: "How do I install the app on my phone?",
        a: "On Android and computers: Profile → Settings → the \"Install the app\" button, or \"Add to Home screen\" in the browser menu. On iPhone: in Safari, tap \"Share\" and choose \"Add to Home Screen\".",
      },
      {
        q: "I found a mistake in a question",
        a: "On the results page, tap \"Found a mistake?\" next to that question and choose the reason. The admin gets the message and checks the question.",
      },
      {
        q: "How do I change my name or password?",
        a: "In the \"Settings\" section of your profile page. Your new name also appears on all your leaderboard results.",
      },
      {
        q: "What happens if I delete my account?",
        a: "Your account, all your results and your mistakes list are deleted from the server for good. This can't be undone.",
      },
      {
        q: "My game result wasn't saved",
        a: "A result of 0 points isn't saved. You can't send a result for the same game more than once every 5 seconds. If you see \"The games leaderboard is not enabled yet\", the admin needs to set it up.",
      },
      { q: "When does the daily quiz change?", a: "Every day at midnight, by your device's clock." },
    ],
    privacyBefore: "How your personal data is stored — ",
    privacyLink: "Privacy policy",
  },
};

export default function Help() {
  const { lang } = useI18n();
  const c = CONTENT[lang] ?? CONTENT.uz;

  return (
    <article className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">{c.title}</h1>
      <p className="mt-3 max-w-xl font-semibold text-base-content/60">{c.lead}</p>

      <section className="mt-10">
        <h2 className="text-2xl font-black">{c.stepsTitle}</h2>
        <ol className="mt-4 space-y-3">
          {c.steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-[1.75rem] bg-base-100 p-5 ring-1 ring-base-300">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-black text-primary-content">
                {i + 1}
              </span>
              <div>
                <h3 className="font-extrabold">{s.title}</h3>
                <p className="mt-1 text-sm font-semibold text-base-content/70">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-black">{c.pointsTitle}</h2>
        <div className="mt-4 overflow-x-auto rounded-[1.75rem] bg-base-100 ring-1 ring-base-300">
          <table className="table">
            <tbody>
              {c.points.map(([label, value]) => (
                <tr key={label}>
                  <td className="font-bold">{label}</td>
                  <td className="whitespace-nowrap text-right font-black">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm font-semibold text-base-content/60">{c.xpNote}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-black">{c.modesTitle}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {c.modes.map((m) => (
            <li key={m.title} className="rounded-[1.75rem] bg-base-100 p-5 ring-1 ring-base-300">
              <h3 className="font-extrabold">{m.title}</h3>
              <p className="mt-1 text-sm font-semibold text-base-content/70">{m.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-black">{c.faqTitle}</h2>
        <div className="mt-4 space-y-2">
          {c.faq.map((f) => (
            <details key={f.q} className="collapse collapse-arrow rounded-[1.5rem] bg-base-100 ring-1 ring-base-300">
              <summary className="collapse-title font-extrabold">{f.q}</summary>
              <div className="collapse-content text-sm font-semibold text-base-content/70">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-10 text-sm font-semibold text-base-content/60">
        {c.privacyBefore}
        <Link to="/privacy" className="font-extrabold text-primary">
          {c.privacyLink}
        </Link>
        .
      </p>
    </article>
  );
}
