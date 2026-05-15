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

export default function ApprovalsPage() {
  const { deliverables, updateDeliverable } = useDeliverableStore();
  const { campaigns } = useCampaignStore();
  const { users, user } = useAuthStore();
  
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
    
    // Toggle logic: if already approved, maybe we don't need to do anything or just re-confirm
    if ((type === 'legal' && selectedDeliverable.approvalStatus === 'approved') || 
        (type === 'creative' && selectedDeliverable.creativeStatus === 'approved')) {
      return;
    }

    const update = type === 'legal' 
      ? { approvalStatus: 'approved' } 
      : { creativeStatus: 'approved' };
    
    // If both are approved, we can auto-advance the status
    const isBothDone = (type === 'legal' && selectedDeliverable.creativeStatus === 'approved') ||
                       (type === 'creative' && selectedDeliverable.approvalStatus === 'approved');
                       
    if (isBothDone) {
      update.status = 'approved';
    }

    updateDeliverable(selectedDeliverable.id, update, user?.id);
    toast.success(`Asset ${type === 'legal' ? 'Verified' : 'Passed'}`, {
      icon: <ThumbsUp className="text-emerald-500" size={18} />,
      style: { borderRadius: '1.5rem', background: '#fff', color: '#0f172a', fontWeight: 'bold', border: '1px solid #f1f5f9', padding: '1rem 1.5rem' }
    });
  };

  const handleReject = (type) => {
    if (!selectedDeliverable) return;
    
    // Toggle logic
    if ((type === 'legal' && selectedDeliverable.approvalStatus === 'rejected') || 
        (type === 'creative' && selectedDeliverable.creativeStatus === 'rejected')) {
      return;
    }

    const update = type === 'legal' 
      ? { approvalStatus: 'rejected' } 
      : { creativeStatus: 'rejected' };
    
    // If rejected, we might want to move it out of approved status if it was there
    update.status = 'pending_approval';

    updateDeliverable(selectedDeliverable.id, update, user?.id);
    toast.error(`Asset Flagged: ${type === 'legal' ? 'Legal' : 'Creative'}`, {
      icon: <ThumbsDown className="text-rose-500" size={18} />,
      style: { borderRadius: '1.5rem', background: '#fff', color: '#0f172a', fontWeight: 'bold', border: '1px solid #f1f5f9', padding: '1rem 1.5rem' }
    });
  };

  const AuditButton = ({ label, type, status, onApprove, onReject }) => (
    <div className="flex items-center p-1 bg-slate-50 rounded-lg border border-slate-200">
       <button 
         onClick={onApprove}
         className={cn(
           "flex items-center gap-2 px-4 py-1.5 rounded-md transition-all text-sm font-medium",
           status === 'approved' 
            ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100" 
            : "text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent"
         )}
       >
         <CheckCircle2 size={16} className={status === 'approved' ? "text-emerald-500" : ""} />
         <span>{status === 'approved' ? 'Approved' : `Approve ${type}`}</span>
       </button>
       <button 
         onClick={onReject}
         className={cn(
           "flex items-center justify-center px-3 py-1.5 rounded-md transition-all border",
           status === 'rejected' 
            ? "bg-rose-50 text-rose-700 border-rose-200 shadow-sm ml-1" 
            : "text-slate-400 hover:text-rose-600 hover:bg-white border-transparent ml-1"
         )}
       >
         <XCircle size={16} className={status === 'rejected' ? "text-rose-500" : ""} />
       </button>
    </div>
  );

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 lg:gap-8 font-sans min-h-0">
      {/* Left List - Approval Queue */}
      <div className="w-full lg:w-[380px] xl:w-[420px] flex flex-col shrink-0 h-full overflow-hidden bg-white border border-slate-200/60 shadow-sm rounded-2xl">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Audit Inbox</h1>
            <div className="text-slate-500 text-xs flex items-center gap-1.5">
              <Zap size={14} className="text-amber-500 fill-amber-500" />
              {pendingApprovals.length} items require review 
            </div>
          </div>
          <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
            <History size={16} />
          </button>
        </div>

        {/* Categories/Filters */}
        <div className="p-4 border-b border-slate-100">
           <div className="flex bg-slate-100/80 p-1 rounded-lg">
             {['all', 'legal', 'creative'].map(f => (
               <button
                 key={f}
                 onClick={() => setActiveFilter(f)}
                 className={cn(
                   "flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-all relative z-10",
                   activeFilter === f 
                    ? "text-slate-900 shadow-sm bg-white" 
                    : "text-slate-500 hover:text-slate-700"
                 )}
               >
                 {f === 'all' ? 'Everything' : f}
               </button>
             ))}
           </div>
        </div>

        {/* Scrollable Queue */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredApprovals.length > 0 ? filteredApprovals.map((d, index) => {
                const campaign = campaigns.find(c => c.id === d.campaignId);
                const isSelected = selectedDeliverable?.id === d.id;
                const isLegalDone = d.approvalStatus === 'approved';
                const isCreativeDone = d.creativeStatus === 'approved';
                
                return (
                  <motion.div 
                    key={d.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => setSelectedId(d.id)}
                    className={cn(
                      "group relative p-4 rounded-xl border cursor-pointer transition-all duration-200",
                      isSelected 
                        ? "bg-slate-900 border-slate-900 shadow-md" 
                        : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border",
                        isSelected 
                          ? "bg-slate-800 text-white border-slate-700" 
                          : "bg-slate-50 text-slate-500 border-slate-200 group-hover:bg-white"
                      )}>
                        <ChannelIcon channel={d.channel} size={18} variant={isSelected ? 'solid' : 'outline'} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className={cn(
                          "font-medium text-sm leading-tight truncate mb-1",
                          isSelected ? "text-white" : "text-slate-900"
                        )}>
                          {d.title}
                        </h4>
                        <p className={cn(
                          "text-xs truncate mb-3",
                          isSelected ? "text-slate-300" : "text-slate-500"
                        )}>
                          {campaign?.name}
                        </p>

                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-1.5">
                              <div className={cn(
                                "flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md",
                                isSelected 
                                  ? (isLegalDone ? "bg-emerald-500/20 text-emerald-400" : d.approvalStatus === 'rejected' ? "bg-rose-500/20 text-rose-400" : "bg-slate-800 text-slate-400")
                                  : (isLegalDone ? "bg-emerald-50 text-emerald-600" : d.approvalStatus === 'rejected' ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500")
                              )}>
                                <ShieldCheck size={12} />
                                Legal
                              </div>
                              <div className={cn(
                                "flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md",
                                isSelected
                                  ? (isCreativeDone ? "bg-indigo-500/20 text-indigo-400" : d.creativeStatus === 'rejected' ? "bg-rose-500/20 text-rose-400" : "bg-slate-800 text-slate-400")
                                  : (isCreativeDone ? "bg-indigo-50 text-indigo-600" : d.creativeStatus === 'rejected' ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500")
                              )}>
                                <Palette size={12} />
                                Creative
                              </div>
                           </div>
                           
                           <div className={cn(
                             "flex items-center gap-1.5 text-[10px] font-medium",
                             isSelected ? "text-slate-400" : "text-slate-400"
                           )}>
                              <Clock size={12} />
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
                  className="text-center py-16 px-4"
                >
                   <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-500">
                      <CheckCircle2 size={24} />
                   </div>
                   <h3 className="text-sm font-medium text-slate-900 mb-1">Inbox Zero</h3>
                   <p className="text-xs text-slate-500">All pending review items have been processed.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </div>
      </div>

      {/* Right Content - Proofing Center */}
      <div className="flex-1 min-w-0 h-full overflow-hidden bg-white border border-slate-200/60 shadow-sm rounded-2xl flex flex-col">
        <AnimatePresence mode="wait">
          {selectedDeliverable ? (
             <motion.div 
              key={selectedDeliverable.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col min-h-0"
            >
               {/* Header Context */}
               <div className="px-6 py-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-0 shrink-0 bg-white z-10">
                <div className="min-w-0 pr-0 lg:pr-8">
                   <div className="flex items-center gap-3 mb-3">
                     <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md border border-slate-200">
                        {CHANNEL_CONFIG[selectedDeliverable.channel]?.label || selectedDeliverable.channel}
                     </span>
                     <StatusPill status={selectedDeliverable.status} />
                   </div>
                   
                   <h2 className="text-2xl font-semibold text-slate-900 tracking-tight truncate max-w-full lg:max-w-xl">
                     {selectedDeliverable.title}
                   </h2>
                   
                   <div className="flex items-center gap-4 mt-3 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                         <span className="text-slate-400">Campaign:</span>
                         <span className="font-medium text-slate-900">{campaigns.find(c => c.id === selectedDeliverable.campaignId)?.name}</span>
                      </div>
                      <div className="w-1 h-1 rounded-full bg-slate-300 hidden sm:block" />
                      <div className="flex items-center gap-2 text-slate-600">
                         <span className="text-slate-400">Due:</span>
                         <span className="font-medium text-slate-900">{formatDate(selectedDeliverable.dueDate, 'MMM d, yyyy')}</span>
                      </div>
                   </div>
                </div>

                {/* Audit Controls */}
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                   <AuditButton 
                     label="Legal Audit"
                     type="legal"
                     status={selectedDeliverable.approvalStatus}
                     onApprove={() => handleApprove('legal')}
                     onReject={() => handleReject('legal')}
                   />
 
                   <AuditButton 
                     label="Creative Audit"
                     type="creative"
                     status={selectedDeliverable.creativeStatus}
                     onApprove={() => handleApprove('creative')}
                     onReject={() => handleReject('creative')}
                   />
                </div>
              </div>
 
              {/* Central Proofing Area */}
              <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-10 scrollbar-hide bg-slate-50">
                {/* Image Section - Production Asset Proof */}
                <section>
                   <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                         Asset Proof
                      </h3>
                      <button className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                        <Maximize2 size={14} /> Full Screen
                      </button>
                   </div>
                   
                   {selectedDeliverable.creativeUrl ? (
                    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                      <div className={cn(
                        "relative bg-slate-100/50 rounded-lg overflow-hidden border border-slate-200",
                        imgDimensions.height > imgDimensions.width 
                          ? "aspect-[3/4] max-w-lg mx-auto" 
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
                    <div className="py-24 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                       <FileSearch size={32} className="text-slate-300 mb-3" />
                       <p className="text-sm text-slate-500 font-medium">No asset provided for review.</p>
                    </div>
                  )}
                </section>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                   {/* Description/Brief */}
                   <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-slate-900">Brief & Strategy</h3>
                      <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
                         <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {selectedDeliverable.description || 'No strategic brief provided for this deliverable.'}
                          </p>
                          
                          {selectedDeliverable.caption && (
                            <div className="mt-6 pt-6 border-t border-slate-100">
                               <h4 className="text-xs font-semibold text-slate-900 mb-2 uppercase tracking-wide">Copy Spec</h4>
                               <p className="text-base font-medium text-slate-800 leading-relaxed">
                                 "{selectedDeliverable.caption}"
                               </p>
                            </div>
                          )}
                      </div>
                   </div>

                   {/* Overview / Lifecycle */}
                   <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-slate-900">Details & Metadata</h3>
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-5 space-y-6">
                           <div className="flex items-center gap-4">
                              <Avatar initials={users.find(u => u.id === selectedDeliverable.assignedTo)?.initials} size={40} className="border border-slate-200" />
                              <div>
                                 <p className="text-xs text-slate-500 font-medium mb-0.5">Assigned To</p>
                                 <p className="text-sm font-semibold text-slate-900">{users.find(u => u.id === selectedDeliverable.assignedTo)?.fullName}</p>
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
                              <div>
                                <p className="text-xs text-slate-500 font-medium mb-1">Time Remaining</p>
                                <p className="font-semibold text-slate-900">
                                  {calculateDays(selectedDeliverable.startDate, selectedDeliverable.dueDate)} days
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 font-medium mb-1">Production Phase</p>
                                <p className="font-semibold text-slate-900 capitalize">
                                  {selectedDeliverable.phase?.replace('_', ' ')}
                                </p>
                              </div>
                              <div className="col-span-2 mt-2">
                                <div className="flex justify-between text-xs mb-2">
                                  <span className="font-medium text-slate-600">Progress Tracker</span>
                                  <span className="font-medium text-indigo-600 border px-2 py-0.5 rounded bg-indigo-50 border-indigo-100">66%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-indigo-500 rounded-full w-[66%]" />
                                </div>
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>
                </div>
              </div>

              {/* Contextual Action Bar */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between shrink-0 bg-white">
                 <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all">
                       <MessageSquare size={16} /> Comments
                    </button>
                 </div>
 
                 <div className="flex items-center gap-4">
                    <div className="text-sm text-slate-500">
                       <span className="font-medium text-slate-900">{filteredApprovals.findIndex(d => d.id === selectedDeliverable.id) + 1}</span>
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
                      className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 flex items-center gap-2"
                      disabled={filteredApprovals.findIndex(d => d.id === selectedDeliverable.id) === filteredApprovals.length - 1}
                    >
                      Next item <ChevronRight size={16} />
                    </button>
                 </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-slate-50">
               <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200 mb-4">
                 <ShieldCheck size={32} className="text-slate-400" />
               </div>
               <p className="text-sm font-medium">Select an item to review</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
