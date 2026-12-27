/**
 * Privacy — "Maxfiylik siyosati": qanday ma'lumotlar saqlanadi, kim ko'radi, qanday o'chiriladi.
 * Hisobga kirmasdan ham ochiladi. Matn ilovaning haqiqiy ishlashini tasvirlaydi.
 *
 * Matn uzun bo'lgani uchun har til o'z bloki bilan yozilgan (t() kalitlari o'rniga).
 */
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";

const CONTENT = {
  uz: {
    title: "Maxfiylik siyosati",
    lead: "QuizMaster qanday ma'lumotlarni saqlashi va ulardan qanday foydalanishi haqida qisqacha.",
    sections: [
      {
        title: "Qanday ma'lumotlar saqlanadi",
        items: [
          "Ro'yxatdan o'tishda: ismingiz, loginingiz va emailingiz.",
          "Parolingiz faqat shifrlangan (xeshlangan) holda saqlanadi — uni hech kim, jumladan admin ham ko'ra olmaydi.",
          "Test natijalari: fan, daraja, ball, to'g'ri javoblar soni, foiz va sana.",
          "Xato javob bergan savollaringiz ro'yxati (\"Xatolar ustida ishlash\" uchun).",
          "Savollardagi xatolar haqida yuborgan xabarlaringiz.",
        ],
      },
      {
        title: "Ma'lumotlar qayerda turadi",
        items: [
          "Hamma ma'lumotlar Supabase bulutli ma'lumotlar bazasida saqlanadi.",
          "Har bir jadvalda kirish qoidalari bor: masalan, xatolar ro'yxatingizni faqat siz ko'rasiz, natijani faqat o'zingiz nomingizdan qo'sha olasiz.",
        ],
      },
      {
        title: "Kim nimani ko'radi",
        items: [
          "Saytga kirgan boshqa ishtirokchilar: ismingiz, loginingiz va natijalaringiz (reyting va ommaviy profilda).",
          "Emailingizni faqat siz va sayt administratori ko'radi.",
          "Administrator savollar, natijalar va hisoblarni boshqaradi (masalan, qoidabuzar natijani o'chiradi).",
        ],
      },
      {
        title: "Brauzeringizda saqlanadigan narsalar",
        items: [
          "Kirish sessiyasi — har safar parol kiritmaslik uchun.",
          "Sayt tili, mavzu (yorug' yoki qorong'i), ovoz va testdagi savollar soni sozlamalari.",
          "Davom etayotgan test — sahifa yangilansa yo'qolib qolmasligi uchun.",
          "Reklama yoki kuzatuv (tracking) vositalari ishlatilmaydi.",
        ],
      },
      {
        title: "Ma'lumotlaringizni o'chirish",
        items: [
          "Profil → Sozlamalar → \"Hisobni o'chirish\": hisobingiz, natijalaringiz va xatolar ro'yxatingiz butunlay o'chiriladi.",
          "Ismingizni istalgan vaqtda Profil sahifasida o'zgartirishingiz mumkin.",
        ],
      },
    ],
    footerBefore: "Savollaringiz bo'lsa, sayt administratoriga murojaat qiling. O'yin qoidalari — ",
    helpLink: "Yordam",
    footerAfter: " sahifasida.",
  },

  ru: {
    title: "Политика конфиденциальности",
    lead: "Кратко о том, какие данные хранит QuizMaster и как он их использует.",
    sections: [
      {
        title: "Какие данные хранятся",
        items: [
          "При регистрации: ваше имя, логин и email.",
          "Пароль хранится только в зашифрованном (хешированном) виде — его не видит никто, включая администратора.",
          "Результаты тестов: предмет, уровень, баллы, число правильных ответов, процент и дата.",
          "Список вопросов, на которые вы ответили неверно (для «Работы над ошибками»).",
          "Ваши сообщения об ошибках в вопросах.",
        ],
      },
      {
        title: "Где находятся данные",
        items: [
          "Все данные хранятся в облачной базе данных Supabase.",
          "У каждой таблицы есть правила доступа: например, список ваших ошибок видите только вы, а результат можно добавить только от своего имени.",
        ],
      },
      {
        title: "Кто что видит",
        items: [
          "Другие участники, вошедшие на сайт: ваше имя, логин и результаты (в рейтинге и публичном профиле).",
          "Ваш email видите только вы и администратор сайта.",
          "Администратор управляет вопросами, результатами и аккаунтами (например, удаляет результат нарушителя).",
        ],
      },
      {
        title: "Что хранится в вашем браузере",
        items: [
          "Сессия входа — чтобы не вводить пароль каждый раз.",
          "Настройки: язык сайта, тема (светлая или тёмная), звук и число вопросов в тесте.",
          "Незавершённый тест — чтобы он не пропал при обновлении страницы.",
          "Реклама и средства отслеживания (трекинга) не используются.",
        ],
      },
      {
        title: "Удаление ваших данных",
        items: [
          "Профиль → Настройки → «Удалить аккаунт»: аккаунт, результаты и список ошибок удаляются полностью.",
          "Имя можно изменить в любое время на странице профиля.",
        ],
      },
    ],
    footerBefore: "Если есть вопросы, обратитесь к администратору сайта. Правила игры — на странице ",
    helpLink: "Помощь",
    footerAfter: ".",
  },

  en: {
    title: "Privacy policy",
    lead: "A short summary of what data QuizMaster stores and how it uses it.",
    sections: [
      {
        title: "What data is stored",
        items: [
          "When you sign up: your name, login and email.",
          "Your password is stored only in encrypted (hashed) form — nobody can see it, the admin included.",
          "Quiz results: subject, level, points, number of correct answers, percentage and date.",
          "The list of questions you answered wrong (for \"Review mistakes\").",
          "The messages you send about mistakes in questions.",
        ],
      },
      {
        title: "Where the data lives",
        items: [
          "All data is stored in the Supabase cloud database.",
          "Every table has access rules: for example, only you can see your mistakes list, and you can add results only under your own name.",
        ],
      },
      {
        title: "Who sees what",
        items: [
          "Other signed-in participants: your name, login and results (on the leaderboard and your public profile).",
          "Only you and the site administrator can see your email.",
          "The administrator manages questions, results and accounts (for example, removes a cheater's result).",
        ],
      },
      {
        title: "What is stored in your browser",
        items: [
          "Your sign-in session — so you don't have to enter your password every time.",
          "Settings: site language, theme (light or dark), sound and the number of questions per quiz.",
          "A quiz in progress — so it isn't lost if the page reloads.",
          "No advertising or tracking tools are used.",
        ],
      },
      {
        title: "Deleting your data",
        items: [
          "Profile → Settings → \"Delete account\": your account, results and mistakes list are deleted completely.",
          "You can change your name at any time on your profile page.",
        ],
      },
    ],
    footerBefore: "If you have questions, contact the site administrator. The game rules are on the ",
    helpLink: "Help",
    footerAfter: " page.",
  },
};

export default function Privacy() {
  const { lang } = useI18n();
  const c = CONTENT[lang] ?? CONTENT.uz;

  return (
    <article className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <h1 className="text-3xl font-black leading-[1.05] tracking-tight min-[420px]:text-4xl sm:text-5xl">{c.title}</h1>
      <p className="mt-3 max-w-xl font-semibold text-base-content/60">{c.lead}</p>

      {c.sections.map((s) => (
        <section key={s.title} className="mt-8">
          <h2 className="text-2xl font-black">{s.title}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-6 font-semibold text-base-content/75 marker:text-primary">
            {s.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-10 text-sm font-semibold text-base-content/60">
        {c.footerBefore}
        <Link to="/help" className="font-extrabold text-primary">
          {c.helpLink}
        </Link>
        {c.footerAfter}
      </p>
    </article>
  );
}
