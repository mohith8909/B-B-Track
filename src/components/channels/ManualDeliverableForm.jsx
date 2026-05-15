import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { genericDeliverableSchema } from '@/lib/validators';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { STATUSES, STATUS_CONFIG, PRIORITIES, PRIORITY_CONFIG } from '@/lib/constants';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { 
  Image as ImageIcon, Trash2, FileSearch, ExternalLink, 
  UploadCloud, Plus, MessageSquare, CheckCircle2, AlertCircle,
  Clock, CheckSquare, Zap, AlertTriangle, ChevronRight, User, ShieldCheck,
  Target, Activity, Layers, Tag
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

// Common channel suggestions plus dynamic ones from existing data
const DEFAULT_CHANNEL_SUGGESTIONS = [
  'Instagram', 'Facebook', 'Meta (Ads)', 'Google Search', 
  'YouTube', 'LinkedIn', 'Twitter (X)', 'TikTok',
  'Email Blast', 'WhatsApp', 'SMS', 'Newsletter',
  'Billboard', 'Newspaper', 'Magazine', 'Radio', 'TV Spot'
];

export default function ManualDeliverableForm({ campaign, onSave, onCancel, initialData, deliverables: propDeliverables = [] }) {
  const { users } = useAuthStore();
  const { deliverables: globalDeliverables } = useDeliverableStore();
  
  // Use global deliverables for suggestions if available
  const listForSuggestions = globalDeliverables.length > 0 ? globalDeliverables : propDeliverables;

  // Dynamic channel collection
  const dynamicChannels = useMemo(() => {
    const existing = listForSuggestions.map(d => d.channel).filter(Boolean);
    const combined = [...new Set([...DEFAULT_CHANNEL_SUGGESTIONS, ...existing])];
    return combined.sort();
  }, [listForSuggestions]);

  // Filter out the current deliverable from potential parents to avoid circular dependencies
  const potentialParents = propDeliverables.filter(d => d.id !== initialData?.id);
  
  const [isDragging, setIsDragging] = useState(false);
  const [showApprovalPrompt, setShowApprovalPrompt] = useState(false);
  const [confirmDeleteCreative, setConfirmDeleteCreative] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(genericDeliverableSchema),
    defaultValues: initialData || {
      title: '',
      channel: '',
      assignedTo: '',
      startDate: campaign?.startDate || new Date().toISOString().split('T')[0],
      dueDate: campaign?.endDate || '',
      status: STATUSES.NOT_STARTED,
      description: '',
      parentId: '',
      approvalStatus: 'pending',
      creativeStatus: 'pending',
      creativeUrl: '',
      creativeMetadata: null,
      phase: 'selected_period',
      priority: PRIORITIES.MEDIUM
    }
  });

  const watchCreativeUrl = watch('creativeUrl');
  const watchCreativeMetadata = watch('creativeMetadata');
  const watchPhase = watch('phase');
  const watchChannel = watch('channel');
  const watchPriority = watch('priority');

  const onSubmit = (data) => {
    onSave(data);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFile = (file) => {
    if (!file) return;
    if (file.size > 400 * 1024) {
      toast.error('File too large for database storage (>400KB). Please use an external URL (Google Drive, Figma, etc) for high-quality assets.', {
        duration: 5000,
        style: { maxWidth: '400px' }
      });
      return;
    }
    const reader = new FileReader();
    reader.onloadstart = () => toast.loading('Processing file...', { id: 'upload-loading' });
    reader.onloadend = () => {
      const result = reader.result;
      
      // If image, get dimensions
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          const metadata = {
            width: img.width,
            height: img.height,
            fileSize: formatFileSize(file.size),
            fileName: file.name
          };
          setValue('creativeUrl', result);
          setValue('creativeMetadata', metadata);
          setShowApprovalPrompt(true);
          toast.success(`Success: "${file.name}" uploaded (${img.width}x${img.height}).`, { id: 'upload-loading' });
        };
        img.src = result;
      } else {
        setValue('creativeUrl', result);
        setValue('creativeMetadata', {
          fileSize: formatFileSize(file.size),
          fileName: file.name
        });
        setShowApprovalPrompt(true);
        toast.success(`Success: "${file.name}" uploaded.`, { id: 'upload-loading' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="bg-white rounded-[3.5rem] shadow-[0_64px_128px_-24px_rgba(0,0,0,0.12)] border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-slate-900 via-indigo-500 to-slate-900 bg-[length:200%_auto] animate-gradient" />
      
      <form onSubmit={handleSubmit(onSubmit)} className="font-sans">
        {/* EXECUTIVE HEADER */}
        <div className="px-14 py-12 border-b border-slate-50 flex flex-col md:flex-row md:items-end justify-between gap-10 bg-white">
           <div className="space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-950 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-slate-950/20">
                  <Layers size={26} strokeWidth={2.5} />
                </div>
                <div>
                   <span className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.5em] block leading-none mb-1.5">Asset Protocol v4</span>
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block italic opacity-70">Production Level Synchronization</span>
                </div>
             </div>
             <h2 className="text-5xl font-black text-slate-950 tracking-tighter uppercase leading-[0.8]">
               {initialData ? 'Refine_Asset' : 'New_Production'}
             </h2>
           </div>
           
           <div className="flex items-center gap-10">
              <div className="flex flex-col text-right">
                 <p className="text-[10px] font-black text-slate-950 uppercase tracking-[0.3em] leading-none mb-2">Campaign Subsystem</p>
                 <p className="text-[13px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-[300px]">
                    {campaign?.name || 'GLOBAL_ROOT'}
                 </p>
              </div>
              <div className="w-px h-12 bg-slate-100" />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[75vh] overflow-hidden">
          {/* PRIMARY INPUT REGION (7 cols) */}
          <div className="lg:col-span-7 p-14 space-y-16 overflow-y-auto scrollbar-hide no-scrollbar border-r border-slate-50 bg-white">
            
            {/* Group 1: Core Parameters */}
            <div className="space-y-12">
              <div className="flex items-center gap-5">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                  <Tag size={18} strokeWidth={2.5} />
                </div>
                <h4 className="text-[12px] font-black text-slate-950 uppercase tracking-[0.5em]">01 // Asset Parameters</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="md:col-span-2 space-y-4">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] ml-1">Asset Identity*</label>
                  <Input 
                    placeholder="ENTER ASSET IDENTIFIER..." 
                    className="h-16 text-xl font-black bg-slate-50/30 border-slate-100 rounded-[1.5rem] px-8 focus:bg-white focus:border-indigo-600 focus:ring-8 focus:ring-indigo-600/5 transition-all uppercase tracking-tighter shadow-sm"
                    {...register('title')} 
                    error={errors.title} 
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] ml-1">Assigned Executive</label>
                  <Select 
                    className="h-16 font-black bg-slate-50/30 border-slate-100 rounded-[1.5rem] px-8 text-[11px] uppercase tracking-widest focus:bg-white focus:ring-8 focus:ring-indigo-600/5 transition-all"
                    options={users.map(u => ({ label: u.fullName.toUpperCase(), value: u.id }))}
                    {...register('assignedTo')}
                    error={errors.assignedTo}
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] ml-1">Priority Class</label>
                  <Select 
                    className={cn(
                      "h-16 font-black bg-slate-50/30 border-slate-100 rounded-[1.5rem] px-8 text-[11px] uppercase tracking-widest focus:bg-white focus:ring-8 focus:ring-indigo-600/5 transition-all",
                      watchPriority === 'urgent' && "text-rose-600 bg-rose-50/20 border-rose-100",
                      watchPriority === 'high' && "text-amber-600 bg-amber-50/20 border-amber-100"
                    )}
                    options={Object.values(PRIORITIES).map(p => ({ label: `CLASS: ${p.toUpperCase()}`, value: p }))}
                    {...register('priority')}
                    error={errors.priority}
                  />
                </div>
              </div>
            </div>

            {/* Group 2: Channel Ecosystem */}
            <div className="space-y-12">
              <div className="flex items-center gap-5">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                  <Target size={18} strokeWidth={2.5} />
                </div>
                <h4 className="text-[12px] font-black text-slate-950 uppercase tracking-[0.5em]">02 // Distribution Ecosystem</h4>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] ml-1">Target Channel*</label>
                  <div className="relative group/path">
                    <Input 
                      placeholder="Specify channel destination..." 
                      className="h-16 font-black bg-slate-50/30 border-slate-100 rounded-[1.5rem] px-8 text-[11px] uppercase tracking-[0.1em] focus:bg-white focus:border-indigo-600 focus:ring-8 focus:ring-indigo-600/5 transition-all pr-12"
                      {...register('channel')}
                      error={errors.channel}
                    />
                    <ChevronRight size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200 group-focus-within/path:text-indigo-600 transition-colors" />
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {dynamicChannels.slice(0, 10).map(name => (
                    <button 
                      key={name}
                      type="button"
                      onClick={() => setValue('channel', name)}
                      className={cn(
                        "px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm",
                        watchChannel === name
                          ? "bg-slate-950 text-white border-slate-950 shadow-2xl scale-110 relative z-10"
                          : "bg-white text-slate-400 border-slate-100 hover:border-slate-300 hover:text-slate-950 hover:bg-slate-50"
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Group 3: Strategic Directive */}
            <div className="space-y-12">
              <div className="flex items-center gap-5">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                  <Activity size={18} strokeWidth={2.5} />
                </div>
                <h4 className="text-[12px] font-black text-slate-950 uppercase tracking-[0.5em]">03 // Execution Mandate</h4>
              </div>

              <Textarea 
                rows={6}
                placeholder="DEFINE OPERATIONAL BRIEFING DATA AND STRATEGIC REQUIREMENTS..."
                className="w-full bg-slate-50/20 border border-slate-100 rounded-[2.5rem] p-10 text-sm font-medium text-slate-700 placeholder:text-slate-200 focus:bg-white focus:border-indigo-600 focus:ring-[12px] focus:ring-indigo-600/5 transition-all leading-relaxed shadow-sm min-h-[180px]"
                {...register('description')}
                error={errors.description}
              />
            </div>
          </div>

          {/* SECONDARY DATA HUD (5 cols) */}
          <div className="lg:col-span-5 bg-slate-50/30 p-14 space-y-14 overflow-y-auto scrollbar-hide no-scrollbar">
            
            {/* Data: Chronology */}
            <div className="space-y-10 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)]">
               <div className="flex items-center gap-5">
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                     <Clock size={18} strokeWidth={2.5} />
                  </div>
                  <h4 className="text-[12px] font-black text-slate-950 uppercase tracking-[0.4em]">Chronology</h4>
               </div>

               <div className="space-y-6">
                  <div className="space-y-3">
                     <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] ml-1">Launch</label>
                     <Input type="date" className="h-14 bg-slate-50/50 border-none px-6 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-inner focus:shadow-none transition-all" {...register('startDate')} />
                  </div>
                  <div className="space-y-3">
                     <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] ml-1">Deadline</label>
                     <Input type="date" className="h-14 bg-slate-50/50 border-none px-6 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-inner focus:shadow-none transition-all" {...register('dueDate')} />
                  </div>
               </div>

               <div className="space-y-4 pt-8 border-t border-slate-50">
                  <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] ml-1">Current State</label>
                  <Select 
                    className="h-14 bg-slate-950 text-white border-none px-6 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl"
                    options={Object.entries(STATUSES).map(([key, value]) => ({ 
                      label: value.replace(/_/g, ' ').toUpperCase(), 
                      value 
                    }))}
                    {...register('status')}
                  />
               </div>
            </div>

            {/* Data: Visual Hub */}
            <div className="space-y-10">
              <div className="flex items-center gap-5 px-4">
                <div className="w-10 h-10 rounded-2xl bg-white shadow-xl border border-slate-100 flex items-center justify-center text-slate-400">
                  <ImageIcon size={18} strokeWidth={2.5} />
                </div>
                <h4 className="text-[12px] font-black text-slate-950 uppercase tracking-[0.5em]">Visual Core</h4>
              </div>

              {watchCreativeUrl ? (
                <div className="space-y-8">
                  <div className="relative group/asset aspect-[3/4.5] rounded-[3.5rem] border-[6px] border-white shadow-[0_48px_96px_-24px_rgba(0,0,0,0.18)] bg-slate-50 overflow-hidden relative">
                    { (watchCreativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || watchCreativeUrl.startsWith('data:image')) ? (
                       <img src={watchCreativeUrl} alt="Asset" className="w-full h-full object-cover transition-transform duration-1000 group-hover/asset:scale-110" />
                    ) : (
                       <div className="w-full h-full flex flex-col items-center justify-center gap-6 bg-slate-900 text-white/20">
                          <ShieldCheck size={56} strokeWidth={1} />
                          <span className="text-[10px] font-black tracking-[0.6em] uppercase">Secured_Volume</span>
                       </div>
                    )}
                    
                    <div className="absolute inset-0 bg-slate-950/85 opacity-0 group-hover/asset:opacity-100 transition-all duration-700 flex flex-col items-center justify-center gap-8 backdrop-blur-xl">
                       <button 
                         type="button" 
                         onClick={() => setConfirmDeleteCreative(true)}
                         className="w-24 h-24 rounded-[3rem] bg-rose-500 text-white flex items-center justify-center shadow-[0_20px_40px_rgba(244,63,94,0.3)] transform translate-y-12 group-hover/asset:translate-y-0 transition-all duration-700 hover:scale-105 active:scale-90"
                       >
                          <Trash2 size={40} />
                       </button>
                       <div className="text-center">
                          <p className="text-[12px] font-black text-white uppercase tracking-[0.5em]">Release Asset</p>
                          <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.3em] mt-2 italic">Flush from operational cache</p>
                       </div>
                    </div>

                    {watchCreativeMetadata && (
                      <div className="absolute bottom-8 left-8 right-8 p-6 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 flex justify-between items-center text-white">
                         <div className="space-y-1.5">
                            <p className="text-[8px] font-black text-white/30 uppercase tracking-[0.4em]">Dimensions</p>
                            <p className="text-[12px] font-black tabular-nums tracking-widest">{watchCreativeMetadata.width}×{watchCreativeMetadata.height}</p>
                         </div>
                         <div className="w-px h-10 bg-white/5" />
                         <div className="text-right space-y-1.5">
                            <p className="text-[8px] font-black text-white/30 uppercase tracking-[0.4em]">Capacity</p>
                            <p className="text-[12px] font-black tabular-nums tracking-widest">{watchCreativeMetadata.fileSize}</p>
                         </div>
                      </div>
                    )}
                  </div>

                  <div className="px-2">
                       <Input 
                         placeholder="OR BIND EXTERNAL ASSET NODE URL..." 
                         className="h-16 bg-white border-slate-100 rounded-[1.5rem] px-8 text-[10px] font-black text-slate-950 placeholder:text-slate-100 uppercase tracking-[0.4em] focus:border-indigo-600 transition-all shadow-sm"
                         {...register('creativeUrl')}
                       />
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <button 
                    type="button"
                    onClick={() => document.getElementById('asset-upload').click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                      "w-full aspect-[3/4.5] border-2 border-dashed rounded-[4rem] flex flex-col items-center justify-center gap-10 transition-all group overflow-hidden relative",
                      isDragging 
                        ? "border-emerald-400 bg-emerald-50/50 scale-[1.03] shadow-2xl" 
                        : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/30 hover:shadow-[0_48px_96px_-24px_rgba(0,0,0,0.12)] shadow-sm"
                    )}
                  >
                    <div className="w-28 h-28 rounded-[3.5rem] bg-slate-950 shadow-3xl flex items-center justify-center text-white group-hover:scale-110 group-hover:-rotate-3 transition-all duration-700">
                      <UploadCloud size={40} strokeWidth={2.5} />
                    </div>
                    <div className="text-center px-14">
                      <p className="text-[14px] font-black text-slate-950 uppercase tracking-[0.5em] mb-4 italic">{isDragging ? 'RELEASE_TO_SCAN' : 'INGEST_ASSET'}</p>
                      <div className="flex items-center justify-center gap-3">
                         <div className="w-12 h-px bg-slate-100" />
                         <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em] leading-relaxed">SYSTEM_VERIFIED</p>
                         <div className="w-12 h-px bg-slate-100" />
                      </div>
                    </div>
                    <input type="file" id="asset-upload" className="hidden" accept="image/*" onChange={(e) => handleFile(e.target.files[0])} />
                  </button>
                  
                  <div className="px-2">
                       <Input 
                         placeholder="OR BIND EXTERNAL ASSET NODE URL..." 
                         className="h-16 bg-white border-slate-100 rounded-[1.5rem] px-8 text-[10px] font-black text-slate-950 placeholder:text-slate-100 uppercase tracking-[0.4em] focus:border-indigo-600 transition-all shadow-sm"
                         {...register('creativeUrl')}
                       />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DECISION FOOTER */}
        <div className="px-14 py-12 border-t border-slate-50 flex items-center justify-between bg-white relative z-10">
           <button 
             type="button" 
             onClick={onCancel}
             className="px-12 py-6 rounded-3xl text-[12px] font-black uppercase tracking-[0.5em] text-slate-400 hover:text-slate-950 transition-all hover:bg-slate-50 active:scale-95"
           >
             EXIT_DIRECTIVE
           </button>
           
           <button 
             type="submit" 
             disabled={isSubmitting}
             className="px-20 py-7 bg-slate-950 text-white rounded-[3rem] text-[12px] font-black uppercase tracking-[0.6em] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] hover:bg-black transition-all disabled:opacity-50 flex items-center gap-8 active:scale-95 group relative overflow-hidden"
           >
             <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/30 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
             <span className="relative z-10 flex items-center gap-8">
               {isSubmitting ? 'SYNC_IN_PROGRESS...' : (initialData ? 'REMAP_ASSET' : 'AUTHORIZE_COMMIT')}
               {!isSubmitting && <ChevronRight size={22} strokeWidth={3} className="group-hover:translate-x-2 transition-transform" />}
             </span>
           </button>
        </div>
      </form>


      <ConfirmDialog 
        isOpen={confirmDeleteCreative}
        onClose={() => setConfirmDeleteCreative(false)}
        onConfirm={() => {
          setValue('creativeUrl', '');
          setValue('creativeMetadata', null);
          setValue('creativeStatus', 'pending');
          setValue('approvalStatus', 'pending');
          setConfirmDeleteCreative(false);
          toast.success('Registry detached');
        }}
        title="Detach Asset Node?"
        description="This will permanently disconnect the current asset pointer from the operational node. Ingesting new raw data will be required for restoration."
        confirmText="Confirm Detachment"
        variant="danger"
      />
    </div>
  );
}

