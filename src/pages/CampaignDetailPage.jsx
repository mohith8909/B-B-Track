import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo, useEffect } from 'react';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { 
  Plus, Calendar, CreditCard, Clock, MessageSquare, 
  ChevronRight, Edit3, MoreHorizontal, Settings, FileText,
  Activity, ArrowLeft, MoreVertical, X, ArrowLeftSquare,
  ChevronLeft, Edit, Trash2, Archive, CheckCircle2, AlertCircle, FileSearch, ExternalLink, Image as ImageIcon, Layers, ShieldCheck, Palette, User, AlertTriangle, Maximize2, DownloadCloud, Check,
  Lock, RefreshCcw, ShieldAlert, Fingerprint, History, Filter, Search, Zap, List, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { differenceInDays, addDays, startOfDay, endOfDay, isWithinInterval, parseISO, format, isToday, isYesterday, isSameDay, isValid } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Modal, Drawer } from '@/components/ui/Modal';
import ManualDeliverableForm from '@/components/channels/ManualDeliverableForm';
import CampaignForm from '@/components/campaigns/CampaignForm';
import { StatusPill, Badge } from '@/components/ui/Badge';
import { ProgressBar, ChannelIcon, Avatar } from '@/components/ui/Avatar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CreativeDetailModal } from '@/components/campaigns/CreativeDetailModal';
import { CURRENCY_FORMATTER, STATUS_CONFIG, CHANNEL_CONFIG, CHANNELS, PRIORITIES, PRIORITY_CONFIG, ACTIVITY_CONFIG } from '@/lib/constants';
import { formatDate, formatRelative, calculateDays } from '@/lib/dateUtils';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaigns, updateCampaign, deleteCampaign: removeCampaign } = useCampaignStore();
  const { deliverables, activities, updateDeliverable, addDeliverable, deleteDeliverable } = useDeliverableStore();
  const { user, users } = useAuthStore();
  const { isDarkMode } = useUIStore();
  const isLoadingCampaigns = useCampaignStore(state => state.isLoading);
  const isLoadingDeliverables = useDeliverableStore(state => state.isLoading);
  
  const [activeTab, setActiveTab] = useState('deliverables');
  const [groupBy, setGroupBy] = useState('none'); // 'none' or 'channel'
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'gallery' (if in deliverables tab)
  const [isAddDeliverableOpen, setIsAddDeliverableOpen] = useState(false);
  const [isEditCampaignOpen, setIsEditCampaignOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState(null);
  const [deletionFlow, setDeletionFlow] = useState({
    isOpen: false,
    step: 'initial', // 'initial', 'requesting', 'verifying', 'success'
    typedCode: '',
    actualCode: '',
    timer: 0,
    error: null
  });
  const [confirmAssetDelete, setConfirmAssetDelete] = useState({ isOpen: false, id: null, title: '' });
  const [viewingAsset, setViewingAsset] = useState(null);
  const [viewingAudit, setViewingAudit] = useState(null);
  const [assetSearch, setAssetSearch] = useState('');
  const [assetTypeFilter, setAssetTypeFilter] = useState('all'); // all, image, document, other
  const [assetSort, setAssetSort] = useState('newest'); // newest, oldest, name, size
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState('all');

  const campaign = useMemo(() => campaigns.find(c => c.id === id), [campaigns, id]);
  const campaignDeliverables = useMemo(() => deliverables.filter(d => d.campaignId === id && !d.deleted), [deliverables, id]);
  
  const filteredAssets = useMemo(() => {
    let filtered = [...campaignDeliverables];

    // Search
    if (assetSearch) {
      const q = assetSearch.toLowerCase();
      filtered = filtered.filter(d => 
        d.title.toLowerCase().includes(q) || 
        d.channel.toLowerCase().includes(q) ||
        d.creativeMetadata?.fileName?.toLowerCase().includes(q)
      );
    }

    // Type Filter
    if (assetTypeFilter !== 'all') {
      filtered = filtered.filter(d => {
        const contentType = d.creativeMetadata?.contentType || '';
        if (assetTypeFilter === 'image') return contentType.startsWith('image/');
        if (assetTypeFilter === 'document') return contentType.includes('pdf') || contentType.includes('word') || contentType.includes('sheet');
        if (assetTypeFilter === 'other') return !contentType.startsWith('image/') && !contentType.includes('pdf');
        return true;
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      if (assetSort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (assetSort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (assetSort === 'name') return a.title.localeCompare(b.title);
      if (assetSort === 'size') {
        const sizeA = parseInt(a.creativeMetadata?.fileSize || '0');
        const sizeB = parseInt(b.creativeMetadata?.fileSize || '0');
        return sizeB - sizeA;
      }
      return 0;
    });

    return filtered;
  }, [campaignDeliverables, assetSearch, assetTypeFilter, assetSort]);

  const groupedDeliverables = useMemo(() => {
    if (groupBy === 'none') return { 'All Assets': filteredAssets };
    
    return filteredAssets.reduce((acc, d) => {
      const channelLabel = CHANNEL_CONFIG[d.channel]?.label || d.channel;
      if (!acc[channelLabel]) acc[channelLabel] = [];
      acc[channelLabel].push(d);
      return acc;
    }, {});
  }, [filteredAssets, groupBy]);

  const filteredActivities = useMemo(() => {
    let filtered = activities.filter(a => a.campaignId === id);
    
    if (activityTypeFilter !== 'all') {
      filtered = filtered.filter(a => a.type === activityTypeFilter);
    }
    
    if (activitySearch) {
      const q = activitySearch.toLowerCase();
      filtered = filtered.filter(a => a.content.toLowerCase().includes(q));
    }
    
    return filtered;
  }, [activities, id, activityTypeFilter, activitySearch]);

  const groupedActivities = useMemo(() => {
    const groups = [];
    filteredActivities.forEach(act => {
      let date = act.timestamp;
      
      // Standardize date using the same logic as our utils
      if (act.timestamp && typeof act.timestamp.toDate === 'function') {
        date = act.timestamp.toDate();
      } else if (act.timestamp && typeof act.timestamp.seconds === 'number') {
        date = new Date(act.timestamp.seconds * 1000 + (act.timestamp.nanoseconds || 0) / 1000000);
      } else if (typeof act.timestamp === 'string') {
        try {
          date = parseISO(act.timestamp);
        } catch (e) {
          date = null;
        }
      }

      if (!date || !isValid(date)) return;
      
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

  const campaignActivities = filteredActivities;

  // Timer logic for deletion code
  useEffect(() => {
    let interval;
    if (deletionFlow.timer > 0) {
      interval = setInterval(() => {
        setDeletionFlow(prev => ({ 
          ...prev, 
          timer: prev.timer > 0 ? prev.timer - 1 : 0 
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [deletionFlow.timer]);

  if (!campaign) {
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl font-display font-bold text-slate-900 uppercase">Campaign not found</h2>
        <Button className="mt-4" onClick={() => navigate('/campaigns')}>Back to Campaigns</Button>
      </div>
    );
  }

  const handleDeliverableSave = (data) => {
    if (editingDeliverable) {
      updateDeliverable(editingDeliverable.id, data, user?.id);
      toast.success('Deliverable updated!');
    } else {
      addDeliverable({
        ...data,
        campaignId: campaign.id
      }, user?.id);
      toast.success('Deliverable added!');
    }
    setIsAddDeliverableOpen(false);
    setEditingDeliverable(null);
  };

  const handleCampaignUpdate = (data) => {
    updateCampaign(campaign.id, data, user?.id);
    toast.success('Campaign updated successfully!');
    setIsEditCampaignOpen(false);
  };

  const handleCampaignDelete = async () => {
    try {
      await removeCampaign(campaign.id, user?.id);
      toast.success(`"${campaign.name}" deleted successfully`);
      navigate('/campaigns');
    } catch (error) {
      toast.error('Failed to delete campaign. Check permissions.');
      console.error(error);
    }
  };

  const requestDeletionCode = async () => {
    setDeletionFlow(prev => ({ ...prev, step: 'requesting' }));
    
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      const response = await fetch('/api/send-deletion-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          campaignName: campaign?.name,
          userEmail: user?.email
        }),
      });

      const result = await response.json();

      if (result.success) {
        setDeletionFlow(prev => ({ 
          ...prev, 
          step: 'verifying', 
          actualCode: code,
          timer: 120, 
          error: null
        }));
        
        if (result.mocked) {
          toast.success(`Demo Mode: Code logged to server console: ${code}`, {
            duration: 8000,
            icon: '🔐'
          });
        } else {
          toast.success('Authorization code transmitted to Senior Operations');
        }
      } else {
        throw new Error(result.error || 'Failed to transmit code');
      }
    } catch (error) {
      console.error('Deletion request failed:', error);
      toast.error('Failed to initiate security protocol');
      setDeletionFlow(prev => ({ ...prev, step: 'initial' }));
    }
  };

  const verifyDeletionCode = () => {
    if (deletionFlow.typedCode === deletionFlow.actualCode) {
      setDeletionFlow(prev => ({ ...prev, step: 'success', error: null }));
    } else {
      setDeletionFlow(prev => ({ ...prev, error: 'Invalid authorization code. Please verify credentials.' }));
      toast.error('Identity verification failed');
    }
  };

  const handleDeliverableDelete = async (id) => {
    try {
      await deleteDeliverable(id, user?.id);
      toast.success('Asset deleted');
    } catch (error) {
      toast.error('Failed to delete asset');
    }
  };

  const completedCount = campaignDeliverables.filter(d => d.status === 'completed').length;
  const progress = campaignDeliverables.length > 0 ? (completedCount / campaignDeliverables.length) * 100 : 0;

  const TabButton = ({ name, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(name)}
      className={cn(
        "flex items-center gap-2 px-6 py-4 border-b-2 transition-all font-bold text-sm",
        activeTab === name 
          ? "border-accent text-accent bg-accent/5" 
          : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
      )}
    >
      <Icon size={18} />
      {label}
    </button>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 font-sans"
    >
      {/* Sticky Header */}
      <div className={cn(
        "backdrop-blur-3xl -mx-4 -mt-4 md:-mx-8 md:-mt-8 px-4 py-3 md:px-8 md:py-3 border-b sticky top-14 md:top-20 z-20 shadow-2xl transition-all duration-300",
        isDarkMode ? "bg-slate-950/40 border-white/5" : "bg-white/80 border-slate-200"
      )}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5 max-w-2xl">
            <div className="flex items-center gap-2 mb-0">
              <button 
                onClick={() => navigate('/campaigns')}
                className={cn("text-[11px] font-medium flex items-center gap-1 transition-all h-6 px-2 rounded-md group", isDarkMode ? "text-slate-400 hover:text-white hover:bg-white/5" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100")}
              >
                <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" /> Back
              </button>
              <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-slate-800" : "bg-slate-200")} />
              <span className="text-[11px] font-semibold text-indigo-500 tracking-wide leading-none uppercase">Command Hub</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className={cn("text-xl font-bold tracking-tight font-display leading-none", isDarkMode ? "text-white" : "text-slate-900")}>{campaign.name}</h1>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsEditCampaignOpen(true)}
                  className={cn("p-1.5 px-3 text-[11px] font-medium border rounded-md transition-all shadow-sm", isDarkMode ? "text-slate-300 hover:text-white border-white/10 hover:border-white/20 bg-white/5" : "text-slate-600 hover:text-slate-900 border-slate-200 hover:border-slate-300 bg-white")}
                >
                  Edit Configuration
                </button>
              </div>
              <StatusPill status={campaign.status} className="scale-90" />
            </div>
            <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium", isDarkMode ? "text-slate-300" : "text-slate-600")}>
              <div className="flex items-center gap-1.5">
                 <span className={cn("font-bold", isDarkMode ? "text-white" : "text-slate-900")}>{campaign.client}</span>
              </div>
              <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-slate-800" : "bg-slate-200")} />
              <div className="flex items-center gap-1.5">
                 <Clock size={10} className="text-app-muted" />
                 <span>{formatDate(campaign.startDate, 'MMM d')} – {formatDate(campaign.endDate, 'MMM d')}</span>
              </div>
            </div>
          </div>
          
          <div className={cn("w-full md:w-56 space-y-2 p-3 rounded-xl border shadow-sm", isDarkMode ? "bg-black/40 border-white/5" : "bg-slate-50 border-slate-200")}>
            <div className="flex justify-between text-[11px] font-medium uppercase tracking-wide text-app-muted">
              <span>Goal Progress</span>
              <span className="text-indigo-500 font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className={cn("w-full h-1.5 rounded-full overflow-hidden", isDarkMode ? "bg-slate-800" : "bg-slate-200")}>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-indigo-500 transition-all duration-1000"
                />
            </div>
            <div className={cn("font-medium text-[12px] flex justify-between tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>
              <span>{completedCount} Unit(s)</span>
              <span className="text-app-muted">/ {campaignDeliverables.length}</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-3 -mb-3 overflow-x-auto scrollbar-hide">
          <div className="flex h-7 relative items-end gap-1">
            {[
              { name: 'deliverables', label: 'Registry', icon: List },
              { name: 'gallery', label: 'Vault', icon: ImageIcon },
              { name: 'timeline', label: 'Matrix', icon: Clock },
              { name: 'activity', label: 'Log', icon: Activity },
              { name: 'details', label: 'Brief', icon: FileText }
            ].map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 border-b-2 transition-all font-medium text-[8px] uppercase tracking-widest relative z-10 rounded-t-xl",
                  activeTab === tab.name 
                    ? "border-indigo-500 text-indigo-500 bg-indigo-500/5 dark:text-indigo-400 dark:bg-indigo-500/10" 
                    : "border-transparent text-app-muted hover:text-app-text hover:bg-app-text/5"
                )}
              >
                <tab.icon size={11} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-3">
        {activeTab === 'deliverables' && viewMode === 'list' && (
          <div className="space-y-5">
            {/* Delivery Intelligence Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-1">
              {[
                { label: 'Network Assets', value: campaignDeliverables.length, sub: 'Production Quota', icon: List, color: 'text-white', bg: 'bg-white/5' },
                { label: 'Audit Queue', value: campaignDeliverables.filter(d => d.status === 'draft' || d.status === 'in_progress').length, sub: 'Needs Verification', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
                { label: 'Approved Nodes', value: campaignDeliverables.filter(d => d.status === 'completed' || d.status === 'approved').length, sub: 'Finalized Matrix', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                { label: 'Risk Factors', value: campaignDeliverables.filter(d => d.status === 'on_hold' || d.creativeStatus === 'rejected').length, sub: 'Manual Override', icon: Zap, color: 'text-rose-400', bg: 'bg-rose-400/10' },
              ].map((stat, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn(
                    "backdrop-blur-md p-4 rounded-2xl border border-app-border transition-all group shadow-xl relative overflow-hidden",
                    isDarkMode ? "bg-slate-900/40 hover:border-white/10" : "bg-white/80 border-slate-200/50 hover:border-slate-300"
                  )}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={cn("p-2 rounded-lg transition-all shadow-inner border border-white/5 shrink-0", stat.bg, stat.color)}>
                      <stat.icon size={16} strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[8px] font-medium text-slate-500 uppercase tracking-[0.15em] mb-0.5">{stat.label}</h4>
                      <p className="text-xl font-bold text-white leading-none tracking-tight">{stat.value}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1 pt-6">
               <div className="flex items-center gap-4">
                 <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                 <h3 className={cn("text-lg font-bold tracking-tight uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Regulatory Registry</h3>
                 <div className={cn("hidden md:block px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest rounded border", isDarkMode ? "bg-white/5 text-slate-400 border-white/10" : "bg-slate-100 text-slate-500 border-slate-200")}>v4.2.0_SECURE</div>
               </div>
               
               <div className="flex flex-wrap items-center gap-3">
                 <div className="relative">
                   <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-app-muted" size={11} />
                   <input 
                     type="text" 
                     placeholder="Search Registry..."
                     value={assetSearch}
                     onChange={(e) => setAssetSearch(e.target.value)}
                     className={cn("pl-8 pr-3 py-1.5 border rounded-lg text-[9px] font-bold focus:outline-none focus:border-indigo-500/50 transition-all w-28 md:w-44", isDarkMode ? "bg-black/40 border-white/5 text-white" : "bg-white border-slate-200 text-slate-900 shadow-sm")}
                   />
                 </div>

                 <div className={cn("hidden lg:flex items-center gap-1.5 p-1 rounded-lg border", isDarkMode ? "bg-black/40 border-white/5" : "bg-slate-50 border-slate-200")}>
                   <button 
                     onClick={() => setGroupBy('none')}
                     className={cn(
                       "px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all",
                       groupBy === 'none' ? (isDarkMode ? "bg-white text-black shadow-lg" : "bg-black text-white shadow-md") : "text-app-muted hover:text-app-text"
                     )}
                   >
                     Flat
                   </button>
                   <button 
                     onClick={() => setGroupBy('channel')}
                     className={cn(
                       "px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all",
                       groupBy === 'channel' ? (isDarkMode ? "bg-white text-black shadow-lg" : "bg-black text-white shadow-md") : "text-app-muted hover:text-app-text"
                     )}
                   >
                     Channels
                   </button>
                 </div>
                 <button 
                   onClick={() => setIsAddDeliverableOpen(true)}
                   className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-500/10 active:scale-95 transition-all"
                 >
                   <Plus size={14} strokeWidth={2.5} />
                   Add Asset
                 </button>
               </div>
            </div>
            
            {campaignDeliverables.length > 0 ? (
              <div className="space-y-12 pb-12">
                {Object.entries(groupedDeliverables).map(([groupName, groupAssets]) => (
                  <div key={groupName} className="space-y-5">
                    {groupBy !== 'none' && (
                      <div className="flex items-center gap-6 px-1">
                        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em] whitespace-nowrap italic">
                          {groupName}
                        </h4>
                        <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/5">{groupAssets.length} NODES</span>
                      </div>
                    )}
                    <div className={cn(
                      "backdrop-blur-2xl border rounded-2xl overflow-hidden shadow-2xl",
                      isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200 shadow-slate-200/20"
                    )}>
                      <table className="w-full text-left">
                        <thead>
                          <tr className={cn("border-b", isDarkMode ? "border-white/5 bg-white/[0.02]" : "border-slate-200 bg-slate-50")}>
                            <th className="px-4 py-3 text-[10px] font-bold text-app-muted uppercase tracking-wider">Asset / ID</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-app-muted uppercase tracking-wider">Status</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-app-muted uppercase tracking-wider">Protocol</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-app-muted uppercase tracking-wider">Timeline</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-app-muted uppercase tracking-wider">Owner</th>
                            <th className="px-4 py-3"></th>
                          </tr>
                        </thead>
                        <tbody className={cn("divide-y", isDarkMode ? "divide-white/5" : "divide-slate-200")}>
                          <AnimatePresence mode="popLayout">
                            {groupAssets.map((d, index) => {
                              const owner = users.find(u => u.id === d.assignedTo);
                              return (
                                <motion.tr 
                                  key={d.id}
                                  layout
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                  className={cn("group transition-colors cursor-pointer", isDarkMode ? "hover:bg-white/[0.02]" : "hover:bg-slate-50")}
                                  onClick={() => setViewingAsset(d)}
                                >
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                      <div className="relative shrink-0">
                                        <div className={cn("w-8 h-8 rounded-md border flex items-center justify-center overflow-hidden", isDarkMode ? "bg-slate-900 border-white/10" : "bg-slate-100 border-slate-200")}>
                                          {d.creativeUrl && (d.creativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || d.creativeUrl.startsWith('data:image')) ? (
                                            <img src={d.creativeUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                          ) : (
                                            <ImageIcon size={16} className={isDarkMode ? "text-slate-700" : "text-slate-400"} />
                                          )}
                                        </div>
                                      </div>
                                      <div className="min-w-0">
                                        <div className={cn("text-[12px] font-semibold tracking-tight truncate group-hover:text-indigo-400 transition-colors", isDarkMode ? "text-white" : "text-slate-900")}>{d.title}</div>
                                        <div className="flex items-center gap-2 mt-1">
                                          <span className="text-[9px] font-medium text-app-muted">
                                            {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                                          </span>
                                          <span className="text-[9px] text-app-muted/60 font-mono">#{d.id.substring(0, 6)}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <StatusPill status={d.status} className="scale-75 origin-left" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                       <div className="flex gap-1.5">
                                          <div 
                                            className={cn("w-2 h-2 rounded-full", d.approvalStatus === 'approved' ? "bg-emerald-500" : d.approvalStatus === 'rejected' ? "bg-rose-500" : "bg-slate-700")}
                                            title="Risk Analysis Matrix"
                                          />
                                          <div 
                                            className={cn("w-2 h-2 rounded-full", d.creativeStatus === 'approved' ? "bg-indigo-500" : d.creativeStatus === 'rejected' ? "bg-rose-500" : "bg-slate-700")}
                                            title="Creative Precision Node"
                                          />
                                       </div>
                                       <span className="text-[10px] font-medium text-slate-400">v4 Sync</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                        <Clock size={12} className="text-slate-600" />
                                        {formatDate(d.startDate, 'MMM d')} - {formatDate(d.dueDate, 'MMM d')}
                                      </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    {owner ? (
                                      <div className="flex items-center gap-2">
                                        <Avatar initials={owner.initials} size={24} className="ring-1 ring-white/10" />
                                        <div className="flex flex-col">
                                          <span className="text-[11px] text-slate-200 font-medium">{owner.fullName?.split(' ')[0]}</span>
                                          <span className="text-[9px] text-slate-500">{owner.role?.split(' ')[0] || 'OP'}</span>
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-slate-600">Unassigned</span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setViewingAudit(d);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-md transition-colors"
                                      >
                                        <ShieldCheck size={14} />
                                      </button>
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setEditingDeliverable(d);
                                          setIsAddDeliverableOpen(true);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-md transition-colors"
                                      >
                                        <Edit3 size={14} />
                                      </button>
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
                ))}
              </div>
            ) : (
              <div className={cn(
                "border border-dashed rounded-2xl py-20 text-center backdrop-blur-3xl shadow-inner relative overflow-hidden transition-colors",
                isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-slate-50 border-slate-200"
              )}>
                 <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-50" />
                 <div className="relative z-10">
                   <div className="w-16 h-16 bg-slate-950 rounded-2xl border border-white/5 mx-auto flex items-center justify-center mb-6 shadow-2xl group cursor-default">
                      <Layers size={24} className="text-slate-700 transition-colors duration-500 group-hover:text-indigo-500" />
                   </div>
                   <h4 className="font-bold text-white text-xl uppercase tracking-tight mb-2">Registry Void</h4>
                   <p className="text-slate-500 text-[11px] mb-8 max-w-sm mx-auto uppercase tracking-widest font-bold leading-relaxed opacity-80">Initialize digital asset nodes to populate this operational sector.</p>
                   <button 
                     onClick={() => setIsAddDeliverableOpen(true)}
                     className="px-8 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
                   >
                     <Plus size={14} className="inline mr-2" strokeWidth={4} /> Add Deliverable
                   </button>
                 </div>
              </div>
            )}
          </div>
        )}


        {(activeTab === 'gallery' || (activeTab === 'deliverables' && viewMode === 'gallery')) && (
          <div className="space-y-6 px-1">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
               <div className="flex items-center gap-3">
                 <h3 className={cn("text-xl font-black tracking-tighter italic font-display uppercase", isDarkMode ? "text-slate-100" : "text-slate-900")}>Creative Vault</h3>
                 <div className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded leading-none border", isDarkMode ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100")}>Operational Sector</div>
                 {selectedAssets.length > 0 && (
                   <div className="flex items-center gap-2 ml-4">
                     <span className="text-[10px] font-bold text-app-muted italic">{selectedAssets.length} Selected</span>
                     <button 
                       onClick={() => {
                         const urls = deliverables.filter(d => selectedAssets.includes(d.id)).map(d => d.creativeUrl).filter(Boolean);
                         urls.forEach((url, i) => {
                           const link = document.createElement('a');
                           link.href = url;
                           link.download = `asset_${i}`;
                           document.body.appendChild(link);
                           setTimeout(() => {
                             link.click();
                             document.body.removeChild(link);
                           }, i * 200);
                         });
                         toast.success(`Broadcasting ${urls.length} extracts...`);
                       }}
                       className="px-3 py-1 bg-indigo-500 text-white text-[9px] font-bold uppercase rounded-lg hover:bg-indigo-600 transition-all shadow-lg"
                     >
                       Bulk Extract
                     </button>
                     <button 
                       onClick={() => setSelectedAssets([])}
                       className="text-[9px] font-bold text-app-muted hover:text-app-text uppercase transition-colors"
                     >
                       Clear
                     </button>
                   </div>
                 )}
               </div>
               
               <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-app-muted" size={12} />
                    <input 
                      type="text" 
                      placeholder="Search Vault..."
                      value={assetSearch}
                      onChange={(e) => setAssetSearch(e.target.value)}
                      className={cn("pl-8 pr-3 py-2 border rounded-xl text-[10px] font-bold focus:outline-none focus:border-indigo-500/50 transition-all w-32 md:w-56", isDarkMode ? "bg-black/40 border-white/5 text-white" : "bg-white border-slate-200 text-slate-900 shadow-sm")}
                    />
                  </div>

                  <select 
                    value={assetTypeFilter}
                    onChange={(e) => setAssetTypeFilter(e.target.value)}
                     className={cn("border rounded-xl text-[10px] font-bold px-3 py-2 focus:outline-none focus:border-indigo-500/50", isDarkMode ? "bg-black/40 border-white/5 text-slate-400" : "bg-white border-slate-200 text-slate-700")}
                  >
                    <option value="all">All Types</option>
                    <option value="image">Images</option>
                    <option value="document">Documents</option>
                    <option value="other">Other</option>
                  </select>

                  <select 
                    value={assetSort}
                    onChange={(e) => setAssetSort(e.target.value)}
                    className={cn("border rounded-xl text-[10px] font-bold px-3 py-2 focus:outline-none focus:border-indigo-500/50", isDarkMode ? "bg-black/40 border-white/5 text-slate-400" : "bg-white border-slate-200 text-slate-700")}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name A-Z</option>
                    <option value="size">Largest Size</option>
                  </select>

                  <div className={cn("w-px h-4 mx-1", isDarkMode ? "bg-white/5" : "bg-slate-200")} />

                  <button 
                    onClick={() => setViewMode('list')}
                    className={cn("text-[9px] font-black uppercase tracking-widest transition-all px-3 py-2 rounded-xl flex items-center gap-2 border", isDarkMode ? "text-slate-500 hover:text-white hover:bg-white/5 border-white/5" : "text-slate-600 hover:bg-slate-50 border-slate-200 bg-white shadow-sm")}
                  >
                    <List size={12} strokeWidth={3} />
                    Registry
                  </button>
                  <button 
                    onClick={() => setIsAddDeliverableOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/10 active:scale-95"
                  >
                    <Plus size={14} strokeWidth={3} />
                    Register Node
                  </button>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAssets.map((d, index) => {
                const hasCreative = d.creativeUrl && (d.creativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || d.creativeUrl.startsWith('data:image'));
                const isSelected = selectedAssets.includes(d.id);
                
                return (
                  <motion.div 
                    key={d.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03, type: 'spring', damping: 20 }}
                    onClick={() => {
                      if (selectedAssets.length > 0) {
                        setSelectedAssets(prev => isSelected ? prev.filter(id => id !== d.id) : [...prev, d.id]);
                      } else {
                        setViewingAsset(d);
                      }
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setSelectedAssets(prev => isSelected ? prev.filter(id => id !== d.id) : [...prev, d.id]);
                    }}
                    className={cn(
                      "group relative rounded-2xl border overflow-hidden shadow-2xl transition-all cursor-pointer backdrop-blur-xl",
                      isDarkMode ? "bg-slate-900/40 border-white/5 hover:border-indigo-500/30" : "bg-white border-slate-200 hover:border-indigo-400 shadow-slate-200/20",
                      isSelected && "ring-2 ring-indigo-500 border-indigo-500/50 bg-indigo-500/5"
                    )}
                  >
                    <div className={cn("relative aspect-[4/3] flex items-center justify-center overflow-hidden", isDarkMode ? "bg-slate-950" : "bg-slate-100")}>
                      {hasCreative ? (
                        <img 
                          src={d.creativeUrl} 
                          alt={d.title} 
                          className={cn(
                            "w-full h-full object-cover transition-transform duration-700 group-hover:scale-110",
                            isSelected && "opacity-60 scale-105"
                          )} 
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                           <div className={cn("w-12 h-12 rounded-xl border flex items-center justify-center mb-1", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200")}>
                              <ImageIcon size={20} className={isDarkMode ? "text-slate-600" : "text-slate-300"} />
                           </div>
                           <span className="text-[8px] font-black text-app-muted uppercase tracking-widest">Null Identity Node</span>
                        </div>
                      )}
                      
                      {/* Selection Indicator */}
                      <div className={cn(
                        "absolute top-3 right-3 w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center",
                        isSelected ? "bg-indigo-500 border-indigo-500 text-white" : (isDarkMode ? "bg-black/50 border-white/10 opacity-0 group-hover:opacity-100" : "bg-white border-slate-200 opacity-0 group-hover:opacity-100 shadow-sm")
                      )}>
                        {isSelected && <Check size={12} strokeWidth={4} />}
                      </div>

                      {/* Overlays */}
                      <div className={cn("absolute inset-0 bg-gradient-to-t via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none", isDarkMode ? "from-slate-950" : "from-slate-900/40")} />
                      
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                        <span className={cn("px-2 py-0.5 backdrop-blur-md rounded text-[8px] font-black uppercase tracking-widest shadow-lg border w-fit", isDarkMode ? "bg-black/80 text-slate-300 border-white/10" : "bg-white/90 text-slate-700 border-slate-200")}>
                          {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                        </span>
                        {d.priority === 'urgent' && (
                          <span className="px-2 py-0.5 bg-rose-600/90 backdrop-blur-md rounded text-[8px] font-black text-white uppercase tracking-widest shadow-lg border border-rose-500/20 w-fit flex items-center gap-1">
                             <Zap size={8} className="fill-white" /> Urgent
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
                         <div className="flex gap-1.5">
                            <div className={cn("w-3 h-3 rounded-sm rotate-45 border border-white/10 shadow-sm", d.approvalStatus === 'approved' ? "bg-emerald-500" : (isDarkMode ? "bg-slate-700" : "bg-slate-300"))} title="Protocol Approved" />
                            <div className={cn("w-3 h-3 rounded-sm rotate-45 border border-white/10 shadow-sm", d.creativeStatus === 'approved' ? "bg-indigo-500" : (isDarkMode ? "bg-slate-700" : "bg-slate-300"))} title="Vision Synced" />
                         </div>
                         <div className="flex items-center gap-1 text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest">
                            <Clock size={10} />
                            {calculateDays(d.startDate, d.dueDate)}D Term
                         </div>
                      </div>
                    </div>
                    
                     <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                           <div className="min-w-0 flex-1">
                              <h4 className={cn("font-black text-[13px] truncate uppercase tracking-tighter italic font-display leading-tight", isDarkMode ? "text-white" : "text-slate-900")} title={d.title}>{d.title}</h4>
                              <div className="flex items-center gap-2 mt-2">
                                <StatusPill status={d.status} variant="minimal" className="scale-[0.85] origin-left" />
                                {d.creativeMetadata?.fileSize && (
                                  <span className="text-[8px] font-mono text-app-muted uppercase">{d.creativeMetadata.fileSize}</span>
                                )}
                              </div>
                           </div>
                           <div className="flex items-center gap-1">
                              {d.creativeUrl && (
                                <a 
                                  href={d.creativeUrl} 
                                  download={d.creativeMetadata?.fileName || d.title}
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-1.5 text-slate-600 hover:text-white transition-colors"
                                >
                                  <DownloadCloud size={14} />
                                </a>
                              )}
                              <StatusPill status={d.status} className="scale-[0.85]" />
                           </div>
                        </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {filteredAssets.length === 0 && (
              <div className="py-20 text-center">
                <div className="w-16 h-16 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Search size={24} className="text-slate-800" />
                </div>
                <h4 className="text-lg font-bold text-white uppercase tracking-tighter italic">Search results: Zero</h4>
                <p className="text-slate-600 text-xs font-bold uppercase tracking-widest mt-2">No nodes found matching the criteria.</p>
                <button 
                  onClick={() => { setAssetSearch(''); setAssetTypeFilter('all'); }}
                  className="mt-6 text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:text-indigo-300"
                >
                  Reset Parameters
                </button>
              </div>
            )}
          </div>
        )}

        <Modal
          isOpen={isAddDeliverableOpen}
          onClose={() => {
            setIsAddDeliverableOpen(false);
            setEditingDeliverable(null);
          }}
          title={editingDeliverable ? 'Refine Asset Parameters' : 'Initialize New Deliverable'}
          className="max-w-4xl bg-transparent shadow-none border-none p-0"
          hideHeader
        >
          <ManualDeliverableForm 
            campaign={campaign}
            onSave={handleDeliverableSave}
            onCancel={() => {
              setIsAddDeliverableOpen(false);
              setEditingDeliverable(null);
            }}
            initialData={editingDeliverable}
            deliverables={campaignDeliverables}
          />
        </Modal>

        <Drawer
          isOpen={isEditCampaignOpen}
          onClose={() => setIsEditCampaignOpen(false)}
          title="Edit Campaign Details"
        >
          <CampaignForm 
            initialData={campaign}
            onSave={handleCampaignUpdate}
            onCancel={() => setIsEditCampaignOpen(false)}
          />
        </Drawer>

        {activeTab === 'details' && (
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-6">
              <div className={cn(
                "p-6 rounded-[1.5rem] border shadow-2xl backdrop-blur-xl transition-all duration-500",
                isDarkMode ? "bg-slate-900/60 border-white/10" : "bg-white/80 border-slate-100 shadow-slate-200/40"
              )}>
                <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Briefing Notes</h3>
                <p className={cn("text-sm leading-relaxed whitespace-pre-wrap italic opacity-90 transition-colors", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                  {campaign.notes || 'Core brief pending documentation.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={cn(
                  "p-6 rounded-[1.5rem] border shadow-2xl backdrop-blur-xl transition-all duration-500",
                  isDarkMode ? "bg-slate-900/60 border-white/10" : "bg-white/80 border-slate-100 shadow-slate-200/40"
                )}>
                  <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Target Audience</h3>
                  <div className={cn("text-[11px] leading-relaxed font-bold italic transition-colors", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                    {campaign.targetAudience || 'General market orientation.'}
                  </div>
                </div>
                <div className={cn(
                  "p-6 rounded-[1.5rem] border shadow-2xl backdrop-blur-xl transition-all duration-500",
                  isDarkMode ? "bg-slate-900/60 border-white/10" : "bg-white/80 border-slate-100 shadow-slate-200/40"
                )}>
                   <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Primary Objective</h3>
                   <div className="flex items-baseline gap-2">
                     <span className={cn("text-2xl font-black tracking-tighter italic font-display uppercase transition-colors", isDarkMode ? "text-white" : "text-slate-900")}>{campaign.objective}</span>
                   </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-72 space-y-5">
              <div className={cn(
                "p-6 rounded-xl text-white shadow-sm ring-1 transition-all",
                isDarkMode ? "bg-slate-900 ring-white/10" : "bg-slate-800 ring-slate-700"
              )}>
                <h3 className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-4">Financials</h3>
                <div className="space-y-3">
                  <div>
                    <div className="text-white/40 text-[8px] font-bold uppercase tracking-widest mb-1">Budget Allocation</div>
                    <div className="text-xl font-bold italic tracking-tight">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: campaign.currency || 'USD', maximumFractionDigits: 0 }).format(campaign.totalBudget || 0)}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <div className="text-white/40 text-[8px] font-bold uppercase tracking-widest mb-1">Spent</div>
                      <div className="text-base font-bold">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: campaign.currency || 'USD', maximumFractionDigits: 0 }).format(campaign.spent || 0)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white/40 text-[8px] font-bold uppercase tracking-widest mb-1">Health</div>
                      <div className="text-emerald-400 text-base font-bold">On track</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Journal</h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                <input 
                  type="text" 
                  placeholder="Search log..."
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-900 focus:outline-none transition-all w-32 focus:w-48"
                />
              </div>
            </div>

            <div className="space-y-6">
              {groupedActivities.length > 0 ? groupedActivities.map((group) => (
                 <div key={group.label} className="space-y-8">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{group.label}</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                   <div className="relative pl-12 space-y-8 before:absolute before:left-[23px] before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-slate-200 before:via-slate-100 before:to-transparent">
                    {group.activities.map((act) => {
                       const config = ACTIVITY_CONFIG[act.type] || ACTIVITY_CONFIG.update;
                       const actor = users.find(u => u.id === act.actorId);
                       const Icon = {
                         create: Plus,
                         status_change: RefreshCcw,
                         delete: Trash2,
                         comment: MessageSquare,
                         update: Edit3
                       }[act.type] || Edit3;

                       // Pulse effect for new entries (within last 5 minutes)
                       const timestamp = act.timestamp?.toDate ? act.timestamp.toDate() : (typeof act.timestamp === 'string' ? parseISO(act.timestamp) : act.timestamp);
                       const isNew = timestamp && isValid(timestamp) && (new Date() - timestamp < 300000);

                       return (
                         <motion.div 
                          key={act.id} 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="relative group"
                         >
                            {/* Timeline Node */}
                            <div className={cn(
                              "absolute -left-[37px] top-1.5 w-12 h-12 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center transition-all duration-500 z-10",
                              config.color,
                              "ring-8 ring-white shadow-lg",
                              "group-hover:scale-110 group-hover:rotate-6"
                            )}>
                               <Icon size={18} className="text-white" strokeWidth={2.5} />
                            </div>

                            {/* Log Entry Card */}
                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] transition-all duration-500 group-hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] group-hover:-translate-y-1 relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-accent/5 transition-colors duration-700" />
                              
                              <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="space-y-4 flex-1">
                                  <div className="flex items-center gap-3">
                                    <span className={cn(
                                      "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                      config.textColor,
                                      config.ringColor.replace('ring-', 'bg-').replace('100', '50'),
                                      config.ringColor.replace('ring-', 'border-').replace('100', '200')
                                    )}>
                                      {config.label}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                      {formatRelative(act.timestamp)}
                                      {isNew && (
                                        <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 bg-emerald-100 text-emerald-600 rounded text-[8px] font-black animate-pulse">
                                          NEW
                                        </span>
                                      )}
                                    </span>
                                  </div>

                                  <p className="text-slate-900 font-bold text-lg leading-tight tracking-tight max-w-xl">
                                    {act.content}
                                  </p>

                                  {act.type === 'status_change' && act.from && act.to && (
                                    <div className="flex items-center gap-3 pt-2">
                                      <div className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest line-through">
                                        {act.from.replace('_', ' ')}
                                      </div>
                                      <ChevronRight size={14} className="text-slate-300" />
                                      <div className="px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-lg text-[9px] font-black text-emerald-600 uppercase tracking-widest shadow-sm">
                                        {act.to.replace('_', ' ')}
                                      </div>
                                    </div>
                                  )}

                                  {act.type === 'comment' && (
                                    <div className="mt-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 italic text-slate-600 font-medium text-sm leading-relaxed border-l-4 border-l-amber-400">
                                      "{act.content}"
                                    </div>
                                  )}
                                </div>

                                <div className="shrink-0 flex items-center gap-4 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100 shadow-inner">
                                  <div className="text-right">
                                    <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-none mb-1">{actor?.fullName || 'Registry Bot'}</p>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{actor?.role || 'System'}</p>
                                  </div>
                                  <Avatar 
                                    size={40} 
                                    initials={actor?.initials || 'RB'} 
                                    className="ring-4 ring-white shadow-md"
                                  />
                                </div>
                              </div>

                              {/* Animated gradient bar on hover */}
                              <div className={cn(
                                "absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r transition-transform duration-700 scale-x-0 group-hover:scale-x-100 origin-left",
                                config.color.replace('bg-', 'from-').replace('500', '600'),
                                "to-transparent"
                              )} />
                            </div>
                         </motion.div>
                       );
                     })}
                   </div>
                 </div>
               )) : (
                 <div className="py-24 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <History size={48} className="mx-auto text-slate-200 mb-6" />
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Registry Silent</h4>
                    <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">No production activity has been logged for this nexus point.</p>
                 </div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-8 pb-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1 pt-4">
               <div className="flex items-center gap-4">
                 <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                 <h3 className={cn("text-2xl font-black tracking-tighter font-display italic uppercase", isDarkMode ? "text-white" : "text-slate-900")}>Operational Matrix</h3>
                 <div className={cn("px-3 py-1 text-[9px] font-black uppercase tracking-[0.3em] rounded-full border", isDarkMode ? "bg-white/5 text-slate-400 border-white/10" : "bg-slate-100 text-slate-500 border-slate-200")}>Temporal Sync Engine</div>
               </div>
               <div className="flex items-center gap-4">
                 <button 
                   onClick={() => {
                     const todayMarker = document.getElementById('today-marker');
                     if (todayMarker) {
                       todayMarker.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                     }
                   }}
                   className={cn("px-4 py-2 border rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", isDarkMode ? "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-600 shadow-sm")}
                 >
                   Reset Temporal Focus
                 </button>
                 <div className={cn("flex items-center gap-5 text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border shadow-inner", isDarkMode ? "text-slate-500 bg-black/40 border-white/5" : "text-slate-400 bg-slate-50 border-slate-200")}>
                    <div className="flex items-center gap-2 italic"><div className="w-2 h-2 rounded-sm rotate-45 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" /> Deployment active</div>
                    <div className={cn("w-px h-3", isDarkMode ? "bg-white/10" : "bg-slate-200")} />
                    <div className="flex items-center gap-2 italic"><div className={cn("w-2 h-2 rounded-sm rotate-45", isDarkMode ? "bg-slate-800" : "bg-slate-300")} /> Planned state</div>
                 </div>
               </div>
            </div>

            <motion.div 
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               className={cn("backdrop-blur-2xl border rounded-[3rem] shadow-2xl overflow-hidden", isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200")}
            >
               <div className="overflow-x-auto scrollbar-hide select-none transition-all">
                  <div className="min-w-[1400px] relative">
                    {(() => {
                      const deliverablesDates = campaignDeliverables.flatMap(dv => [parseISO(dv.startDate), parseISO(dv.dueDate)]);
                      const campaignStart = parseISO(campaign.startDate);
                      const campaignEnd = parseISO(campaign.endDate);
                      const minDate = deliverablesDates.length > 0 
                        ? new Date(Math.min(campaignStart.getTime(), ...deliverablesDates.map(dv => dv.getTime())))
                        : campaignStart;
                      const maxDate = deliverablesDates.length > 0 
                        ? new Date(Math.max(campaignEnd.getTime(), ...deliverablesDates.map(dv => dv.getTime())))
                        : campaignEnd;

                      const timelineStart = startOfDay(addDays(minDate, -4));
                      const timelineEnd = endOfDay(addDays(maxDate, 7));
                      const totalDays = Math.max(1, differenceInDays(timelineEnd, timelineStart) + 1);
                      const days = Array.from({ length: totalDays }, (_, i) => addDays(timelineStart, i));
                      
                      const today = new Date();
                      const todayOffset = differenceInDays(today, timelineStart);
                      const showToday = todayOffset >= 0 && todayOffset <= totalDays;

                      return (
                        <>
                          <div className={cn("flex h-16 border-b sticky top-0 z-10 backdrop-blur-md", isDarkMode ? "border-white/5 bg-white/[0.02]" : "border-slate-200 bg-slate-50/50")}>
                            {days.map((day, i) => {
                              const isFirstOfMonth = day.getDate() === 1 || i === 0;
                              const isMonday = day.getDay() === 1;
                              if (!isFirstOfMonth && !isMonday) return null;

                              return (
                                <div 
                                  key={`header-${day.toISOString()}`} 
                                  className={cn("absolute bottom-0 pb-4 pl-4 border-l h-full flex flex-col justify-end", isDarkMode ? "border-white/5" : "border-slate-200")}
                                  style={{ left: `${(i / totalDays) * 100}%` }}
                                >
                                  <div className="flex flex-col">
                                    {isFirstOfMonth && (
                                      <span className={cn("text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1", isDarkMode ? "text-indigo-400" : "text-indigo-600")}>
                                        {format(day, 'MMMM')}
                                      </span>
                                    )}
                                    <span className="text-[12px] font-black text-app-muted tabular-nums leading-none tracking-tight font-mono">
                                      {format(day, 'dd')}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="relative min-h-[500px] py-10 px-4">
                            {/* Vertical grid lines */}
                            <div className="absolute inset-0 pointer-events-none opacity-30">
                               {days.map((day, i) => {
                                  if (day.getDay() !== 1) return null;
                                  return (
                                    <div 
                                      key={`grid-${i}`}
                                      className={cn("absolute top-0 bottom-0 w-px", isDarkMode ? "bg-white/5" : "bg-slate-200")}
                                      style={{ left: `${(i / totalDays) * 100}%` }}
                                    />
                                  );
                               })}
                            </div>

                            {showToday && (
                              <div 
                                id="today-marker"
                                className="absolute top-0 bottom-0 w-1 bg-indigo-500 z-10 pointer-events-none shadow-[0_0_20px_rgba(99,102,241,0.8)]"
                                style={{ left: `${(todayOffset / totalDays) * 100}%` }}
                              >
                                <div className={cn("absolute -top-1 -left-1.5 w-4 h-4 bg-indigo-500 rounded-full border-4 animate-pulse", isDarkMode ? "border-slate-950" : "border-white")} />
                              </div>
                            )}

                            <div className="space-y-6 relative z-10">
                              {campaignDeliverables
                                .sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime())
                                .map((d, idx) => {
                                  const dStart = parseISO(d.startDate);
                                  const dEnd = parseISO(d.dueDate);
                                  const startOffset = Math.max(0, differenceInDays(dStart, timelineStart));
                                  const duration = Math.max(1, differenceInDays(dEnd, dStart) + 1);
                                  
                                  const left = (startOffset / totalDays) * 100;
                                  const width = (duration / totalDays) * 100;
                                  const isCompleted = d.status === 'completed' || d.status === 'approved';

                                  return (
                                    <motion.div 
                                      key={`timeline-row-${d.id}`} 
                                      initial={{ opacity: 0, x: -20 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: idx * 0.05 }}
                                      className="h-10 relative group"
                                    >
                                      <motion.div 
                                        onClick={() => {
                                          setEditingDeliverable(d);
                                          setIsAddDeliverableOpen(true);
                                        }}
                                        whileHover={{ scaleY: 1.1, zIndex: 30 }}
                                        className={cn(
                                          "absolute h-full rounded-2xl border flex items-center px-6 cursor-pointer transition-all shadow-2xl relative group/node",
                                          isCompleted
                                            ? "bg-indigo-600 border-indigo-500 text-white shadow-indigo-600/20" 
                                            : (isDarkMode ? "bg-slate-900 border-white/5 text-slate-400 hover:border-white/20 hover:bg-slate-800" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50 shadow-sm")
                                        )}
                                        style={{ 
                                          left: `${left}%`, 
                                          width: `${width}%`,
                                          minWidth: '120px'
                                        }}
                                      >
                                        <div className="flex items-center gap-3 w-full text-app-text-active">
                                          <div className={cn("w-2 h-2 rounded-[2px] rotate-45 shrink-0 transition-transform group-hover/node:rotate-[135deg]", isCompleted ? "bg-white" : "bg-indigo-500 opacity-50")} />
                                          <span className="text-[11px] font-black truncate uppercase tracking-widest italic font-display">
                                            {d.title}
                                          </span>
                                        </div>
                                        
                                        {/* Node Tooltip/Badge on hover */}
                                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-all bg-black px-2 py-1 rounded-md border border-white/10 text-[8px] font-black text-white whitespace-nowrap pointer-events-none z-50">
                                            {formatDate(d.startDate, 'MMM d')} – {formatDate(d.dueDate, 'MMM d')}
                                        </div>
                                      </motion.div>
                                    </motion.div>
                                  );
                                })}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
               </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="flex flex-col items-center justify-center py-32 text-slate-300">
            <div className="p-6 bg-slate-50 rounded-full mb-6">
              <Settings size={48} className="animate-spin-slow" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">Module under development</h3>
            <p className="text-slate-500 text-sm max-w-xs text-center">We're building advanced tracking tools. For now, use the Deliverables tab to manage assets.</p>
          </div>
        )}

        {/* Premium Campaign Deletion Workflow */}
        <Modal
          isOpen={deletionFlow.isOpen}
          onClose={() => setDeletionFlow({ ...deletionFlow, isOpen: false })}
          title=""
          className={cn("max-w-md p-0 overflow-hidden backdrop-blur-3xl border shadow-2xl rounded-[2.5rem]", isDarkMode ? "bg-slate-950/80 border-white/10" : "bg-white border-slate-200")}
          hideCloseButton
        >
          <div className={cn("relative font-sans", isDarkMode ? "text-white" : "text-slate-900")}>
            <AnimatePresence mode="wait">
              {deletionFlow.step === 'initial' && (
                <motion.div 
                  key="step-initial"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="p-10 space-y-8"
                >
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center text-rose-500 shadow-inner", isDarkMode ? "bg-rose-500/10" : "bg-rose-50")}>
                      <Trash2 size={36} strokeWidth={1.5} />
                    </div>
                    
                    <div className="space-y-2">
                       <h3 className={cn("text-2xl font-bold tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>
                        {campaignDeliverables.length === 0 ? 'Delete Empty Campaign' : 'Secure Authorization Required'}
                      </h3>
                      <p className="text-app-muted text-sm leading-relaxed max-w-[280px] mx-auto">
                        {campaignDeliverables.length === 0 
                          ? 'This campaign is empty and can be permanently deleted from the registry.'
                          : `This campaign contains ${campaignDeliverables.length} active deliverables. To permanently delete it, authorization from Senior Operations is required.`}
                      </p>
                    </div>

                    {!campaignDeliverables.length ? (
                      <div className="w-full flex flex-col gap-3 pt-4">
                        <button 
                          onClick={handleCampaignDelete}
                          className="w-full h-14 bg-rose-600 text-white rounded-[1.25rem] font-bold text-sm shadow-xl shadow-rose-200 transition-all active:scale-95 hover:bg-rose-700"
                        >
                          Delete Campaign
                        </button>
                        <button 
                          onClick={() => setDeletionFlow({ ...deletionFlow, isOpen: false })}
                          className={cn("w-full h-14 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 border", isDarkMode ? "bg-white/5 text-slate-300 hover:bg-white/10 border-white/5" : "bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200")}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="w-full flex flex-col gap-3 pt-4">
                        <button 
                          onClick={requestDeletionCode}
                          className={cn("w-full h-14 rounded-[1.25rem] font-bold text-sm shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3", isDarkMode ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-black text-white hover:bg-slate-800")}
                        >
                          <Fingerprint size={18} />
                          Request Verification Code
                        </button>
                        <button 
                          onClick={() => setDeletionFlow({ ...deletionFlow, isOpen: false })}
                          className={cn("w-full h-14 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 border", isDarkMode ? "bg-white/5 text-slate-400 hover:bg-white/10 border-white/5" : "bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200")}
                        >
                          Stay in Campaign
                        </button>
                        <p className="text-[10px] font-bold text-app-muted uppercase tracking-widest pt-2 text-center">
                          Authorization Managed by Senior Officer Operations
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {deletionFlow.step === 'requesting' && (
                <motion.div 
                  key="step-requesting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-16 flex flex-col items-center justify-center text-center space-y-8 min-h-[400px]"
                >
                  <div className="relative">
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="w-24 h-24 rounded-[2rem] border-4 border-slate-100 border-t-accent flex items-center justify-center"
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-accent">
                      <Lock size={32} strokeWidth={1.5} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white tracking-tight">Authenticating Session</h3>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-relaxed">
                      Transmitting encrypted token to <br/> Operations Hub
                    </p>
                  </div>
                </motion.div>
              )}

              {deletionFlow.step === 'verifying' && (
                <motion.div 
                  key="step-verifying"
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-10 space-y-8"
                >
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="w-16 h-16 bg-accent/10 rounded-[1.5rem] flex items-center justify-center text-accent shadow-inner">
                      <ShieldCheck size={32} strokeWidth={1.5} />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-white">Final Verification</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">
                        Enter the 6-digit authorization code provided by Senior Officer Operations.
                      </p>
                    </div>

                    <div className="w-full space-y-4">
                      <div className="relative">
                        <input 
                          type="text"
                          maxLength={6}
                          placeholder="000000"
                          value={deletionFlow.typedCode}
                          onChange={(e) => setDeletionFlow({ ...deletionFlow, typedCode: e.target.value.replace(/\D/g, '') })}
                          className="w-full h-16 bg-slate-50 border-2 border-slate-100 rounded-[1.25rem] text-center text-3xl font-black tracking-[0.4em] text-slate-900 focus:border-accent focus:bg-white transition-all placeholder:text-slate-200"
                        />
                        {deletionFlow.error && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-[10px] font-bold text-rose-500 uppercase tracking-widest mt-3 text-center"
                          >
                            {deletionFlow.error}
                          </motion.p>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 pt-2">
                        <button 
                          disabled={deletionFlow.typedCode.length !== 6}
                          onClick={verifyDeletionCode}
                          className="w-full h-14 bg-slate-900 text-white rounded-[1.25rem] font-bold text-sm shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
                        >
                          Authorize Deletion
                        </button>
                        
                        <div className="flex items-center justify-between px-2">
                          <button 
                            disabled={deletionFlow.timer > 0}
                            onClick={requestDeletionCode}
                            className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2 disabled:opacity-50"
                          >
                            <RefreshCcw size={12} /> Resend Code
                          </button>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Clock size={12} /> {Math.floor(deletionFlow.timer / 60)}:{(deletionFlow.timer % 60).toString().padStart(2, '0')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {deletionFlow.step === 'success' && (
                <motion.div 
                  key="step-success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-10 space-y-8"
                >
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 shadow-inner">
                      <CheckCircle2 size={42} strokeWidth={1.5} />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-white">Authorization Granted</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">
                        Security credentials verified. You are now authorized to permanently terminate this campaign.
                      </p>
                    </div>

                    <div className="w-full space-y-3 pt-4">
                      <button 
                        onClick={handleCampaignDelete}
                        className="w-full h-14 bg-rose-600 text-white rounded-[1.25rem] font-bold text-sm shadow-xl shadow-rose-200 transition-all active:scale-95 hover:bg-rose-700"
                      >
                        Confirm Terminate Campaign
                      </button>
                      <button 
                        onClick={() => setDeletionFlow({ ...deletionFlow, isOpen: false })}
                        className="w-full h-14 bg-white/5 border border-white/10 text-slate-300 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Modal>

        <ConfirmDialog 
          isOpen={confirmAssetDelete.isOpen}
          onClose={() => setConfirmAssetDelete({ ...confirmAssetDelete, isOpen: false })}
          onConfirm={() => handleDeliverableDelete(confirmAssetDelete.id)}
          title="Delete Asset"
          description={`Are you sure you want to delete "${confirmAssetDelete.title}"? This action cannot be easily undone.`}
          confirmText="Delete Asset"
          variant="danger"
        />

        <CreativeDetailModal 
          isOpen={!!viewingAsset}
          onClose={() => setViewingAsset(null)}
          deliverable={viewingAsset}
          campaign={campaign}
        />

        <Modal
          isOpen={!!viewingAudit}
          onClose={() => setViewingAudit(null)}
          title=""
          className={cn("max-w-4xl p-0 overflow-hidden rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)]", isDarkMode ? "bg-slate-950 border-white/10" : "bg-white border-slate-200")}
          hideCloseButton
        >
          {viewingAudit && (
            <div className={cn("max-h-[85vh] md:max-h-[80vh] overflow-y-auto scrollbar-hide h-full", isDarkMode ? "bg-slate-950" : "bg-white")}>
              <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 font-sans">
                {/* Header Telemetry */}
                <div className={cn(
                  "rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl border transition-all duration-500",
                  isDarkMode ? "bg-[#09090b] text-white border-white/10" : "bg-slate-900 border-slate-700 text-white"
                )}>
                   <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                   
                   <div className="relative z-10 space-y-6">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 backdrop-blur-md shadow-sm">
                               <ShieldCheck size={20} className="text-emerald-400" />
                            </div>
                            <div className="flex flex-col">
                               <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Audit Node v4.2</span>
                               <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-0.5">Operational Integrity Log</span>
                            </div>
                         </div>
                         <button 
                           onClick={() => setViewingAudit(null)}
                           className="w-8 h-8 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center border border-white/10 transition-colors"
                         >
                            <X size={16} className="text-slate-400" />
                         </button>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                         <div className="space-y-2">
                            <div className="flex items-center gap-2 text-slate-400">
                               <span className="text-[10px] font-medium uppercase tracking-widest">Nexus: Content_Ops</span>
                               <div className="w-1 h-1 rounded-full bg-slate-600" />
                               <span className="text-[10px] font-medium uppercase tracking-widest font-mono">Hash: {viewingAudit.id.split('-')[0]}</span>
                            </div>
                            <h3 className="text-2xl font-bold tracking-tight uppercase leading-none text-white flex items-center gap-3">
                               {viewingAudit.title}
                               <div className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-1.5 shadow-sm">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-widest leading-none">Secured</span>
                               </div>
                            </h3>
                         </div>
                         <div className="flex gap-2">
                            <div className="px-4 py-2.5 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md text-center min-w-[90px] shadow-sm">
                               <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest mb-1">Canvas</p>
                               <p className="text-xs font-bold uppercase text-white">Full HD+</p>
                            </div>
                            <div className="px-4 py-2.5 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md text-center min-w-[90px] shadow-sm">
                               <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest mb-1">State</p>
                               <p className="text-xs font-bold uppercase text-emerald-400">Final</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Status Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   {[
                     { label: 'Legal Audit', status: viewingAudit.approvalStatus, icon: ShieldCheck, color: 'emerald' },
                     { label: 'Creative Audit', status: viewingAudit.creativeStatus, icon: Palette, color: 'indigo' },
                     { label: 'Production Opt', status: viewingAudit.status === 'completed' ? 'approved' : 'pending', icon: Activity, color: 'rose' }
                   ].map((stat, i) => (
                      <div key={i} className={cn(
                        "p-6 rounded-3xl flex flex-col gap-4 relative overflow-hidden group/audit border transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1",
                        isDarkMode ? "bg-white/[0.02] border-white/5 hover:border-white/10" : "bg-white border-slate-200 hover:border-slate-300"
                      )}>
                         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover/audit:bg-indigo-500/10 transition-colors duration-500" />
                         <div className="flex items-center justify-between relative z-10 space-x-2">
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 border shadow-sm",
                              stat.status === 'approved' ? (isDarkMode ? `bg-${stat.color}-500/10 text-${stat.color}-400 border-${stat.color}-500/20` : `bg-${stat.color}-50 text-${stat.color}-600 border-${stat.color}-200`) : (isDarkMode ? "bg-white/5 text-slate-500 border-white/5" : "bg-slate-50 text-slate-400 border-slate-100")
                            )}>
                               <stat.icon size={22} className={cn(stat.status === 'approved' && "scale-110 transition-transform")} />
                            </div>
                            {stat.status === 'approved' ? (
                               <div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                 <span className="text-[10px] font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-widest">Verified</span>
                               </div>
                            ) : (
                               <div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
                                 <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                 <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Enroute</span>
                               </div>
                            )}
                         </div>
                         <div className="relative z-10 space-y-1">
                            <p className="text-[10px] font-semibold text-app-muted uppercase tracking-widest">{stat.label}</p>
                            <p className={cn(
                               "text-[15px] font-semibold tracking-tight",
                               stat.status === 'approved' ? (isDarkMode ? `text-${stat.color}-400` : `text-${stat.color}-700`) : (isDarkMode ? "text-slate-400" : "text-slate-900")
                            )}>
                               {stat.status === 'approved' ? 'Protocol Secured' : 'Awaiting Validation'}
                            </p>
                            <p className="text-[11px] font-medium text-app-muted leading-relaxed">
                               {stat.status === 'approved' 
                                 ? 'Advanced cryptographic signature verified.' 
                                 : 'Verification request transmitted.'}
                            </p>
                         </div>
                      </div>
                   ))}
                </div>

                {/* Data Integrity Trace */}
                <div className={cn(
                  "p-5 rounded-[24px] space-y-4 border shadow-sm transition-all",
                  isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-slate-50 border-slate-200"
                )}>
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                         <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center border", isDarkMode ? "bg-white/5 border-white/10 text-indigo-400" : "bg-white border-slate-200 text-indigo-500 shadow-sm")}>
                            <Target size={16} />
                         </div>
                         <h4 className={cn("text-xs font-semibold uppercase tracking-widest", isDarkMode ? "text-white" : "text-slate-900")}>Hash Registry</h4>
                      </div>
                      <span className="text-[10px] font-medium text-app-muted uppercase tracking-widest">SHA-256 Protocol</span>
                   </div>
                   
                   <div className={cn("font-mono text-[11px] p-4 rounded-xl border break-all", isDarkMode ? "text-slate-400 bg-black/40 border-white/10" : "text-slate-600 bg-white border-slate-200 shadow-sm")}>
                      BRANDTOM_SECURE_TRACE_7f83b...{viewingAudit.id.substring(0, 12)}...Z
                   </div>

                   <div className={cn("flex flex-wrap items-center justify-between gap-4 pt-3 border-t", isDarkMode ? "border-white/5" : "border-slate-200")}>
                      <div className="flex items-center gap-3">
                         <div className="flex -space-x-2 shrink-0">
                            <div className="w-7 h-7 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-[10px] font-bold text-indigo-500 dark:text-indigo-400">S1</div>
                            <div className="w-7 h-7 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400">S2</div>
                         </div>
                         <p className="text-[11px] font-medium text-app-muted truncate">Authorized via Master Ledger v4.2</p>
                      </div>
                      <div className="px-3 py-1.5 bg-indigo-500 text-white rounded-lg shadow-sm">
                         <p className="text-[10px] font-semibold uppercase tracking-widest leading-none">Encrypted</p>
                      </div>
                   </div>
                </div>

                {/* Technical Node Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                   {[
                     { label: 'Color Scale', value: 'Rec.2020 High' },
                     { label: 'Parity', value: 'ECC Enabled' },
                     { label: 'Latency', value: '0.2ms Hub' },
                     { label: 'Bit Depth', value: '64-Bit FP' }
                   ].map((spec, i) => (
                      <div key={i} className={cn("px-4 py-3 border rounded-xl shadow-sm", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-200")}>
                         <span className="text-[10px] font-medium text-app-muted uppercase tracking-widest block mb-1">{spec.label}</span>
                         <span className={cn("text-[13px] font-semibold", isDarkMode ? "text-slate-200" : "text-slate-800")}>{spec.value}</span>
                      </div>
                   ))}
                </div>

                {/* Final Actions */}
                <div className="flex sm:flex-row flex-col items-center gap-3 pt-3">
                   <button className={cn("w-full sm:flex-[2] h-12 rounded-xl text-[12px] font-semibold transition-all shadow-sm flex items-center justify-center", isDarkMode ? "bg-white text-black hover:bg-slate-100" : "btn-primary")}>
                      Generate Proof Protocol PDF
                   </button>
                   <button 
                     onClick={() => setViewingAudit(null)}
                     className={cn("w-full sm:flex-[1.5] h-12 rounded-xl text-[12px] font-medium transition-all border flex items-center justify-center shadow-sm", isDarkMode ? "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50")}
                   >
                      Exit Node
                   </button>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </motion.div>
  );
}
