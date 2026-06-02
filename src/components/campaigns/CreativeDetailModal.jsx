import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Calendar, FileText, BarChart3, Clock, Download, Share2, Info, Maximize2, ZoomIn, ZoomOut, RefreshCcw, CheckSquare, Send, Hash, MessageSquare, Plus, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusPill } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CHANNEL_CONFIG } from '@/lib/constants';
import { formatDate } from '@/lib/dateUtils';
import { useUIStore } from '@/store/uiStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export function CreativeDetailModal({ isOpen, onClose, deliverable, campaign }) {
  const { isDarkMode } = useUIStore();
  const { updateDeliverable } = useDeliverableStore();
  const { user, users } = useAuthStore();
  const [activeTab, setActiveTab] = useState('brief'); // 'brief' | 'checklist' | 'slack'
  const [newSubtask, setNewSubtask] = useState('');
  const [newComment, setNewComment] = useState('');

  // Reset tab and inputs when modal is closed/opened or deliverable changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab('brief');
      setNewSubtask('');
      setNewComment('');
    }
  }, [isOpen, deliverable?.id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!deliverable) return null;

  const isImage = (url) => {
    if (!url) return false;
    return url.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || url.startsWith('data:image');
  };

  const hasImage = isImage(deliverable.creativeUrl);
  const channel = CHANNEL_CONFIG[deliverable.channel];

  // Map default subtasks if empty
  const currentSubtasks = deliverable.subtasks || [
    { id: '1', text: 'Validate copywriting with legal guidelines', completed: false },
    { id: '2', text: 'Confirm correct template resolution', completed: false },
    { id: '3', text: 'Apply metadata classification flags', completed: false },
    { id: '4', text: 'Signal release to connected channels', completed: false }
  ];

  // Map default comments if empty
  const currentComments = deliverable.comments || [
    {
      id: 'c1',
      senderName: 'Elena Vance (Compliance)',
      senderInitials: 'EV',
      text: 'Visual checks indicate policy code SEC-4 compliance standard matched. Recommend immediate validation.',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      reactions: ['👍', '🛡️']
    },
    {
      id: 'c2',
      senderName: 'Marcus Chen (Release)',
      senderInitials: 'MC',
      text: '@Admin, metadata verified and digital signatures appended to block #983.',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      reactions: ['🚀']
    }
  ];

  const toggleSubtask = async (subtaskId) => {
    const updated = currentSubtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
    try {
      await updateDeliverable(deliverable.id, { subtasks: updated }, user?.id);
      toast.success('Asana Milestone updated');
    } catch (e) {
      toast.error('Failed to update milestone');
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    const taskObj = {
      id: Math.random().toString(36).substring(2, 9),
      text: newSubtask,
      completed: false
    };
    const updated = [...currentSubtasks, taskObj];
    try {
      await updateDeliverable(deliverable.id, { subtasks: updated }, user?.id);
      setNewSubtask('');
      toast.success('Injected milestone to board');
    } catch (e) {
      toast.error('Failed to add milestone');
    }
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentObj = {
      id: Math.random().toString(36).substring(2, 9),
      senderId: user?.id || 'sys',
      senderName: user?.fullName || 'Operator',
      senderInitials: user?.initials || 'OP',
      text: newComment,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    const updated = [...currentComments, commentObj];
    try {
      await updateDeliverable(deliverable.id, { comments: updated }, user?.id);
      setNewComment('');
      toast((t) => (
        <span className="flex items-center gap-2">
          <span className="text-[#36C5F0] font-black text-xs"># Slack Channel</span>
          <span className="text-slate-200">Comment buffered to #operatives</span>
        </span>
      ), { icon: '💬', style: { background: '#222', color: '#fff', fontSize: '11px' } });
    } catch (err) {
      toast.error('Could not post comment');
    }
  };

  const handleAddReaction = async (commentId, emoji) => {
    const updated = currentComments.map(c => {
      if (c.id === commentId) {
        const reactions = c.reactions || [];
        const next = reactions.includes(emoji) 
          ? reactions.filter(r => r !== emoji)
          : [...reactions, emoji];
        return { ...c, reactions: next };
      }
      return c;
    });
    try {
      await updateDeliverable(deliverable.id, { comments: updated }, user?.id);
    } catch (err) {
      console.error('Failed to update reaction:', err);
      toast.error('Failed to update reaction');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 font-sans">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={cn(
              "relative w-full max-w-5xl h-full max-h-[85vh] md:max-h-[75vh] rounded-[24px] shadow-premium-xl overflow-hidden flex flex-col md:flex-row border z-10",
              isDarkMode ? "bg-[#09090b] border-white/10" : "bg-white border-slate-200"
            )}
          >
            {/* Close Button - Integrated */}
            <button 
              onClick={onClose}
              className={cn(
                "absolute top-4 right-4 z-50 p-2 rounded-full transition-all border shadow-sm group active:scale-90",
                isDarkMode ? "bg-black/50 hover:bg-white/10 text-slate-400 hover:text-white border-white/10 backdrop-blur-md" : "bg-white/80 hover:bg-slate-100 text-slate-500 hover:text-slate-900 border-slate-200 backdrop-blur-md"
              )}
            >
              <X size={16} className="group-hover:rotate-90 transition-transform duration-300" />
            </button>

            <div className={cn(
              "flex-1 md:flex-[1.5] min-h-[40vh] md:min-h-0 flex items-center justify-center relative group overflow-hidden",
              isDarkMode ? "bg-[#050505]" : "bg-slate-50/50"
            )}>
               {/* Subtle Background Pattern */}
               <div className="absolute inset-0 overflow-hidden pointer-events-none fade-in">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_0%,transparent_70%)]" />
                 <div className={cn("absolute top-0 left-0 w-full h-full bg-[url('https://transparenttextures.com/patterns/grid-me.png')]", isDarkMode ? "opacity-[0.03]" : "opacity-[0.02]")} />
               </div>
               
               {/* Asset Stage */}
               <div className="relative z-10 w-full h-full flex items-center justify-center p-6 md:p-10">
                 {deliverable.creativeUrl ? (
                   hasImage ? (
                     <TransformWrapper
                       initialScale={1}
                       minScale={0.5}
                       maxScale={5}
                       centerOnInit={true}
                       wheel={{ step: 0.1 }}
                     >
                       {({ zoomIn, zoomOut, resetTransform }) => (
                         <div className="relative w-full h-full flex items-center justify-center flex-col">
                           <div className="absolute bottom-0 right-0 z-50 flex items-center gap-1 p-1 rounded-xl shadow-lg border backdrop-blur-md bg-white/10 dark:border-white/10 border-slate-200">
                             <button onClick={() => zoomIn()} className="p-2 hover:bg-white/20 rounded-lg text-slate-700 dark:text-white transition-colors" title="Zoom In"><ZoomIn size={16} /></button>
                             <div className="w-px h-4 bg-slate-300 dark:bg-white/20" />
                             <button onClick={() => zoomOut()} className="p-2 hover:bg-white/20 rounded-lg text-slate-700 dark:text-white transition-colors" title="Zoom Out"><ZoomOut size={16} /></button>
                             <div className="w-px h-4 bg-slate-300 dark:bg-white/20" />
                             <button onClick={() => resetTransform()} className="p-2 hover:bg-white/20 rounded-lg text-slate-700 dark:text-white transition-colors" title="Reset View"><RefreshCcw size={16} /></button>
                           </div>
                           
                           <motion.div
                             initial={{ opacity: 0, scale: 0.95 }}
                             animate={{ opacity: 1, scale: 1 }}
                             transition={{ delay: 0.1, duration: 0.4 }}
                             className="w-full h-full flex items-center justify-center cursor-move"
                           >
                             <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }} contentStyle={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                               <img 
                                 src={deliverable.creativeUrl} 
                                 alt={deliverable.title} 
                                 className={cn(
                                   "max-w-full max-h-full object-contain shadow-2xl rounded-lg p-1.5 transition-transform duration-500",
                                   isDarkMode ? "bg-white/5 border border-white/10" : "bg-white border border-slate-200"
                                 )} 
                               />
                             </TransformComponent>
                           </motion.div>
                         </div>
                       )}
                     </TransformWrapper>
                   ) : (
                     <div className="flex flex-col items-center gap-6">
                        <motion.div 
                          className={cn(
                            "w-24 h-24 rounded-2xl flex items-center justify-center border backdrop-blur-3xl relative",
                            isDarkMode ? "bg-indigo-500/10 border-indigo-500/20" : "bg-indigo-50 border-indigo-100"
                          )}
                        >
                          <FileText size={40} className={cn("opacity-80", isDarkMode ? "text-indigo-400" : "text-indigo-500")} />
                        </motion.div>
                        <span className={cn("text-xs font-semibold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Binary Object</span>
                     </div>
                   )
                 ) : (
                   <div className="flex flex-col items-center gap-5">
                      <BarChart3 size={32} className={cn("opacity-40", isDarkMode ? "text-slate-600" : "text-slate-400")} />
                      <span className={cn("text-xs font-semibold uppercase tracking-widest", isDarkMode ? "text-slate-600" : "text-slate-400")}>Offline</span>
                   </div>
                 )}
               </div>
               
               {/* Controls */}
               {deliverable.creativeUrl && !hasImage && (
                 <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30">
                    <motion.a 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      href={deliverable.creativeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={cn(
                        "px-5 py-2.5 rounded-full text-xs font-semibold transition-all flex items-center gap-2 shadow-lg",
                        isDarkMode ? "bg-white text-black hover:bg-slate-200" : "bg-slate-900 text-white hover:bg-slate-800"
                      )}
                    >
                      <ExternalLink size={16} /> Launch Resource
                    </motion.a>
                 </div>
               )}
            </div>

            {/* Right Column: Information Flow */}
            <div className={cn(
              "w-full md:w-[350px] flex flex-col overflow-hidden shrink-0 border-t md:border-t-0 md:border-l relative transition-colors",
              isDarkMode ? "bg-[#09090b] border-white/5" : "bg-white border-slate-100"
            )}>
              {/* State hook setup */}
              <>
                    <div className="px-6 pt-6 pb-2 shrink-0 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-black/20">
                      <div className="flex items-center justify-between mb-2">
                         <span className={cn("text-[8px] font-mono tracking-[0.2em] uppercase font-black px-2 py-0.5 rounded border", isDarkMode ? "bg-white/5 border-white/10 text-slate-500" : "bg-slate-100 border-slate-200 text-slate-400")}>Ref: {deliverable.id?.substring(0, 8)}</span>
                         <StatusPill status={deliverable.status} className="px-2.5 py-0.5 text-[9px] uppercase font-black" />
                      </div>

                      <div className="space-y-1">
                         <h2 className={cn("text-base font-black tracking-tight leading-tight uppercase font-display", isDarkMode ? "text-white" : "text-slate-900")}>{deliverable.title}</h2>
                      </div>

                      {/* Unified Tab Control (monday/asana/slack feel) */}
                      <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-xl mt-4">
                        {[
                          { id: 'brief', label: 'Briefing', icon: FileText },
                          { id: 'checklist', label: 'Asana Check', icon: CheckSquare },
                          { id: 'slack', label: 'Slack Feed', icon: MessageSquare }
                        ].map(t => {
                          const IconComp = t.icon;
                          const active = activeTab === t.id;
                          return (
                            <button
                              key={t.id}
                              onClick={() => setActiveTab(t.id)}
                              className={cn(
                                "flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                active 
                                  ? (isDarkMode ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/20" : "bg-white text-indigo-700 shadow-sm border border-slate-100")
                                  : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                              )}
                            >
                              <IconComp size={10} />
                              <span>{t.label.split(' ')[0]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Scrollable Flow Window */}
                    <div className="flex-1 overflow-y-auto scrollbar-hide px-6 py-6 pb-4 space-y-6">
                      {activeTab === 'brief' && (
                        <div className="space-y-5">
                          <div className={cn(
                            "flex items-center gap-3 p-3 rounded-xl border group transition-colors",
                            isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]" : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                          )}>
                             <div className={cn(
                               "w-10 h-10 rounded-lg flex items-center justify-center border transition-transform group-hover:scale-105 shadow-sm", 
                               channel?.bgColor || (isDarkMode ? 'bg-slate-800' : 'bg-slate-200'),
                               isDarkMode ? "border-white/10" : "border-black/5"
                             )}>
                                <BarChart3 size={18} className={channel ? 'text-indigo-500' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')} />
                             </div>
                             <div>
                                <p className={cn("text-[9px] font-black uppercase tracking-widest mb-0.5", isDarkMode ? "text-slate-500" : "text-slate-400")}>Channel Type</p>
                                <div className={cn("text-[13px] font-bold", isDarkMode ? "text-slate-200" : "text-slate-800")}>
                                   {channel?.label || deliverable.channel}
                                </div>
                             </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                             <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-100")}>
                                <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>Operational Target</p>
                                <div className={cn("text-[12px] font-bold", isDarkMode ? "text-white" : "text-slate-900")}>
                                   {formatDate(deliverable.dueDate, 'dd MMM yyyy')} 
                                </div>
                             </div>
                             <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-100")}>
                                <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>Critical Grade</p>
                                <div className={cn("text-[12px] font-bold capitalize flex items-center gap-1.5", isDarkMode ? "text-white" : "text-slate-900")}>
                                   {deliverable.priority || 'Medium'}
                                   <div className={cn(
                                     "w-1.5 h-1.5 rounded-full",
                                     deliverable.priority === 'urgent' ? 'bg-rose-500 animate-pulse' : 
                                     deliverable.priority === 'high' ? 'bg-amber-500' : 'bg-emerald-500'
                                   )} />
                                </div>
                             </div>
                          </div>

                          {(deliverable.creativeMetadata || deliverable.phase) && (
                            <div className="space-y-3">
                               <h4 className={cn("text-[9px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Operational Specs</h4>
                               <div className="grid grid-cols-2 gap-3">
                                  {deliverable.creativeMetadata?.width && (
                                    <div className={cn("col-span-2 p-3 border rounded-xl flex items-center justify-between shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                                       <div>
                                          <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>Dimensions Grid</p>
                                          <div className={cn("text-xs font-bold font-mono", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                             {deliverable.creativeMetadata.width} x {deliverable.creativeMetadata.height}
                                          </div>
                                       </div>
                                       <Maximize2 size={16} className={cn(isDarkMode ? "text-slate-600" : "text-slate-400")} />
                                    </div>
                                  )}
                                  {deliverable.creativeMetadata?.fileSize && (
                                    <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                                       <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>Payload weight</p>
                                       <div className={cn("text-xs font-bold font-mono", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                          {deliverable.creativeMetadata.fileSize}
                                       </div>
                                    </div>
                                  )}
                                  {deliverable.phase && (
                                    <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                                       <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>Assigned Block</p>
                                       <div className={cn("text-[11px] font-bold capitalize truncate", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                          {deliverable.phase.replace('_', ' ')}
                                       </div>
                                    </div>
                                  )}
                               </div>
                            </div>
                          )}

                          <div className="space-y-3">
                             <h4 className={cn("text-[9px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Creative Brief</h4>
                             <div className={cn("p-4 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                                <p className={cn("text-[12px] leading-relaxed", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                                   {deliverable.description || 'No detailed brief available.'}
                                </p>
                             </div>
                          </div>
                        </div>
                      )}

                      {/* Asana Milestone Checks Tab */}
                      {activeTab === 'checklist' && (
                        <div className="space-y-5">
                          <div className="flex items-center justify-between">
                            <h4 className={cn("text-[9px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Asana Operational Milestones</h4>
                            <span className="text-[10px] font-bold text-indigo-500">
                              {currentSubtasks.filter(s => s.completed).length} / {currentSubtasks.length} Completed
                            </span>
                          </div>

                          {/* Progress Meter bar */}
                          <div className={cn("w-full h-2 rounded-full overflow-hidden", isDarkMode ? "bg-white/5" : "bg-slate-100")}>
                            <div 
                              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 rounded-full" 
                              style={{ width: `${(currentSubtasks.filter(s => s.completed).length / (currentSubtasks.length || 1)) * 100}%` }}
                            />
                          </div>

                          {/* Items Checklist mapping */}
                          <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-hide pr-1">
                            {currentSubtasks.map((task) => (
                              <div 
                                key={task.id}
                                onClick={() => toggleSubtask(task.id)}
                                className={cn(
                                  "flex items-start gap-3 p-3 rounded-xl border cursor-pointer group transition-all duration-300",
                                  task.completed 
                                    ? (isDarkMode ? "bg-emerald-500/5 border-emerald-500/20 text-slate-400 line-through decoration-slate-600" : "bg-emerald-50/50 border-status-completed/20 text-slate-500 line-through")
                                    : (isDarkMode ? "bg-white/5 border-white/5 hover:border-white/10" : "bg-white border-slate-200 hover:border-slate-300")
                                )}
                              >
                                <div className={cn(
                                  "w-4 h-4 rounded mt-0.5 flex items-center justify-center border transition-all",
                                  task.completed 
                                    ? "bg-emerald-500 border-emerald-600 text-white" 
                                    : "border-slate-300 dark:border-white/20 hover:border-indigo-500 dark:hover:border-indigo-400 text-transparent"
                                )}>
                                  <Check size={10} strokeWidth={4} />
                                </div>
                                <span className="text-xs font-medium tracking-tight flex-1 select-none">
                                  {task.text}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Checklist additions form */}
                          <form onSubmit={handleAddSubtask} className="flex gap-2 relative mt-4">
                            <input 
                              type="text" 
                              placeholder="Inject new milestone..."
                              value={newSubtask}
                              onChange={(e) => setNewSubtask(e.target.value)}
                              className={cn(
                                "flex-1 pl-4 pr-10 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-1 transition-all",
                                isDarkMode 
                                  ? "bg-black/40 border-white/10 text-white focus:ring-indigo-500 focus:border-indigo-500" 
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-indigo-500 focus:border-indigo-500"
                              )}
                            />
                            <button 
                              type="submit"
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 hover:bg-slate-100 dark:hover:bg-white/10 p-1.5 rounded-lg text-indigo-500 hover:text-indigo-600 transition-colors"
                            >
                              <Plus size={16} strokeWidth={3} />
                            </button>
                          </form>
                        </div>
                      )}

                      {/* Slack Team Workspace Chat Tab */}
                      {activeTab === 'slack' && (
                        <div className="space-y-4 flex flex-col h-full min-h-[300px]">
                          <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-white/5">
                            <div className="flex items-center gap-1 text-[#36C5F0]">
                              <Hash size={13} strokeWidth={3} />
                              <span className={cn("text-[9px] font-black uppercase tracking-widest", isDarkMode ? "text-slate-300" : "text-slate-700")}>ops-verification-telemetry</span>
                            </div>
                            <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded leading-none">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> Slack Live
                            </span>
                          </div>

                          {/* Chat feed list */}
                          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-3.5 pr-1 max-h-52">
                            {currentComments.map((msg) => (
                              <div key={msg.id} className="group/msg flex gap-3 items-start select-text">
                                <div className={cn(
                                  "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 border uppercase shadow-sm select-none",
                                  isDarkMode ? "bg-white/10 border-white/10 text-white" : "bg-slate-900 text-white"
                                )}>
                                  {msg.senderInitials || 'OP'}
                                </div>
                                <div className="flex-1 space-y-1 text-left">
                                  <div className="flex items-baseline gap-1.5 leading-none">
                                    <span className={cn("text-[10px] font-black tracking-tight", isDarkMode ? "text-slate-200" : "text-slate-800")}>{msg.senderName}</span>
                                    <span className="text-[8px] font-medium text-slate-500 font-mono">
                                      {msg.timestamp ? formatDate(msg.timestamp, 'HH:mm') : 'Now'}
                                    </span>
                                  </div>
                                  <p className={cn("text-[11px] leading-relaxed tracking-tight break-words", isDarkMode ? "text-slate-400" : "text-slate-600")}>
                                    {msg.text}
                                  </p>

                                  {/* Message reactions */}
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {(msg.reactions || []).map((emoji, index) => (
                                      <button 
                                        key={index}
                                        onClick={() => handleAddReaction(msg.id, emoji)}
                                        className={cn(
                                          "px-1.5 py-0.5 rounded border text-[10px] flex items-center gap-1 transition-all active:scale-90 select-none",
                                          isDarkMode ? "bg-white/5 border-white/10 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-600"
                                        )}
                                      >
                                        <span>{emoji}</span>
                                      </button>
                                    ))}
                                    
                                    {/* Action floating reaction triggering */}
                                    <div className="opacity-0 group-hover/msg:opacity-100 flex items-center gap-1 transition-all ml-1.5">
                                      {['👍', '🔥', '🛡️'].map(e => (
                                        <button 
                                          key={e}
                                          onClick={() => handleAddReaction(msg.id, e)}
                                          className="text-[10px] hover:scale-125 hover:rotate-12 transition-transform active:scale-90 select-none"
                                        >
                                          {e}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Chat typing block */}
                          <form onSubmit={handleSendComment} className="flex gap-2 relative mt-2 shrink-0">
                            <input 
                              type="text" 
                              placeholder="Slack messaging feed..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              className={cn(
                                "flex-1 pl-4 pr-10 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-1 transition-all",
                                isDarkMode 
                                  ? "bg-black/60 border-white/10 text-white focus:ring-indigo-500" 
                                  : "bg-white border-slate-200 text-slate-900 focus:ring-indigo-500"
                              )}
                            />
                            <button 
                              type="submit"
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-indigo-500 text-white p-1.5 rounded-lg hover:bg-indigo-600 active:scale-95 transition-all shadow"
                            >
                              <Send size={11} strokeWidth={3} />
                            </button>
                          </form>
                        </div>
                      )}
                    </div>

                    <div className={cn("p-6 border-t flex gap-3 shrink-0", isDarkMode ? "border-white/5 bg-[#050505]/40" : "border-slate-100 bg-white")}>
                      <motion.button 
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          toast((t) => (
                            <span className="flex items-center gap-2">
                              <span className="text-emerald-500 font-black text-xs"># Channel Active</span>
                              <span className="text-slate-200">Manual relay triggered to slack channel #dev-ops</span>
                            </span>
                          ), { style: { background: '#222', color: '#fff', fontSize: '11px' } });
                        }}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 text-xs font-semibold h-11 rounded-xl border transition-all shadow-sm",
                          isDarkMode ? "text-slate-300 border-white/10 hover:bg-white/5" : "text-slate-700 border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        <Share2 size={16} /> Relay Node
                      </motion.button>
                      <motion.button 
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            const link = document.createElement('a');
                            link.href = deliverable.creativeUrl;
                            link.download = deliverable.creativeMetadata?.fileName || deliverable.title;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                        }}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 text-xs font-semibold h-11 rounded-xl shadow-sm transition-all",
                          isDarkMode ? "bg-white text-black hover:bg-slate-200 shadow-xl shadow-white/5" : "bg-slate-900 text-white hover:bg-slate-800"
                        )}
                      >
                        <Download size={16} /> Extract Payload
                      </motion.button>
                    </div>
                  </>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}