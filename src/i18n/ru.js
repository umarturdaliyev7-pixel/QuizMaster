/**
 * Ruscha lug'at (sayt). Kalit — o'zbekcha matn, qiymat — ruscha tarjima
 * (yoki ko'plik shakllari uchun funksiya). Admin panel lug'ati: src/admin/i18n/ru.js.
 */
import auth from "./ru/auth.js";
import common from "./ru/common.js";
import games from "./ru/games.js";
import pages from "./ru/pages.js";
import quiz from "./ru/quiz.js";

export default { ...common, ...auth, ...pages, ...quiz, ...games };
