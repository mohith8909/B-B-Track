import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { genericDeliverableSchema } from '@/lib/validators';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { STATUSES, PRIORITIES } from '@/lib/constants';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { 
  Image as ImageIcon, Trash2, UploadCloud, ChevronRight, Target, Activity, Tag, Calendar, FileText, Check
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const DEFAULT_CHANNEL_SUGGESTIONS = [
  'Instagram', 'Facebook', 'Meta (Ads)', 'Google Search', 
  'YouTube', 'LinkedIn', 'Twitter (X)', 'TikTok',
  'Email Blast', 'WhatsApp', 'SMS', 'Newsletter',
  'Billboard', 'Newspaper', 'Magazine', 'Radio', 'TV Spot'
];

const staggerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.4,
      ease: [0.25, 0.4, 0.1, 1],
    },
  }),
};

export default function ManualDeliverableForm({ campaign, onSave, onCancel, initialData, deliverables: propDeliverables = [] }) {
  const { users } = useAuthStore();
  const { deliverables: globalDeliverables } = useDeliverableStore();
  
  const listForSuggestions = globalDeliverables.length > 0 ? globalDeliverables : propDeliverables;

  const dynamicChannels = useMemo(() => {
    const existing = listForSuggestions.map(d => d.channel).filter(Boolean);
    const combined = [...new Set([...DEFAULT_CHANNEL_SUGGESTIONS, ...existing])];
    return combined.sort();
  }, [listForSuggestions]);
  
  const [isDragging, setIsDragging] = useState(false);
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
  const watchChannel = watch('channel');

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

  const { uploadAsset, removeAssetFile } = useDeliverableStore();

  const handleFile = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large (>5MB). Please use a smaller asset or an external link.');
      return;
    }

    const toastId = toast.loading(`Uploading "${file.name}"...`);
    try {
      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const path = `deliverables/${campaign?.id || 'global'}/${fileName}`;
      
      const url = await uploadAsset(file, path);
      
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          const metadata = { 
            width: img.width, 
            height: img.height, 
            fileSize: formatFileSize(file.size), 
            fileName: file.name,
            storagePath: path,
            contentType: file.type
          };
          setValue('creativeUrl', url);
          setValue('creativeMetadata', metadata);
          toast.success(`Asset uploaded and linked`, { id: toastId });
        };
        img.src = url;
      } else {
        setValue('creativeUrl', url);
        setValue('creativeMetadata', { 
          fileSize: formatFileSize(file.size), 
          fileName: file.name,
          storagePath: path,
          contentType: file.type
        });
        toast.success(`File uploaded and linked`, { id: toastId });
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to process asset upload', { id: toastId });
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]); };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white rounded-3xl shadow-xl border border-slate-200/60 overflow-hidden flex flex-col w-full h-[75vh]"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full font-sans min-h-0">
        
        {/* Header */}
        <div className="flex-none px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
              {initialData ? 'Refine Asset' : 'New Asset'}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Campaign: <span className="font-medium text-slate-700">{campaign?.name || 'Globally Shared'}</span>
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white min-h-0">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Form Details */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Sec 1: Basic Info */}
              <motion.div custom={1} initial="hidden" animate="visible" variants={staggerVariants} className="space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                  <Tag size={14} className="text-slate-400" />
                  <h3 className="text-xs font-semibold text-slate-800">General Information</h3>
                </div>
                
                <div className="space-y-3">
                  <div>
                     <label className="block text-[11px] font-medium text-slate-700 mb-1">Asset Title</label>
                     <Input 
                       placeholder="e.g. Summer Sale Banner" 
                       className="h-10 bg-slate-50 border-slate-200 focus:bg-white text-sm transition-colors"
                       {...register('title')} 
                       error={errors.title} 
                     />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 mb-1">Assign To</label>
                      <Select 
                        className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-sm"
                        options={users.map(u => ({ label: u.fullName, value: u.id }))}
                        {...register('assignedTo')}
                        error={errors.assignedTo}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 mb-1">Priority</label>
                      <Select 
                        className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-sm"
                        options={Object.values(PRIORITIES).map(p => ({ label: p.charAt(0).toUpperCase() + p.slice(1), value: p }))}
                        {...register('priority')}
                        error={errors.priority}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Sec 2: Scheduling & Status */}
              <motion.div custom={2} initial="hidden" animate="visible" variants={staggerVariants} className="space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                  <Calendar size={14} className="text-slate-400" />
                  <h3 className="text-xs font-semibold text-slate-800">Timeline & Status</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                     <label className="block text-[11px] font-medium text-slate-700 mb-1">Start Date</label>
                     <Input type="date" className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-xs" {...register('startDate')} />
                  </div>
                  <div>
                     <label className="block text-[11px] font-medium text-slate-700 mb-1">Due Date</label>
                     <Input type="date" className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-xs" {...register('dueDate')} />
                  </div>
                  <div>
                     <label className="block text-[11px] font-medium text-slate-700 mb-1">Current Status</label>
                     <Select 
                       className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-xs"
                       options={Object.entries(STATUSES).map(([key, value]) => ({ label: value.replace(/_/g, ' '), value }))}
                       {...register('status')}
                     />
                  </div>
                </div>
              </motion.div>

              {/* Sec 3: Channel Context & Description */}
              <motion.div custom={3} initial="hidden" animate="visible" variants={staggerVariants} className="space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                  <Target size={14} className="text-slate-400" />
                  <h3 className="text-xs font-semibold text-slate-800">Distribution & Details</h3>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">Channel / Platform</label>
                    <Input 
                      placeholder="e.g. LinkedIn" 
                      className="h-10 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-sm"
                      {...register('channel')}
                      error={errors.channel}
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {dynamicChannels.slice(0, 8).map(name => (
                        <button 
                          key={name} type="button" onClick={() => setValue('channel', name)}
                          className={cn(
                            "px-2.5 py-1 text-[10px] font-medium rounded-full transition-all border",
                            watchChannel === name
                              ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                          )}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                     <label className="block text-[11px] font-medium text-slate-700 mb-1 flex items-center gap-2">
                        <FileText size={12} className="text-slate-400" />
                        Description & Brief
                     </label>
                     <Textarea 
                       rows={4}
                       placeholder="Provide specifics..."
                       className="w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors resize-y leading-relaxed text-xs"
                       {...register('description')}
                       error={errors.description}
                     />
                  </div>
                </div>
              </motion.div>

            </div>

            {/* Right Column: Asset Upload */}
            <div className="lg:col-span-4 h-full">
              <motion.div custom={4} initial="hidden" animate="visible" variants={staggerVariants} className="sticky top-0 space-y-3">
                 <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                  <ImageIcon size={14} className="text-slate-400" />
                  <h3 className="text-xs font-semibold text-slate-800">Media & Link</h3>
                </div>

                {watchCreativeUrl ? (
                  <div className="space-y-4">
                    <div className="relative group/asset rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden shadow-sm aspect-[4/3] flex items-center justify-center">
                      {(watchCreativeUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i) || watchCreativeUrl.startsWith('data:image')) ? (
                         <img src={watchCreativeUrl} alt="Asset layout" className="w-full h-full object-cover transition-transform duration-500 group-hover/asset:scale-105" />
                      ) : (
                         <div className="p-8 text-center text-slate-400 break-all w-full overflow-hidden text-sm">
                           {watchCreativeUrl}
                         </div>
                      )}
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/asset:opacity-100 transition-opacity duration-300 flex items-center justify-center pb-8 backdrop-blur-sm">
                         <button 
                           type="button" 
                           onClick={() => setConfirmDeleteCreative(true)}
                           className="bg-white text-rose-600 p-3 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all transform translate-y-4 group-hover/asset:translate-y-0"
                         >
                            <Trash2 size={20} />
                         </button>
                      </div>

                      {/* File Data bar */}
                      {watchCreativeMetadata && (
                        <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-200/50 p-3 flex justify-between text-xs font-medium text-slate-600">
                           <span className="truncate max-w-[60%]">{watchCreativeMetadata.fileName}</span>
                           <span>{watchCreativeMetadata.fileSize}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <button 
                      type="button"
                      onClick={() => document.getElementById('asset-upload').click()}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={cn(
                        "w-full aspect-[4/3] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4 transition-all group overflow-hidden bg-slate-50",
                        isDragging 
                          ? "border-indigo-400 bg-indigo-50/50 scale-[1.02]" 
                          : "border-slate-200 hover:border-indigo-300 hover:bg-slate-100/50"
                      )}
                    >
                      <div className="w-14 h-14 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform group-hover:text-indigo-500">
                        <UploadCloud size={24} />
                      </div>
                      <div className="text-center px-6">
                        <p className="text-sm font-semibold text-slate-700 mb-1">Click or drag to upload</p>
                        <p className="text-xs text-slate-500">JPG, PNG, GIF up to 400KB</p>
                      </div>
                      <input type="file" id="asset-upload" className="hidden" accept="image/*" onChange={(e) => handleFile(e.target.files[0])} />
                    </button>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                      <div className="relative flex justify-center text-xs"><span className="bg-white px-2 text-slate-500">or paste a URL link</span></div>
                    </div>

                    <Input 
                        placeholder="https://figma.com/file/..." 
                        className="h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors text-sm"
                        {...register('creativeUrl')}
                      />
                  </div>
                )}
              </motion.div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="flex-none px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between z-10 w-full">
           <button 
             type="button" 
             onClick={onCancel}
             className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors hover:bg-slate-200/50 active:scale-95"
           >
             Cancel
           </button>
           
           <button 
             type="submit" 
             disabled={isSubmitting}
             className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium shadow-sm hover:bg-indigo-700 hover:shadow transition-all disabled:opacity-50 flex items-center gap-2 active:scale-95"
           >
             {isSubmitting ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Asset')}
             {!isSubmitting && <Check size={14} />}
           </button>
        </div>
      </form>

      <ConfirmDialog 
        isOpen={confirmDeleteCreative}
        onClose={() => setConfirmDeleteCreative(false)}
        onConfirm={async () => {
          if (watchCreativeMetadata?.storagePath) {
            await removeAssetFile(watchCreativeMetadata.storagePath);
          }
          setValue('creativeUrl', '');
          setValue('creativeMetadata', null);
          setValue('creativeStatus', 'pending');
          setValue('approvalStatus', 'pending');
          setConfirmDeleteCreative(false);
          toast.success('Asset physically removed from storage');
        }}
        title="Remove Asset?"
        description="This will permanently delete the file from the cloud storage and clear the record."
        confirmText="Remove"
        variant="danger"
      />
    </motion.div>
  );
}

