import { Outlet, Navigate } from 'react-router-dom';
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

export function AppShell() {
  const { isAuthenticated, user, logout, resendVerification, refreshAuth } = useAuthStore();
  const { isSidebarOpen, compactView: isCollapsed } = useUIStore();
  const initCampaigns = useCampaignStore(state => state.init);
  const initDeliverables = useDeliverableStore(state => state.init);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-refresh verification status when tab is focused
  useEffect(() => {
    const handleFocus = () => {
      if (isAuthenticated && user && !user.emailVerified) {
        refreshAuth();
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
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="text-accent w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">Verify your email</h2>
          <p className="text-sm text-slate-500 mb-8">
            We sent a verification link to <span className="text-slate-900 font-semibold">{user.email}</span>. 
            Please verify your account to access AdTrack's features.
          </p>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={async () => {
                setIsRefreshing(true);
                await refreshAuth();
                setIsRefreshing(false);
                
                // Use getState to get the latest value from the store
                const updatedUser = useAuthStore.getState().user;
                if (updatedUser?.emailVerified) {
                  toast.success('Email verified!');
                } else {
                  toast.error('Still not verified. Please check your inbox.');
                }
              }}
              disabled={isRefreshing}
              className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              <RefreshCw className={isRefreshing ? "animate-spin" : ""} size={14} />
              I've verified it
            </button>
            <button 
              onClick={async () => {
                await resendVerification();
                toast.success('Verification email resent!');
              }}
              className="text-xs font-semibold text-accent hover:underline"
            >
              Resend verification email
            </button>
            <button 
              onClick={() => logout()}
              className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 hover:text-rose-500 transition-colors"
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
    <div className="min-h-screen bg-[#f5f5f4] flex font-sans">
      <Sidebar />
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300",
        isCollapsed ? "md:pl-20" : "md:pl-64"
      )}>
        <TopBar />
        <main className="flex-1 p-6 md:p-10 flex flex-col min-h-0">
          <Outlet />
        </main>
      </div>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: '8px',
            background: '#18181b',
            color: '#fff',
            fontSize: '13px',
          },
        }}
      />
    </div>
  );
}
