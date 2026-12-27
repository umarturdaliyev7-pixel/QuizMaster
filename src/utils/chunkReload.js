/**
 * Sayt yangilangandan keyingi yuklash xatolari.
 *
 * Har yangi build'da fayl bo'laklarining nomi o'zgaradi. Eski sahifa ochiq qolgan bo'lsa va u
 * endi yo'q bo'lakni (masalan, o'yinlar sahifasini) so'rasa, yuklash xatosi chiqadi. Bunday
 * holatda sahifani bir marta yangilash kifoya; yana takrorlansa — xabar ko'rsatiladi
 * (internet yo'q yoki server ishlamayapti), cheksiz qayta yuklash bo'lmaydi.
 */
const RELOAD_KEY = "qm_chunk_reload";
/** Shu vaqt ichida ikkinchi marta avtomatik yangilanmaydi (ms) */
const RELOAD_WINDOW = 30_000;

const CHUNK_ERROR = /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i;

/** Fayl bo'lagini yuklash xatosimi */
export const isChunkError = (error) => CHUNK_ERROR.test(String(error?.message ?? error ?? ""));

/** sessionStorage (ba'zi brauzerlarda unga murojaat qilishning o'zi xato beradi) */
function sessionStore() {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** Hozir avtomatik yangilash mumkinmi (faqat o'qiydi, hech narsa o'zgartirmaydi) */
export function canReloadOnce(storage = sessionStore(), now = Date.now()) {
  try {
    return Boolean(storage) && now - Number(storage.getItem(RELOAD_KEY) ?? 0) >= RELOAD_WINDOW;
  } catch {
    return false;
  }
}

/**
 * Sahifani bir marta yangilash.
 * Qachon yangilanganini eslab qolib bo'lmasa (xotira yopiq), umuman yangilanmaydi:
 * aks holda sahifa cheksiz qayta yuklanishi mumkin edi. Unda xato ekrani chiqadi.
 * @returns {boolean} true — yangilanmoqda; false — yaqinda yangilangan edi yoki eslab bo'lmaydi
 */
export function reloadOnce(storage = sessionStore(), now = Date.now(), reload = () => window.location.reload()) {
  if (!canReloadOnce(storage, now)) return false;
  try {
    storage.setItem(RELOAD_KEY, String(now));
  } catch {
    return false;
  }
  reload();
  return true;
}
