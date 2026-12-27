/**
 * ErrorBoundary — sahifada kutilmagan xato bo'lsa, oq ekran o'rniga tushunarli xabar ko'rsatadi.
 * Sayt yangilangani sababli fayl bo'lagi topilmasa, sahifa bir marta o'zi yangilanadi (utils/chunkReload.js);
 * shu paytda xato emas, "Yuklanmoqda…" ko'rinadi. Saytdagi barcha dinamik importlar React.lazy orqali,
 * ya'ni shu chegara ichida.
 */
import { Component } from "react";
import { t } from "../i18n";
import { canReloadOnce, isChunkError, reloadOnce } from "../utils/chunkReload";
import { ErrorScreen, LoadingScreen } from "./StatusScreen";

export default class ErrorBoundary extends Component {
  state = { error: null, reloading: false };

  // Bu yerda faqat tekshiriladi; sahifani yangilash componentDidCatch'da
  static getDerivedStateFromError(error) {
    return { error, reloading: isChunkError(error) && canReloadOnce() };
  }

  componentDidCatch(error, info) {
    if (isChunkError(error) && reloadOnce()) return;
    if (this.state.reloading) this.setState({ reloading: false });
    console.error("Kutilmagan xato:", error, info?.componentStack);
  }

  render() {
    const { error, reloading } = this.state;
    if (!error) return this.props.children;
    if (reloading) return <LoadingScreen />;
    const chunk = isChunkError(error);
    return (
      <ErrorScreen
        title={chunk ? t("Sahifani yuklab bo'lmadi") : t("Nimadir xato ketdi")}
        message={
          chunk
            ? t("Sayt yangilangan bo'lishi mumkin. Internetni tekshirib, sahifani yangilang.")
            : t("Sahifani yangilang. Muammo takrorlansa, bosh sahifadan qayta urinib ko'ring.")
        }
        onRetry={() => window.location.reload()}
        onHome={() => window.location.assign("/")}
      />
    );
  }
}
