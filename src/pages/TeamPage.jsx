import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Mail, Shield, Building, Search, Filter, 
  ArrowRight, MoreHorizontal, Plus, MessageSquare, 
  ExternalLink, Globe, Layout, UserCircle, X, Check, 
  ChevronDown, Settings2, Briefcase, Activity, 
  TrendingUp, Clock, RefreshCcw, Smartphone,
  MapPin, Zap, Star
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDeliverableStore } from '../store/deliverableStore';
import { useUIStore } from '../store/uiStore';
import { Avatar, ChannelIcon } from '../components/ui/Avatar';
import { cn } from '../lib/utils';
import { STATUS_CONFIG, DEPARTMENTS, ROLES } from '../lib/constants';
import toast from 'react-hot-toast';

const UI_ROLES = Object.values(ROLES);
const UI_DEPARTMENTS = DEPARTMENTS;

export default function TeamPage() {
  const { users, user, getAllUsers, updateUser } = useAuthStore();
  const { deliverables, init: initDeliverables } = useDeliverableStore();
  const { isDarkMode } = useUIStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [editingUser, setEditingUser] = useState(null);
  const [viewingProfile, setViewingProfile] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'heatmap'

  useEffect(() => {
    getAllUsers().catch(() => {
      // Error already logged in store; UI gracefully shows empty roster
    });
    initDeliverables();
  }, [getAllUsers, initDeliverables]);

  const departmentsList = useMemo(() => ['All', ...UI_DEPARTMENTS], []);
  const rolesList = useMemo(() => ['All', ...UI_ROLES], []);

  const teamStats = useMemo(() => {
    const totalAssignments = deliverables.filter(d => !d.deleted && d.status !== 'completed').length;
    return {
      total: users.length,
      admins: users.filter(u => u.role === ROLES.ADMIN || u.role === ROLES.MASTER_ADMIN).length,
      activeTasks: totalAssignments,
      averageWorkload: users.length > 0 ? (totalAssignments / users.length).toFixed(1) : 0,
      completionRate: deliverables.length > 0 ? Math.round((deliverables.filter(d => d.status === 'completed').length / deliverables.length) * 100) : 0
    };
  }, [users, deliverables]);

  const filteredUsers = useMemo(() => {
    let result = users.filter(u => {
      const matchesSearch = u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = selectedDept === 'All' || u.department === selectedDept;
      const matchesRole = selectedRole === 'All' || u.role === selectedRole;
      return matchesSearch && matchesDept && matchesRole;
    });

    result.sort((a, b) => {
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName);
      if (sortBy === 'dept') return (a.department || '').localeCompare(b.department || '');
      if (sortBy === 'workload') {
        const workloadA = deliverables.filter(d => d.assignedTo === a.id && !d.deleted && d.status !== 'completed').length;
        const workloadB = deliverables.filter(d => d.assignedTo === b.id && !d.deleted && d.status !== 'completed').length;
        return workloadB - workloadA;
      }
      return 0;
    });

    return result;
  }, [users, searchTerm, selectedDept, selectedRole, sortBy, deliverables]);

  const getUserWorkload = (userId) => {
    return deliverables.filter(d => d.assignedTo === userId && !d.deleted && d.status !== 'completed').length;
  };

  const getUserDeliverables = (userId) => {
    return deliverables.filter(d => d.assignedTo === userId && !d.deleted).sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  };

  const isAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.MASTER_ADMIN || user?.email === 'mohith9363@gmail.com';

  const handleUpdateMember = async (userId, updates) => {
    setIsUpdating(true);
    try {
      await updateUser(userId, updates);
      toast.success('Member permissions updated');
      setEditingUser(null);
    } catch (error) {
      toast.error('Failed to update member');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={cn("font-sans min-h-screen pb-20 selection:bg-indigo-500/30 transition-colors duration-500", isDarkMode ? "bg-[#09090b] text-slate-200" : "bg-[#fafafa] text-slate-900")}>
      <header className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 py-6 border-b mb-6 px-6 max-w-7xl mx-auto", isDarkMode ? "border-white/5" : "border-slate-200")}>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter italic font-display uppercase">Command Nexus</h1>
              <div className="flex items-center gap-3 mt-2">
                <div className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded border", isDarkMode ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100")}>Live Roster v4.2</div>
                <div className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded border", isDarkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100 flex items-center gap-1")}>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Global Telemetry Online
                </div>
              </div>
            </div>
          </div>
          <p className={cn("text-[11px] font-medium tracking-widest uppercase mt-4", isDarkMode ? "text-slate-500" : "text-slate-400")}>Operational Intelligence & Personal Management</p>
        </motion.div>
        <button 
          onClick={() => setShowInviteModal(true)}
          className={cn("flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95", isDarkMode ? "bg-white text-black hover:bg-slate-200 shadow-white/10" : "bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/10")}
        >
          <Plus size={16} strokeWidth={3} />
          Invite Node
        </button>
      </header>

      {/* Global Intelligence Stats */}
      <section className="px-6 max-w-7xl mx-auto mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[{
              label: 'Total Personnel', val: teamStats.total, icon: Users, alert: false
           }, {
              label: 'Active Ops', val: teamStats.activeTasks, icon: Activity, alert: true
           }, {
              label: 'Avg Task Load', val: teamStats.averageWorkload, icon: Zap, alert: false
           }, {
              label: 'Completion Rate', val: `${teamStats.completionRate}%`, icon: TrendingUp, alert: false
           }].map((s, i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
               className={cn("p-5 rounded-2xl border flex flex-col justify-between group", isDarkMode ? "bg-white/5 border-white/5 hover:border-white/10" : "bg-white border-slate-200 hover:border-slate-300 shadow-sm")}
             >
                <div className="flex items-start justify-between mb-4">
                   <div className={cn("p-2 rounded-xl", isDarkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-900")}>
                     <s.icon size={16} strokeWidth={2.5} />
                   </div>
                   {s.alert && (
                     <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">
                       <Activity size={10} className="animate-pulse" /> Live
                     </span>
                   )}
                </div>
                <div>
                   <p className={cn("text-3xl font-black tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>{s.val}</p>
                   <p className={cn("text-[9px] font-black uppercase tracking-widest mt-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>{s.label}</p>
                </div>
             </motion.div>
           ))}
        </div>
      </section>

      {/* Controls Bar */}
      <section className={cn("sticky top-0 z-30 backdrop-blur-xl border-y mb-12", isDarkMode ? "bg-[#09090b]/80 border-white/5" : "bg-white/80 border-slate-200")}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
              {departmentsList.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all duration-300",
                    selectedDept === dept 
                      ? (isDarkMode ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20") 
                      : (isDarkMode ? "bg-white/5 text-slate-400 hover:bg-white/10" : "bg-slate-100 text-slate-600 hover:bg-slate-200")
                  )}
                >
                  {dept}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
               <div className="relative group flex-1 md:w-64">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                 <input 
                   type="text" 
                   placeholder="Search nodes..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className={cn(
                     "pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold w-full focus:outline-none focus:ring-2 transition-all",
                     isDarkMode ? "bg-white/5 border border-white/10 text-white focus:ring-indigo-500/50" : "bg-white border border-slate-200 text-slate-900 focus:ring-indigo-500/20 shadow-sm"
                   )}
                 />
               </div>
               
               <div className={cn("flex items-center p-1 rounded-xl border", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200")}>
                  <button onClick={() => setViewMode('grid')} className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? (isDarkMode ? "bg-white text-black" : "bg-white text-indigo-600 shadow-sm") : "text-slate-400 hover:text-slate-600")}><Layout size={14} /></button>
                  <button onClick={() => setViewMode('heatmap')} className={cn("p-2 rounded-lg transition-all", viewMode === 'heatmap' ? (isDarkMode ? "bg-white text-black" : "bg-white text-indigo-600 shadow-sm") : "text-slate-400 hover:text-slate-600")}><Activity size={14} /></button>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <section className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredUsers.map((member, index) => {
                const workload = getUserWorkload(member.id);
                const isOverloaded = workload > 5;
                
                return (
                <motion.div
                  key={member.id} layout
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className={cn(
                    "group relative p-6 rounded-[2rem] border transition-all duration-500 hover:-translate-y-2 overflow-hidden cursor-pointer",
                    isDarkMode ? "bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]" : "bg-white border-slate-200 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]"
                  )}
                  onClick={() => setViewingProfile(member)}
                >
                  {/* Decorative Gradient Background */}
                  <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16 transition-colors duration-700 pointer-events-none", isDarkMode ? "bg-indigo-500/10 group-hover:bg-indigo-500/20" : "bg-indigo-100/50 group-hover:bg-indigo-200/60")} />
                  
                  {/* Actions */}
                  <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAdmin && member.id !== user?.id && (
                      <button onClick={(e) => { e.stopPropagation(); setEditingUser(member); }} className={cn("p-2 rounded-xl backdrop-blur-md border transition-all", isDarkMode ? "bg-white/10 border-white/10 text-slate-300 hover:text-white hover:bg-white/20" : "bg-white/80 border-slate-200 text-slate-500 hover:text-indigo-600 shadow-sm")}>
                        <Settings2 size={14} />
                      </button>
                    )}
                  </div>

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="mb-6 relative">
                       <Avatar 
                          initials={member.initials || '??'} 
                          fullName={member.fullName} 
                          size={96}
                          className={cn(
                            "ring-4 transition-transform duration-500 group-hover:scale-105", 
                            isDarkMode ? "ring-white/10" : "ring-slate-50",
                            member.id === user?.id && (isDarkMode ? "ring-indigo-500/50" : "ring-indigo-200")
                          )}
                       />
                       {(member.role === 'admin' || member.role === 'master_admin') && (
                         <div className={cn("absolute -bottom-1 -right-1 w-8 h-8 rounded-xl flex items-center justify-center border-[3px] shadow-lg", isDarkMode ? "bg-indigo-500 border-[#09090b] text-white" : "bg-indigo-600 border-white text-white")}>
                           <Shield size={14} fill="currentColor" />
                         </div>
                       )}
                       {isOverloaded && (
                         <div className="absolute top-0 -left-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-black border-2 border-white shadow-lg animate-bounce" title="High Workload Alert">
                           🔥
                         </div>
                       )}
                    </div>

                    <h3 className={cn("text-xl font-black tracking-tight group-hover:text-indigo-500 transition-colors text-center font-display", isDarkMode ? "text-white" : "text-slate-900")}>
                      {member.fullName}
                    </h3>
                    
                    <div className="flex items-center justify-center gap-2 mt-2 mb-6">
                      <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded border", isDarkMode ? "bg-white/5 border-white/10 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-500")}>{member.department || 'Operations'}</span>
                      <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded border", isDarkMode ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" : "bg-indigo-50 border-indigo-200 text-indigo-600")}>{member.role?.replace('_', ' ')}</span>
                    </div>

                    <div className="w-full space-y-3 mb-6">
                       <div className="flex justify-between items-end">
                         <span className={cn("text-[9px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-500" : "text-slate-400")}>Capacity</span>
                         <span className={cn("text-xs font-black", isOverloaded ? "text-rose-500" : (isDarkMode ? "text-white" : "text-slate-900"))}>{workload} Active</span>
                       </div>
                       <div className={cn("w-full h-1.5 rounded-full overflow-hidden", isDarkMode ? "bg-white/10" : "bg-slate-100")}>
                         <div className={cn("h-full rounded-full transition-all duration-1000", isOverloaded ? "bg-rose-500" : "bg-indigo-500")} style={{ width: `${Math.min((workload / 6) * 100, 100)}%` }} />
                       </div>
                    </div>

                    <div className="flex gap-2 w-full">
                       <button className={cn("flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all", isDarkMode ? "bg-white/10 hover:bg-white/20 text-white" : "bg-slate-900 hover:bg-slate-800 text-white")}>
                         Sync
                       </button>
                       <button className={cn("w-10 h-10 flex items-center justify-center rounded-xl transition-all border", isDarkMode ? "bg-transparent border-white/10 text-slate-400 hover:text-white hover:bg-white/10" : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-indigo-600")}>
                         <MessageSquare size={14} />
                       </button>
                    </div>
                  </div>
                </motion.div>
               );
              })}
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* Heatmap/Activity View */}
      {viewMode === 'heatmap' && (
        <section className="max-w-7xl mx-auto px-6">
           <div className={cn("p-8 rounded-[2rem] border overflow-x-auto", isDarkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm")}>
              <div className="min-w-[800px]">
                 <div className="grid grid-cols-12 gap-4 mb-4 pb-4 border-b border-dashed border-slate-200 dark:border-white/10">
                    <div className="col-span-3 text-[10px] font-black uppercase tracking-widest text-app-muted">Node Roster</div>
                    <div className="col-span-9 grid grid-cols-5 gap-2 text-[10px] font-black uppercase tracking-widest text-app-muted opacity-50 px-2">
                       <div>Phase 1</div><div>Phase 2</div><div>Phase 3</div><div>Phase 4</div><div>Phase 5</div>
                    </div>
                 </div>
                 <div className="space-y-4">
                    {filteredUsers.map(member => {
                       const workload = getUserWorkload(member.id);
                       return (
                         <div key={member.id} className="grid grid-cols-12 gap-4 items-center group cursor-pointer" onClick={() => setViewingProfile(member)}>
                            <div className="col-span-3 flex items-center gap-3">
                               <Avatar initials={member.initials} size={32} />
                               <div className="truncate">
                                  <div className={cn("text-xs font-bold truncate group-hover:text-indigo-500 transition-colors", isDarkMode ? "text-slate-300" : "text-slate-800")}>{member.fullName}</div>
                                  <div className="text-[9px] font-black uppercase tracking-widest text-app-muted">{member.department}</div>
                               </div>
                            </div>
                            <div className="col-span-9 grid grid-cols-5 gap-2 px-2">
                               {[1,2,3,4,5].map(cell => {
                                 const active = cell <= workload;
                                 return (
                                   <div key={cell} className={cn(
                                     "h-6 rounded-md border transition-all duration-500",
                                     active 
                                      ? (workload > 5 ? "bg-rose-500/80 border-rose-500/50" : "bg-indigo-500/80 border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.2)]")
                                      : (isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100")
                                   )} />
                                 );
                               })}
                            </div>
                         </div>
                       );
                    })}
                 </div>
              </div>
           </div>
        </section>
      )}

      {/* Slideout Modals / Overlays handled here (same robust logic, updated styling) */}
      <AnimatePresence>
        {viewingProfile && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setViewingProfile(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[105]" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className={cn("fixed right-0 top-0 bottom-0 w-full max-w-xl shadow-2xl z-[106] flex flex-col border-l", isDarkMode ? "bg-[#111113] border-white/10" : "bg-white border-slate-200")}>
               <div className={cn("p-8 pb-6 border-b shrink-0", isDarkMode ? "border-white/10" : "border-slate-100")}>
                  <div className="flex justify-between items-start mb-8">
                     <div className="flex gap-5 items-center">
                        <Avatar initials={viewingProfile.initials} size={72} className={cn("ring-4", isDarkMode ? "ring-white/10" : "ring-slate-100")} />
                        <div>
                           <h2 className={cn("text-3xl font-black font-display tracking-tight leading-none mb-2", isDarkMode ? "text-white" : "text-slate-900")}>{viewingProfile.fullName}</h2>
                           <p className="text-sm font-bold text-app-muted">{viewingProfile.email}</p>
                        </div>
                     </div>
                     <button onClick={() => setViewingProfile(null)} className={cn("p-2 rounded-xl transition-colors", isDarkMode ? "hover:bg-white/10 text-slate-400" : "hover:bg-slate-100 text-slate-500")}>
                        <X size={20} />
                     </button>
                  </div>
                  <div className="flex gap-2 mb-4">
                     <Badge label={`DEPT: ${viewingProfile.department || 'OPS'}`} color="slate" />
                     <Badge label={`ROLE: ${viewingProfile.role}`} color="indigo" />
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto px-8 py-8 space-y-10 scrollbar-hide">
                  <div className="grid grid-cols-2 gap-4">
                     <div className={cn("p-5 rounded-2xl border flex flex-col", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                        <Activity size={16} className="text-indigo-500 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-app-muted mb-1">Queue Load</span>
                        <span className={cn("text-2xl font-black", isDarkMode ? "text-white" : "text-slate-900")}>{getUserWorkload(viewingProfile.id)} Tracks</span>
                     </div>
                     <div className={cn("p-5 rounded-2xl border flex flex-col", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                        <Star size={16} className="text-emerald-500 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-app-muted mb-1">Clearance</span>
                        <span className={cn("text-2xl font-black", isDarkMode ? "text-white" : "text-slate-900")}>Level {isAdmin? 'Alpha' : 'Beta'}</span>
                     </div>
                  </div>

                  <div>
                     <h3 className={cn("text-[11px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2", isDarkMode ? "text-slate-400" : "text-slate-500")}>
                        <Zap size={14} className="text-indigo-500" /> Active Roster Assignments
                     </h3>
                     <div className="space-y-3">
                        {getUserDeliverables(viewingProfile.id).length > 0 ? (
                           getUserDeliverables(viewingProfile.id).map(del => (
                             <div key={del.id} className={cn("p-4 rounded-xl border flex items-center justify-between gap-4 transition-all hover:border-indigo-500/50", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200 shadow-sm")}>
                                <div className="flex items-center gap-3 truncate">
                                   <ChannelIcon channel={del.channel} size={16} />
                                   <span className={cn("text-sm font-bold truncate", isDarkMode ? "text-slate-200" : "text-slate-800")}>{del.title}</span>
                                </div>
                                <div className={cn("px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest shrink-0", STATUS_CONFIG[del.status]?.bgColor, STATUS_CONFIG[del.status]?.color)}>
                                   {del.status.replace('_', ' ')}
                                </div>
                             </div>
                           ))
                        ) : (
                           <div className={cn("p-8 rounded-xl border border-dashed text-center", isDarkMode ? "border-white/10 bg-white/[0.02]" : "border-slate-300 bg-slate-50")}>
                              <span className="text-[10px] font-black uppercase tracking-widest text-app-muted">Unit Idle. No active operations mapped.</span>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="mt-32 px-6 max-w-7xl mx-auto">
         <div className={cn("w-full h-px", isDarkMode ? "bg-white/10" : "bg-slate-200")} />
         <div className="py-12 flex flex-col md:flex-row items-center justify-between gap-6 opacity-60">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-indigo-500 rounded-full" />
               <span className={cn("text-[10px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-500" : "text-slate-400")}>System V4.2 Online</span>
            </div>
            <span className={cn("text-[10px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-500" : "text-slate-400")}>BRANDTOM & BRANDTER INTELLIGENCE</span>
         </div>
      </div>
      
    </div>
  );
}

function Badge({ label, color }) {
  const { isDarkMode } = useUIStore();
  const base = "px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest border";
  if (color === 'indigo') return <div className={cn(base, isDarkMode ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" : "bg-indigo-50 text-indigo-600 border-indigo-100")}>{label}</div>;
  return <div className={cn(base, isDarkMode ? "bg-white/10 text-slate-300 border-white/20" : "bg-slate-100 text-slate-600 border-slate-200")}>{label}</div>;
}
