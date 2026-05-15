import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo, useEffect } from 'react';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { 
  Plus, Calendar, CreditCard, Clock, MessageSquare, 
  ChevronRight, Edit3, MoreHorizontal, Settings, FileText,
  Activity, ArrowLeft, MoreVertical, X, ArrowLeftSquare,
  ChevronLeft, Edit, Trash2, Archive, CheckCircle2, AlertCircle, FileSearch, ExternalLink, Image as ImageIcon, Layers, ShieldCheck, Palette, User, AlertTriangle, Maximize2,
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
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState('all');

  const campaign = useMemo(() => campaigns.find(c => c.id === id), [campaigns, id]);
  const campaignDeliverables = useMemo(() => deliverables.filter(d => d.campaignId === id && !d.deleted), [deliverables, id]);
  
  const groupedDeliverables = useMemo(() => {
    if (groupBy === 'none') return { 'All Assets': campaignDeliverables };
    
    return campaignDeliverables.reduce((acc, d) => {
      const channelLabel = CHANNEL_CONFIG[d.channel]?.label || d.channel;
      if (!acc[channelLabel]) acc[channelLabel] = [];
      acc[channelLabel].push(d);
      return acc;
    }, {});
  }, [campaignDeliverables, groupBy]);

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
      className="space-y-8 font-sans"
    >
      {/* Sticky Header */}
      <div className="bg-white/80 backdrop-blur-2xl -mx-6 -mt-6 md:-mx-10 md:-mt-10 px-4 py-3 md:px-8 md:py-4 border-b border-slate-200 sticky top-14 md:top-20 z-20 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 mb-0.5">
              <button 
                onClick={() => navigate('/campaigns')}
                className="text-[9px] font-bold text-slate-400 hover:text-slate-900 flex items-center gap-1 uppercase tracking-widest transition-all h-5 px-1.5 hover:bg-slate-50 rounded group"
              >
                <ArrowLeft size={9} className="group-hover:-translate-x-0.5 transition-transform" /> Back
              </button>
              <div className="w-1 h-1 rounded-full bg-slate-200" />
              <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest border-b border-indigo-600/10">Ops Core</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-black text-slate-900 tracking-tight italic font-display leading-none">{campaign.name}</h1>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsEditCampaignOpen(true)}
                  className="p-1 px-1.5 text-[8px] font-black text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-md uppercase tracking-wider transition-all"
                >
                  Edit
                </button>
              </div>
              <StatusPill status={campaign.status} className="scale-90" />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 text-[10px] font-medium">
              <div className="flex items-center gap-1.5">
                 <span className="text-slate-900 font-bold">{campaign.client}</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-slate-200" />
              <div className="flex items-center gap-1.5">
                 <Clock size={10} className="text-slate-300" />
                 <span>{formatDate(campaign.startDate, 'MMM d')} – {formatDate(campaign.endDate, 'MMM d')}</span>
              </div>
            </div>
          </div>
          
          <div className="w-full md:w-48 space-y-1.5 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
            <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
              <span>Goal</span>
              <span className="text-indigo-600">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-indigo-600 transition-all duration-1000"
                />
            </div>
            <div className="text-slate-900 font-black text-[10px] flex justify-between">
              <span>{completedCount} UNIT(S)</span>
              <span className="text-slate-400">/ {campaignDeliverables.length}</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-3 -mb-3 overflow-x-auto scrollbar-hide">
          <div className="flex h-8 relative items-end gap-1">
            {[
              { name: 'deliverables', label: 'Assets', icon: Layers },
              { name: 'gallery', label: 'Gallery', icon: ImageIcon },
              { name: 'timeline', label: 'Schedule', icon: Clock },
              { name: 'activity', label: 'Journal', icon: Activity },
              { name: 'details', label: 'Brief', icon: FileText }
            ].map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-1.5 border-b-2 transition-all font-black text-[8px] uppercase tracking-widest relative z-10 rounded-t-md",
                  activeTab === tab.name 
                    ? "border-indigo-600 text-indigo-600 bg-indigo-50/50" 
                    : "border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                )}
              >
                <tab.icon size={11} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-4">
        {activeTab === 'deliverables' && viewMode === 'list' && (
          <div className="space-y-6">
            {/* Delivery Intelligence Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-1">
              {[
                { label: 'Network Assets', value: campaignDeliverables.length, sub: 'Total Production', icon: Layers, color: 'text-slate-900', bg: 'bg-slate-50' },
                { label: 'Audit Queue', value: campaignDeliverables.filter(d => d.status === 'draft' || d.status === 'in_progress').length, sub: 'Needs Verification', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Approved Nodes', value: campaignDeliverables.filter(d => d.status === 'completed' || d.status === 'approved').length, sub: 'Ready for Deploy', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Risk Factors', value: campaignDeliverables.filter(d => d.status === 'on_hold' || d.creativeStatus === 'rejected').length, sub: 'Manual Review', icon: Zap, color: 'text-rose-600', bg: 'bg-rose-50' },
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1 pt-2">
               <div className="flex items-center gap-2">
                 <h3 className="text-base font-black text-slate-900 tracking-tighter italic font-display uppercase">Regulatory Registry</h3>
                 <div className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 text-[7px] font-black uppercase tracking-widest rounded leading-none border border-emerald-100">Sync v4</div>
               </div>
               <div className="flex items-center gap-2">
                 <div className="hidden md:flex items-center gap-1">
                   <button 
                     onClick={() => setGroupBy('none')}
                     className={cn(
                       "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest transition-all",
                       groupBy === 'none' ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                     )}
                   >
                     Flat
                   </button>
                   <button 
                     onClick={() => setGroupBy('channel')}
                     className={cn(
                       "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest transition-all",
                       groupBy === 'channel' ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                     )}
                   >
                     Channels
                   </button>
                 </div>
                 <div className="w-px h-3 bg-slate-200 mx-1 hidden md:block" />
                 <button 
                   onClick={() => setIsAddDeliverableOpen(true)}
                   className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-md active:scale-95"
                 >
                   <Plus size={12} strokeWidth={3} />
                   New Asset
                 </button>
               </div>
            </div>
            
            {campaignDeliverables.length > 0 ? (
              <div className="space-y-8">
                {Object.entries(groupedDeliverables).map(([groupName, groupAssets]) => (
                  <div key={groupName} className="space-y-3">
                    {groupBy !== 'none' && (
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                        {groupName} <span className="opacity-50 ml-1">• {groupAssets.length}</span>
                      </h4>
                    )}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Digital Asset Node</th>
                            <th className="px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Operational Status</th>
                            <th className="px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Protocol Matrix</th>
                            <th className="px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Temporal Node</th>
                            <th className="px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Lead</th>
                            <th className="px-4 py-2"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <AnimatePresence mode="popLayout">
                            {groupAssets.map((d, index) => {
                              const owner = users.find(u => u.id === d.assignedTo);
                              return (
                                <motion.tr 
                                  key={d.id}
                                  layout
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: index * 0.03 }}
                                  className="group hover:bg-slate-50 transition-colors border-l-2 border-transparent hover:border-indigo-600"
                                >
                                  <td className="px-4 py-2.5">
                                    <div className="flex items-center gap-3">
                                      <div className="relative shrink-0">
                                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                                          {d.creativeUrl && (d.creativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || d.creativeUrl.startsWith('data:image')) ? (
                                            <img src={d.creativeUrl} alt="" className="w-full h-full object-cover" />
                                          ) : (
                                            <ImageIcon size={14} className="text-slate-200" />
                                          )}
                                        </div>
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-[11px] font-black text-slate-900 truncate uppercase tracking-tighter italic font-display leading-tight">{d.title}</div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-[7px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50/50 px-1 rounded leading-none border border-indigo-100/50">
                                            {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <StatusPill status={d.status} className="scale-90 origin-left" />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <div className="flex items-center gap-2">
                                       <div className="flex gap-1">
                                          <div className={cn("w-1.5 h-1.5 rounded-sm rotate-45", d.approvalStatus === 'approved' ? "bg-emerald-500" : d.approvalStatus === 'rejected' ? "bg-rose-500" : "bg-slate-200")} />
                                          <div className={cn("w-1.5 h-1.5 rounded-sm rotate-45", d.creativeStatus === 'approved' ? "bg-indigo-500" : d.creativeStatus === 'rejected' ? "bg-rose-500" : "bg-slate-200")} />
                                       </div>
                                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">v4.0</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <div className="flex flex-col">
                                      <span className="text-[10px] font-black tabular-nums tracking-tighter text-slate-600">
                                        {formatDate(d.startDate, 'MMM d')} – {formatDate(d.dueDate, 'MMM d')}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5">
                                    {owner ? (
                                      <div className="flex items-center gap-1.5">
                                        <Avatar initials={owner.initials} size={20} className="ring-1 ring-white shadow-sm" />
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter hidden xl:block">{owner.fullName?.split(' ')[0]}</span>
                                      </div>
                                    ) : (
                                      <div className="w-5 h-5 rounded-full bg-slate-50 border border-slate-100 border-dashed flex items-center justify-center text-slate-300">
                                        <User size={10} />
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => {
                                          setEditingDeliverable(d);
                                          setIsAddDeliverableOpen(true);
                                        }}
                                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded transition-all"
                                      >
                                        <Edit3 size={11} />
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
              <div className="bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl py-20 text-center">
                 <h4 className="font-bold text-slate-900 mb-1">No Assets Created</h4>
                 <p className="text-slate-500 text-sm mb-8">Define your deliverables for this campaign.</p>
                 <Button className="bg-indigo-600 rounded-xl" onClick={() => setIsAddDeliverableOpen(true)}>
                   <Plus size={16} className="mr-1" /> Add Deliverable
                 </Button>
              </div>
            )}
          </div>
        )}


        {(activeTab === 'gallery' || (activeTab === 'deliverables' && viewMode === 'gallery')) && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
               <div className="flex items-center gap-3">
                 <h3 className="text-xl font-black text-slate-900 tracking-tighter italic font-display uppercase">Creative Vault</h3>
                 <div className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-widest rounded leading-none border border-emerald-100">Asset Sync Active</div>
               </div>
               <div className="flex items-center gap-3">
                 <button 
                   onClick={() => setViewMode('list')}
                   className="text-[9px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-all px-3 py-1.5 hover:bg-slate-100 rounded-lg flex items-center gap-2"
                 >
                   <List size={12} strokeWidth={3} />
                   Registry View
                 </button>
                 <div className="w-px h-4 bg-slate-200 mx-1" />
                 <button 
                   onClick={() => setIsAddDeliverableOpen(true)}
                   className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                 >
                   <Plus size={14} strokeWidth={3} />
                   New Asset
                 </button>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {campaignDeliverables.map((d, index) => {
                const hasCreative = d.creativeUrl && (d.creativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || d.creativeUrl.startsWith('data:image'));
                
                return (
                  <motion.div 
                    key={d.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => setViewingAsset(d)}
                    className="group relative bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:border-indigo-200 transition-all cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
                      {hasCreative ? (
                        <img 
                          src={d.creativeUrl} 
                          alt={d.title} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                           <ImageIcon size={32} className="text-slate-300" />
                           <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">No Preview Available</span>
                        </div>
                      )}
                      
                      {/* Overlays */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur rounded text-[8px] font-black text-white uppercase tracking-widest shadow-lg border border-white/10 w-fit">
                          {CHANNEL_CONFIG[d.channel]?.label || d.channel}
                        </span>
                        {d.priority === 'urgent' && (
                          <span className="px-2 py-0.5 bg-rose-500 rounded text-[8px] font-black text-white uppercase tracking-widest shadow-lg w-fit flex items-center gap-1">
                             <Zap size={8} className="fill-white" /> Urgent
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                         <div className="flex gap-1.5">
                            <div className={cn("w-3 h-3 rounded-sm rotate-45 border border-white/20 shadow-sm", d.approvalStatus === 'approved' ? "bg-emerald-500" : "bg-slate-400")} title="Legal" />
                            <div className={cn("w-3 h-3 rounded-sm rotate-45 border border-white/20 shadow-sm", d.creativeStatus === 'approved' ? "bg-indigo-500" : "bg-slate-400")} title="Creative" />
                         </div>
                         <div className="flex items-center gap-1 text-[9px] font-black text-white uppercase tracking-widest">
                            <Clock size={10} />
                            {calculateDays(d.startDate, d.dueDate)}D Term
                         </div>
                      </div>
                    </div>
                    
                     <div className="p-4 bg-white">
                        <div className="flex items-start justify-between gap-3">
                           <div className="min-w-0">
                              <h4 className="font-black text-slate-900 text-sm truncate uppercase tracking-tighter italic font-display" title={d.title}>{d.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <StatusPill status={d.status} variant="minimal" className="scale-90 origin-left" />
                              </div>
                           </div>
                           <StatusPill status={d.status} />
                        </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        <Modal
          isOpen={isAddDeliverableOpen}
          onClose={() => {
            setIsAddDeliverableOpen(false);
            setEditingDeliverable(null);
          }}
          title={editingDeliverable ? 'Refine Asset Parameters' : 'Initialize New Deliverable'}
          className="max-w-7xl bg-transparent shadow-none border-none"
          hideHeader
        >
          <div className="max-h-[85vh] overflow-hidden">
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
          </div>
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
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-8">
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-6">Briefing Notes</h3>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap italic">
                  {campaign.notes || 'Core brief pending documentation.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-6">Audience</h3>
                  <div className="text-slate-600 text-sm leading-relaxed">
                    {campaign.targetAudience || 'General market orientation.'}
                  </div>
                </div>
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                   <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-6">Key Objective</h3>
                   <div className="flex items-baseline gap-2">
                     <span className="text-indigo-600 text-2xl font-bold tracking-tight italic">{campaign.objective}</span>
                   </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-80 space-y-6">
              <div className="bg-slate-900 p-8 rounded-xl text-white shadow-sm ring-1 ring-white/10">
                <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-6">Financials</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-white/40 text-[9px] font-bold uppercase tracking-widest mb-1">Budget Allocation</div>
                    <div className="text-2xl font-bold italic tracking-tight">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: campaign.currency || 'USD', maximumFractionDigits: 0 }).format(campaign.totalBudget || 0)}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <div className="text-white/40 text-[9px] font-bold uppercase tracking-widest mb-1">Spent</div>
                      <div className="text-lg font-bold">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: campaign.currency || 'USD', maximumFractionDigits: 0 }).format(campaign.spent || 0)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white/40 text-[9px] font-bold uppercase tracking-widest mb-1">Health</div>
                      <div className="text-emerald-400 text-lg font-bold">On track</div>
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
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
               <h3 className="text-xl font-bold text-slate-900 tracking-tight">Master Schedule</h3>
               <div className="flex items-center gap-3">
                 <button 
                   onClick={() => {
                     const todayMarker = document.getElementById('today-marker');
                     if (todayMarker) {
                       todayMarker.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                     }
                   }}
                   className="text-[9px] font-bold text-indigo-600 hover:text-indigo-900 uppercase tracking-widest transition-colors"
                 >
                   Today
                 </button>
                 <div className="w-px h-4 bg-slate-200 mx-1" />
                 <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-indigo-600" /> Active</div>
                    <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-slate-200" /> Planned</div>
                 </div>
               </div>
            </div>

            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
               <div className="overflow-x-auto scrollbar-hide select-none transition-all">
                  <div className="min-w-[1200px] relative">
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

                      const timelineStart = startOfDay(addDays(minDate, -2));
                      const timelineEnd = endOfDay(addDays(maxDate, 5));
                      const totalDays = Math.max(1, differenceInDays(timelineEnd, timelineStart) + 1);
                      const days = Array.from({ length: totalDays }, (_, i) => addDays(timelineStart, i));
                      
                      const today = new Date();
                      const todayOffset = differenceInDays(today, timelineStart);
                      const showToday = todayOffset >= 0 && todayOffset <= totalDays;

                      return (
                        <>
                          <div className="flex h-12 border-b border-slate-100 bg-slate-50/50 sticky top-0 z-10">
                            {days.map((day, i) => {
                              const isFirstOfMonth = day.getDate() === 1 || i === 0;
                              const isMonday = day.getDay() === 1;
                              if (!isFirstOfMonth && !isMonday) return null;

                              return (
                                <div 
                                  key={`header-${day.toISOString()}`} 
                                  className="absolute bottom-0 pb-2 pl-2"
                                  style={{ left: `${(i / totalDays) * 100}%` }}
                                >
                                  <div className="flex flex-col">
                                    {isFirstOfMonth && (
                                      <span className="text-[8px] font-bold text-indigo-600 uppercase tracking-wider leading-none mb-0.5">
                                        {format(day, 'MMM')}
                                      </span>
                                    )}
                                    <span className="text-[9px] font-bold text-slate-400 tabular-nums leading-none">
                                      {format(day, 'd')}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="relative min-h-[400px] py-4">
                            {showToday && (
                              <div 
                                id="today-marker"
                                className="absolute top-0 bottom-0 w-px bg-indigo-600 z-10 pointer-events-none"
                                style={{ left: `${(todayOffset / totalDays) * 100}%` }}
                              />
                            )}

                            <div className="space-y-4">
                              {campaignDeliverables
                                .sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime())
                                .map((d) => {
                                  const dStart = parseISO(d.startDate);
                                  const dEnd = parseISO(d.dueDate);
                                  const startOffset = Math.max(0, differenceInDays(dStart, timelineStart));
                                  const duration = Math.max(1, differenceInDays(dEnd, dStart) + 1);
                                  
                                  const left = (startOffset / totalDays) * 100;
                                  const width = (duration / totalDays) * 100;

                                  return (
                                    <div key={`timeline-row-${d.id}`} className="h-8 relative group">
                                      <motion.div 
                                        onClick={() => {
                                          setEditingDeliverable(d);
                                          setIsAddDeliverableOpen(true);
                                        }}
                                        className={cn(
                                          "absolute h-full rounded-lg border flex items-center px-4 cursor-pointer transition-all shadow-sm",
                                          d.status === 'completed' || d.status === 'approved'
                                            ? "bg-indigo-600 border-indigo-600 text-white" 
                                            : "bg-white border-slate-200 text-slate-500 hover:border-indigo-400"
                                        )}
                                        style={{ 
                                          left: `${left}%`, 
                                          width: `${width}%`,
                                          minWidth: '80px'
                                        }}
                                      >
                                        <span className="text-[9px] font-bold truncate uppercase tracking-tight italic">
                                          {d.title}
                                        </span>
                                      </motion.div>
                                    </div>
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
          className="max-w-md p-0 overflow-hidden bg-white/80 backdrop-blur-3xl border-white/40 shadow-2xl rounded-[2.5rem]"
          hideCloseButton
        >
          <div className="relative font-sans text-slate-900">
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
                    <div className="w-20 h-20 bg-rose-50 rounded-[2rem] flex items-center justify-center text-rose-500 shadow-inner">
                      <Trash2 size={36} strokeWidth={1.5} />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                        {campaignDeliverables.length === 0 ? 'Delete Empty Campaign' : 'Secure Authorization Required'}
                      </h3>
                      <p className="text-slate-500 text-sm leading-relaxed max-w-[280px] mx-auto">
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
                          className="w-full h-14 bg-slate-100 text-slate-600 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="w-full flex flex-col gap-3 pt-4">
                        <button 
                          onClick={requestDeletionCode}
                          className="w-full h-14 bg-slate-900 text-white rounded-[1.25rem] font-bold text-sm shadow-2xl transition-all active:scale-95 hover:bg-slate-800 flex items-center justify-center gap-3"
                        >
                          <Fingerprint size={18} />
                          Request Verification Code
                        </button>
                        <button 
                          onClick={() => setDeletionFlow({ ...deletionFlow, isOpen: false })}
                          className="w-full h-14 bg-slate-100 text-slate-500 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 hover:bg-slate-200"
                        >
                          Stay in Campaign
                        </button>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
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
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">Authenticating Session</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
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
                      <h3 className="text-2xl font-bold tracking-tight text-slate-900">Final Verification</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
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
                            className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-2 disabled:opacity-50"
                          >
                            <RefreshCcw size={12} /> Resend Code
                          </button>
                          <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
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
                      <h3 className="text-2xl font-bold tracking-tight text-slate-900">Authorization Granted</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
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
                        className="w-full h-14 bg-white border border-slate-200 text-slate-600 rounded-[1.25rem] font-bold text-sm transition-all active:scale-95 hover:bg-slate-50"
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

        {/* High-Fidelity Audit Registry Modal */}
        <Modal
          isOpen={!!viewingAudit}
          onClose={() => setViewingAudit(null)}
          title=""
          className="max-w-4xl p-0 overflow-hidden bg-white rounded-[2.5rem]"
          hideCloseButton
        >
          {viewingAudit && (
            <div className="max-h-[75vh] overflow-y-auto scrollbar-hide -mx-8 -my-8">
              <div className="p-8 space-y-8 font-sans">
                {/* Header Telemetry - Compact & High-Fidelity */}
                <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
                   
                   <div className="relative z-10 space-y-6">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 backdrop-blur-md">
                               <ShieldCheck size={20} className="text-emerald-400" />
                            </div>
                            <div className="flex flex-col">
                               <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.4em]">Audit Node v4.2</span>
                               <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 italic">Operational Integrity Log</span>
                            </div>
                         </div>
                         <button 
                           onClick={() => setViewingAudit(null)}
                           className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center border border-white/10 transition-colors"
                         >
                            <X size={18} className="text-slate-400" />
                         </button>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                         <div className="space-y-2">
                            <div className="flex items-center gap-3 text-slate-500">
                               <span className="text-[8px] font-black uppercase tracking-[0.3em]">Nexus: Content_Ops</span>
                               <div className="w-1 h-1 rounded-full bg-slate-800" />
                               <span className="text-[8px] font-black uppercase tracking-[0.3em]">Hash: {viewingAudit.id.split('-')[0]}</span>
                            </div>
                            <h3 className="text-3xl font-black tracking-tighter uppercase leading-[0.9] italic text-white flex items-center gap-4">
                               {viewingAudit.title}
                               <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  <span className="text-[8px] font-black uppercase text-emerald-400 tracking-widest leading-none">Secured</span>
                               </div>
                            </h3>
                         </div>
                         <div className="flex gap-2">
                            <div className="px-4 py-3 bg-white/5 rounded-xl border border-white/5 backdrop-blur-md text-center min-w-[80px]">
                               <p className="text-[7px] font-black text-white/30 uppercase tracking-widest mb-1">Canvas</p>
                               <p className="text-[10px] font-black uppercase text-white">Full HD+</p>
                            </div>
                            <div className="px-4 py-3 bg-white/5 rounded-xl border border-white/5 backdrop-blur-md text-center min-w-[80px]">
                               <p className="text-[7px] font-black text-white/30 uppercase tracking-widest mb-1">State</p>
                               <p className="text-[10px] font-black uppercase text-emerald-400">Final</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Status Section - Refined Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   {[
                     { label: 'Legal Audit', status: viewingAudit.approvalStatus, icon: ShieldCheck, color: 'emerald' },
                     { label: 'Creative Audit', status: viewingAudit.creativeStatus, icon: Palette, color: 'indigo' },
                     { label: 'Production Opt', status: viewingAudit.status === 'completed' ? 'approved' : 'pending', icon: Activity, color: 'rose' }
                   ].map((stat, i) => (
                      <div key={i} className="p-6 bg-white rounded-[2rem] border border-slate-200 flex flex-col gap-5 relative overflow-hidden group/audit shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-2xl -mr-16 -mt-16 group-hover/audit:bg-white transition-colors duration-700" />
                         <div className="flex items-center justify-between relative z-10">
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-700 shadow-inner",
                              stat.status === 'approved' ? `bg-${stat.color}-100 text-${stat.color}-600 scale-110 shadow-${stat.color}-500/20` : "bg-slate-50 text-slate-300"
                            )}>
                               <stat.icon size={24} strokeWidth={stat.status === 'approved' ? 3 : 2} />
                            </div>
                            {stat.status === 'approved' ? (
                              <div className="flex flex-col items-end gap-1">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Verified</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Enroute</span>
                              </div>
                            )}
                         </div>
                         <div className="relative z-10 space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">{stat.label}</p>
                            <p className={cn(
                              "text-sm font-black uppercase tracking-tight",
                              stat.status === 'approved' ? `text-${stat.color}-700` : "text-slate-900"
                            )}>
                               {stat.status === 'approved' ? 'Protocol Secured' : 'Awaiting Validation'}
                            </p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight leading-relaxed max-w-[200px]">
                               {stat.status === 'approved' 
                                 ? 'Advanced cryptographic signature verified.' 
                                 : 'Verification request transmitted.'}
                            </p>
                         </div>
                      </div>
                   ))}
                </div>

                {/* Data Integrity Trace */}
                <div className="p-6 bg-slate-900 rounded-[2rem] space-y-4">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center border border-white/10">
                            <Target size={16} className="text-indigo-400" />
                         </div>
                         <h4 className="text-[9px] font-black text-white uppercase tracking-[0.3em]">Hash Registry</h4>
                      </div>
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">SHA-256 Protocol</span>
                   </div>
                   
                   <div className="font-mono text-[9px] text-slate-500 bg-black/40 p-4 rounded-xl border border-white/5 break-all tracking-wider italic leading-relaxed">
                      ADTRACK_SECURE_TRACE_7f83b...{viewingAudit.id.substring(0, 12)}...Z
                   </div>

                   <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-3">
                         <div className="flex -space-x-2">
                            <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-white/10 flex items-center justify-center text-[8px] font-black text-indigo-400">S1</div>
                            <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-white/10 flex items-center justify-center text-[8px] font-black text-emerald-400">S2</div>
                         </div>
                         <p className="text-[8px] font-black text-white/60 uppercase tracking-tight line-clamp-1 italic">Authorized via Master Ledger v4.2</p>
                      </div>
                      <div className="px-3 py-1 bg-indigo-600 text-white rounded-lg">
                         <p className="text-[8px] font-black uppercase tracking-widest leading-none">Encrypted</p>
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
                      <div key={i} className="px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl">
                         <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block mb-1">{spec.label}</span>
                         <span className="text-[9px] font-black text-slate-900 uppercase">{spec.value}</span>
                      </div>
                   ))}
                </div>

                {/* Final Actions - Refined */}
                <div className="flex items-center gap-4 pt-4">
                   <button className="flex-2 h-12 bg-slate-900 text-white rounded-xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:bg-black transition-all active:scale-95 px-8">
                      Generate Proof Protocol PDF
                   </button>
                   <button 
                     onClick={() => setViewingAudit(null)}
                     className="flex-1 h-12 bg-white text-slate-500 border border-slate-100 rounded-xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-slate-50 transition-all active:scale-95"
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
