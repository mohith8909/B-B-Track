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
  const { searchQuery, setSearchQuery } = useUIStore();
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
      toast.success(`"${name}" deleted successfully`);
    } catch (error) {
      toast.error('Failed to delete campaign. Check permissions.');
      console.error(error);
    }
  };

  return (
    <div className="space-y-8 font-sans pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-slate-100 mb-2 px-1">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter italic font-display uppercase">Initiatives</h1>
            <div className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest rounded leading-none">Deployment Center</div>
          </div>
          <p className="text-slate-400 text-[11px] font-medium tracking-tight">Orchestrate and scale your marketing performance.</p>
        </motion.div>
        <Link to="/campaigns/new">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 active:scale-95">
            <Plus size={16} strokeWidth={3} />
            New Initiative
          </button>
        </Link>
      </header>

      {/* Filter Bar */}
      <div className="bg-white/60 backdrop-blur-xl p-3 md:p-4 rounded-xl border border-slate-200/60 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex overflow-x-auto pb-2 lg:pb-0 gap-3 scrollbar-hide">
          {['all', 'active', 'draft', 'completed', 'on_hold'].map(f => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={cn(
                "px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all whitespace-nowrap active:scale-95",
                statusFilter === f 
                  ? "bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/10" 
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-900"
              )}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group flex-1 md:flex-none">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search initiatives..."
              className="bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/30 focus:bg-white w-full md:w-72 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center bg-slate-100/50 p-1 rounded-xl border border-slate-200/50">
            <button 
              onClick={() => setView('grid')}
              className={cn("p-2 rounded-lg transition-all", view === 'grid' ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-400 hover:text-slate-600")}
            >
              <Grid size={18} strokeWidth={2.5} />
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn("p-2 rounded-lg transition-all", view === 'list' ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-400 hover:text-slate-600")}
            >
              <ListIcon size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {filteredCampaigns.length > 0 ? (
        view === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredCampaigns.map((c, index) => {
               const campaignDeliverables = deliverables.filter(d => d.campaignId === c.id && !d.deleted);
               const completedCount = campaignDeliverables.filter(d => d.status === 'completed').length;
               const progress = campaignDeliverables.length > 0 ? (completedCount / campaignDeliverables.length) * 100 : 0;
               const usedChannels = [...new Set(campaignDeliverables.map(d => d.channel))];

               return (
                 <motion.div 
                   key={c.id} 
                   layout
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: index * 0.05 }}
                   className="group bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_-24px_rgba(0,0,0,0.15)] hover:-translate-y-2.5 transition-all duration-700 flex flex-col h-full"
                 >
                   {/* Card Header/Gradient */}
                   <div className="h-24 bg-slate-50 relative overflow-hidden flex items-center px-8">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent" />
                      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/50 rounded-full blur-2xl" />
                      
                      <div className="relative z-10 flex items-center justify-between w-full">
                         <div className="flex -space-x-2">
                           {usedChannels.slice(0, 4).map((chan, i) => (
                             <div 
                               key={chan} 
                               className="w-10 h-10 rounded-xl bg-white border-2 border-slate-50 flex items-center justify-center shadow-lg transform transition-transform hover:-translate-y-1 hover:z-20"
                               style={{ transitionDelay: `${i * 100}ms` }}
                             >
                                <ChannelIcon channel={chan} size={20} />
                             </div>
                           ))}
                           {usedChannels.length > 4 && (
                             <div className="w-10 h-10 rounded-xl bg-slate-900 border-2 border-slate-50 flex items-center justify-center shadow-lg text-[10px] font-black text-white">
                               +{usedChannels.length - 4}
                             </div>
                           )}
                         </div>
                         <StatusPill status={c.status} className="shadow-sm" />
                      </div>
                   </div>

                   <div className="p-8 pb-4 flex-1 space-y-6">
                     <div className="space-y-1.5">
                       <p className="text-[10px] text-indigo-500 font-black uppercase tracking-[0.25em] leading-none mb-2">
                          {c.client}
                       </p>
                       <Link to={`/campaigns/${c.id}`}>
                         <h3 className="font-display font-black text-xl text-slate-900 tracking-tight leading-none group-hover:text-indigo-600 transition-colors uppercase break-words">
                           {c.name}
                         </h3>
                       </Link>
                     </div>

                     <div className="space-y-5">
                       <div className="flex items-center gap-3 text-slate-500 bg-slate-50/50 p-3 rounded-2xl border border-slate-200/50 text-[11px] font-bold">
                         <Calendar size={14} className="text-slate-400" />
                         <span className="uppercase tracking-widest leading-none">{formatDate(c.startDate, 'dd MMM')} – {formatDate(c.endDate, 'dd MMM yyyy')}</span>
                       </div>
                       
                       <div className="space-y-3 pt-2">
                         <div className="flex justify-between items-end">
                            <div className="flex flex-col">
                               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Execution</span>
                               <span className="text-xl font-display font-black text-slate-900 tabular-nums leading-none">
                                  {Math.round(progress)}<span className="text-[10px] ml-0.5 text-slate-400">%</span>
                               </span>
                            </div>
                            <div className="text-right">
                               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 block">Yield</span>
                               <span className="text-xs font-black text-slate-900 uppercase tracking-widest leading-none">
                                  {completedCount}<span className="mx-1 opacity-20">/</span>{campaignDeliverables.length}
                               </span>
                            </div>
                         </div>
                         <ProgressBar value={progress} total={100} className="h-2 rounded-full bg-slate-100 ring-1 ring-slate-200/20" />
                       </div>
                     </div>
                   </div>

                   <div className="p-6 px-8 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                     <Link 
                       to={`/campaigns/${c.id}`}
                       className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] hover:text-indigo-700 flex items-center gap-2 transition-all group/link"
                     >
                       Manage Workspace <ChevronRight size={14} strokeWidth={3} className="group-hover/link:translate-x-1 transition-transform" />
                     </Link>
                     <div className="flex items-center gap-2">
                        <button 
                           onClick={async () => {
                             await duplicateCampaign(c.id, user?.id);
                             toast.success('Initiative duplicated');
                           }}
                           className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100"
                           title="Duplicate"
                         >
                           <Copy size={16} />
                         </button>
                        <button 
                           onClick={() => setConfirmDelete({ isOpen: true, id: c.id, name: c.name })}
                           className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100"
                           title="Delete"
                         >
                           <Trash2 size={16} />
                         </button>
                     </div>
                   </div>
                 </motion.div>
               );
            })}
          </div>
        ) : (
          <div className="card-premium overflow-hidden border-transparent">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Initiative Name</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Client</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Priority</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Performance</th>
                    <th className="px-8 py-5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCampaigns.map(c => {
                    const cDeliverables = deliverables.filter(d => d.campaignId === c.id && !d.deleted);
                    const cCompleted = cDeliverables.filter(d => d.status === 'completed').length;
                    const cProgress = cDeliverables.length > 0 ? (cCompleted / cDeliverables.length) * 100 : 0;
                    const cChannels = [...new Set(cDeliverables.map(d => d.channel))];

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <Link to={`/campaigns/${c.id}`} className="font-black text-[14px] text-slate-900 hover:text-indigo-600 transition-colors block uppercase tracking-tight">{c.name}</Link>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{c.objective}</span>
                             {cChannels.length > 0 && (
                               <>
                                 <div className="w-1 h-1 rounded-full bg-slate-200" />
                                 <div className="flex -space-x-1 opacity-60">
                                   {cChannels.slice(0, 3).map(chan => (
                                     <div key={chan} className="w-5 h-5 rounded-md bg-white border border-slate-100 flex items-center justify-center">
                                       <ChannelIcon channel={chan} size={10} />
                                     </div>
                                   ))}
                                 </div>
                               </>
                             )}
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className="text-[11px] font-black text-indigo-500 uppercase tracking-widest">{c.client}</span>
                        </td>
                        <td className="px-8 py-5 text-center">
                          {c.priority && (
                             <span className={cn(
                                "text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border shadow-sm inline-block",
                                c.priority === 'urgent' ? "bg-rose-50 text-rose-600 border-rose-100" :
                                c.priority === 'high' ? "bg-amber-50 text-amber-600 border-amber-100" :
                                c.priority === 'medium' ? "bg-indigo-50 text-indigo-600 border-indigo-100" :
                                "bg-slate-50 text-slate-500 border-slate-200"
                             )}>
                               {c.priority}
                             </span>
                          )}
                        </td>
                        <td className="px-8 py-5"><StatusPill status={c.status} /></td>
                        <td className="px-8 py-5">
                          <div className="w-32">
                             <div className="flex justify-between items-baseline mb-2 px-0.5">
                               <span className="text-[11px] font-black text-slate-900 tabular-nums">{Math.round(cProgress)}%</span>
                               <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Execution</span>
                             </div>
                             <ProgressBar value={cProgress} total={100} className="h-1.5 rounded-full" />
                          </div>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex items-center justify-end gap-2 translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                            <button 
                              onClick={async () => {
                                await duplicateCampaign(c.id, user?.id);
                                toast.success('Initiative duplicated');
                              }}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 shadow-sm"
                              title="Duplicate"
                            >
                              <Copy size={16} />
                            </button>
                            <button 
                              onClick={() => setConfirmDelete({ isOpen: true, id: c.id, name: c.name })}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100 shadow-sm"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                            <Link to={`/campaigns/${c.id}`} className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-xl transition-all"><ChevronRight size={18} strokeWidth={3} /></Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center card-premium px-10 border-transparent shadow-none bg-white/50 backdrop-blur-sm"
        >
          <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center mb-8 border border-slate-200 shadow-premium">
            <Layers size={40} className="text-slate-300 stroke-1.5" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight mb-3">
            {searchQuery ? "Telemetry Empty" : "Infrastructure Offline"}
          </h3>
          <p className="text-slate-500 text-[15px] max-w-sm mx-auto mb-10 font-medium">
            {searchQuery 
              ? `No results for "${searchQuery}" across active initiatives.` 
              : "Initialize your workspace. Launch your first initiative to begin performance tracking."}
          </p>
          {!searchQuery && (
            <Link to="/campaigns/new">
              <button className="btn-primary px-10 h-12 shadow-xl shadow-slate-900/10">Launch Workspace</button>
            </Link>
          )}
        </motion.div>
      )}
      <ConfirmDialog 
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ ...confirmDelete, isOpen: false })}
        onConfirm={() => handleDelete(confirmDelete.id, confirmDelete.name)}
        title="Delete Campaign"
        description={`Are you sure you want to delete "${confirmDelete.name}"? This will archive the campaign and all its assets. It can be restored by an admin if needed.`}
        confirmText="Delete Campaign"
        variant="danger"
      />
    </div>
  );
}
