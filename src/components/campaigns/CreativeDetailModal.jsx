import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Calendar, FileText, BarChart3, Clock, Download, Share2, Info, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusPill } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CHANNEL_CONFIG } from '@/lib/constants';
import { formatDate } from '@/lib/dateUtils';

export function CreativeDetailModal({ isOpen, onClose, deliverable, campaign }) {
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="relative w-full max-w-6xl h-full max-h-[85vh] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row"
          >
            {/* Close Button - Floating */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 z-50 p-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white md:text-slate-400 md:bg-slate-50 md:hover:bg-slate-100 transition-all shadow-xl"
            >
              <X size={20} />
            </button>

            {/* Left Column: The Asset */}
            <div className="flex-1 bg-slate-900 flex items-center justify-center relative group min-h-[300px] md:min-h-0 overflow-hidden">
               {deliverable.creativeUrl ? (
                 hasImage ? (
                   <img 
                     src={deliverable.creativeUrl} 
                     alt={deliverable.title} 
                     className="max-w-full max-h-full object-contain shadow-2xl transition-transform duration-700" 
                   />
                 ) : (
                   <div className="flex flex-col items-center gap-6 text-white/40">
                      <div className="w-24 h-24 rounded-[2rem] bg-white/5 flex items-center justify-center border border-white/10 backdrop-blur-sm">
                        <FileText size={48} className="text-white" />
                      </div>
                      <div className="text-center space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] block">Production Document</span>
                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest max-w-[200px]">This asset is a non-visual production file</p>
                      </div>
                   </div>
                 )
               ) : (
                 <div className="flex flex-col items-center gap-4 text-slate-700">
                    <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center border border-white/5">
                      <BarChart3 size={32} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">No Visual Asset Uploaded</span>
                 </div>
               )}
               
               {/* Image Actions Overlay */}
               {deliverable.creativeUrl && (
                 <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <a 
                      href={deliverable.creativeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-white/20 backdrop-blur-xl border border-white/20 rounded-xl text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white hover:text-slate-900 transition-all shadow-2xl"
                    >
                      {hasImage ? <Maximize2 size={14} /> : <ExternalLink size={14} />} 
                      {hasImage ? 'Full View' : 'Open Link'}
                    </a>
                    <button className="px-4 py-2 bg-white/20 backdrop-blur-xl border border-white/20 rounded-xl text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white hover:text-slate-900 transition-all shadow-2xl">
                      <Download size={14} /> Download
                    </button>
                 </div>
               )}
            </div>

            {/* Right Column: Metadata & Details */}
            <div className="w-full md:w-[400px] bg-white flex flex-col h-full border-l border-slate-100">
               <div className="p-8 space-y-8 flex-1 overflow-y-auto scrollbar-hide">
                  {/* Header Info */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-2">
                        <StatusPill status={deliverable.status} />
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">•</span>
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
                           <Calendar size={12} className="text-slate-400" />
                           <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">{formatDate(deliverable.dueDate, 'dd MMM yyyy')}</span>
                        </div>
                     </div>
                     <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight uppercase font-display">{deliverable.title}</h2>
                     <div className="flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg", channel?.bgColor || 'bg-slate-100')}>
                           <BarChart3 size={20} className={channel ? 'text-white' : 'text-slate-300'} />
                        </div>
                        <div>
                           <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Execution Channel</div>
                           <div className="text-sm font-bold text-slate-800">{channel?.label || deliverable.channel}</div>
                        </div>
                     </div>
                  </div>

                  {/* Asset Specs */}
                  {(deliverable.creativeMetadata || deliverable.phase) && (
                    <div className="p-6 bg-slate-50/50 rounded-[1.5rem] border border-slate-100 space-y-5">
                       <div className="flex items-center gap-2 mb-1">
                          <Info size={14} className="text-slate-400" />
                          <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Asset Specifications</h4>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                          {deliverable.creativeMetadata?.width && (
                            <div>
                               <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Dimensions</div>
                               <div className="text-[11px] font-bold text-slate-700">{deliverable.creativeMetadata.width} × {deliverable.creativeMetadata.height} px</div>
                            </div>
                          )}
                          {deliverable.creativeMetadata?.fileSize && (
                            <div>
                               <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">File Size</div>
                               <div className="text-[11px] font-bold text-slate-700">{deliverable.creativeMetadata.fileSize}</div>
                            </div>
                          )}
                          {deliverable.phase && (
                            <div className="col-span-2">
                               <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Campaign Phase</div>
                               <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                  <div className={cn("w-2 h-2 rounded-full", deliverable.phase === 'pre_promotion' ? 'bg-amber-400' : 'bg-purple-400')} />
                                  {deliverable.phase.split('_').join(' ')}
                               </div>
                            </div>
                          )}
                       </div>
                    </div>
                  )}

                  {/* Description / Feedback */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-2">
                        <FileText size={14} className="text-slate-400" />
                        <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Creative Brief</h4>
                     </div>
                     <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-loose bg-slate-50/30 p-4 rounded-xl border border-slate-100/50">
                        {deliverable.description || 'No detailed brief attached to this production asset.'}
                     </p>
                  </div>

                  {/* History / Context */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Asset Context</h4>
                     </div>
                     <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100/50">
                        <BarChart3 size={16} className="text-emerald-500" />
                        <div>
                           <div className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest mb-0.5">Parent Campaign</div>
                           <div className="text-[10px] font-black text-emerald-900 uppercase tracking-wider line-clamp-1">{campaign?.title}</div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Footer Actions */}
               <div className="p-8 border-t border-slate-100 grid grid-cols-2 gap-4 bg-slate-50/10">
                  <Button variant="secondary" className="w-full gap-2 text-[10px] font-black uppercase tracking-[0.2em] h-12 rounded-xl">
                    <Share2 size={16} /> Share
                  </Button>
                  <Button className="w-full gap-2 text-[10px] font-black uppercase tracking-[0.2em] h-12 rounded-xl">
                    <Download size={16} /> Asset
                  </Button>
               </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
