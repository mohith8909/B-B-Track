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
  const { isSidebarOpen, setSidebar, compactView: isCollapsed, toggleCompactView: toggleCollapse } = useUIStore();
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
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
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
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-40 md:hidden"
            onClick={() => setSidebar(false)}
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed top-0 left-0 bottom-0 bg-[#0a0a0a] border-r border-[#1a1a1a] z-50 flex flex-col transition-all duration-300 ease-in-out md:translate-x-0 selection:bg-accent/20",
        "w-64", // Default mobile width
        isCollapsed ? "md:w-20" : "md:w-64", // Desktop width based on collapse state
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Toggle Button - Only Desktop */}
        <button 
          onClick={toggleCollapse}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full flex items-center justify-center text-slate-400 shadow-sm z-50 hover:bg-[#222] hover:text-white transition-all hidden md:flex"
        >
          {isCollapsed ? <PanelLeftOpen size={12} /> : <PanelLeftClose size={12} />}
        </button>

        {/* Logo Section */}
        <div className={cn(
          "p-6 flex items-center gap-3 group cursor-pointer overflow-hidden",
          isCollapsed ? "justify-center" : ""
        )} onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-black shadow-lg shrink-0 transition-transform group-hover:scale-105">
            <Zap size={20} fill="currentColor" />
          </div>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col whitespace-nowrap"
            >
              <span className="text-white text-xl font-bold tracking-tight block leading-none font-display">AdTrack</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">Enterprise</span>
            </motion.div>
          )}
        </div>

        {/* Action Button */}
        {!isCollapsed ? (
          <div className="px-6 mb-8">
            <button 
              onClick={() => navigate('/campaigns/new')}
              className="w-full h-12 bg-white hover:bg-slate-200 text-black rounded-full flex items-center justify-center gap-3 transition-all group overflow-hidden relative active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-slate-100 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-500 relative z-10" />
              <span className="text-xs font-bold uppercase tracking-widest relative z-10 font-sans">New Operation</span>
            </button>
          </div>
        ) : (
          <div className="px-6 mb-8 flex justify-center">
             <button 
              onClick={() => navigate('/campaigns/new')}
              className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black shadow-xl hover:scale-110 active:scale-95 transition-all group"
             >
                <Plus size={24} className="group-hover:rotate-90 transition-transform duration-500" />
             </button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-8 scrollbar-hide no-scrollbar">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-8 pb-10"
          >
            {navGroups.map((group) => (
              <motion.div key={group.title} variants={itemVariants} className="space-y-2">
                {!isCollapsed && (
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-3 mb-1">
                    {group.title}
                  </h4>
                )}
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      onClick={() => setSidebar(false)}
                      className={({ isActive }) => cn(
                        "flex items-center justify-between rounded-xl text-[13px] transition-all duration-300 group relative",
                        isCollapsed ? "w-11 h-11 p-0 justify-center mx-auto" : "px-4 py-2.5",
                        isActive 
                          ? "text-white bg-[#1a1a1a] shadow-sm ring-1 ring-white/10" 
                          : item.isAccent 
                            ? "text-slate-300 bg-white/5 hover:bg-white/10"
                            : "text-slate-500 hover:text-slate-200 hover:bg-[#151515]"
                      )}
                      title={isCollapsed ? item.name : ""}
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.div 
                              layoutId="activeTabSidebar"
                              className="absolute left-0 w-1 h-5 bg-white rounded-r-full"
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                          )}
                          <div className={cn("flex items-center gap-3 relative z-10", isCollapsed && "gap-0")}>
                            <div className={cn(
                              "w-6 h-6 flex items-center justify-center transition-all duration-200",
                            )}>
                              <item.icon size={18} className={cn("transition-all duration-300", isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300")} strokeWidth={isActive ? 2.5 : 1.5} />
                            </div>
                            {!isCollapsed && (
                              <span className={cn("tracking-tight font-display", isActive ? "font-bold text-white" : "font-medium")}>{item.name}</span>
                            )}
                          </div>
                          
                          {item.badge > 0 && !isCollapsed && (
                            <span className={cn(
                              "text-[10px] h-5 min-w-[20px] px-1.5 flex items-center justify-center rounded-full font-black relative z-10 transition-all duration-300",
                              isActive ? "bg-white text-black" : "bg-[#222] text-slate-300"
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
        <div className={cn("p-4 mt-auto border-t border-[#1a1a1a] bg-[#050505]", isCollapsed && "px-2")}>
          <div className={cn(
            "rounded-xl transition-all group cursor-pointer hover:bg-[#1a1a1a] hover:ring-1 hover:ring-[#333]",
            isCollapsed ? "p-1" : "p-2 pl-3"
          )} onClick={() => navigate('/settings')}>
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <Avatar fullName={user?.fullName} initials={user?.initials} size={isCollapsed ? 32 : 36} className="ring-1 ring-[#333]" />
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#050505]" />
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-bold text-white truncate tracking-tight">{user?.fullName}</p>
                  <p className="text-[9px] text-slate-500 truncate font-black uppercase tracking-widest mt-0.5">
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

