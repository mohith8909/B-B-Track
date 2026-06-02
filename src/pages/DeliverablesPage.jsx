import { useState, useMemo } from 'react';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { Link } from 'react-router-dom';
import { 
  Plus, Search, Filter, ArrowUpDown, ChevronDown, 
  Table as TableIcon, Layout as GroupIcon, Edit2, Trash2, ExternalLink, Layers, CheckSquare, Edit3, FileText,
  CheckCircle2, AlertCircle, FileSearch, Clock, Image as ImageIcon, ShieldCheck, Palette, User, Grid, List as ListIcon, XCircle, AlertTriangle, Maximize2, Download, ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal, Drawer } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CreativeDetailModal } from '@/components/campaigns/CreativeDetailModal';
import ManualDeliverableForm from '@/components/channels/ManualDeliverableForm';
import { StatusPill, Badge } from '@/components/ui/Badge';
import { ChannelIcon, Avatar } from '@/components/ui/Avatar';
import { CHANNELS, CHANNEL_CONFIG, STATUS_CONFIG, PRIORITIES, PRIORITY_CONFIG } from '@/lib/constants';
import { formatDate, calculateDays } from '@/lib/dateUtils';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DeliverablesPage() {
  const { deliverables, deleteDeliverable, updateDeliverable } = useDeliverableStore();
  const { campaigns } = useCampaignStore();
  const { user, users } = useAuthStore();
  const { searchQuery, setSearchQuery, isDarkMode } = useUIStore();
  
  const [groupBy, setGroupBy] = useState('channel');
  const [channelFilters, setChannelFilters] = useState([]);
  const [statusFilters, setStatusFilters] = useState([]);
  const [priorityFilters, setPriorityFilters] = useState([]);
  const [campaignFilters, setCampaignFilters] = useState([]);
  const [ownerFilters, setOwnerFilters] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortField, setSortField] = useState('dueDate');
  const [sortOrder, setSortOrder] = useState('asc');
  const [editingDeliverable, setEditingDeliverable] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // Default to grid for vault experience
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null, title: '' });
  const [viewingAsset, setViewingAsset] = useState(null);
  const [selectedDeliverables, setSelectedDeliverables] = useState([]);
  const [metricFilter, setMetricFilter] = useState('all'); // all, audit, approved, risk

  const filteredDeliverables = useMemo(() => {
    let result = deliverables.filter(d => {
      if (d.deleted) return false;

      // Telemetry Quick Metric Filters
      if (metricFilter === 'audit' && !(d.status === 'draft' || d.status === 'in_progress' || d.status === 'review' || d.status === 'pending_approval')) return false;
      if (metricFilter === 'approved' && !(d.status === 'approved' || d.status === 'completed' || d.status === 'live' || d.status === 'active')) return false;
      if (metricFilter === 'risk' && !(d.status === 'on_hold' || d.status === 'cancelled' || d.creativeStatus === 'rejected')) return false;

      const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesChannel = channelFilters.length === 0 || channelFilters.includes(d.channel);
      const matchesStatus = statusFilters.length === 0 || statusFilters.includes(d.status);
      const matchesPriority = priorityFilters.length === 0 || priorityFilters.includes(d.priority);
      const matchesCampaign = campaignFilters.length === 0 || campaignFilters.includes(d.campaignId);
      const matchesOwner = ownerFilters.length === 0 || ownerFilters.includes(d.assignedTo);
      return matchesSearch && matchesChannel && matchesStatus && matchesPriority && matchesCampaign && matchesOwner;
    });

    // Sorting logic
    result.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (sortField === 'title') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [deliverables, searchQuery, channelFilters, statusFilters, campaignFilters, ownerFilters, sortField, sortOrder, metricFilter]);

  const toggleFilter = (type, value) => {
    const setters = {
      channel: [channelFilters, setChannelFilters],
      status: [statusFilters, setStatusFilters],
      priority: [priorityFilters, setPriorityFilters],
      campaign: [campaignFilters, setCampaignFilters],
      owner: [ownerFilters, setOwnerFilters]
    };

    const [current, setter] = setters[type];
    
    if (value === 'all') {
      setter([]);
      return;
    }

    if (current.includes(value)) {
      setter(current.filter(v => v !== value));
    } else {
      setter([...current, value]);
    }
  };

  const clearAllFilters = () => {
    setChannelFilters([]);
    setStatusFilters([]);
    setPriorityFilters([]);
    setCampaignFilters([]);
    setOwnerFilters([]);
    setSearchQuery('');
    setSelectedDeliverables([]);
  };

  const toggleSelectAll = () => {
    if (selectedDeliverables.length === filteredDeliverables.length) {
      setSelectedDeliverables([]);
    } else {
      setSelectedDeliverables(filteredDeliverables.map(d => d.id));
    }
  };

  const toggleSelect = (id) => {
    if (selectedDeliverables.includes(id)) {
      setSelectedDeliverables(selectedDeliverables.filter(item => item !== id));
    } else {
      setSelectedDeliverables([...selectedDeliverables, id]);
    }
  };

  const handleBulkDelete = async () => {
    const count = selectedDeliverables.length;
    if (window.confirm(`Are you sure you want to delete ${count} selected assets?`)) {
      try {
        await Promise.all(selectedDeliverables.map(id => deleteDeliverable(id, user?.id)));
        toast.success(`${count} assets deleted`);
        setSelectedDeliverables([]);
      } catch (error) {
        toast.error('Failed to delete some assets');
      }
    }
  };

  const handleBulkStatusUpdate = async (newStatus) => {
    const count = selectedDeliverables.length;
    try {
      await Promise.all(selectedDeliverables.map(id => updateDeliverable(id, { status: newStatus }, user?.id)));
      toast.success(`Updated ${count} assets to ${STATUS_CONFIG[newStatus]?.label}`);
      setSelectedDeliverables([]);
    } catch (error) {
      toast.error('Failed to update some assets');
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const groups = useMemo(() => {
    if (groupBy === 'none') return [{ id: 'all', label: 'All Deliverables', items: filteredDeliverables }];
    
    return Object.entries(
      filteredDeliverables.reduce((acc, d) => {
        const key = groupBy === 'channel' ? d.channel : d.campaignId;
        if (!acc[key]) acc[key] = [];
        acc[key].push(d);
        return acc;
      }, {})
    ).map(([id, items]) => {
      let label = id;
      if (groupBy === 'channel') label = CHANNEL_CONFIG[id]?.label || id;
      if (groupBy === 'campaign') label = campaigns.find(c => c.id === id)?.name || 'Unknown Campaign';
      return { id, label, items };
    });
  }, [filteredDeliverables, groupBy, campaigns]);

  const handleDelete = async (id, title) => {
    try {
      await deleteDeliverable(id, user?.id);
      toast.success('Asset deleted');
    } catch (error) {
      toast.error('Failed to delete asset');
      console.error(error);
    }
  };

  const handleDeliverableUpdate = async (data) => {
    try {
      await updateDeliverable(editingDeliverable.id, data, user?.id);
      setEditingDeliverable(null);
      toast.success('Deliverable updated!');
    } catch (error) {
      toast.error('Failed to update deliverable');
    }
  };

  const TableHeader = () => (
    <thead className={cn("backdrop-blur-sm border-b", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-50/80 border-slate-200")}>
      <tr>
        <th className="px-6 py-4 w-10">
          <div 
            onClick={toggleSelectAll}
            className={cn(
              "w-5 h-5 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all",
              selectedDeliverables.length === filteredDeliverables.length && filteredDeliverables.length > 0
                ? "bg-indigo-600 border-indigo-600 text-white" 
                : (isDarkMode ? "bg-transparent border-white/20" : "bg-white border-slate-200")
            )}
          >
            {selectedDeliverables.length === filteredDeliverables.length && filteredDeliverables.length > 0 && <CheckCircle2 size={12} strokeWidth={3} />}
          </div>
        </th>
        <th 
          className={cn("px-6 py-4 text-[9px] font-medium uppercase tracking-[0.2em] cursor-pointer transition-colors group", isDarkMode ? "text-app-muted hover:bg-white/5" : "text-slate-500 hover:bg-slate-100")}
          onClick={() => handleSort('title')}
        >
          <div className="flex items-center gap-2">
            Asset Details
            {sortField === 'title' ? (
              <ArrowUpDown size={11} className={cn("text-accent", sortOrder === 'desc' ? "rotate-180" : "")} />
            ) : (
              <ArrowUpDown size={11} className="opacity-0 group-hover:opacity-100" />
            )}
          </div>
        </th>
        <th className={cn("px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-left", isDarkMode ? "text-app-muted" : "text-slate-500")}>Approvals</th>
        <th className={cn("px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-center", isDarkMode ? "text-app-muted" : "text-slate-500")}>Run Time</th>
        <th className={cn("px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-center", isDarkMode ? "text-app-muted" : "text-slate-500")}>Owner</th>
        <th 
          className={cn("px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] cursor-pointer transition-colors group w-32", isDarkMode ? "text-app-muted hover:bg-white/5" : "text-slate-500 hover:bg-slate-100")}
          onClick={() => handleSort('dueDate')}
        >
          <div className="flex items-center gap-2">
            Timeline
            {sortField === 'dueDate' ? (
              <ArrowUpDown size={11} className={cn("text-accent", sortOrder === 'desc' ? "rotate-180" : "")} />
            ) : (
              <ArrowUpDown size={11} className="opacity-0 group-hover:opacity-100" />
            )}
          </div>
        </th>
        <th 
          className={cn("px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] cursor-pointer transition-colors group text-center", isDarkMode ? "text-app-muted hover:bg-white/5" : "text-slate-500 hover:bg-slate-100")}
          onClick={() => handleSort('status')}
        >
          <div className="flex items-center justify-center gap-2">
            Status
            {sortField === 'status' ? (
              <ArrowUpDown size={11} className={cn("text-accent", sortOrder === 'desc' ? "rotate-180" : "")} />
            ) : (
              <ArrowUpDown size={11} className="opacity-0 group-hover:opacity-100" />
            )}
          </div>
        </th>
        <th className="px-6 py-4"></th>
      </tr>
    </thead>
  );

  const isImage = (url) => {
    if (!url) return false;
    return url.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || url.startsWith('data:image');
  };

  const DeliverableRow = ({ d }) => {
    const campaign = campaigns.find(c => c.id === d.campaignId);
    const owner = users.find(u => u.id === d.assignedTo);
    const hasImage = isImage(d.creativeUrl);
    
    return (
      <motion.tr 
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn(
          "group transition-all border-b last:border-0 relative",
          isDarkMode ? "hover:bg-white/5 border-white/5" : "hover:bg-indigo-50/20 border-slate-50",
          selectedDeliverables.includes(d.id) ? (isDarkMode ? "bg-white/10" : "bg-indigo-50/40") : ""
        )}
      >
        <td className="px-4 py-3">
           <div 
            onClick={(e) => {
              e.stopPropagation();
              toggleSelect(d.id);
            }}
            className={cn(
              "w-4 h-4 rounded border-2 flex items-center justify-center cursor-pointer transition-all",
              selectedDeliverables.includes(d.id)
                ? "bg-indigo-600 border-indigo-600 text-white" 
                : (isDarkMode ? "bg-transparent border-white/20 group-hover:border-white/40" : "bg-white border-slate-200 group-hover:border-slate-300")
            )}
          >
            {selectedDeliverables.includes(d.id) && <CheckCircle2 size={10} strokeWidth={3} />}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="min-w-[240px] flex items-center gap-3">
            {d.creativeUrl ? (
              hasImage ? (
                <div className={cn("w-8 h-8 rounded border shrink-0 shadow-sm transition-transform group-hover:scale-105", isDarkMode ? "border-white/10" : "border-slate-200")}>
                  <img src={d.creativeUrl} alt="" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className={cn("w-8 h-8 rounded flex items-center justify-center shrink-0 transition-colors", isDarkMode ? "bg-white/5 border border-white/10 text-app-muted group-hover:text-white" : "bg-slate-50 border border-slate-200 text-slate-400 group-hover:text-indigo-600")}>
                  <FileText size={14} />
                </div>
              )
            ) : (
              <div className={cn("w-8 h-8 rounded border border-dashed flex items-center justify-center shrink-0", isDarkMode ? "bg-white/5 border-white/10 text-white/10" : "bg-slate-50/50 border-slate-100 text-slate-200")}>
                <ImageIcon size={14} />
              </div>
            )}
            <div>
              <div className={cn("font-black group-hover:text-accent transition-colors leading-tight mb-0.5 text-xs uppercase tracking-tighter italic font-display", isDarkMode ? "text-white" : "text-slate-900")}>{d.title}</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[8px] font-bold text-app-muted uppercase tracking-[0.1em] truncate max-w-[120px]">{campaign?.name}</span>
                <div className={cn("px-1 py-0.5 border rounded text-[7px] font-black uppercase tracking-widest", isDarkMode ? "bg-white/5 border-white/10 text-app-muted" : "bg-slate-50 border-slate-200 text-slate-500")}>
                  {d.subType?.replace(/_/g, ' ') || d.channel}
                </div>
              </div>
            </div>
          </div>
        </td>
        <td className="px-4 py-3 align-top">
          <div className="flex flex-col gap-1">
            <div className={cn(
              "flex items-center gap-1.5 px-1.5 py-0.5 rounded border text-[7px] font-black uppercase tracking-widest w-fit min-w-[70px] transition-all",
              d.approvalStatus === 'approved' 
                ? "bg-emerald-500 text-white border-emerald-400" 
                : d.approvalStatus === 'rejected'
                ? "bg-rose-500 text-white border-rose-400"
                : (isDarkMode ? "bg-white/5 text-app-muted border-white/10" : "bg-slate-50 text-slate-400 border-slate-200")
            )}>
              {d.approvalStatus === 'approved' ? (
                <ShieldCheck size={8} />
              ) : d.approvalStatus === 'rejected' ? (
                <XCircle size={8} />
              ) : (
                <Clock size={8} />
              )}
              <span>Legal</span>
            </div>
            <div className={cn(
              "flex items-center gap-1.5 px-1.5 py-0.5 rounded border text-[7px] font-black uppercase tracking-widest w-fit min-w-[70px] transition-all",
              d.creativeStatus === 'approved' 
                ? "bg-indigo-500 text-white border-indigo-400" 
                : d.creativeStatus === 'rejected'
                ? "bg-rose-500 text-white border-rose-400"
                : (isDarkMode ? "bg-white/5 text-app-muted border-white/10" : "bg-slate-50 text-slate-400 border-slate-200")
            )}>
              {d.creativeStatus === 'approved' ? (
                <Palette size={8} />
              ) : d.creativeStatus === 'rejected' ? (
                <XCircle size={8} />
              ) : (
                <Clock size={8} />
              )}
              <span>Creative</span>
            </div>
          </div>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex flex-col items-center">
            <span className={cn("text-[10px] font-black tabular-nums", isDarkMode ? "text-white" : "text-slate-900")}>{calculateDays(d.startDate, d.dueDate)}d</span>
            <span className="text-[7px] font-bold text-app-muted uppercase tracking-widest">Run</span>
          </div>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex justify-center group/avatar">
            {owner ? (
              <Avatar initials={owner.initials} size={22} className="ring-1 ring-transparent group-hover/avatar:ring-accent transition-all cursor-pointer" />
            ) : (
              <div className={cn("w-5 h-5 rounded-full border flex items-center justify-center text-app-muted", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200")}>
                <User size={12} />
              </div>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-col">
            <span className={cn("text-[10px] font-black leading-none mb-0.5 tabular-nums", isDarkMode ? "text-white/80" : "text-slate-700")}>{formatDate(d.dueDate, 'dd MMM')}</span>
            <span className="text-[7px] font-bold text-app-muted uppercase tracking-widest">Deadline</span>
          </div>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex flex-col items-center gap-1.5">
            <StatusPill status={d.status} className="scale-90" />
          </div>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
             <button 
               onClick={() => setEditingDeliverable(d)}
               className={cn("p-1.5 rounded transition-all", isDarkMode ? "text-app-muted hover:text-accent hover:bg-white/5" : "text-slate-400 hover:text-accent hover:bg-white")}
             >
               <Edit3 size={11} />
             </button>
              <button 
                onClick={() => setConfirmDelete({ isOpen: true, id: d.id, title: d.title })}
                className={cn("p-1.5 rounded transition-all", isDarkMode ? "text-app-muted hover:text-rose-500 hover:bg-white/5" : "text-slate-400 hover:text-red-500 hover:bg-white")}
              >
                <Trash2 size={11} />
              </button>
          </div>
        </td>
      </motion.tr>
    );
  };

  return (
    <div className="space-y-8 font-sans pb-12 relative">
      {/* Bulk Actions Fixed Bar */}
      <AnimatePresence>
        {selectedDeliverables.length > 0 && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 px-6 py-4 bg-slate-900 text-white rounded-[2.5rem] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] border border-white/10 flex items-center gap-8 backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 pr-8 border-r border-white/10">
               <div className="w-6 h-6 bg-indigo-500 rounded-lg flex items-center justify-center text-[11px] font-black">
                 {selectedDeliverables.length}
               </div>
               <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 whitespace-nowrap">Assets Selected</span>
            </div>

            <div className="flex items-center gap-4">
               {/* Quick Status Bar */}
               <div className="flex items-center gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
                  {['pending_approval', 'live', 'completed'].map(status => (
                    <button 
                      key={status}
                      onClick={() => handleBulkStatusUpdate(status)}
                      className="px-4 py-2 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                    >
                      {STATUS_CONFIG[status]?.label}
                    </button>
                  ))}
               </div>

               <div className="w-px h-6 bg-white/10 mx-2" />

               <button 
                 onClick={() => toast.success(`Downloading ${selectedDeliverables.length} assets...`)}
                 className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
               >
                 <Download size={14} /> Download
               </button>

               <button 
                 onClick={handleBulkDelete}
                 className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-lg shadow-rose-500/20"
               >
                 <Trash2 size={14} /> Delete
               </button>

               <button 
                 onClick={() => setSelectedDeliverables([])}
                 className="p-2 text-white/40 hover:text-white transition-colors"
               >
                 <XCircle size={18} />
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className={cn("flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b mb-1 px-1", isDarkMode ? "border-white/5" : "border-slate-100")}>
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-0.5"
        >
          <div className="flex items-center gap-2">
            <h1 className={cn("text-lg font-black tracking-tighter italic font-display uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Deliverables</h1>
            <div className={cn("flex items-center gap-1.5 px-1.5 py-0.5 text-[7px] font-black uppercase tracking-widest rounded leading-none border", isDarkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100")}>
              <span className="relative flex h-1 w-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1 w-1 bg-emerald-500"></span>
              </span>
              Telemetry Active
            </div>
            {metricFilter !== 'all' && (
              <button
                onClick={() => setMetricFilter('all')}
                className="flex items-center gap-1.5 px-1.5 py-0.5 text-[7px] font-black uppercase tracking-widest rounded border bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20 transition-all select-none"
              >
                Reset Grid: <span className="underline">{metricFilter}</span> ×
              </button>
            )}
          </div>
          <p className="text-app-muted text-[9px] font-medium tracking-tight uppercase">Operational Asset Tracking</p>
        </motion.div>
      </header>

      {/* Global Deliverables Intelligence */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-1 pb-4">
        {[
          { id: 'all', label: 'Network Assets', value: deliverables.filter(d => !d.deleted).length, sub: 'Total Production', icon: Layers, color: isDarkMode ? 'text-white' : 'text-slate-900', bg: isDarkMode ? 'bg-white/5' : 'bg-slate-50' },
          { id: 'audit', label: 'Audit Queue', value: deliverables.filter(d => !d.deleted && (d.status === 'draft' || d.status === 'in_progress' || d.status === 'review' || d.status === 'pending_approval')).length, sub: 'Needs Verification', icon: Clock, color: isDarkMode ? 'text-amber-400' : 'text-amber-600', bg: isDarkMode ? 'bg-amber-500/10' : 'bg-amber-50' },
          { id: 'approved', label: 'Approved Nodes', value: deliverables.filter(d => !d.deleted && (d.status === 'approved' || d.status === 'completed' || d.status === 'live' || d.status === 'active')).length, sub: 'Ready for Deploy', icon: ShieldCheck, color: isDarkMode ? 'text-emerald-400' : 'text-emerald-600', bg: isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50' },
          { id: 'risk', label: 'Risk Factors', value: deliverables.filter(d => !d.deleted && (d.status === 'on_hold' || d.status === 'cancelled' || d.creativeStatus === 'rejected')).length, sub: 'Manual Review Required', icon: ShieldAlert, color: isDarkMode ? 'text-rose-400' : 'text-rose-600', bg: isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50' },
        ].map((stat) => {
          const isActive = metricFilter === stat.id;
          return (
            <div 
              key={stat.id} 
              onClick={() => setMetricFilter(isActive ? 'all' : stat.id)}
              className={cn(
                "p-3 rounded-xl border shadow-sm flex items-center justify-between group transition-all cursor-pointer select-none relative overflow-hidden",
                isActive 
                  ? (isDarkMode ? "bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500 shadow-indigo-500/10 scale-[1.02]" : "bg-indigo-50 border-indigo-400 ring-1 ring-indigo-400 shadow-indigo-150 scale-[1.02]")
                  : (isDarkMode ? "bg-app-card border-app-border hover:border-white/15 hover:bg-slate-900/60" : "bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50")
              )}
            >
              <div>
                <h4 className={cn("text-[8px] font-black uppercase tracking-widest mb-0.5", isDarkMode ? "text-slate-400" : "text-slate-500")}>
                  {stat.label}
                </h4>
                <p className={cn("text-xl font-black leading-none tracking-tighter", isDarkMode ? "text-white" : "text-slate-950")}>
                  {stat.value}
                </p>
                <p className={cn("text-[7px] font-bold uppercase tracking-widest mt-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>
                  {stat.sub}
                </p>
              </div>
              <div className={cn("p-1.5 rounded-lg transition-transform group-hover:scale-110 shrink-0", stat.bg, stat.color)}>
                <stat.icon size={14} strokeWidth={2.5} />
              </div>
              {isActive && (
                <div className="absolute top-0 inset-x-0 h-0.5 bg-indigo-500" />
              )}
            </div>
          );
        })}
      </div>

      <div className={cn("p-2 md:p-3 rounded-xl border shadow-sm space-y-3", isDarkMode ? "bg-white/5 border-white/5 backdrop-blur-xl" : "bg-white/60 border-slate-200/60 backdrop-blur-xl")}>
        {/* Filters Top Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
             <div className="relative group flex-1 md:flex-none">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted group-focus-within:text-indigo-500 transition-all" />
              <input 
                type="text" 
                placeholder="Search metrics..."
                className={cn("rounded-lg pl-9 pr-3 py-2 text-[11px] font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/20 w-full md:w-64 transition-all", isDarkMode ? "bg-white/5 border-white/10 text-white focus:bg-white/10" : "bg-slate-50 border-slate-200 text-slate-900 focus:bg-white")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border shadow-sm",
                showFilters || channelFilters.length > 0 || statusFilters.length > 0 || priorityFilters.length > 0 || campaignFilters.length > 0 || ownerFilters.length > 0
                  ? "bg-indigo-600 text-white border-indigo-500" 
                  : (isDarkMode ? "bg-white/5 text-app-muted border-white/10 hover:bg-white/10" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")
              )}
            >
              <Filter size={12} strokeWidth={3} />
              {showFilters ? 'Hide' : 'Filters'}
              {(channelFilters.length + statusFilters.length + priorityFilters.length + campaignFilters.length + ownerFilters.length) > 0 && (
                <span className="ml-1 w-5 h-5 rounded-full bg-white text-indigo-600 flex items-center justify-center text-[9px] font-bold">
                  {channelFilters.length + statusFilters.length + priorityFilters.length + campaignFilters.length + ownerFilters.length}
                </span>
              )}
            </button>
            
            <div className={cn("h-8 w-px mx-1 hidden md:block", isDarkMode ? "bg-white/5" : "bg-slate-200")} />

            {viewMode === 'grid' && (
              <button 
                onClick={toggleSelectAll}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm",
                  selectedDeliverables.length > 0 && selectedDeliverables.length === filteredDeliverables.length
                    ? (isDarkMode ? "bg-white text-black border-white" : "bg-slate-900 text-white border-slate-900")
                    : (isDarkMode ? "bg-white/5 text-app-muted border-white/10 hover:bg-white/10" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")
                )}
              >
                <CheckSquare size={14} strokeWidth={3} />
                {selectedDeliverables.length === filteredDeliverables.length ? 'Deselect All' : 'Select All'}
              </button>
            )}
            
            <div className={cn("flex items-center p-1.5 rounded-2xl border", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-100 border-slate-200")}>
              <button 
                onClick={() => setGroupBy('channel')}
                title="Group by Channel"
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  groupBy === 'channel' 
                    ? (isDarkMode ? "bg-white text-black shadow-lg shadow-white/10" : "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200") 
                    : "text-app-muted hover:text-app-text"
                )}
              >
                <GroupIcon size={14} strokeWidth={3} />
                <span className={cn(groupBy === 'channel' ? "block" : "hidden md:hidden")}>Channel</span>
              </button>
              <button 
                onClick={() => setGroupBy('campaign')}
                title="Group by Campaign"
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  groupBy === 'campaign' 
                    ? (isDarkMode ? "bg-white text-black shadow-lg shadow-white/10" : "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200") 
                    : "text-app-muted hover:text-app-text"
                )}
              >
                <Layers size={14} strokeWidth={3} />
                <span className={cn(groupBy === 'campaign' ? "block" : "hidden md:hidden")}>Campaign</span>
              </button>
              <button 
                onClick={() => setGroupBy('none')}
                title="Ungrouped List"
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  groupBy === 'none' 
                    ? (isDarkMode ? "bg-white text-black shadow-lg shadow-white/10" : "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200") 
                    : "text-app-muted hover:text-app-text"
                )}
              >
                <TableIcon size={14} strokeWidth={3} />
                <span className={cn(groupBy === 'none' ? "block" : "hidden md:hidden")}>List</span>
              </button>
            </div>
          </div>

          <div className="flex gap-3 items-center overflow-x-auto scrollbar-hide shrink-0">
            <div className={cn("flex items-center p-1 rounded-xl border", isDarkMode ? "bg-white/5 border-white/5" : "bg-slate-100/50 border-slate-200/50")}>
              <button 
                onClick={() => setViewMode('list')}
                className={cn("p-2 rounded-lg transition-all", viewMode === 'list' ? (isDarkMode ? "bg-white text-black shadow-sm" : "bg-white text-slate-900 shadow-sm border border-slate-200/50") : "text-app-muted hover:text-app-text")}
              >
                <ListIcon size={17} strokeWidth={2.5} />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? (isDarkMode ? "bg-white text-black shadow-sm" : "bg-white text-slate-900 shadow-sm border border-slate-200/50") : "text-app-muted hover:text-app-text")}
              >
                <Grid size={17} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Filter Grid */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-app-muted uppercase tracking-widest pl-1">Parent Campaign</label>
                  <select 
                    value={campaignFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('campaign', e.target.value)}
                    className={cn("text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer", isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900")}
                  >
                    <option value="all">All Campaigns</option>
                    {campaigns.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-app-muted uppercase tracking-widest pl-1">Distribution Channel</label>
                  <select 
                    value={channelFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('channel', e.target.value)}
                    className={cn("text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer", isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900")}
                  >
                    <option value="all">All Channels</option>
                    {Object.entries(CHANNEL_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-app-muted uppercase tracking-widest pl-1">Lifecycle Status</label>
                  <select 
                    value={statusFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('status', e.target.value)}
                    className={cn("text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer", isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900")}
                  >
                    <option value="all">All Statuses</option>
                    {Object.entries(STATUS_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-app-muted uppercase tracking-widest pl-1">Priority Hierarchy</label>
                  <select 
                    value={priorityFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('priority', e.target.value)}
                    className={cn("text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer", isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900")}
                  >
                    <option value="all">All Priorities</option>
                    {Object.entries(PRIORITY_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-app-muted uppercase tracking-widest pl-1">Asset Owner</label>
                  <select 
                    value={ownerFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('owner', e.target.value)}
                    className={cn("text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer", isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-white border-slate-200 text-slate-900")}
                  >
                    <option value="all">All Assignees</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filters Bar */}
        {(channelFilters.length > 0 || statusFilters.length > 0 || campaignFilters.length > 0 || ownerFilters.length > 0 || searchQuery) && (
          <div className={cn("flex flex-wrap items-center gap-2 pt-4 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
            <span className="text-[9px] font-black text-app-muted uppercase tracking-widest mr-2">Active:</span>
            
            {searchQuery && (
              <div className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100")}>
                 <Search size={10} /> {searchQuery}
                 <button onClick={() => setSearchQuery('')} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            )}

            {channelFilters.map(cf => (
              <div key={cf} className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-white/5 text-app-text border-white/10" : "bg-slate-50 text-slate-600 border-slate-200")}>
                 {CHANNEL_CONFIG[cf]?.label}
                 <button onClick={() => toggleFilter('channel', cf)} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            ))}

            {statusFilters.map(sf => (
              <div key={sf} className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-white/5 text-app-text border-white/10" : "bg-slate-50 text-slate-600 border-slate-200")}>
                 {STATUS_CONFIG[sf]?.label}
                 <button onClick={() => toggleFilter('status', sf)} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            ))}

            {priorityFilters.map(pf => (
              <div key={pf} className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-white/5 text-app-text border-white/10" : "bg-slate-50 text-slate-600 border-slate-200")}>
                 {PRIORITY_CONFIG[pf]?.label} Priority
                 <button onClick={() => toggleFilter('priority', pf)} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            ))}

            {campaignFilters.map(cf => (
              <div key={cf} className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-white/5 text-app-text border-white/10" : "bg-slate-50 text-slate-600 border-slate-200")}>
                 {campaigns.find(c => c.id === cf)?.name}
                 <button onClick={() => toggleFilter('campaign', cf)} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            ))}

            {ownerFilters.map(of => (
              <div key={of} className={cn("flex items-center gap-2 px-3 py-1 rounded-lg border text-[10px] font-bold", isDarkMode ? "bg-white/5 text-app-text border-white/10" : "bg-slate-50 text-slate-600 border-slate-200")}>
                 {users.find(u => u.id === of)?.fullName}
                 <button onClick={() => toggleFilter('owner', of)} className="hover:opacity-70"><XCircle size={12} /></button>
              </div>
            ))}

            <button 
              onClick={clearAllFilters}
              className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:bg-rose-50 dark:hover:bg-rose-500/10 px-3 py-1 rounded-lg transition-all ml-auto"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="space-y-10">
        {groups.length > 0 && groups.some(g => g.items.length > 0) ? (
          viewMode === 'list' ? (
            groups.map((group, gIdx) => (
              group.items.length > 0 && (
                <motion.div 
                   key={group.id} 
                   initial={{ opacity: 0, scale: 0.98 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: gIdx * 0.1 }}
                   className={cn("rounded-[2.5rem] border overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]", isDarkMode ? "bg-app-card border-white/5" : "bg-white border-slate-200/60")}
                >
                  <div className={cn("px-8 py-6 border-b flex items-center justify-between", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-slate-50/50 border-slate-100")}>
                    <div className="flex items-center gap-6">
                      <div className={cn("w-12 h-12 rounded-[1.25rem] border flex items-center justify-center shadow-xl group relative overflow-hidden", isDarkMode ? "bg-white/5 border-white/10 shadow-black/20" : "bg-white border-slate-200 shadow-slate-200/20")}>
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
                        {groupBy === 'channel' ? (
                          <ChannelIcon channel={group.id} size={24} variant="solid" className="relative z-10" />
                        ) : (
                          <Layers size={24} className="text-indigo-600 stroke-[2.5] relative z-10" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.25em] mb-1 leading-none">
                          Grouping: {groupBy === 'channel' ? 'Channel Platform' : 'Parent Campaign'}
                        </div>
                        <h3 className={cn("text-[18px] font-black uppercase tracking-tight font-display", isDarkMode ? "text-white" : "text-slate-900")}>{group.label}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="flex flex-col items-end">
                          <span className={cn("text-sm font-black tabular-nums leading-none", isDarkMode ? "text-white" : "text-slate-900")}>{group.items.length}</span>
                          <span className="text-[9px] font-bold text-app-muted uppercase tracking-widest mt-1">Metrics</span>
                       </div>
                       <div className={cn("w-px h-8 shrink-0 mx-2", isDarkMode ? "bg-white/5" : "bg-slate-200")} />
                       <button className={cn("flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all px-4 py-2 rounded-xl border", isDarkMode ? "text-app-muted hover:text-white hover:bg-white/5 border-transparent hover:border-white/10" : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border-transparent hover:border-indigo-100")}>
                         Export Stack <ChevronDown size={14} strokeWidth={3} />
                       </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <TableHeader />
                      <tbody className="divide-y divide-slate-50">
                        <AnimatePresence mode="popLayout">
                          {group.items.map(d => <DeliverableRow key={d.id} d={d} />)}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )
            ))
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredDeliverables.map((d, index) => {
                const hasImage = isImage(d.creativeUrl);
                const campaign = campaigns.find(c => c.id === d.campaignId);
                const owner = users.find(u => u.id === d.assignedTo);
                const isSelected = selectedDeliverables.includes(d.id);

                return (
                  <motion.div 
                    key={d.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setViewingAsset(d)}
                    className={cn(
                      "group rounded-[2.5rem] border overflow-hidden hover:shadow-[0_40px_80px_-24px_rgba(0,0,0,0.15)] hover:-translate-y-2.5 transition-all duration-700 cursor-pointer flex flex-col h-full relative",
                      isSelected 
                        ? (isDarkMode ? "border-white ring-2 ring-white/10" : "border-indigo-600 ring-2 ring-indigo-500/10") 
                        : (isDarkMode ? "bg-app-card border-white/5 shadow-black/20" : "bg-white border-slate-200 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)]")
                    )}
                  >
                    {/* Selection Checkbox */}
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(d.id);
                      }}
                      className={cn(
                        "absolute top-5 left-5 z-30 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                        isSelected ? "bg-indigo-600 border-indigo-600 text-white" : (isDarkMode ? "bg-black/60 border-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100 text-white" : "bg-white/80 border-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100")
                      )}
                    >
                      {isSelected && <CheckCircle2 size={14} strokeWidth={3} />}
                    </div>

                    <div className={cn("aspect-[4/3] relative overflow-hidden flex items-center justify-center", isDarkMode ? "bg-black" : "bg-slate-50")}>
                      {d.creativeUrl ? (
                        hasImage ? (
                          <div className="w-full h-full relative overflow-hidden">
                             <img 
                              src={d.creativeUrl} 
                              alt={d.title} 
                              className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-110 group-hover:rotate-2 group-hover:blur-sm" 
                            />
                            <img 
                              src={d.creativeUrl} 
                              alt={d.title} 
                              className="absolute inset-0 w-full h-full object-contain p-4 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-500 z-10" 
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-700">
                             <div className={cn("w-16 h-16 rounded-[24px] shadow-inner flex items-center justify-center border", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-100")}>
                                <FileText size={32} strokeWidth={1.5} className="text-indigo-500" />
                             </div>
                             <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 text-app-muted">Document Asset</span>
                          </div>
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-700 text-app-muted opacity-20">
                           <ImageIcon size={48} strokeWidth={1} />
                        </div>
                      )}
                      
                      <div className="absolute top-6 right-6 flex flex-col items-end gap-2.5 z-20">
                        <div className={cn("px-3.5 py-1.5 backdrop-blur-xl border rounded-[14px] text-[9px] font-black uppercase tracking-widest shadow-xl ring-1 ring-black/[0.03] flex items-center gap-2", isDarkMode ? "bg-black/60 border-white/20 text-white" : "bg-white/95 border-slate-200 text-slate-900")}>
                          <ChannelIcon channel={d.channel} size={10} />
                          {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                        </div>
                        {d.priority && (
                          <div className={cn(
                            "px-3.5 py-1.5 backdrop-blur-xl border rounded-[14px] text-[9px] font-black uppercase tracking-widest shadow-xl ring-1 ring-black/[0.03] flex items-center gap-2",
                            PRIORITY_CONFIG[d.priority]?.bgColor || (isDarkMode ? 'bg-black/60' : 'bg-white/95'),
                            PRIORITY_CONFIG[d.priority]?.color || (isDarkMode ? 'text-white' : 'text-slate-900'),
                            PRIORITY_CONFIG[d.priority]?.iconColor?.replace('text-', 'border-') || (isDarkMode ? 'border-white/20' : 'border-slate-200')
                          )}>
                            <AlertTriangle size={10} />
                            {d.priority}
                          </div>
                        )}
                        <StatusPill status={d.status} className="shadow-xl" />
                      </div>
                      
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center gap-4 z-20">
                         <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-slate-900 shadow-2xl scale-50 group-hover:scale-100 transition-all duration-500 delay-100">
                            <Maximize2 size={24} />
                         </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-5 flex-1 flex flex-col">
                      <div className="flex-1 space-y-1">
                        <h4 className={cn("font-black text-[14px] leading-tight tracking-tight group-hover:text-indigo-600 transition-colors line-clamp-2 uppercase font-display italic", isDarkMode ? "text-white" : "text-slate-900")}>{d.title}</h4>
                        <p className="text-[10px] font-black text-app-muted uppercase tracking-widest leading-none line-clamp-1">{campaign?.name}</p>
                      </div>
                      
                      <div className={cn("flex items-center justify-between pt-5 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
                        <div className="flex items-center gap-2.5">
                          {owner ? (
                            <Avatar initials={owner.initials} size={24} className="ring-2 ring-transparent shadow-sm" fullName={owner.fullName} />
                          ) : (
                            <div className={cn("w-6 h-6 rounded-full border flex items-center justify-center text-app-muted", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200")}>
                              <User size={12} />
                            </div>
                          )}
                          <span className="text-[11px] font-bold text-app-muted uppercase tracking-wide">{owner?.fullName?.split(' ')[0] || 'Unassigned'}</span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className={cn("text-[11px] font-black tabular-nums px-2 rounded-lg py-0.5", isDarkMode ? "bg-white/5 text-white" : "bg-slate-50 text-slate-900")}>{formatDate(d.dueDate, 'dd MMM')}</span>
                           <span className="text-[8px] font-bold text-app-muted uppercase tracking-[0.2em] mt-0.5">Deadline</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn("flex flex-col items-center justify-center py-32 text-center rounded-[3rem] px-10 border-transparent shadow-none", isDarkMode ? "bg-white/5" : "bg-white/50 backdrop-blur-sm")}
          >
            <div className={cn("w-24 h-24 rounded-[32px] flex items-center justify-center mb-8 border shadow-premium -rotate-3", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200")}>
              <CheckSquare size={48} className={cn("stroke-1", isDarkMode ? "text-app-muted/30" : "text-slate-200")} />
            </div>
            <h3 className={cn("text-2xl font-bold tracking-tight mb-3 font-display italic uppercase", isDarkMode ? "text-white" : "text-slate-900")}>
              {searchQuery ? "Telemetry Empty" : "Assets Offline"}
            </h3>
            <p className={cn("text-[15px] max-w-sm mx-auto mb-10 font-medium", isDarkMode ? "text-app-muted" : "text-slate-500")}>
              {searchQuery 
                ? `No metrics match "${searchQuery}" in current active deliverables.` 
                : "Initialize your workflow. Review tracking modules from active campaigns to begin."}
            </p>
            {!searchQuery && (
              <Link to="/campaigns">
                <button className="btn-primary px-10 h-12 shadow-xl shadow-black/20">Browse Initiatives</button>
              </Link>
            )}
          </motion.div>
        )}
      </div>

      <Modal
        isOpen={!!editingDeliverable}
        onClose={() => setEditingDeliverable(null)}
        title="Override Asset Logic"
        className="max-w-5xl bg-transparent shadow-none border-none p-0"
        hideHeader
      >
        <ManualDeliverableForm 
          campaign={campaigns.find(c => c.id === editingDeliverable?.campaignId)}
          onSave={handleDeliverableUpdate}
          onCancel={() => setEditingDeliverable(null)}
          initialData={editingDeliverable}
          deliverables={deliverables}
        />
      </Modal>

      <ConfirmDialog 
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ ...confirmDelete, isOpen: false })}
        onConfirm={() => handleDelete(confirmDelete.id, confirmDelete.title)}
        title="Delete Asset"
        description={`Are you sure you want to delete "${confirmDelete.title}"? This will move it to the archive.`}
        confirmText="Confirm Delete"
        variant="danger"
      />

      <CreativeDetailModal 
        isOpen={!!viewingAsset}
        onClose={() => setViewingAsset(null)}
        deliverable={viewingAsset}
        campaign={campaigns.find(c => c.id === viewingAsset?.campaignId)}
      />
    </div>
  );
}
