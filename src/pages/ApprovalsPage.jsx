import { useDeliverableStore } from '@/store/deliverableStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useAuthStore } from '@/store/authStore';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  ExternalLink, 
  ShieldCheck, 
  Palette, 
  ChevronRight, 
  ThumbsUp, 
  ThumbsDown,
  MessageSquare,
  FileSearch,
  Zap,
  User,
  Calendar,
  Maximize2,
  MoreVertical,
  History,
  CornerDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/Badge';
import { ChannelIcon, Avatar } from '@/components/ui/Avatar';
import { CHANNEL_CONFIG } from '@/lib/constants';
import { formatDate, calculateDays } from '@/lib/dateUtils';
import { useState, useMemo, useEffect } from 'react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { useUIStore } from '@/store/uiStore';

export default function ApprovalsPage() {
  const { deliverables, updateDeliverable } = useDeliverableStore();
  const { campaigns } = useCampaignStore();
  const { users, user } = useAuthStore();
  const { isDarkMode } = useUIStore();
  
  const [selectedId, setSelectedId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // all, legal, creative
  const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setImgDimensions({ width: 0, height: 0 });
  }, [selectedId]);

  const pendingApprovals = useMemo(() => 
    deliverables.filter(d => (d.status === 'pending_approval' || d.status === 'in_progress') && !d.deleted)
  , [deliverables]);

  const filteredApprovals = useMemo(() => {
    if (activeFilter === 'all') return pendingApprovals;
    if (activeFilter === 'legal') return pendingApprovals.filter(d => d.approvalStatus !== 'approved');
    if (activeFilter === 'creative') return pendingApprovals.filter(d => d.creativeStatus !== 'approved');
    return pendingApprovals;
  }, [pendingApprovals, activeFilter]);

  const selectedDeliverable = useMemo(() => 
    deliverables.find(d => d.id === (selectedId || filteredApprovals[0]?.id))
  , [deliverables, selectedId, filteredApprovals]);

  const handleApprove = (type) => {
    if (!selectedDeliverable) return;
    
    const isCurrentlyApproved = (type === 'legal' && selectedDeliverable.approvalStatus === 'approved') || 
                                (type === 'creative' && selectedDeliverable.creativeStatus === 'approved');

    const newStatus = isCurrentlyApproved ? 'pending_approval' : 'approved';

    const update = type === 'legal' 
      ? { approvalStatus: newStatus } 
      : { creativeStatus: newStatus };
    
    if (isCurrentlyApproved) {
      update.status = 'in_review';
    } else {
      const isBothDone = (type === 'legal' && selectedDeliverable.creativeStatus === 'approved') ||
                         (type === 'creative' && selectedDeliverable.approvalStatus === 'approved');
                         
      if (isBothDone) {
        update.status = 'approved';
      } else {
        update.status = 'in_review';
      }
    }

    updateDeliverable(selectedDeliverable.id, update, user?.id);
    toast.success(isCurrentlyApproved ? `Approval Revoked` : `Asset ${type === 'legal' ? 'Verified' : 'Passed'}`, {
      icon: <ThumbsUp className="text-emerald-400" size={18} />,
      style: { 
        borderRadius: '1.5rem', 
        background: isDarkMode ? '#0f172a' : '#fff', 
        color: isDarkMode ? '#fff' : '#0f172a', 
        fontWeight: 'bold', 
        border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)', 
        padding: '1rem 1.5rem' 
      }
    });
  };

  const handleReject = (type) => {
    if (!selectedDeliverable) return;
    
    const isCurrentlyRejected = (type === 'legal' && selectedDeliverable.approvalStatus === 'rejected') || 
                                (type === 'creative' && selectedDeliverable.creativeStatus === 'rejected');

    const newStatus = isCurrentlyRejected ? 'pending_approval' : 'rejected';

    const update = type === 'legal' 
      ? { approvalStatus: newStatus } 
      : { creativeStatus: newStatus };
    
    update.status = isCurrentlyRejected ? 'in_review' : 'pending_approval';

    updateDeliverable(selectedDeliverable.id, update, user?.id);
    toast.error(isCurrentlyRejected ? `Rejection Revoked` : `Asset Flagged: ${type === 'legal' ? 'Legal' : 'Creative'}`, {
      icon: <ThumbsDown className="text-rose-500" size={18} />,
      style: { 
        borderRadius: '1.5rem', 
        background: isDarkMode ? '#0f172a' : '#fff', 
        color: isDarkMode ? '#fff' : '#0f172a', 
        fontWeight: 'bold', 
        border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)', 
        padding: '1rem 1.5rem' 
      }
    });
  };

  const AuditButton = ({ label, type, status, onApprove, onReject }) => (
    <div className={cn(
      "flex items-center p-1 rounded-xl border backdrop-blur-md",
      status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20' :
      status === 'rejected' ? 'bg-rose-500/10 border-rose-500/20' :
      (isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-slate-50 border-slate-200')
    )}>
       <button 
         onClick={onApprove}
         className={cn(
           "flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-xs font-bold uppercase tracking-wider",
           status === 'approved' 
            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
            : (isDarkMode ? "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50 border-transparent")
         )}
       >
         <CheckCircle2 size={16} className={status === 'approved' ? "text-white" : "text-slate-500"} />
         <span>{status === 'approved' ? `${label} Approved` : `Approve ${label}`}</span>
       </button>
       <div className={cn("w-px h-4 mx-1", isDarkMode ? "bg-white/10" : "bg-slate-200")} />
       <button 
         onClick={onReject}
         className={cn(
           "flex items-center justify-center px-3 py-2 rounded-lg transition-all text-xs font-bold uppercase tracking-wider border",
           status === 'rejected' 
            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20 border-transparent" 
            : (isDarkMode ? "text-slate-400 hover:text-rose-400 hover:bg-white/5 border-transparent" : "text-slate-500 hover:text-rose-600 hover:bg-rose-50 border-transparent")
         )}
       >
         <XCircle size={16} className={status === 'rejected' ? "text-white" : ""} />
         {status === 'rejected' && <span className="ml-2">{label} Rejected</span>}
       </button>
    </div>
  );

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 font-sans min-h-0 pb-6">
      {/* Left List - Approval Queue */}
      <div className={cn("w-full lg:w-[380px] xl:w-[420px] flex flex-col shrink-0 h-full overflow-hidden backdrop-blur-2xl border rounded-3xl shadow-2xl", isDarkMode ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200")}>
        <div className={cn("px-6 py-6 border-b flex items-center justify-between", isDarkMode ? "border-white/5 bg-white/[0.02]" : "border-slate-100 bg-slate-50/50")}>
          <div>
            <h1 className={cn("text-xl font-bold tracking-tight", isDarkMode ? "text-white" : "text-slate-900")}>Review Queue</h1>
            <div className="text-app-muted text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 mt-1.5">
              <Zap size={14} className="text-indigo-400" />
              {pendingApprovals.length} items require review 
            </div>
          </div>
          <button className={cn("p-2.5 rounded-xl transition-all border border-transparent", isDarkMode ? "text-slate-400 hover:text-white hover:bg-white/5 hover:border-white/10" : "text-slate-400 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-200")}>
            <History size={16} />
          </button>
        </div>

        {/* Categories/Filters */}
        <div className={cn("p-4 border-b", isDarkMode ? "border-white/5 bg-black/20" : "border-slate-100 bg-slate-50/30")}>
           <div className={cn("flex p-1 rounded-xl border", isDarkMode ? "bg-black/40 border-white/5" : "bg-white border-slate-200 shadow-sm")}>
             {['all', 'legal', 'creative'].map(f => (
               <button
                 key={f}
                 onClick={() => setActiveFilter(f)}
                 className={cn(
                   "flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                   activeFilter === f 
                    ? (isDarkMode ? "bg-white text-black shadow-lg" : "bg-slate-900 text-white shadow-lg")
                    : "text-slate-500 hover:text-app-text hover:bg-app-text/5"
                 )}
               >
                 {f === 'all' ? 'Everything' : f}
               </button>
             ))}
           </div>
        </div>

        {/* Scrollable Queue */}
        <div className={cn("flex-1 overflow-y-auto p-3 space-y-2", isDarkMode ? "bg-black/10" : "bg-slate-50/20")}>
          <LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredApprovals.length > 0 ? filteredApprovals.map((d) => {
                const campaign = campaigns.find(c => c.id === d.campaignId);
                const isSelected = selectedDeliverable?.id === d.id;
                const isLegalDone = d.approvalStatus === 'approved';
                const isCreativeDone = d.creativeStatus === 'approved';
                
                return (
                  <motion.div 
                    key={d.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => setSelectedId(d.id)}
                    className={cn(
                      "group relative p-4 rounded-2xl border cursor-pointer transition-all duration-300",
                      isSelected 
                        ? (isDarkMode ? "bg-white/10 border-white/20 shadow-xl" : "bg-white border-indigo-200 shadow-xl shadow-indigo-500/5") 
                        : (isDarkMode ? "bg-transparent border-transparent hover:bg-white/5 hover:border-white/10" : "bg-transparent border-transparent hover:bg-white hover:border-slate-200 shadow-sm")
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300",
                        isSelected 
                          ? "bg-indigo-500 text-white border-indigo-400 shadow-lg shadow-indigo-500/20" 
                          : (isDarkMode ? "bg-black/50 text-slate-500 border-white/5 group-hover:border-white/10 group-hover:text-slate-300" : "bg-slate-100 text-slate-400 border-slate-200 group-hover:bg-white group-hover:text-slate-600")
                      )}>
                        <ChannelIcon channel={d.channel} size={20} variant={isSelected ? 'solid' : 'outline'} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className={cn(
                            "font-bold text-[13px] leading-tight truncate uppercase tracking-tight",
                            isSelected ? (isDarkMode ? "text-white" : "text-slate-900") : "text-app-muted group-hover:text-app-text"
                          )}>
                            {d.title}
                          </h4>
                        </div>
                        <p className={cn(
                          "text-[11px] font-medium truncate mb-3",
                          isSelected ? (isDarkMode ? "text-slate-400" : "text-slate-500") : "text-slate-500"
                        )}>
                          {campaign?.name}
                        </p>

                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <div className={cn(
                                "flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-widest px-2 py-1 rounded-md border",
                                isSelected 
                                  ? (isLegalDone ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : d.approvalStatus === 'rejected' ? "bg-rose-500/20 border-rose-500/30 text-rose-400" : (isDarkMode ? "bg-white/10 border-white/20 text-white" : "bg-slate-100 border-slate-200 text-slate-600"))
                                  : (isLegalDone ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : d.approvalStatus === 'rejected' ? "bg-rose-500/10 border-rose-500/20 text-rose-500" : (isDarkMode ? "bg-black/50 border-white/5 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-400"))
                              )}>
                                <ShieldCheck size={10} />
                                Legal
                              </div>
                              <div className={cn(
                                "flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md border",
                                isSelected
                                  ? (isCreativeDone ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-400" : d.creativeStatus === 'rejected' ? "bg-rose-500/20 border-rose-500/30 text-rose-400" : (isDarkMode ? "bg-white/10 border-white/20 text-white" : "bg-slate-100 border-slate-200 text-slate-600"))
                                  : (isCreativeDone ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-500" : d.creativeStatus === 'rejected' ? "bg-rose-500/10 border-rose-500/20 text-rose-500" : (isDarkMode ? "bg-black/50 border-white/5 text-slate-500" : "bg-slate-50 border-slate-200 text-slate-400"))
                              )}>
                                <Palette size={10} />
                                Creative
                              </div>
                           </div>
                           
                           <div className={cn("flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-md border", isDarkMode ? "text-slate-500 bg-black/40 border-white/5" : "text-slate-400 bg-slate-100 border-slate-200")}>
                              <Clock size={10} />
                              {formatDate(d.dueDate, 'MMM d')}
                           </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              }) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={cn("text-center py-20 px-6 border border-dashed rounded-2xl mx-2 my-4", isDarkMode ? "border-white/5 bg-black/20" : "border-slate-200 bg-slate-50")}
                >
                   <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 border shadow-inner", isDarkMode ? "bg-white/5 text-slate-600 border-white/5" : "bg-white text-slate-300 border-slate-200")}>
                      <CheckCircle2 size={32} />
                   </div>
                   <h3 className="text-sm font-bold text-app-muted uppercase tracking-widest mb-2">Queue Empty</h3>
                   <p className="text-xs text-app-muted font-medium tracking-tight">All reviews are complete.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </div>
      </div>

      {/* Right Content - Proofing Center */}
      <div className={cn("flex-1 min-w-0 h-full overflow-hidden backdrop-blur-3xl border shadow-2xl rounded-3xl flex flex-col", isDarkMode ? "bg-slate-900/60 border-white/5" : "bg-white border-slate-200")}>
        <AnimatePresence mode="wait">
          {selectedDeliverable ? (
             <motion.div 
              key={selectedDeliverable.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col min-h-0"
            >
               {/* Header Context */}
               <div className={cn("px-8 py-6 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-6 shrink-0", isDarkMode ? "border-white/5 bg-white/[0.02]" : "border-slate-100 bg-slate-50/30")}>
                <div className="min-w-0 flex-1">
                   <div className="flex items-center gap-3 mb-3">
                     <span className={cn("px-3 py-1 text-[10px] font-bold rounded-md border uppercase tracking-widest shadow-inner", isDarkMode ? "bg-white/5 text-slate-300 border-white/10" : "bg-white text-slate-600 border-slate-200")}>
                        {CHANNEL_CONFIG[selectedDeliverable.channel]?.label || selectedDeliverable.channel}
                     </span>
                     <StatusPill status={selectedDeliverable.status} className="scale-90 origin-left" />
                   </div>
                   
                   <h2 className={cn("text-2xl font-bold tracking-tight truncate max-w-2xl mb-1", isDarkMode ? "text-white" : "text-slate-900")}>
                     {selectedDeliverable.title}
                   </h2>
                   
                   <div className="flex items-center gap-4 text-xs font-medium">
                      <div className="flex items-center gap-2">
                         <span className="text-app-muted uppercase tracking-widest text-[9px] font-black">Campaign</span>
                         <span className="text-app-text-active">{campaigns.find(c => c.id === selectedDeliverable.campaignId)?.name}</span>
                      </div>
                      <div className={cn("w-1 h-1 rounded-full hidden sm:block", isDarkMode ? "bg-slate-700" : "bg-slate-300")} />
                      <div className="flex items-center gap-2">
                         <span className="text-app-muted uppercase tracking-widest text-[9px] font-black">Due</span>
                         <span className="text-app-text-active">{formatDate(selectedDeliverable.dueDate, 'MMM d, yyyy')}</span>
                      </div>
                   </div>
                </div>

                {/* Audit Controls */}
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                   <AuditButton 
                     label="Legal"
                     type="legal"
                     status={selectedDeliverable.approvalStatus}
                     onApprove={() => handleApprove('legal')}
                     onReject={() => handleReject('legal')}
                   />
 
                   <AuditButton 
                     label="Creative"
                     type="creative"
                     status={selectedDeliverable.creativeStatus}
                     onApprove={() => handleApprove('creative')}
                     onReject={() => handleReject('creative')}
                   />
                </div>
              </div>
 
              {/* Central Proofing Area */}
              <div className="flex-1 overflow-y-auto p-8 space-y-10 scrollbar-hide bg-transparent relative">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] -mr-40 -mt-40 pointer-events-none" />
                
                {/* Image Section - Production Asset Proof */}
                <section className="relative z-10">
                   <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[11px] font-bold text-app-text uppercase tracking-widest flex items-center gap-2">
                         <CheckCircle2 size={14} className="text-indigo-400" />
                         Asset Proof
                      </h3>
                      {selectedDeliverable.creativeUrl && (
                        <button className={cn("text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all border", isDarkMode ? "text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border-transparent hover:border-white/10" : "text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-50 border-slate-200 shadow-sm")}>
                          <Maximize2 size={12} /> View Original
                        </button>
                      )}
                   </div>
                   
                   {selectedDeliverable.creativeUrl ? (
                    <div className={cn("rounded-2xl p-3 border shadow-2xl backdrop-blur-md", isDarkMode ? "bg-black/50 border-white/10" : "bg-slate-100 border-slate-200")}>
                      <div className={cn(
                        "relative bg-black rounded-xl overflow-hidden border",
                        isDarkMode ? "border-white/5" : "border-slate-300",
                        imgDimensions.height > imgDimensions.width 
                          ? "aspect-[3/4] max-w-md mx-auto" 
                          : "aspect-video"
                      )}>
                        <img 
                          src={selectedDeliverable.creativeUrl} 
                          alt={selectedDeliverable.title} 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                          onLoad={(e) => {
                            setImgDimensions({
                              width: e.target.naturalWidth,
                              height: e.target.naturalHeight
                            });
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className={cn("py-24 rounded-2xl border border-dashed flex flex-col items-center justify-center backdrop-blur-md", isDarkMode ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200")}>
                       <FileSearch size={32} className="text-app-muted mb-4 opacity-20" />
                       <p className="text-[11px] font-bold uppercase tracking-widest text-app-muted">No visual asset provided for review.</p>
                    </div>
                  )}
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                   {/* Description/Brief */}
                   <div className="space-y-4">
                      <h3 className="text-[11px] font-bold text-app-text uppercase tracking-widest flex items-center gap-2">
                        <FileSearch size={14} className="text-indigo-400" />
                        Brief & Strategy
                      </h3>
                      <div className={cn("p-6 rounded-2xl border shadow-lg h-full backdrop-blur-md", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200")}>
                         <p className="text-[13px] text-app-muted leading-relaxed whitespace-pre-wrap">
                            {selectedDeliverable.description || 'No strategic brief provided for this deliverable.'}
                          </p>
                          
                          {selectedDeliverable.caption && (
                            <div className={cn("mt-6 pt-6 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
                               <h4 className="text-[9px] font-black text-app-muted mb-3 uppercase tracking-widest">Copy / Caption</h4>
                               <p className={cn("text-xs leading-relaxed p-4 rounded-xl border", isDarkMode ? "text-slate-300 bg-black/40 border-white/5" : "text-slate-700 bg-slate-50 border-slate-100 font-medium")}>
                                 {selectedDeliverable.caption}
                               </p>
                            </div>
                          )}
                      </div>
                   </div>

                   {/* Overview / Lifecycle */}
                   <div className="space-y-4">
                      <h3 className="text-[11px] font-bold text-app-text uppercase tracking-widest flex items-center gap-2">
                        <History size={14} className="text-indigo-400" />
                        Lifecycle Details
                      </h3>
                      <div className={cn("rounded-2xl border shadow-lg h-full backdrop-blur-md", isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-slate-200")}>
                        <div className="p-6 space-y-6">
                           <div className="flex items-center gap-4">
                              <Avatar initials={users.find(u => u.id === selectedDeliverable.assignedTo)?.initials} size={40} className="border border-app-border shadow-inner" />
                              <div>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-app-muted mb-1">Assigned Operative</p>
                                 <p className="text-sm font-bold text-app-text-active">{users.find(u => u.id === selectedDeliverable.assignedTo)?.fullName}</p>
                              </div>
                           </div>

                           <div className={cn("space-y-5 pt-5 border-t", isDarkMode ? "border-white/5" : "border-slate-100")}>
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-app-muted">Production Phase</span>
                                <span className={cn("font-bold capitalize px-3 py-1 rounded-md border text-xs", isDarkMode ? "text-slate-300 bg-white/10 border-white/10" : "text-slate-700 bg-slate-50 border-slate-200")}>{selectedDeliverable.phase?.replace('_', ' ')}</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-app-muted">Time Delta</span>
                                <span className="font-bold text-app-text-active">{calculateDays(selectedDeliverable.startDate, selectedDeliverable.dueDate)} days remaining</span>
                              </div>
                              <div className="pt-3">
                                <div className="flex justify-between text-xs mb-2">
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-app-muted">Progress</span>
                                  <span className="font-black text-indigo-400">66%</span>
                                </div>
                                <div className={cn("w-full h-1.5 rounded-full overflow-hidden", isDarkMode ? "bg-slate-800" : "bg-slate-100")}>
                                  <div className="h-full bg-indigo-500 rounded-full w-[66%] shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                                </div>
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>
                </div>
              </div>

              {/* Contextual Action Bar */}
              <div className={cn("p-4 border-t flex items-center justify-between shrink-0", isDarkMode ? "border-white/5 bg-white/[0.02]" : "border-slate-100 bg-slate-50/30")}>
                 <div className="flex items-center gap-4">
                    <button className={cn("flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-all border", isDarkMode ? "text-slate-400 hover:text-white hover:bg-white/10 border-transparent hover:border-white/10" : "text-slate-500 hover:text-slate-900 hover:bg-white border-transparent hover:border-slate-200")}>
                       <MessageSquare size={14} /> Add Comment
                    </button>
                 </div>
 
                 <div className="flex items-center gap-5">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-app-muted">
                       <span className="text-app-text-active">{filteredApprovals.findIndex(d => d.id === selectedDeliverable.id) + 1}</span>
                       {' '}of{' '}
                       {filteredApprovals.length}
                    </div>
                    <button 
                      onClick={() => {
                        const nextIndex = filteredApprovals.findIndex(d => d.id === selectedDeliverable.id) + 1;
                        if (nextIndex < filteredApprovals.length) {
                          setSelectedId(filteredApprovals[nextIndex].id);
                        } else {
                          toast.success('Queue Completed');
                        }
                      }}
                      className={cn("px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all disabled:opacity-50 flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 text-center", isDarkMode ? "bg-white text-black hover:bg-slate-200" : "bg-slate-900 text-white hover:bg-black")}
                      disabled={filteredApprovals.findIndex(d => d.id === selectedDeliverable.id) === filteredApprovals.length - 1}
                    >
                      Next Item <ChevronRight size={14} strokeWidth={3} />
                    </button>
                 </div>
              </div>
            </motion.div>
          ) : (
            <div className={cn("h-full flex flex-col items-center justify-center", isDarkMode ? "bg-black/20" : "bg-slate-50/30")}>
               <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center shadow-inner border mb-6", isDarkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200")}>
                 <ShieldCheck size={36} className="text-app-muted opacity-30" />
               </div>
               <p className="text-[11px] font-bold uppercase tracking-widest text-app-muted">Select an item from the queue</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
