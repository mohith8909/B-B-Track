import { Search, Bell, Menu, X } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Avatar } from '@/components/ui/Avatar';
import { useLocation } from 'react-router-dom';

export function TopBar() {
  const { toggleSidebar, searchQuery, setSearchQuery } = useUIStore();
  const { user } = useAuthStore();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path.startsWith('/campaigns')) {
      if (path === '/campaigns/new') return 'New Campaign';
      if (path.includes('/campaigns/')) return 'Campaign Details';
      return 'Campaigns';
    }
    if (path === '/deliverables') return 'Deliverables';
    if (path === '/approvals') return 'Approvals';
    if (path === '/calendar') return 'Calendar';
    if (path === '/reports') return 'Reports';
    if (path === '/team') return 'Team';
    if (path === '/settings') return 'Settings';
    return 'AdTrack';
  };

  return (
    <header className="h-24 bg-[#f5f5f4]/80 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-30 flex items-center justify-between px-6 md:px-10">
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleSidebar}
          className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl md:hidden transition-all shadow-sm ring-1 ring-slate-100 bg-white"
        >
          <Menu size={22} />
        </button>
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
             <h1 className="text-2xl font-black text-slate-950 tracking-tight font-display">
               {getPageTitle()}
             </h1>
             <div className="w-1 h-1 rounded-full bg-slate-300 hidden sm:block" />
             <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-full shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Realtime Hub</span>
             </div>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-1 hidden sm:block font-mono">Enterprise Workspace v2.4</p>
        </div>
      </div>

      <div className="flex items-center gap-8">
        {/* Search */}
        <div className="hidden xl:flex items-center gap-4 bg-white px-6 py-3 rounded-full border border-slate-200 focus-within:border-slate-400 focus-within:shadow-xl focus-within:shadow-slate-200/50 transition-all w-[400px] group shadow-sm">
          <Search size={18} className="text-slate-400 group-focus-within:text-slate-800 transition-colors" />
          <input 
            type="text" 
            placeholder="Intelligent command search..."
            className="bg-transparent border-none outline-none text-[13px] w-full placeholder:text-slate-400 font-bold tracking-tight text-slate-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="flex items-center gap-1.5">
             <kbd className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-lg border border-slate-200 bg-white shadow-sm text-[11px] font-black text-slate-400">
               ⌘
             </kbd>
             <kbd className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-lg border border-slate-200 bg-white shadow-sm text-[11px] font-black text-slate-400">
               K
             </kbd>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <button className="w-12 h-12 flex items-center justify-center text-slate-500 hover:text-black bg-white shadow-sm border border-slate-200 rounded-full relative transition-all group hover:border-slate-400 hover:shadow-md">
            <Bell size={20} className="group-hover:scale-110 transition-transform" />
            <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white shadow-sm" />
          </button>
          
          <div className="w-px h-8 bg-slate-200 hidden sm:block" />
          
          <div className="flex items-center gap-4 cursor-pointer group">
            <div className="relative">
               <Avatar fullName={user?.fullName} initials={user?.initials} size={40} className="ring-2 ring-white shadow-md group-hover:ring-slate-200 transition-all" />
               <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-xl flex items-center justify-center text-white text-[8px] font-black border-2 border-white">
                  Σ
               </div>
            </div>
            <div className="hidden lg:flex flex-col items-start leading-tight">
              <span className="text-[14px] font-black text-slate-900 group-hover:text-black transition-colors">
                {user?.fullName.split(' ')[0]}
              </span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                Elite Tier
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
