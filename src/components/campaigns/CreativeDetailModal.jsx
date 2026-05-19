import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Calendar, FileText, BarChart3, Clock, Download, Share2, Info, Maximize2, ZoomIn, ZoomOut, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusPill } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CHANNEL_CONFIG } from '@/lib/constants';
import { formatDate } from '@/lib/dateUtils';
import { useUIStore } from '@/store/uiStore';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { useEffect } from 'react';

export function CreativeDetailModal({ isOpen, onClose, deliverable, campaign }) {
  const { isDarkMode } = useUIStore();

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
              "w-full md:w-[340px] flex flex-col overflow-hidden shrink-0 border-t md:border-t-0 md:border-l relative transition-colors",
              isDarkMode ? "bg-[#09090b] border-white/5" : "bg-white border-slate-100"
            )}>
               <div className="px-6 py-6 pb-4 shrink-0">
                  <div className="flex items-center justify-between mb-3">
                     <span className={cn("text-[10px] font-mono tracking-widest uppercase", isDarkMode ? "text-slate-500" : "text-slate-400")}>Ref: {deliverable.id?.substring(0, 8)}</span>
                     <StatusPill status={deliverable.status} className="px-2.5 py-0.5 text-[10px] uppercase font-semibold" />
                  </div>

                  <div className="space-y-1">
                     <h2 className={cn("text-xl font-semibold tracking-tight leading-tight", isDarkMode ? "text-white" : "text-slate-900")}>{deliverable.title}</h2>
                  </div>

                  <div className={cn(
                    "mt-5 flex items-center gap-3 p-3 rounded-xl border group transition-colors",
                    isDarkMode ? "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]" : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                  )}>
                     <div className={cn(
                       "w-10 h-10 rounded-lg flex items-center justify-center border transition-transform group-hover:scale-105 shadow-sm", 
                       channel?.bgColor || (isDarkMode ? 'bg-slate-800' : 'bg-slate-200'),
                       isDarkMode ? "border-white/10" : "border-black/5"
                     )}>
                        <BarChart3 size={18} className={channel ? 'text-white' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')} />
                     </div>
                     <div>
                        <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-0.5", isDarkMode ? "text-slate-500" : "text-slate-500")}>Channel</p>
                        <div className={cn("text-[13px] font-medium", isDarkMode ? "text-slate-200" : "text-slate-700")}>
                           {channel?.label || deliverable.channel}
                        </div>
                     </div>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto scrollbar-hide px-6 pb-6 space-y-6">
                  <div className="grid grid-cols-2 gap-3">
                     <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-100")}>
                        <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>Deadline</p>
                        <div className={cn("text-[13px] font-medium", isDarkMode ? "text-white" : "text-slate-900")}>
                           {formatDate(deliverable.dueDate, 'dd MMM yyyy')} 
                        </div>
                     </div>
                     <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-white/[0.02] border-white/5" : "bg-white border-slate-100")}>
                        <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-1", isDarkMode ? "text-slate-500" : "text-slate-400")}>Priority</p>
                        <div className={cn("text-[13px] font-medium capitalize flex items-center gap-1.5", isDarkMode ? "text-white" : "text-slate-900")}>
                           {deliverable.priority || 'Medium'}
                           <div className={cn(
                             "w-1.5 h-1.5 rounded-full",
                             deliverable.priority === 'urgent' ? 'bg-rose-500' : 
                             deliverable.priority === 'high' ? 'bg-amber-500' : 'bg-emerald-500'
                           )} />
                        </div>
                     </div>
                  </div>

                  {(deliverable.creativeMetadata || deliverable.phase) && (
                    <div className="space-y-3">
                       <h4 className={cn("text-[10px] font-semibold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Technical Specs</h4>
                       <div className="grid grid-cols-2 gap-3">
                          {deliverable.creativeMetadata?.width && (
                            <div className={cn("col-span-2 p-3 border rounded-xl flex items-center justify-between shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                               <div>
                                  <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>Dimensions</p>
                                  <div className={cn("text-xs font-semibold font-mono", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                     {deliverable.creativeMetadata.width} x {deliverable.creativeMetadata.height}
                                  </div>
                               </div>
                               <Maximize2 size={16} className={cn(isDarkMode ? "text-slate-600" : "text-slate-400")} />
                            </div>
                          )}
                          {deliverable.creativeMetadata?.fileSize && (
                            <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                               <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>File Size</p>
                               <div className={cn("text-xs font-semibold font-mono", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                  {deliverable.creativeMetadata.fileSize}
                               </div>
                            </div>
                          )}
                          {deliverable.phase && (
                            <div className={cn("p-3 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                               <p className={cn("text-[10px] font-semibold uppercase tracking-widest mb-1", isDarkMode ? "text-indigo-400/80" : "text-indigo-600/80")}>Phase</p>
                               <div className={cn("text-[11px] font-medium capitalize truncate", isDarkMode ? "text-slate-300" : "text-slate-700")}>
                                  {deliverable.phase.replace('_', ' ')}
                               </div>
                            </div>
                          )}
                       </div>
                    </div>
                  )}

                  <div className="space-y-3">
                     <h4 className={cn("text-[10px] font-semibold uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Details & Brief</h4>
                     <div className={cn("p-4 border rounded-xl shadow-sm", isDarkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200")}>
                        <p className={cn("text-[13px] leading-relaxed", isDarkMode ? "text-slate-300" : "text-slate-600")}>
                           {deliverable.description || 'No detailed brief available.'}
                        </p>
                     </div>
                  </div>
               </div>

               <div className={cn("p-6 border-t flex gap-3 shrink-0", isDarkMode ? "border-white/5 bg-slate-950/50" : "border-slate-100 bg-white")}>
                  <motion.button 
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 text-xs font-semibold h-11 rounded-xl border transition-all shadow-sm",
                      isDarkMode ? "text-slate-300 border-white/10 hover:bg-white/5" : "text-slate-700 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <Share2 size={16} /> Relay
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
                      "flex-1 flex items-center justify-center gap-2 text-xs font-semibold h-11 rounded-xl shadow-sm transition-colors",
                      isDarkMode ? "bg-white text-black hover:bg-slate-200" : "bg-slate-900 text-white hover:bg-slate-800"
                    )}
                  >
                    <Download size={16} /> Extract File
                  </motion.button>
               </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}