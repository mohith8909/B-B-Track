import { 
  BarChart, Calendar, Layers, PlusCircle, CheckSquare, 
  BarChart3, Users, Settings, LogOut, ChevronRight, Menu,
  ShieldCheck, Activity, Zap, PanelLeftClose, PanelLeftOpen,
  Plus
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useUIStore } from '@/store/uiStore';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const { deliverables } = useDeliverableStore();
  const { isSidebarOpen, setSidebar, compactView: isCollapsed, toggleCompactView: toggleCollapse, isDarkMode } = useUIStore();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingApprovalsCount = deliverables.filter(d => d.status === 'pending_approval' && !d.deleted).length;

  const navGroups = [
    {
      title: 'Navigation',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: BarChart },
        { name: 'Calendar', path: '/calendar', icon: Calendar },
      ]
    },
    ...(user?.role === 'admin' ? [{
      title: 'Administration',
      items: [
        { name: 'Admin Console', path: '/admin', icon: ShieldCheck },
        { name: 'System Logs', path: '/admin/logs', icon: Activity },
      ]
    }] : []),
    {
      title: 'Management',
      items: [
        { name: 'All Campaigns', path: '/campaigns', icon: Layers },
        { name: 'New Campaign', path: '/campaigns/new', icon: PlusCircle, isAccent: true },
        { name: 'Deliverables', path: '/deliverables', icon: CheckSquare },
        { name: 'Approvals', path: '/approvals', icon: Users, badge: pendingApprovalsCount },
      ]
    },
    {
      title: 'Workspace',
      items: [
        { name: 'Reports', path: '/reports', icon: BarChart3 },
        { name: 'Team Hub', path: '/team', icon: Users },
      ]
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -5 },
    show: { opacity: 1, x: 0 }
  };

  return (
    <>
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setSidebar(false)}
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed top-0 left-0 bottom-0 z-50 flex flex-col transition-all duration-300 ease-in-out md:translate-x-0",
        "w-64", 
        isCollapsed ? "md:w-20" : "md:w-64", 
        isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        isDarkMode ? "bg-transparent border-r border-white-[0.04]" : "bg-app-bg border-r border-black/[0.04]"
      )}>
        {/* Toggle Button - Only Desktop */}
        <button 
          onClick={toggleCollapse}
          className={cn(
            "absolute -right-3 top-20 w-6 h-6 rounded-md flex items-center justify-center shadow-sm z-50 hover:scale-105 active:scale-95 transition-all hidden md:flex border",
            isDarkMode ? "bg-[#18181b] border-white/10 text-white" : "bg-white border-black/10 text-black/60"
          )}
        >
          {isCollapsed ? <PanelLeftOpen size={10} /> : <PanelLeftClose size={10} />}
        </button>

        {/* Logo Section */}
        <div className={cn(
          "p-8 flex flex-col gap-1 group cursor-pointer overflow-hidden transition-all",
          isCollapsed ? "items-center" : "items-start"
        )} onClick={() => navigate('/dashboard')}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-500",
              isDarkMode ? "bg-white shadow-[0_10px_30px_rgba(255,255,255,0.1)]" : "bg-black shadow-[0_10px_30px_rgba(0,0,0,0.1)]"
            )}>
              <Zap size={18} className={isDarkMode ? "text-black" : "text-white"} fill="currentColor" strokeWidth={0} />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className={cn("text-xl font-bold tracking-tight leading-none font-display", isDarkMode ? "text-white" : "text-black")}>BRANDTOM.</span>
                <span className="text-[9px] font-bold text-app-muted uppercase tracking-[0.2em] mt-1 italic">ORCHESTRATION</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        {!isCollapsed ? (
          <div className="px-6 mb-8">
            <button 
              onClick={() => navigate('/campaigns/new')}
              className={cn(
                "w-full h-9 rounded-lg flex items-center justify-center gap-2 transition-all group overflow-hidden relative active:scale-[0.98] font-medium text-xs border shadow-sm",
                isDarkMode ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-white border-black/10 text-black hover:bg-slate-50"
              )}
            >
              <Plus size={14} className="group-hover:rotate-90 transition-transform duration-300" />
              <span>New Operation</span>
            </button>
          </div>
        ) : (
          <div className="px-6 mb-8 flex justify-center">
             <button 
              onClick={() => navigate('/campaigns/new')}
              className={cn(
                "w-9 h-9 rounded-lg flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all group border",
                isDarkMode ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-white border-black/10 text-black hover:bg-slate-50"
              )}
             >
                <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />
             </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-8 scrollbar-hide no-scrollbar">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-6 pb-10"
          >
            {navGroups.map((group) => (
              <motion.div key={group.title} variants={itemVariants} className="space-y-1.5">
                {!isCollapsed && (
                  <h4 className="text-[10px] font-bold text-app-muted uppercase tracking-widest px-3 mb-1 opactiy-60">
                    {group.title}
                  </h4>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => setSidebar(false)}
                      className={({ isActive }) => cn(
                        "flex items-center justify-between rounded-lg text-[13px] font-medium transition-all duration-200 group relative",
                        isCollapsed ? "w-9 h-9 p-0 justify-center mx-auto" : "px-3 py-1.5",
                        isActive 
                          ? (isDarkMode ? "bg-white/10 text-white" : "bg-black/5 text-black") 
                          : "text-app-muted hover:text-app-text hover:bg-app-text/5"
                      )}
                      title={isCollapsed ? item.name : ""}
                    >
                      {({ isActive }) => (
                        <>
                          <div className={cn("flex items-center gap-3 relative z-10", isCollapsed && "gap-0")}>
                            <div className={cn(
                              "w-5 h-5 flex items-center justify-center transition-all duration-200",
                            )}>
                              <item.icon size={16} className={cn("transition-all duration-300", isActive ? "text-current" : "text-app-muted group-hover:text-app-text")} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            {!isCollapsed && (
                              <span className="tracking-tight">{item.name}</span>
                            )}
                          </div>
                          
                          {item.badge > 0 && !isCollapsed && (
                            <span className={cn(
                              "text-[10px] h-4.5 min-w-[18px] px-1 flex items-center justify-center rounded-lg font-bold relative z-10 transition-all duration-300",
                              isActive ? (isDarkMode ? "bg-white text-black" : "bg-black text-white") : "bg-black/5 dark:bg-white/5 text-app-muted"
                            )}>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </nav>

        {/* Bottom User Section */}
        <div className={cn("p-3 mt-auto border-t border-app-border", isCollapsed && "px-2 text-center")}>
          <div className={cn(
            "rounded-xl transition-all group cursor-pointer hover:bg-app-text/5",
            isCollapsed ? "p-1 inline-block" : "p-2 pl-3"
          )} onClick={() => navigate('/settings')}>
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <Avatar fullName={user?.fullName} initials={user?.initials} size={isCollapsed ? 32 : 36} className="ring-1 ring-app-border" />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-app-bg transition-colors" />
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-bold text-app-text truncate tracking-tight leading-tight">{user?.fullName}</p>
                  <p className="text-[9px] text-app-muted truncate font-bold uppercase tracking-widest mt-0.5">
                    {user?.role === 'master_admin' ? 'Master Admin' : user?.role === 'admin' ? 'Strategic Admin' : user?.department || 'Operative'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

