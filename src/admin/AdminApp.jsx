/**
 * AdminApp — admin panelining marshrutlari (/admin/...).
 * Alohida fayl (chunk) bo'lib yuklanadi: oddiy foydalanuvchilar admin kodini yuklamaydi.
 * Admin panelning ruscha va inglizcha lug'atlari ham shu bo'lak bilan birga yuklanadi.
 */
import { Navigate, Route, Routes } from "react-router-dom";
import { addTranslations, useI18n } from "../i18n";
import { AdminProvider } from "./AdminContext";
import AdminLayout from "./AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import Categories from "./pages/Categories";
import Dashboard from "./pages/Dashboard";
import GameScores from "./pages/GameScores";
import Questions from "./pages/Questions";
import Reports from "./pages/Reports";
import Results from "./pages/Results";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import en from "./i18n/en";
import ru from "./i18n/ru";

addTranslations("ru", ru);
addTranslations("en", en);

export default function AdminApp() {
  useI18n(); // til almashganda butun panel qayta chiziladi
  return (
    <AdminProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<Categories />} />
          <Route path="questions" element={<Questions />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={<Users />} />
          <Route path="results" element={<Results />} />
          <Route path="game-scores" element={<GameScores />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminProvider>
  );
}
