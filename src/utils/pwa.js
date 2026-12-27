/**
 * PWA: QuizMaster'ni ilova sifatida o'rnatish.
 *
 * Brauzer o'rnatish taklifini ("beforeinstallprompt") sahifa yuklanishi bilan yuboradi.
 * Shu modul main.jsx da eng boshida yuklanadi va taklifni ushlab qoladi;
 * foydalanuvchi "Ilovani o'rnatish" tugmasini bosganda ko'rsatiladi.
 */
import { useSyncExternalStore } from "react";

let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); // brauzerning o'z bannerini emas, bizning tugmani ko'rsatamiz
  deferredPrompt = e;
  notify();
});

window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  notify();
});

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Ilova allaqachon o'rnatilgan va o'rnatilgan oynada ochilganmi */
export const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

/** iPhone / iPad (Safari'da o'rnatish faqat "Ulashish → Bosh ekranga" orqali) */
export const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** O'rnatish oynasini ko'rsatish. @returns {Promise<"accepted"|"dismissed"|"unavailable">} */
export async function promptInstall() {
  if (!deferredPrompt) return "unavailable";
  const prompt = deferredPrompt;
  deferredPrompt = null; // taklifdan faqat bir marta foydalanish mumkin
  notify();
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  return outcome;
}

/** O'rnatish mumkinmi (brauzer taklif bergan bo'lsa — true) */
export function useInstallPrompt() {
  return useSyncExternalStore(
    subscribe,
    () => Boolean(deferredPrompt),
    () => false,
  );
}

/**
 * Ishlab chiqish serverida eski service worker'ni olib tashlash.
 * Shu manzilda (masalan, localhost:5180) avval production build ochilgan bo'lsa, uning service worker'i
 * qolib ketadi va ishlab chiqish serverining fayllarini eski keshdan berib qo'yadi. Sahifa bir marta yangilanadi.
 */
async function removeStaleServiceWorker() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  if (registrations.length === 0) return;
  await Promise.all(registrations.map((registration) => registration.unregister()));
  if ("caches" in window) {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("qm-")).map((key) => caches.delete(key)));
  }
  if (navigator.serviceWorker.controller && !sessionStorage.getItem("qm_sw_removed")) {
    sessionStorage.setItem("qm_sw_removed", "1");
    window.location.reload();
  }
}

/** Service worker'ni ro'yxatdan o'tkazish (faqat production build'da) */
export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (!import.meta.env.PROD) {
    removeStaleServiceWorker().catch(() => {});
    return;
  }
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("Service worker ishga tushmadi:", err));
  });
}
