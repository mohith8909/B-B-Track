import { Search, Bell, Menu, X } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Avatar } from '@/components/ui/Avatar';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function TopBar() {
  const { toggleSidebar, searchQuery, setSearchQuery, isDarkMode } = useUIStore();
  const { user } = useAuthStore();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path.startsWith('/campaigns')) {
      if (path === '/campaigns/new') return 'New Campaign';
      if (path.includes('/campaigns/')) return 'Details';
      return 'Campaigns';
    }
    if (path === '/deliverables') return 'Deliverables';
    if (path === '/approvals') return 'Approvals';
    if (path === '/calendar') return 'Calendar';
    if (path === '/reports') return 'Reports';
    if (path === '/team') return 'Team Hub';
    if (path === '/settings') return 'Settings';
    return 'Project';
  };

  return (
    <header className={cn(
      "h-16 sticky top-0 z-30 flex items-center justify-between px-6 md:px-10 transition-all border-b backdrop-blur-md",
      isDarkMode ? "bg-black/80 border-white/5" : "bg-white/80 border-black/5"
    )}>
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleSidebar}
          className={cn(
            "p-2 rounded-xl md:hidden transition-all border shadow-sm",
            isDarkMode ? "text-slate-400 hover:text-white bg-white/5 border-white/5" : "text-slate-600 hover:text-black bg-black/5 border-black/5"
          )}
        >
          <Menu size={20} />
        </button>
        <div className="flex flex-col items-start leading-none gap-1">
          <h1 className={cn("text-lg font-bold tracking-tight transition-colors", isDarkMode ? "text-white" : "text-black")}>
            {getPageTitle()}
          </h1>
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
            <span className="text-[10px] font-bold text-app-muted uppercase tracking-widest leading-none">System Operational</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className={cn(
          "hidden lg:flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-all w-72 group shadow-sm",
          isDarkMode ? "bg-white/5 border-white/5 focus-within:border-white/20 focus-within:bg-white/10" : "bg-black/5 border-black/5 focus-within:border-black/10 focus-within:bg-black/[0.08]"
        )}>
          <Search size={14} className="text-app-muted group-focus-within:text-app-text transition-colors" />
          <input 
            type="text" 
            placeholder="Search..."
            className="bg-transparent border-none outline-none text-[13px] w-full placeholder:text-app-muted font-medium tracking-tight text-app-text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <kbd className="hidden sm:inline-flex items-center justify-center h-4 px-1.5 rounded-md border border-app-border bg-app-card text-[9px] font-bold text-app-muted lowercase opacity-50 space-x-1">
            <span>⌘</span>
            <span>K</span>
          </kbd>
        </div>

        <div className="flex items-center gap-2">
          <button className={cn(
            "w-8 h-8 flex items-center justify-center rounded-lg transition-all relative border shadow-sm",
            isDarkMode ? "text-slate-400 hover:text-white bg-white/5 border-white/5" : "text-slate-600 hover:text-black bg-black/5 border-black/5"
          )}>
            <Bell size={16} />
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-app-bg" />
          </button>
          
          <div className="w-px h-6 bg-app-border mx-1 hidden sm:block" />
          
          <div className="flex items-center gap-3 pl-1 cursor-pointer group" onClick={() => (window.location.href = '/settings')}>
            <Avatar fullName={user?.fullName} initials={user?.initials} size={28} className="ring-1 ring-app-border group-hover:ring-app-text transition-all" />
            <div className="hidden xl:flex flex-col items-start leading-none gap-0.5">
              <span className={cn("text-[13px] font-semibold transition-colors leading-none", isDarkMode ? "text-white" : "text-black")}>
                {user?.fullName.split(' ')[0]}
              </span>
              <span className="text-[9px] font-bold text-app-muted uppercase tracking-widest leading-none">
                {user?.role === 'master_admin' ? 'Master' : 'Admin'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
