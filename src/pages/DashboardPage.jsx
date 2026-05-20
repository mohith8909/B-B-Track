import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useUIStore } from '@/store/uiStore';
import { STATUS_CONFIG } from '@/lib/constants';
import { 
  Plus, Layers, CheckSquare, TrendingUp, 
  Clock, ChevronRight, Activity, Zap,
  RefreshCcw, Trash2, MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { formatRelative } from '@/lib/dateUtils';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import Interactive3DOrb from '@/components/dashboard/Interactive3DOrb';
import BudgetForecaster from '@/components/dashboard/BudgetForecaster';

export default function DashboardPage() {
  const { user, users } = useAuthStore();
  const { campaigns } = useCampaignStore();
  const { deliverables, activities } = useDeliverableStore();
  const { isDarkMode } = useUIStore();

  // Date logic
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Stats Logic
  const allCampaigns = campaigns.filter(c => !c.deleted);
  const activeCampaignsCount = allCampaigns.filter(c => c.status === 'active').length;
  
  const allDeliverables = deliverables.filter(d => !d.deleted);
  const totalDeliverablesCount = allDeliverables.length;
  const completedDeliverables = allDeliverables.filter(d => d.status === 'completed');
  const completionRate = totalDeliverablesCount > 0 ? Math.round((completedDeliverables.length / totalDeliverablesCount) * 100) : 0;
  
  const upcomingDeadlines = allDeliverables.filter(d => 
    d.status !== 'completed' && 
    d.status !== 'live' &&
    new Date(d.dueDate) > now && 
    new Date(d.dueDate) < new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
  );

  const stats = [
    { 
      label: 'Active Campaigns', 
      value: activeCampaignsCount, 
      icon: Layers, 
      color: 'text-indigo-500',
      description: `${allCampaigns.length} total nodes`
    },
    { 
      label: 'Engagement Rate', 
      value: `${completionRate}%`, 
      icon: Zap, 
      color: 'text-amber-500', 
      description: 'System efficiency'
    },
    { 
      label: 'Active Nodes', 
      value: totalDeliverablesCount, 
      icon: Activity, 
      color: 'text-emerald-500',
      description: 'Registered deliverables'
    },
    { 
      label: 'Due Soon', 
      value: upcomingDeadlines.length, 
      icon: Clock, 
      color: 'text-rose-500',
      description: 'Next 72 hours'
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  const getGreeting = () => {
    const hour = now.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Premium Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1.5"
        >
          <div className="flex items-center gap-2 mb-2">
             <span className="text-[11px] font-semibold text-app-muted tracking-widest uppercase">Operational Console</span>
             <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/20" : "bg-slate-300")} />
             <span className="text-[11px] font-medium text-emerald-500 tracking-wide flex items-center gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
               Nexus Live
             </span>
          </div>
          <h2 className={cn("text-3xl font-semibold tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>
            {getGreeting()}, <span className="text-app-muted font-normal">{user?.fullName.split(' ')[0]}</span>
          </h2>
          <p className="text-app-muted text-sm font-medium leading-relaxed">System orientation complete. Summary data retrieved for current cycle.</p>
        </motion.div>
        
        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
        >
          <Link to="/campaigns/new">
            <button className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-lg text-[13px] font-semibold transition-all shadow-sm group",
              isDarkMode 
                ? "bg-white text-black hover:bg-slate-100" 
                : "bg-slate-900 text-white hover:bg-slate-800"
            )}>
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-500" />
              Initial Operation
            </button>
          </Link>
        </motion.div>
      </header>

      {/* Bento Grid Layout */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4"
      >
        {/* 3D Orb Hero Card - Spans 2 columns under desktop */}
        <motion.div
          variants={itemVariants}
          className={cn(
            "md:col-span-2 card-premium h-44 relative overflow-hidden transition-all duration-700 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-500/30",
            isDarkMode ? "bg-app-card border-white/5" : "bg-white border-slate-200/60"
          )}
        >
          <Interactive3DOrb />
        </motion.div>

        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label} 
            variants={itemVariants}
            className={cn("group card-premium p-6 flex flex-col justify-between h-44 relative overflow-hidden transition-all duration-700 hover:-translate-y-2 lg:col-span-1", isDarkMode ? "bg-app-card border-white/5 hover:border-accent/40" : "bg-white border-slate-200/60 hover:shadow-2xl hover:shadow-indigo-500/10 hover:border-indigo-100")}
          >
            <div className="relative z-10 flex items-start justify-between">
              <div className={cn("p-2 rounded-xl transition-all duration-300 shadow-sm", isDarkMode ? "bg-white/5" : "bg-slate-50", stat.color)}>
                <stat.icon size={20} strokeWidth={2.5} />
              </div>
              <div className={cn("w-12 h-12 rounded-full absolute -top-4 -right-4 blur-xl opacity-10 transition-all duration-500 group-hover:opacity-20", stat.color.replace('text-', 'bg-'))} />
            </div>
            
            <div className="relative z-10 mt-4">
              <h3 className={cn("text-3.5xl font-bold tracking-tight group-hover:-translate-y-0.5 transition-all duration-300 font-display", isDarkMode ? "text-white" : "text-slate-900")}>
                {stat.value}
              </h3>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-transparent group-hover:border-app-border transition-all">
                <p className="text-app-muted text-xs font-medium tracking-tight">{stat.label}</p>
                <span className="text-[9px] font-bold text-app-muted/60 uppercase tracking-widest">{stat.description}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Dynamic heavy investment forecaster widget */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <BudgetForecaster />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Initiatives Section - Large Card */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className={cn("text-lg font-semibold tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>Active Initiatives</h3>
            <Link to="/campaigns" className="text-xs font-medium text-app-muted hover:text-accent flex items-center gap-1 transition-all group">
              Review Pipeline <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="space-y-3">
            {allCampaigns.slice(0, 3).map((campaign) => {
               const cDeliverables = deliverables.filter(d => d.campaignId === campaign.id && !d.deleted);
               const cCompleted = cDeliverables.filter(d => d.status === 'completed').length;
               const cProgress = cDeliverables.length > 0 ? (cCompleted / cDeliverables.length) * 100 : 0;

               return (
                  <motion.div 
                    key={campaign.id} 
                    variants={itemVariants}
                    className={cn("card-premium p-5 flex items-center justify-between group hover:border-accent/40 shadow-xl transition-all duration-500", isDarkMode ? "hover:bg-white/[0.02]" : "hover:bg-indigo-50/10")}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-all duration-300 shadow-sm", isDarkMode ? "bg-white/5 border-white/10 group-hover:bg-white/10" : "bg-indigo-50/50 border-indigo-100 group-hover:bg-indigo-50")}>
                        <Layers size={18} className="text-accent" strokeWidth={2.5} />
                      </div>
                      <div className="min-w-0">
                        <h4 className={cn("font-medium text-[14px] truncate transition-colors group-hover:text-accent font-display", isDarkMode ? "text-white" : "text-slate-900")}>
                          {campaign.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-medium text-app-muted tracking-wide">{campaign.client}</span>
                          <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/10" : "bg-slate-200")} />
                          <span className="text-[11px] font-medium text-app-muted tracking-wide">{cDeliverables.length} Operational Units</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-8 shrink-0">
                      <div className="hidden sm:flex flex-col items-end gap-1.5 w-24 pb-1">
                        <div className="flex justify-between w-full mb-0.5">
                           <span className="text-[10px] font-medium text-app-muted tracking-wide">Progress</span>
                           <span className={cn("text-[11px] font-semibold tabular-nums", isDarkMode ? "text-white" : "text-slate-900")}>{Math.round(cProgress)}%</span>
                        </div>
                        <div className={cn("w-full h-1.5 rounded-full overflow-hidden shrink-0", isDarkMode ? "bg-white/5" : "bg-slate-100")}>
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${cProgress}%` }}
                            className="h-full bg-accent transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(99,102,241,0.4)]"
                          />
                        </div>
                      </div>
                      <Link to={`/campaigns/${campaign.id}`} className={cn("p-2 rounded-lg transition-all shadow-sm", isDarkMode ? "bg-white/5 text-app-muted hover:text-white hover:bg-white/10" : "bg-slate-50 text-app-muted hover:text-app-text hover:bg-slate-100")}>
                        <ChevronRight size={16} strokeWidth={2.5} />
                      </Link>
                    </div>
                  </motion.div>
               );
            })}
            
            {allCampaigns.length === 0 && (
              <div className={cn("card-premium border-dashed p-16 text-center space-y-6", isDarkMode ? "bg-white/[0.02]" : "bg-white")}>
                <div className={cn("w-16 h-16 rounded-[2rem] mx-auto flex items-center justify-center border", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                   <Layers size={28} className="text-app-muted/40 stroke-1" />
                </div>
                <div className="space-y-1.5">
                   <h4 className={cn("text-lg font-semibold tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>Begin Orchestration</h4>
                   <p className="text-app-muted text-[13px]">No active initiatives detected in your workspace cluster.</p>
                </div>
                <Link to="/campaigns/new">
                   <button className={cn("btn-primary", isDarkMode ? "bg-white text-black" : "bg-slate-900 text-white")}>Start Operation</button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Audit Log Section */}
        <div className="space-y-4">
          <div className="px-2 flex items-center justify-between">
            <h3 className={cn("text-lg font-semibold tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>Audit Stream</h3>
            <span className="text-xs font-medium text-app-muted tracking-wide">Latest Cycles</span>
          </div>
          
          <div className={cn("card-premium p-6 space-y-6 shadow-2xl relative overflow-hidden", isDarkMode ? "bg-white/[0.02]" : "bg-white")}>
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Activity size={120} />
            </div>
            
            {activities.slice(0, 5).map((activity, idx) => {
              const actor = users?.find(u => u.id === activity.actorId) || { fullName: 'System', initials: 'S' };
              
              return (
                <div key={activity.id} className="relative pl-8 group/audit">
                  {idx !== Math.min(activities.length, 5) - 1 && (
                    <div className={cn("absolute left-[11px] top-8 bottom-[-24px] w-px", isDarkMode ? "bg-white/5" : "bg-slate-100")} />
                  )}
                  
                  <div className="absolute left-0 top-1.5">
                     <Avatar fullName={actor.fullName} initials={actor.initials} size={24} className={cn("ring-4 shadow-xl", isDarkMode ? "ring-black shadow-black/40" : "ring-white shadow-slate-200/50")} />
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className={cn("text-xs font-medium tracking-wide transition-colors group-hover/audit:text-accent", isDarkMode ? "text-white/90" : "text-slate-900")}>{actor.fullName}</span>
                      <span className="text-[10px] text-app-muted font-medium tabular-nums">{formatRelative(activity.timestamp)}</span>
                    </div>
                    <p className="text-xs text-app-muted leading-relaxed line-clamp-2">
                      {activity.content}
                    </p>
                  </div>
                </div>
              );
            })}
            
            {activities.length === 0 && (
              <div className="py-20 text-center text-app-muted space-y-3">
                <div className={cn("w-10 h-10 rounded-xl border mx-auto flex items-center justify-center shadow-sm", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                   <Activity size={18} className="opacity-40" />
                </div>
                <p className="text-sm font-medium opacity-80">Registry Standby</p>
              </div>
            )}
            
            <div className={cn("pt-4 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
              <Link to="/campaigns" className="block text-center text-[9px] font-medium text-app-muted hover:text-accent uppercase tracking-[0.3em] py-2 transition-all hover:scale-105">
                View Detailed Metadata
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

