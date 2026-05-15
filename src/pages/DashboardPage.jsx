import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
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

export default function DashboardPage() {
  const { user, users } = useAuthStore();
  const { campaigns } = useCampaignStore();
  const { deliverables, activities } = useDeliverableStore();

  // Date constants for trends
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Stats Logic
  const allCampaigns = campaigns.filter(c => !c.deleted);
  const activeCampaignsCount = allCampaigns.filter(c => c.status === 'active').length;
  const recentCampaignsCount = allCampaigns.filter(c => new Date(c.createdAt) > sevenDaysAgo).length;

  const allDeliverables = deliverables.filter(d => !d.deleted);
  const totalDeliverablesCount = allDeliverables.length;
  const recentDeliverablesCount = allDeliverables.filter(d => new Date(d.createdAt) > sevenDaysAgo).length;

  const completedDeliverables = allDeliverables.filter(d => d.status === 'completed');
  const completionRate = totalDeliverablesCount > 0 ? Math.round((completedDeliverables.length / totalDeliverablesCount) * 100) : 0;
  
  // Completion rate trend (percentage of total deliverables completed in the last 7 days)
  const recentCompletions = completedDeliverables.filter(d => new Date(d.updatedAt || d.createdAt) > sevenDaysAgo).length;
  const completionTrend = totalDeliverablesCount > 0 ? Math.min(100, Math.round((recentCompletions / totalDeliverablesCount) * 100)) : 0;

  const upcomingDeadlinesCount = allDeliverables.filter(d => 
    d.status !== 'completed' && 
    d.status !== 'live' &&
    new Date(d.dueDate) > now && 
    new Date(d.dueDate) < new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
  ).length;

  const recentDisplayCampaigns = allCampaigns.slice(0, 4);
  const recentActivitiesList = activities.slice(0, 6);

  const stats = [
    { 
      label: 'Active Campaigns', 
      value: activeCampaignsCount, 
      icon: Layers, 
      color: 'bg-indigo-50 text-indigo-600', 
      trend: recentCampaignsCount > 0 ? `+${recentCampaignsCount} new` : 'Stable',
      trendType: recentCampaignsCount > 0 ? 'positive' : 'neutral'
    },
    { 
      label: 'Total Deliverables', 
      value: totalDeliverablesCount, 
      icon: CheckSquare, 
      color: 'bg-emerald-50 text-emerald-600', 
      trend: recentDeliverablesCount > 0 ? `+${recentDeliverablesCount} this week` : 'Stable',
      trendType: recentDeliverablesCount > 0 ? 'positive' : 'neutral'
    },
    { 
      label: 'Completion Rate', 
      value: `${completionRate}%`, 
      icon: TrendingUp, 
      color: 'bg-amber-50 text-amber-600', 
      trend: completionTrend > 0 ? `+${completionTrend}% gain` : 'Stable',
      trendType: completionTrend > 0 ? 'positive' : 'neutral'
    },
    { 
      label: 'Critical Deadlines', 
      value: upcomingDeadlinesCount, 
      icon: Clock, 
      color: 'bg-rose-50 text-rose-600', 
      trend: upcomingDeadlinesCount > 2 ? 'Action Required' : 'On Track',
      trendType: upcomingDeadlinesCount > 2 ? 'negative' : 'neutral'
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-10 font-sans pb-16">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-slate-100 mb-6">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter italic font-display uppercase">Overview</h1>
            <div className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded leading-none">System Live</div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight">
            Monitoring health for <span className="text-slate-900 font-bold">{user?.fullName.split(' ')[0]}'s</span> primary node.
          </p>
        </motion.div>
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.1 }}
        >
          <Link to="/campaigns/new">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 active:scale-95">
              <Plus size={14} />
              New Operation
            </button>
          </Link>
        </motion.div>
      </header>

      {/* KPI Cards */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat) => (
          <motion.div 
            key={stat.label} 
            variants={itemVariants}
            className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 hover:shadow-[0_20px_40px_rgb(0,0,0,0.12)] hover:border-slate-300 transition-all duration-500 group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-slate-50 to-transparent rounded-bl-[100px] -mr-8 -mt-8 transition-all duration-700 group-hover:bg-slate-100/50" />
            <div className="flex items-center justify-between mb-6">
              <div className={cn("p-2.5 rounded-xl transition-all duration-500 group-hover:scale-110", stat.color.replace('50', '500/10'))}>
                <stat.icon size={18} strokeWidth={2.5} className="group-hover:rotate-12 transition-transform" />
              </div>
              <div className={cn(
                "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-[0.1em] border",
                stat.trendType === 'positive' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                stat.trendType === 'negative' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                'bg-slate-50 text-slate-400 border-slate-100'
              )}>
                {stat.trend}
              </div>
            </div>
            
            <div className="relative z-10 mt-2">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-1 font-display group-hover:-translate-y-0.5 transition-transform duration-300">
                {stat.value}
              </h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Campaigns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Active Initiatives</h3>
            <Link to="/campaigns" className="text-[10px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest flex items-center gap-1.5 transition-all">
              View All <ChevronRight size={12} />
            </Link>
          </div>
          
          {recentDisplayCampaigns.length > 0 ? (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              {recentDisplayCampaigns.map((campaign) => (
                  <motion.div key={campaign.id} variants={itemVariants}>
                    <Link 
                      to={`/campaigns/${campaign.id}`}
                      className="bg-white rounded-3xl border border-slate-200/60 p-5 flex flex-col md:flex-row md:items-center justify-between group gap-6 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-slate-300 transition-all duration-500"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded-full">{campaign.client}</span>
                          <div className="w-1 h-1 rounded-full bg-slate-300" />
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{campaign.objective}</span>
                        </div>
                        <h4 className="font-bold text-xl text-slate-900 group-hover:translate-x-2 transition-transform duration-500 truncate font-display tracking-tight">
                          {campaign.name}
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-8 shrink-0">
                        <div className="hidden sm:block w-32 space-y-2">
                          {(() => {
                             const cDeliverables = deliverables.filter(d => d.campaignId === campaign.id && !d.deleted);
                             const cCompleted = cDeliverables.filter(d => d.status === 'completed').length;
                             const cProgress = cDeliverables.length > 0 ? (cCompleted / cDeliverables.length) * 100 : 0;
                             return (
                               <>
                                 <div className="flex justify-between items-baseline">
                                   <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                                   <span className="text-[10px] font-bold text-slate-900">{Math.round(cProgress)}%</span>
                                 </div>
                                 <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${cProgress}%` }}
                                      transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                                      className="h-full bg-slate-900 transition-colors" 
                                   />
                                 </div>
                               </>
                             );
                          })()}
                        </div>
                        <StatusPill status={campaign.status} />
                        <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 border-dashed rounded-2xl p-16 text-center">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-6 text-slate-300 border border-slate-100 shadow-sm">
                <Layers size={24} />
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-1">Initialize Workspace</h4>
              <p className="text-slate-500 text-sm font-medium mb-8">Deploy your first campaign tracking module.</p>
              <Link to="/campaigns/new">
                <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-[11px] font-semibold tracking-wide hover:bg-indigo-700 transition-all shadow-sm">Start Tracking</button>
              </Link>
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="space-y-6">
          <div className="px-1 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Audit Stream</h3>
            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-6 relative overflow-hidden"
          >
            {/* Ambient Background Blur for Audit Stream */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 filter blur-[60px] pointer-events-none rounded-full" />
            
            {recentActivitiesList.length > 0 ? (
              <div className="space-y-6">
                {recentActivitiesList.map((activity, idx) => {
                  const actor = users?.find(u => u.id === activity.actorId) || { fullName: 'System', role: 'System' };
                  const initials = actor.fullName.split(' ').map(n => n[0]).join('');
                  
                  return (
                    <motion.div 
                      key={activity.id} 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group relative pl-6 flex flex-col gap-2"
                    >
                      {/* Vertical Line */}
                      {idx !== recentActivitiesList.length - 1 && (
                        <div className="absolute left-[2px] top-4 bottom-[-24px] w-px bg-slate-100" />
                      )}
   
                      {/* Timeline Node */}
                      <div className="absolute left-[-2px] top-1 w-2 h-2 rounded-full border-2 border-white bg-slate-900 ring-4 ring-slate-50" />
   
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-900 uppercase">
                               {actor.fullName.split(' ')[0]}
                            </span>
                            <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">• {activity.type.replace('_', ' ')}</span>
                         </div>
                         <span className="text-[9px] font-medium text-slate-400">
                           {formatRelative(activity.timestamp)}
                         </span>
                      </div>
                      <p className="text-[12px] text-slate-500 font-medium leading-relaxed group-hover:text-slate-900 transition-colors">
                        {activity.content}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center">
                <Activity size={24} className="mx-auto text-slate-200 mb-4 stroke-1" />
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No activity logged</p>
              </div>
            )}
            
            <div className="pt-4 border-t border-slate-50 text-center">
              <Link to="/campaigns" className="text-[10px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">
                Event Archive
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>

  );
}

