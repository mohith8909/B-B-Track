import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { Toaster, toast } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Mail, RefreshCw, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'motion/react';

export function AppShell() {
  const { isAuthenticated, user, logout, resendVerification, refreshAuth } = useAuthStore();
  const { isSidebarOpen, compactView: isCollapsed, isDarkMode } = useUIStore();
  const initCampaigns = useCampaignStore(state => state.init);
  const initDeliverables = useDeliverableStore(state => state.init);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const location = useLocation();

  // Auto-refresh verification status when tab is focused
  useEffect(() => {
    const handleFocus = () => {
      if (isAuthenticated && user && !user.emailVerified) {
        refreshAuth().catch(() => {
          // Silent refresh on focus — user will retry manually if needed
        });
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isAuthenticated, user?.emailVerified, refreshAuth]);

  useEffect(() => {
    if (isAuthenticated && (user?.emailVerified || isSuperAdmin)) {
      const unsubCampaigns = initCampaigns();
      const unsubDeliverables = initDeliverables();
      
      return () => {
        if (unsubCampaigns) unsubCampaigns();
        if (unsubDeliverables) unsubDeliverables();
      };
    }
  }, [isAuthenticated, user?.emailVerified, initCampaigns, initDeliverables]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isSuperAdmin = user?.email === 'mohith9363@gmail.com';

  if (user && !user.emailVerified && !isSuperAdmin) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center p-4 transition-colors duration-500", isDarkMode ? "dark bg-slate-950" : "bg-slate-50")}>
        <div className={cn(
          "max-w-md w-full rounded-2xl shadow-xl border p-10 text-center relative overflow-hidden transition-all duration-500",
          isDarkMode ? "bg-slate-900 border-white/5" : "bg-white border-slate-100"
        )}>
          <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" />
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
            <Mail className="text-indigo-500 w-8 h-8" />
          </div>
          <h2 className={cn("text-2xl font-semibold mb-3 tracking-tight font-display transition-colors", isDarkMode ? "text-white" : "text-slate-900")}>Verify your email</h2>
          <p className="text-[14px] text-slate-500 mb-8 leading-relaxed">
            A verification link has been sent to <span className="font-medium text-slate-700 dark:text-slate-300">{user.email}</span>. 
            Please check your inbox to proceed.
          </p>
          
          <div className="flex flex-col gap-4">
            <button 
              onClick={async () => {
                setIsRefreshing(true);
                try {
                  await refreshAuth();
                  const updatedUser = useAuthStore.getState().user;
                  if (updatedUser?.emailVerified) {
                    toast.success('Email verified successfully');
                  } else {
                    toast.error('Verification pending. Please check your email.');
                  }
                } catch (error) {
                  toast.error('Failed to check verification status. Please try again.');
                } finally {
                  setIsRefreshing(false);
                }
              }}
              disabled={isRefreshing}
              className={cn(
                "flex items-center justify-center w-full py-3 rounded-xl font-medium text-[14px] transition-all disabled:opacity-50",
                isDarkMode ? "bg-white text-black hover:bg-slate-100" : "bg-slate-900 text-white hover:bg-slate-800"
              )}
            >
              <RefreshCw className={cn("mr-2", isRefreshing && "animate-spin")} size={16} />
              I have verified my email
            </button>
            <button 
              onClick={async () => {
                try {
                  await resendVerification();
                  toast.success('Verification email resent');
                } catch (error) {
                  toast.error('Failed to resend verification email. Please try again.');
                }
              }}
              className="text-[13px] font-medium text-indigo-500 hover:text-indigo-600 transition-colors"
            >
              Resend email
            </button>
            <button 
              onClick={() => logout()}
              className="mt-4 flex items-center justify-center gap-2 text-[13px] font-medium text-slate-500 hover:text-slate-700 transition-colors"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen flex font-sans transition-colors duration-500",
      isDarkMode && "dark",
      "bg-app-bg text-app-text"
    )}>
      <Sidebar />
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300 relative",
        isCollapsed ? "md:pl-20" : "md:pl-64"
      )}>
        <TopBar />
        <main className="flex-1 p-4 md:p-8 flex flex-col min-h-0 relative z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.05)_0%,transparent_50%)] pointer-events-none" />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full flex flex-col"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            background: isDarkMode ? '#1e293b' : '#fff',
            color: isDarkMode ? '#fff' : '#0f172a',
            fontSize: '13px',
            fontWeight: '500',
            border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
            padding: '12px 16px',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
          },
        }}
      />
    </div>
  );
}
