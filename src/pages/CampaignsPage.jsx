import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { 
  Plus, Grid, List as ListIcon, Search, Filter, 
  MoreVertical, Edit2, Copy, Archive, Trash2, 
  Calendar, CreditCard, ChevronRight, Layers, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusPill } from '@/components/ui/Badge';
import { ProgressBar, ChannelIcon, Avatar } from '@/components/ui/Avatar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CURRENCY_FORMATTER, STATUSES } from '@/lib/constants';
import { formatDate } from '@/lib/dateUtils';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CampaignsPage() {
  const { user } = useAuthStore();
  const { campaigns, deleteCampaign, duplicateCampaign } = useCampaignStore();
  const { deliverables } = useDeliverableStore();
  const { searchQuery, setSearchQuery, isDarkMode } = useUIStore();
  const [view, setView] = useState('grid');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null, name: '' });

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      if (c.deleted) return false;
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           c.client.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [campaigns, searchQuery, statusFilter]);

  const handleDelete = async (id, name) => {
    try {
      await deleteCampaign(id, user?.id);
      toast.success(`"${name}" deleted successfully`, {
        style: { borderRadius: '1.5rem', background: '#0f172a', color: '#fff', fontWeight: 'bold', border: '1px solid rgba(255,255,255,0.1)', padding: '1rem 1.5rem' }
      });
    } catch (error) {
      toast.error('Failed to delete campaign. Check permissions.');
      console.error(error);
    }
  };

  return (
    <div className="space-y-8 font-sans pb-12">
      <header className={cn("flex flex-col md:flex-row md:items-end justify-between gap-6 py-8 border-b mb-4 max-w-full overflow-hidden transition-all duration-500", isDarkMode ? "border-white/5" : "border-slate-200/60")}>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1.5 min-w-0 flex-1"
        >
          <div className="flex items-center gap-2 mb-2">
             <span className="text-[11px] font-semibold text-indigo-500 uppercase tracking-widest">Deployment Pipeline</span>
             <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/20" : "bg-slate-300")} />
             <span className="text-[11px] font-medium text-app-muted uppercase tracking-widest">Operational Console</span>
          </div>
          <h2 className={cn("text-3xl font-semibold tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>
            Active <span className="text-app-muted font-normal">Initiatives</span>
          </h2>
          <p className="text-app-muted text-[13px] font-medium leading-relaxed">Orchestrate and scale your marketing performance across distributed networks.</p>
        </motion.div>
        
        <Link to="/campaigns/new" className="shrink-0">
          <button className={cn(
            "flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-[13px] font-medium transition-all shadow-sm group",
            isDarkMode 
              ? "bg-white text-black hover:bg-slate-100" 
              : "bg-slate-900 text-white hover:bg-slate-800"
          )}>
            <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />
            Launch Initiative
          </button>
        </Link>
      </header>

      {/* Filter Bar */}
      <div className={cn("p-2 lg:p-4 rounded-2xl border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-20 transition-all duration-300", isDarkMode ? "bg-white/[0.02]" : "bg-white")}>
        <div className="flex overflow-x-auto pb-2 lg:pb-0 gap-1.5 scrollbar-hide">
          {['all', 'active', 'draft', 'completed', 'on_hold'].map(f => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-[13px] font-medium capitalize transition-all whitespace-nowrap",
                statusFilter === f 
                  ? (isDarkMode 
                      ? "bg-white text-black shadow-sm shrink-0" 
                      : "bg-slate-900 text-white shadow-sm shrink-0")
                  : (isDarkMode 
                      ? "text-slate-400 hover:text-white hover:bg-white/5" 
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-100")
              )}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group flex-1 md:flex-none">
            <Search size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-app-muted group-focus-within:text-app-text transition-colors" />
            <input 
              type="text" 
              placeholder="Search initiatives..."
              className={cn("border rounded-xl pl-10 pr-4 py-2 text-[13px] font-medium tracking-tight focus:outline-none transition-all w-full md:w-[300px] shadow-sm", 
                isDarkMode 
                  ? "bg-black/40 border-white/5 text-white focus:border-white/20 placeholder:text-slate-600" 
                  : "bg-slate-50 border-slate-100 text-slate-900 focus:border-indigo-200 placeholder:text-slate-400")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className={cn("flex items-center p-1 rounded-xl border shrink-0 shadow-sm", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100")}>
            <button 
              onClick={() => setView('grid')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'grid' ? (isDarkMode ? "bg-white text-black shadow-sm" : "bg-white text-slate-900 shadow-sm border border-slate-200") : "text-app-muted hover:text-app-text")}
            >
              <Grid size={16} strokeWidth={2.5} />
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn("p-1.5 rounded-lg transition-all", view === 'list' ? (isDarkMode ? "bg-white text-black shadow-sm" : "bg-white text-slate-900 shadow-sm border border-slate-200") : "text-app-muted hover:text-app-text")}
            >
              <ListIcon size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {filteredCampaigns.length > 0 ? (
        view === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredCampaigns.map((c, index) => {
                 const campaignDeliverables = deliverables.filter(d => d.campaignId === c.id && !d.deleted);
                 const completedCount = campaignDeliverables.filter(d => d.status === 'completed').length;
                 const progress = campaignDeliverables.length > 0 ? (completedCount / campaignDeliverables.length) * 100 : 0;
                 const usedChannels = [...new Set(campaignDeliverables.map(d => d.channel))];

                 return (
                   <motion.div 
                     layout
                     key={c.id} 
                     initial={{ opacity: 0, y: 20, scale: 0.98 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     transition={{ duration: 0.2, delay: index * 0.05 }}
                     className={cn("group rounded-[16px] border overflow-hidden shadow-sm transition-all duration-500 flex flex-col h-full relative hover:-translate-y-1 hover:shadow-xl", isDarkMode ? "bg-white/[0.02] border-white/5 hover:border-white/10" : "bg-white border-slate-200/60 hover:shadow-indigo-500/10 hover:border-indigo-100")}
                   >
                     {/* Card Header/Gradient */}
                     <div className={cn("h-32 relative overflow-hidden flex items-center px-6", isDarkMode ? "bg-black/20" : "bg-slate-50")}>
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent opacity-50" />
                        
                        <div className="relative z-10 flex items-center justify-between w-full mt-2">
                           <div className="flex -space-x-3">
                             {usedChannels.length > 0 ? usedChannels.slice(0, 4).map((chan, i) => (
                               <div 
                                 key={chan} 
                                 className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shadow-lg transform transition-all duration-300 group-hover:-translate-y-1 group-hover:z-20", isDarkMode ? "bg-slate-900 border-slate-800 text-slate-300" : "bg-white border-slate-100 text-slate-600")}
                                 style={{ transitionDelay: `${i * 100}ms` }}
                               >
                                  <ChannelIcon channel={chan} size={18} />
                               </div>
                             )) : (
                               <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center border-dashed", isDarkMode ? "bg-slate-900 border-white/10 text-app-muted" : "bg-slate-50 border-slate-200 text-slate-300")}>
                                 <Plus size={18} />
                               </div>
                             )}
                             {usedChannels.length > 4 && (
                               <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shadow-lg text-[11px] font-semibold tracking-tight transition-all duration-300 group-hover:-translate-y-1", isDarkMode ? "bg-white text-black border-slate-900" : "bg-slate-900 text-white border-slate-50")}>
                                 +{usedChannels.length - 4}
                               </div>
                             )}
                           </div>
                           <StatusPill status={c.status} className={cn("shadow-sm border font-medium px-4", isDarkMode ? "bg-black/60" : "bg-white/80")} />
                        </div>
                     </div>

                     <div className="p-6 flex-1 flex flex-col">
                       <div className="mb-auto">
                         <p className="text-[11px] text-indigo-500 font-medium uppercase tracking-widest leading-none mb-3">
                            {c.client || 'Internal Sub-System'}
                         </p>
                         <Link to={`/campaigns/${c.id}`}>
                           <h3 className={cn("font-medium text-xl tracking-tight leading-tight group-hover:text-indigo-500 transition-colors font-display break-words line-clamp-2", isDarkMode ? "text-white" : "text-slate-900")}>
                             {c.name}
                           </h3>
                         </Link>
                       </div>

                       <div className={cn("p-4 rounded-xl border space-y-4 mt-6", isDarkMode ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-100")}>
                         <div className={cn("flex justify-between items-center text-[11px] font-medium tracking-wide border p-2 rounded-lg shadow-sm", isDarkMode ? "text-slate-400 bg-white/5 border-white/5" : "text-slate-500 bg-white border-slate-100")}>
                           <Calendar size={14} className="text-app-muted" />
                           <span>{formatDate(c.startDate, 'dd MMM')} – {formatDate(c.endDate, 'dd MMM')}</span>
                         </div>
                         
                         <div className="space-y-2">
                           <div className="flex justify-between items-end">
                              <div>
                                 <span className="text-[10px] font-medium uppercase tracking-widest text-app-muted block mb-0.5">Yield</span>
                                 <span className={cn("text-[12px] font-semibold leading-none", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                                    {completedCount}<span className="mx-1 opacity-30">/</span>{campaignDeliverables.length}
                                 </span>
                              </div>
                              <div className="text-right">
                                 <span className="text-[10px] font-medium uppercase tracking-widest text-app-muted block mb-0.5">Execution</span>
                                 <span className={cn("text-sm font-semibold tabular-nums leading-none", isDarkMode ? "text-white" : "text-slate-900")}>
                                    {Math.round(progress)}<span className="text-[10px] ml-0.5 text-app-muted">%</span>
                                 </span>
                              </div>
                           </div>
                           <div className={cn("h-1.5 w-full rounded-full overflow-hidden shadow-inner", isDarkMode ? "bg-slate-800" : "bg-slate-200")}>
                             <div 
                               className="h-full bg-indigo-500 rounded-full transition-all duration-1000 ease-out" 
                               style={{ width: `${progress}%` }}
                             />
                           </div>
                         </div>
                       </div>
                     </div>

                     <div className={cn("p-4 px-6 border-t flex items-center justify-between", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-slate-50/50 border-slate-100")}>
                       <Link 
                         to={`/campaigns/${c.id}`}
                         className={cn("px-4 py-2 border rounded-lg text-[11px] font-medium transition-all group/link", isDarkMode ? "bg-white/5 hover:bg-white/10 text-white border-white/5" : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm")}
                       >
                         Manage Workspace <ChevronRight size={14} className="inline ml-1 group-hover/link:translate-x-1 transition-transform" />
                       </Link>
                       <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button 
                             onClick={async () => {
                               try {
                                 await duplicateCampaign(c.id, user?.id);
                                 toast.success('Initiative duplicated', {
                                   style: { borderRadius: '1.5rem', background: '#0f172a', color: '#fff', fontWeight: 'bold' }
                                 });
                               } catch (error) {
                                 toast.error('Failed to duplicate campaign');
                               }
                             }}
                             className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                             title="Duplicate"
                           >
                             <Copy size={16} />
                           </button>
                          <button 
                             onClick={() => setConfirmDelete({ isOpen: true, id: c.id, name: c.name })}
                             className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                             title="Delete"
                           >
                             <Trash2 size={16} />
                           </button>
                       </div>
                     </div>
                   </motion.div>
                 );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className={cn("backdrop-blur-3xl rounded-3xl border shadow-2xl overflow-hidden", isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200")}>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className={cn("border-b", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200")}>
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-medium text-app-muted tracking-wide uppercase">Initiative Name</th>
                    <th className="px-6 py-4 text-[11px] font-medium text-app-muted tracking-wide uppercase hidden md:table-cell">Client</th>
                    <th className="px-6 py-4 text-[11px] font-medium text-app-muted tracking-wide uppercase text-center hidden lg:table-cell">Priority</th>
                    <th className="px-6 py-4 text-[11px] font-medium text-app-muted tracking-wide uppercase">Status</th>
                    <th className="px-6 py-4 text-[11px] font-medium text-app-muted tracking-wide uppercase min-w-[150px]">Performance</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className={cn("divide-y", isDarkMode ? "divide-white/5" : "divide-slate-200")}>
                  <AnimatePresence>
                    {filteredCampaigns.map(c => {
                      const cDeliverables = deliverables.filter(d => d.campaignId === c.id && !d.deleted);
                      const cCompleted = cDeliverables.filter(d => d.status === 'completed').length;
                      const cProgress = cDeliverables.length > 0 ? (cCompleted / cDeliverables.length) * 100 : 0;
                      const cChannels = [...new Set(cDeliverables.map(d => d.channel))];

                      return (
                        <motion.tr 
                          key={c.id} 
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className={cn("transition-colors group cursor-pointer", isDarkMode ? "hover:bg-white/5" : "hover:bg-slate-50")}
                        >
                          <td className="px-6 py-4 max-w-[200px] truncate">
                            <Link to={`/campaigns/${c.id}`} className={cn("font-medium text-[14px] hover:text-indigo-400 font-display transition-colors block truncate", isDarkMode ? "text-white" : "text-slate-900")}>{c.name}</Link>
                            <div className="flex items-center gap-3 mt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                               {cChannels.length > 0 ? (
                                 <div className="flex -space-x-1.5">
                                   {cChannels.slice(0, 3).map(chan => (
                                     <div key={chan} className={cn("w-5 h-5 rounded-md border flex items-center justify-center shadow-lg", isDarkMode ? "bg-slate-800 text-slate-400 border-slate-700" : "bg-white text-slate-500 border-slate-200")}>
                                       <ChannelIcon channel={chan} size={10} />
                                     </div>
                                   ))}
                                   {cChannels.length > 3 && (
                                     <div className={cn("w-5 h-5 rounded-md border flex items-center justify-center text-[8px] font-medium shadow-lg", isDarkMode ? "bg-white text-black border-white" : "bg-black text-white border-black")}>
                                       +{cChannels.length - 3}
                                     </div>
                                   )}
                                 </div>
                               ) : (
                                 <span className="text-[9px] font-bold text-app-muted uppercase tracking-widest">No Configured Channels</span>
                               )}
                            </div>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            <span className={cn("text-[11px] font-medium px-2.5 py-1 rounded-md border inline-block select-none", isDarkMode ? "text-slate-400 bg-white/5 border-white/5" : "text-slate-500 bg-slate-100 border-slate-200")}>{c.client || 'Internal'}</span>
                          </td>
                          <td className="px-6 py-4 text-center hidden lg:table-cell">
                            {c.priority && (
                               <span className={cn(
                                  "text-[11px] font-medium capitalize px-2.5 py-1 rounded-md border inline-block shadow-sm select-none",
                                  c.priority === 'urgent' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                                  c.priority === 'high' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                                  c.priority === 'medium' ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                                  (isDarkMode ? "bg-white/5 text-slate-400 border-white/10" : "bg-slate-100 text-slate-500 border-slate-200")
                               )}>
                                 {c.priority}
                               </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <StatusPill status={c.status} className={cn("shadow-sm border font-medium px-3", isDarkMode ? "bg-black/60" : "bg-white/80")} />
                          </td>
                          <td className="px-6 py-4">
                            <div className="w-full max-w-[200px]">
                               <div className="flex justify-between items-baseline mb-1.5 px-0.5">
                                 <span className={cn("text-[12px] font-medium tabular-nums", isDarkMode ? "text-white" : "text-slate-900")}>{Math.round(cProgress)}%</span>
                                 <span className="text-[10px] font-medium text-app-muted uppercase tracking-widest">Yield: {cCompleted}/{cDeliverables.length}</span>
                               </div>
                               <div className={cn("h-1.5 w-full rounded-full overflow-hidden shadow-inner", isDarkMode ? "bg-slate-800" : "bg-slate-200")}>
                                 <div 
                                   className="h-full bg-indigo-500 rounded-full transition-all" 
                                   style={{ width: `${cProgress}%` }}
                                 />
                               </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2 translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                              <button 
                                onClick={async (e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  try {
                                    await duplicateCampaign(c.id, user?.id);
                                    toast.success('Initiative duplicated', {
                                      style: { borderRadius: '1.5rem', background: isDarkMode ? '#0f172a' : '#fff', color: isDarkMode ? '#fff' : '#000', fontWeight: 'bold' }
                                    });
                                  } catch (error) {
                                    toast.error('Failed to duplicate campaign');
                                  }
                                }}
                                className="p-2 text-app-muted hover:text-indigo-500 hover:bg-indigo-500/10 rounded-lg transition-all"
                                title="Duplicate"
                              >
                                <Copy size={16} />
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setConfirmDelete({ isOpen: true, id: c.id, name: c.name })
                                }}
                                className="p-2 text-app-muted hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                              <Link to={`/campaigns/${c.id}`} className="text-app-muted hover:text-app-text hover:bg-app-text/5 p-2 rounded-lg transition-all">
                                <ChevronRight size={18} strokeWidth={3} />
                              </Link>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn("flex flex-col items-center justify-center py-32 text-center backdrop-blur-3xl rounded-3xl border shadow-2xl px-10", isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200")}
        >
          <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center mb-6 border shadow-sm", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-200")}>
            <Layers size={32} className="text-app-muted" strokeWidth={1.5} />
          </div>
          <h3 className={cn("text-xl font-semibold tracking-tight font-display mb-2", isDarkMode ? "text-white" : "text-slate-900")}>
            {searchQuery ? "No matching initiatives found" : "No active initiatives"}
          </h3>
          <p className="text-app-muted text-sm max-w-sm mx-auto mb-8">
            {searchQuery 
              ? `No results for "${searchQuery}" across active initiatives.` 
              : "Launch your first initiative to begin execution tracking and team orchestration."}
          </p>
          {!searchQuery && (
            <Link to="/campaigns/new">
              <button className="btn-primary flex items-center justify-center gap-2">
                 Launch Workspace
              </button>
            </Link>
          )}
        </motion.div>
      )}
      
      <ConfirmDialog 
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ ...confirmDelete, isOpen: false })}
        onConfirm={() => handleDelete(confirmDelete.id, confirmDelete.name)}
        title="Delete Initiative"
        description={`Are you sure you want to delete "${confirmDelete.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
