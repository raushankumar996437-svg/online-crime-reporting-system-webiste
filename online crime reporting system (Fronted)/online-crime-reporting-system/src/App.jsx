// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

/* ── Client (Citizen) pages ── */
import ClientLayout  from './pages/client/ClientLayout.jsx';
import HomePage      from './pages/client/HomePage.jsx';
import LoginPage     from './pages/client/LoginPage.jsx';
import RegisterPage  from './pages/client/RegisterPage.jsx';
import ReportPage    from './pages/client/ReportPage.jsx';
import TrackPage     from './pages/client/TrackPage.jsx';
import DashboardPage from './pages/client/DashboardPage.jsx';
import FaqPage       from './pages/client/FaqPage.jsx';
import NotFoundPage  from './pages/client/NotFoundPage.jsx';
import { isLoggedIn } from './services/api.js';

/* ── Admin (Police) pages ── */
import AdminLogin    from './pages/admin/AdminLogin.jsx';
import AdminRegister from './pages/admin/AdminRegister.jsx';   // ✅ NEW
import AdminLayout   from './pages/admin/AdminLayout.jsx';
import Overview      from './pages/admin/Overview.jsx';
import AllCases      from './pages/admin/AllCases.jsx';
import Officers      from './pages/admin/Officers.jsx';
import Analytics     from './pages/admin/Analytics.jsx';
import Settings      from './pages/admin/Settings.jsx';

function RequireCitizenAuth({ children }) {
  return isLoggedIn('citizen') ? children : <Navigate to="/login" replace />;
}

function RequireOfficerAuth({ children }) {
  return isLoggedIn('officer') ? children : <Navigate to="/admin" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ══════════ CITIZEN PORTAL ══════════ */}
        <Route path="/" element={<ClientLayout />}>
          <Route index              element={<HomePage />}      />
          <Route path="login"       element={<LoginPage />}     />
          <Route path="register"    element={<RegisterPage />}  />
          <Route path="report"      element={<ReportPage />}    />
          <Route path="track"       element={<TrackPage />}     />
          <Route path="dashboard"   element={<RequireCitizenAuth><DashboardPage /></RequireCitizenAuth>} />
          <Route path="faq"         element={<FaqPage />}       />
          <Route path="*"           element={<NotFoundPage />}  />
        </Route>

        {/* ══════════ ADMIN PORTAL ══════════ */}
        {/* Login page (standalone) */}
        <Route path="/admin"          element={<AdminLogin />}    />

        {/* ✅ NEW: Register page (standalone) — visit /admin/register */}
        <Route path="/admin/register" element={<AdminRegister />} />

        {/* Protected admin shell */}
        <Route path="/admin/portal" element={<RequireOfficerAuth><AdminLayout /></RequireOfficerAuth>}>
          <Route index             element={<Navigate to="overview" replace />} />
          <Route path="overview"   element={<Overview />}   />
          <Route path="cases"      element={<AllCases />}   />
          <Route path="officers"   element={<Officers />}   />
          <Route path="analytics"  element={<Analytics />}  />
          <Route path="settings"   element={<Settings />}   />
          <Route path="*"          element={<Navigate to="overview" replace />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}
