/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignNewPage from './pages/CampaignNewPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import DeliverablesPage from './pages/DeliverablesPage';
import DeliverableNewPage from './pages/DeliverableNewPage';
import ApprovalsPage from './pages/ApprovalsPage';
import ReportsPage from './pages/ReportsPage';
import AdminPage from './pages/AdminPage';
import CalendarPage from './pages/CalendarPage';
import TeamPage from './pages/TeamPage';
import SettingsPage from './pages/SettingsPage';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';

// Placeholder components
const Placeholder = ({ name }: { name: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
       <span className="text-3xl font-bold font-display italic text-slate-300">!</span>
    </div>
    <h2 className="text-xl font-display font-medium text-slate-900 tracking-tight uppercase">{name} Page</h2>
    <p className="mt-2 text-[10px] font-black text-slate-400 uppercase tracking-widest max-w-xs text-center">This feature is part of our upcoming roadmap. Check back later!</p>
  </div>
);

export default function App() {
  const init = useAuthStore(state => state.init);
  const isInitialized = useAuthStore(state => state.isInitialized);

  useEffect(() => {
    init();
  }, [init]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Initializing BRANDTOM & BRANDTER...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected App Routes */}
        <Route path="/" element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="campaigns/new" element={<CampaignNewPage />} />
          <Route path="campaigns/:id" element={<CampaignDetailPage />} />
          <Route path="deliverables" element={<DeliverablesPage />} />
          <Route path="deliverables/new" element={<DeliverableNewPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
