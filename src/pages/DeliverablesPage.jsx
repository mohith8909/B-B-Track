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
  const { searchQuery, setSearchQuery } = useUIStore();
  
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

  const filteredDeliverables = useMemo(() => {
    let result = deliverables.filter(d => {
      if (d.deleted) return false;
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
  }, [deliverables, searchQuery, channelFilters, statusFilters, campaignFilters, ownerFilters, sortField, sortOrder]);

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

  const handleDeliverableUpdate = (data) => {
    updateDeliverable(editingDeliverable.id, data, user?.id);
    setEditingDeliverable(null);
    toast.success('Deliverable updated!');
  };

  const TableHeader = () => (
    <thead className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-200">
      <tr>
        <th className="px-6 py-4 w-10">
          <div 
            onClick={toggleSelectAll}
            className={cn(
              "w-5 h-5 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all",
              selectedDeliverables.length === filteredDeliverables.length && filteredDeliverables.length > 0
                ? "bg-indigo-600 border-indigo-600 text-white" 
                : "bg-white border-slate-200"
            )}
          >
            {selectedDeliverables.length === filteredDeliverables.length && filteredDeliverables.length > 0 && <CheckCircle2 size={12} strokeWidth={3} />}
          </div>
        </th>
        <th 
          className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 transition-colors group"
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
        <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] text-left">Approvals</th>
        <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Run Time</th>
        <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Owner</th>
        <th 
          className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 transition-colors group w-32"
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
          className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 transition-colors group text-center"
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
          "group hover:bg-indigo-50/20 transition-all border-b border-slate-50 last:border-0 relative",
          selectedDeliverables.includes(d.id) ? "bg-indigo-50/40" : ""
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
                : "bg-white border-slate-200 group-hover:border-slate-300"
            )}
          >
            {selectedDeliverables.includes(d.id) && <CheckCircle2 size={10} strokeWidth={3} />}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="min-w-[240px] flex items-center gap-3">
            {d.creativeUrl ? (
              hasImage ? (
                <div className="w-8 h-8 rounded border border-slate-200 shrink-0 shadow-sm transition-transform group-hover:scale-105">
                  <img src={d.creativeUrl} alt="" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors">
                  <FileText size={14} />
                </div>
              )
            ) : (
              <div className="w-8 h-8 rounded bg-slate-50/50 border border-slate-100 border-dashed flex items-center justify-center shrink-0 text-slate-200">
                <ImageIcon size={14} />
              </div>
            )}
            <div>
              <div className="font-black text-slate-900 group-hover:text-accent transition-colors leading-tight mb-0.5 text-xs uppercase tracking-tighter italic font-display">{d.title}</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.1em] truncate max-w-[120px]">{campaign?.name}</span>
                <div className="px-1 py-0.5 bg-slate-50 border border-slate-200 rounded text-[7px] font-black text-slate-500 uppercase tracking-widest">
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
                : "bg-slate-50 text-slate-400 border-slate-200"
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
                : "bg-slate-50 text-slate-400 border-slate-200"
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
            <span className="text-[10px] font-black text-slate-900 tabular-nums">{calculateDays(d.startDate, d.dueDate)}d</span>
            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Run</span>
          </div>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex justify-center group/avatar">
            {owner ? (
              <Avatar initials={owner.initials} size={22} className="ring-1 ring-transparent group-hover/avatar:ring-accent transition-all cursor-pointer" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                <User size={12} />
              </div>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-700 leading-none mb-0.5 tabular-nums">{formatDate(d.dueDate, 'dd MMM')}</span>
            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Deadline</span>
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
               className="p-1.5 text-slate-400 hover:text-accent hover:bg-white rounded transition-all"
             >
               <Edit3 size={11} />
             </button>
              <button 
                onClick={() => setConfirmDelete({ isOpen: true, id: d.id, title: d.title })}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-white rounded transition-all"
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

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b border-slate-100 mb-1 px-1">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-0.5"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-black text-slate-900 tracking-tighter italic font-display uppercase">Deliverables</h1>
            <div className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 text-[7px] font-black uppercase tracking-widest rounded leading-none border border-emerald-100">Telemetry Active</div>
          </div>
          <p className="text-slate-400 text-[9px] font-medium tracking-tight uppercase">Operational Asset Tracking</p>
        </motion.div>
      </header>

      {/* Global Deliverables Intelligence */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-1 pb-4">
        {[
          { label: 'Network Assets', value: deliverables.filter(d => !d.deleted).length, sub: 'Total Production', icon: Layers, color: 'text-slate-900', bg: 'bg-slate-50' },
          { label: 'Audit Queue', value: deliverables.filter(d => !d.deleted && (d.status === 'draft' || d.status === 'in_progress')).length, sub: 'Needs Verification', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Approved Nodes', value: deliverables.filter(d => !d.deleted && d.status === 'approved').length, sub: 'Ready for Deploy', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Risk Factors', value: deliverables.filter(d => !d.deleted && d.creativeStatus === 'rejected').length, sub: 'Manual Review Required', icon: ShieldAlert, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
            <div>
              <h4 className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{stat.label}</h4>
              <p className="text-xl font-black text-slate-900 leading-none tracking-tighter">{stat.value}</p>
              <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.sub}</p>
            </div>
            <div className={cn("p-1.5 rounded-lg group-hover:scale-110 transition-transform", stat.bg, stat.color)}>
              <stat.icon size={14} strokeWidth={2.5} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white/60 backdrop-blur-xl p-2 md:p-3 rounded-xl border border-slate-200/60 shadow-sm space-y-3">
        {/* Filters Top Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
             <div className="relative group flex-1 md:flex-none">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-all" />
              <input 
                type="text" 
                placeholder="Search metrics..."
                className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-[11px] font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/20 focus:bg-white w-full md:w-64 transition-all"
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
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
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
            
            <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block" />

            {viewMode === 'grid' && (
              <button 
                onClick={toggleSelectAll}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm",
                  selectedDeliverables.length > 0 && selectedDeliverables.length === filteredDeliverables.length
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                )}
              >
                <CheckSquare size={14} strokeWidth={3} />
                {selectedDeliverables.length === filteredDeliverables.length ? 'Deselect All' : 'Select All'}
              </button>
            )}
            
            <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button 
                onClick={() => setGroupBy('channel')}
                title="Group by Channel"
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  groupBy === 'channel' 
                    ? "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200" 
                    : "text-slate-400 hover:text-slate-600"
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
                    ? "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200" 
                    : "text-slate-400 hover:text-slate-600"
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
                    ? "bg-white text-indigo-600 shadow-lg shadow-indigo-500/5 border border-slate-200" 
                    : "text-slate-400 hover:text-slate-600"
                )}
              >
                <TableIcon size={14} strokeWidth={3} />
                <span className={cn(groupBy === 'none' ? "block" : "hidden md:hidden")}>List</span>
              </button>
            </div>
          </div>

          <div className="flex gap-3 items-center overflow-x-auto scrollbar-hide shrink-0">
            <div className="flex items-center bg-slate-100/50 p-1 rounded-xl border border-slate-200/50">
              <button 
                onClick={() => setViewMode('list')}
                className={cn("p-2 rounded-lg transition-all", viewMode === 'list' ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-400 hover:text-slate-600")}
              >
                <ListIcon size={17} strokeWidth={2.5} />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-400 hover:text-slate-600")}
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Parent Campaign</label>
                  <select 
                    value={campaignFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('campaign', e.target.value)}
                    className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="all">All Campaigns</option>
                    {campaigns.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Distribution Channel</label>
                  <select 
                    value={channelFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('channel', e.target.value)}
                    className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="all">All Channels</option>
                    {Object.entries(CHANNEL_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Lifecycle Status</label>
                  <select 
                    value={statusFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('status', e.target.value)}
                    className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    {Object.entries(STATUS_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Priority Hierarchy</label>
                  <select 
                    value={priorityFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('priority', e.target.value)}
                    className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="all">All Priorities</option>
                    {Object.entries(PRIORITY_CONFIG).map(([id, cfg]) => (
                      <option key={id} value={id}>{cfg.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Asset Owner</label>
                  <select 
                    value={ownerFilters[0] || 'all'} 
                    onChange={(e) => toggleFilter('owner', e.target.value)}
                    className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all w-full shadow-sm appearance-none cursor-pointer"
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
          <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2">Active:</span>
            
            {searchQuery && (
              <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100 text-[10px] font-bold">
                 <Search size={10} /> {searchQuery}
                 <button onClick={() => setSearchQuery('')} className="hover:text-indigo-800"><XCircle size={12} /></button>
              </div>
            )}

            {channelFilters.map(cf => (
              <div key={cf} className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 text-[10px] font-bold">
                 {CHANNEL_CONFIG[cf]?.label}
                 <button onClick={() => toggleFilter('channel', cf)} className="hover:text-slate-900"><XCircle size={12} /></button>
              </div>
            ))}

            {statusFilters.map(sf => (
              <div key={sf} className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 text-[10px] font-bold">
                 {STATUS_CONFIG[sf]?.label}
                 <button onClick={() => toggleFilter('status', sf)} className="hover:text-slate-900"><XCircle size={12} /></button>
              </div>
            ))}

            {priorityFilters.map(pf => (
              <div key={pf} className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 text-[10px] font-bold">
                 {PRIORITY_CONFIG[pf]?.label} Priority
                 <button onClick={() => toggleFilter('priority', pf)} className="hover:text-slate-900"><XCircle size={12} /></button>
              </div>
            ))}

            {campaignFilters.map(cf => (
              <div key={cf} className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 text-[10px] font-bold">
                 {campaigns.find(c => c.id === cf)?.name}
                 <button onClick={() => toggleFilter('campaign', cf)} className="hover:text-slate-900"><XCircle size={12} /></button>
              </div>
            ))}

            {ownerFilters.map(of => (
              <div key={of} className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 text-[10px] font-bold">
                 {users.find(u => u.id === of)?.fullName}
                 <button onClick={() => toggleFilter('owner', of)} className="hover:text-slate-900"><XCircle size={12} /></button>
              </div>
            ))}

            <button 
              onClick={clearAllFilters}
              className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:bg-rose-50 px-3 py-1 rounded-lg transition-all ml-auto"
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
                   className="bg-white rounded-[2.5rem] border border-slate-200/60 overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]"
                >
                  <div className="bg-slate-50/50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-[1.25rem] bg-white border border-slate-200 flex items-center justify-center shadow-xl shadow-slate-200/20 group relative overflow-hidden">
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
                        <h3 className="text-[18px] font-black text-slate-900 uppercase tracking-tight font-display">{group.label}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="flex flex-col items-end">
                          <span className="text-sm font-black text-slate-900 tabular-nums leading-none">{group.items.length}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Metrics</span>
                       </div>
                       <div className="w-px h-8 bg-slate-200 shrink-0 mx-2" />
                       <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-all px-4 py-2 rounded-xl hover:bg-indigo-50 border border-transparent hover:border-indigo-100">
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
                      "group bg-white rounded-[2.5rem] border overflow-hidden shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_-24px_rgba(0,0,0,0.15)] hover:-translate-y-2.5 transition-all duration-700 cursor-pointer flex flex-col h-full relative",
                      isSelected ? "border-indigo-600 ring-2 ring-indigo-500/10" : "border-slate-200"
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
                        isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white/80 border-white/20 backdrop-blur-md opacity-0 group-hover:opacity-100"
                      )}
                    >
                      {isSelected && <CheckCircle2 size={14} strokeWidth={3} />}
                    </div>

                    <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden flex items-center justify-center">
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
                          <div className="text-slate-400 flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-700">
                             <div className="w-16 h-16 rounded-[24px] bg-white shadow-inner flex items-center justify-center border border-slate-100">
                                <FileText size={32} strokeWidth={1.5} className="text-indigo-500" />
                             </div>
                             <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Document Asset</span>
                          </div>
                        )
                      ) : (
                        <div className="text-slate-200 flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-700">
                          <div className="w-16 h-16 rounded-[24px] bg-white shadow-inner flex items-center justify-center border border-slate-100">
                             <ImageIcon size={32} strokeWidth={1.5} className="text-slate-300" />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Queueing Visual</span>
                        </div>
                      )}
                      
                      <div className="absolute top-6 right-6 flex flex-col items-end gap-2.5 z-20">
                        <div className="px-3.5 py-1.5 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-[14px] text-[9px] font-black text-slate-900 uppercase tracking-widest shadow-xl ring-1 ring-black/[0.03] flex items-center gap-2">
                          <ChannelIcon channel={d.channel} size={10} />
                          {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                        </div>
                        {d.priority && (
                          <div className={cn(
                            "px-3.5 py-1.5 backdrop-blur-xl border rounded-[14px] text-[9px] font-black uppercase tracking-widest shadow-xl ring-1 ring-black/[0.03] flex items-center gap-2",
                            PRIORITY_CONFIG[d.priority]?.bgColor || 'bg-white/95',
                            PRIORITY_CONFIG[d.priority]?.color || 'text-slate-900',
                            PRIORITY_CONFIG[d.priority]?.iconColor?.replace('text-', 'border-') || 'border-slate-200'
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
                        <h4 className="font-black text-[14px] text-slate-900 leading-tight tracking-tight group-hover:text-indigo-600 transition-colors line-clamp-2 uppercase">{d.title}</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none line-clamp-1">{campaign?.name}</p>
                      </div>
                      
                      <div className="flex items-center justify-between pt-5 border-t border-slate-50">
                        <div className="flex items-center gap-2.5">
                          {owner ? (
                            <Avatar initials={owner.initials} size={24} className="ring-2 ring-white shadow-sm" fullName={owner.fullName} />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                              <User size={12} />
                            </div>
                          )}
                          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">{owner?.fullName?.split(' ')[0] || 'Unassigned'}</span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-[11px] font-black text-slate-900 tabular-nums bg-slate-50 px-2 rounded-lg py-0.5">{formatDate(d.dueDate, 'dd MMM')}</span>
                           <span className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] mt-0.5">Deadline</span>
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
            className="flex flex-col items-center justify-center py-32 text-center card-premium px-10 border-transparent shadow-none bg-white/50 backdrop-blur-sm"
          >
            <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center mb-8 border border-slate-200 shadow-premium -rotate-3">
              <CheckSquare size={48} className="text-slate-200 stroke-1" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight mb-3">
              {searchQuery ? "Telemetry Empty" : "Assets Offline"}
            </h3>
            <p className="text-slate-500 text-[15px] max-w-sm mx-auto mb-10 font-medium">
              {searchQuery 
                ? `No metrics match "${searchQuery}" in current active deliverables.` 
                : "Initialize your workflow. Review tracking modules from active campaigns to begin."}
            </p>
            {!searchQuery && (
              <Link to="/campaigns">
                <button className="btn-primary px-10 h-12 shadow-xl shadow-slate-900/10">Browse Initiatives</button>
              </Link>
            )}
          </motion.div>
        )}
      </div>

      <Modal
        isOpen={!!editingDeliverable}
        onClose={() => setEditingDeliverable(null)}
        title="Override Asset Logic"
        className="max-w-4xl"
      >
        <div className="max-h-[85vh] overflow-y-auto scrollbar-hide -mx-6 -my-6 p-6">
          <ManualDeliverableForm 
            campaign={campaigns.find(c => c.id === editingDeliverable?.campaignId)}
            onSave={handleDeliverableUpdate}
            onCancel={() => setEditingDeliverable(null)}
            initialData={editingDeliverable}
            deliverables={deliverables}
          />
        </div>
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
