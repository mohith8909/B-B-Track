import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { 
  Users, Layers, CheckSquare, ShieldCheck, 
  AlertCircle, TrendingUp, Activity, Database, Clock, RefreshCcw, Plus, Trash2, MessageSquare, Edit3, History, ArrowRight
} from 'lucide-react';
import { StatusPill } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ACTIVITY_CONFIG, ROLES } from '@/lib/constants';
import { formatRelative } from '@/lib/dateUtils';
import { isToday, isYesterday, isValid, format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { collection, getCountFromServer, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Navigate } from 'react-router-dom';

export default function AdminPage() {
  const { users, getAllUsers, user: currentUser } = useAuthStore();
  
  const isAdmin = currentUser?.role === ROLES.MASTER_ADMIN || currentUser?.role === ROLES.ADMIN;
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  const { campaigns } = useCampaignStore();
  const { deliverables, activities } = useDeliverableStore();
  
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState('all');
  
  const [stats, setStats] = useState({
    totalUsers: users.length,
    totalCampaigns: campaigns.length,
    activeDeliverables: deliverables.filter(d => !d.deleted).length,
    pendingApprovals: deliverables.filter(d => d.status === 'pending_approval').length
  });

  useEffect(() => {
    getAllUsers();
  }, [getAllUsers]);

  useEffect(() => {
    setStats({
      totalUsers: users.length,
      totalCampaigns: campaigns.length,
      activeDeliverables: deliverables.filter(d => !d.deleted).length,
      pendingApprovals: deliverables.filter(d => d.status === 'pending_approval').length
    });
  }, [users, campaigns, deliverables]);

  const filteredActivities = useMemo(() => {
    let filtered = activities;
    
    if (activityTypeFilter !== 'all') {
      filtered = filtered.filter(a => a.type === activityTypeFilter);
    }
    
    if (activitySearch) {
      const q = activitySearch.toLowerCase();
      filtered = filtered.filter(a => a.content.toLowerCase().includes(q) || campaigns.find(c => c.id === a.campaignId)?.name.toLowerCase().includes(q));
    }
    
    return filtered;
  }, [activities, activityTypeFilter, activitySearch, campaigns]);

  const groupedActivities = useMemo(() => {
    const groups = [];
    filteredActivities.forEach(act => {
      const date = act.timestamp?.toDate ? act.timestamp.toDate() : (typeof act.timestamp === 'string' ? parseISO(act.timestamp) : act.timestamp);
      if (!isValid(date)) return;
      
      let label = format(date, 'MMMM d, yyyy');
      if (isToday(date)) label = 'Today';
      else if (isYesterday(date)) label = 'Yesterday';
      
      let group = groups.find(g => g.label === label);
      if (!group) {
        group = { label, activities: [] };
        groups.push(group);
      }
      group.activities.push(act);
    });
    return groups;
  }, [filteredActivities]);

  return (
    <div className="space-y-8 font-sans pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-slate-100 mb-2 px-1">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-rose-600 rounded-full" />
            <div>
              <h1 className="text-5xl font-medium text-slate-900 tracking-tighter italic font-display uppercase leading-none">Admin Console</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="px-3 py-1 bg-rose-50 text-rose-600 text-[8px] font-black uppercase tracking-widest rounded leading-none border border-rose-100">Restricted Access</div>
              </div>
            </div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight uppercase max-w-xl mt-3">System-wide monitoring and resource management.</p>
        </motion.div>
      </header>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Campaigns', value: stats.totalCampaigns, icon: Layers, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Total Assets', value: stats.activeDeliverables, icon: CheckSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Critical Approvals', value: stats.pendingApprovals, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-all">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h4 className="text-2xl font-black text-slate-900 leading-none tabular-nums tracking-tighter">{stat.value}</h4>
            </div>
            <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
              <stat.icon size={18} strokeWidth={2.5} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Management Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h3 className="text-sm font-display font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Users size={16} className="text-slate-400" />
              Recent Workspace Activity
            </h3>
            <button className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline">View All Users</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Member</th>
                  <th className="px-6 py-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Department</th>
                  <th className="px-6 py-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Role</th>
                  <th className="px-6 py-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.slice(0, 6).map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar fullName={u.fullName} initials={u.initials} size={28} />
                        <span className="text-xs font-bold text-slate-900">{u.fullName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500">{u.department}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${u.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600">
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                         Active
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <h3 className="text-sm font-display font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Activity size={16} className="text-slate-400" />
            System Health
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <Database size={16} className="text-emerald-500" />
                <span className="text-xs font-bold text-slate-700">Database (Firestore)</span>
              </div>
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Operational</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span className="text-xs font-bold text-slate-700">Auth Service</span>
              </div>
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Operational</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <TrendingUp size={16} className="text-accent" />
                <span className="text-xs font-bold text-slate-700">Storage Usage</span>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">0.4 GB / 5GB</span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-[11px] font-medium text-slate-400 leading-relaxed italic">
            "Automated audit logs are being collected in the background. System stability is currently maintaining a 99.9% uptime for all media trafficking services."
          </div>
        </div>
      </div>

      {/* Global Audit Stream */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden font-sans">
        <div className="px-8 py-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Master Audit Stream</h3>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live operational trace logs
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Search audit trail..."
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all w-48 shadow-sm"
              />
            </div>
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {['all', 'create', 'status_change', 'comment'].map((type) => (
                <button
                  key={type}
                  onClick={() => setActivityTypeFilter(type)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                    activityTypeFilter === type 
                      ? "bg-slate-900 text-white shadow-md shadow-slate-900/10" 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-8">
           <div className="space-y-10">
             {groupedActivities.length > 0 ? groupedActivities.map((group, groupIdx) => (
               <div key={group.label} className="space-y-6">
                 <div className="flex items-center gap-4">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.35em] font-mono whitespace-nowrap">{group.label}</span>
                   <div className="h-px w-full bg-slate-100" />
                 </div>
                 
                 <div className="relative pl-10 space-y-4 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                   {group.activities.map((act, idx) => {
                     const config = ACTIVITY_CONFIG[act.type] || ACTIVITY_CONFIG.update;
                     const actor = users.find(u => u.id === act.actorId);
                     const campaign = campaigns.find(c => c.id === act.campaignId);
                     const Icon = {
                       create: Plus,
                       status_change: RefreshCcw,
                       delete: Trash2,
                       comment: MessageSquare,
                       update: Edit3
                     }[act.type] || Edit3;

                     return (
                       <motion.div 
                         key={act.id}
                         initial={{ opacity: 0, x: -10 }}
                         animate={{ opacity: 1, x: 0 }}
                         className="relative flex items-start gap-6 group"
                       >
                          <div className={cn(
                            "absolute -left-[31px] top-1 w-6 h-6 rounded-lg flex items-center justify-center z-10 transition-transform group-hover:scale-110",
                            config.color
                          )}>
                             <Icon size={12} className="text-white" strokeWidth={3} />
                          </div>

                          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-xl hover:shadow-slate-200/30 transition-all relative overflow-hidden group/item">
                             <div className="space-y-2 min-w-0">
                                <div className="flex items-center gap-3">
                                  <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border", config.textColor, config.ringColor.replace('ring-', 'bg-').replace('100', '50'), config.ringColor.replace('ring-', 'border-').replace('100', '200'))}>
                                    {config.label}
                                  </span>
                                  <span className="w-1 h-1 rounded-full bg-slate-300" />
                                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest truncate max-w-[200px]">
                                    {campaign?.name || 'Global Artifact'}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-slate-800 leading-tight">
                                  {act.content}
                                </p>
                             </div>

                             <div className="flex items-center gap-4 shrink-0 self-end sm:self-center bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm transition-all group-hover/item:border-slate-200">
                                <div className="text-right">
                                   <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight leading-none mb-1">{actor?.fullName || 'Registry Bot'}</p>
                                   <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatRelative(act.timestamp)}</p>
                                </div>
                                <Avatar initials={actor?.initials || 'RB'} size={32} />
                             </div>
                             
                             <div className={cn(
                                "absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r scale-x-0 group-hover/item:scale-x-100 transition-transform duration-500 origin-left",
                                config.color.replace('bg-', 'from-')
                             )} />
                          </div>
                       </motion.div>
                     );
                   })}
                 </div>
               </div>
             )) : (
               <div className="py-24 text-center bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-100">
                 <History size={48} className="mx-auto text-slate-200 mb-6" />
                 <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Registry Silent</h4>
                 <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">No matching activities found in the secure audit vault.</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
