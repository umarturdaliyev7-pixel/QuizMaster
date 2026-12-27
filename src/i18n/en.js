/**
 * Inglizcha lug'at (sayt). Kalit — o'zbekcha matn, qiymat — inglizcha tarjima
 * (yoki ko'plik shakllari uchun funksiya). Admin panel lug'ati: src/admin/i18n/en.js.
 */
import auth from "./en/auth.js";
import common from "./en/common.js";
import games from "./en/games.js";
import pages from "./en/pages.js";
import quiz from "./en/quiz.js";

export default { ...common, ...auth, ...pages, ...quiz, ...games };
