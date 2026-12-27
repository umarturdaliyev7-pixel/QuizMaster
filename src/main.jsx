/**
 * Ilovaning kirish nuqtasi.
 * BrowserRouter — marshrutlash, QuizProvider — global holat.
 * pwa.js birinchi yuklanadi: brauzerning "ilovani o'rnatish" taklifini o'tkazib yubormaslik uchun.
 * ErrorBoundary — kutilmagan xatoda oq ekran o'rniga tushunarli xabar; sayt yangilangani sababli
 * eski fayl bo'lagi topilmasa, sahifani bir marta o'zi yangilaydi.
 */
import { registerServiceWorker } from "./utils/pwa.js";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { QuizProvider } from "./context/QuizContext.jsx";
import "@fontsource-variable/nunito";
import "./index.css";

registerServiceWorker();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <QuizProvider>
          <App />
        </QuizProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
