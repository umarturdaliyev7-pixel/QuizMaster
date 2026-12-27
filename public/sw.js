/*
 * QuizMaster service worker.
 *
 * Vazifasi: ilovani telefon/kompyuterga o'rnatish mumkin bo'lsin va sayt tez ochilsin.
 *  - Sahifalar: avval tarmoqdan (doim yangi versiya), internet bo'lmasa — saqlangan nusxa.
 *  - /assets/ fayllari: nomida xesh bor, o'zgarmaydi — avval keshdan.
 *  - Ikonkalar, manifest: keshdan tez beriladi, fonda yangilanadi.
 *  - Supabase va boshqa saytlarga so'rovlar keshlanmaydi (ma'lumotlar doim serverdan).
 *
 * Yangi versiya chiqarilganda VERSION ni o'zgartirish shart emas: sahifalar tarmoqdan olinadi,
 * eski /assets/ fayllari esa keyingi faollashtirishda tozalanadi.
 */
const VERSION = "qm-v1";
const SHELL_CACHE = `${VERSION}-shell`;
const ASSET_CACHE = `${VERSION}-assets`;
const SHELL_FILES = ["/", "/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Javobni keshga yozish (faqat muvaffaqiyatli javoblar) */
function remember(cacheName, request, response) {
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase, shriftlar va h.k. — to'g'ridan-to'g'ri

  // Sahifalar (SPA: har qanday manzil index.html ni qaytaradi)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const isHtml = (response.headers.get("content-type") ?? "").includes("text/html");
          return isHtml ? remember(SHELL_CACHE, "/", response) : response;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  // Vite yig'gan fayllar (nomida xesh bor).
  // Sayt yangilangandan keyin eski fayl serverda yo'q bo'lsa, hosting uning o'rniga index.html qaytarishi mumkin —
  // uni fayl nomi bilan keshga yozmaymiz (aks holda sahifa yangilanganda ham buzuq nusxa berilardi).
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((r) => ((r.headers.get("content-type") ?? "").includes("text/html") ? r : remember(ASSET_CACHE, request, r))),
      ),
    );
    return;
  }

  // Qolgan statik fayllar: keshdan tez, fonda yangilash
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((r) => remember(SHELL_CACHE, request, r))
        .catch(() => cached);
      return cached ?? network;
    }),
  );
});
