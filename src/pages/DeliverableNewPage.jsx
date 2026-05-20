import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Calendar, Clock, Link as LinkIcon, 
  MapPin, Video, FileText, Image, Globe, Check,
  ChevronRight, Users, Layout, Zap
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import { CHANNEL_CONFIG, PRIORITY_CONFIG } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function DeliverableNewPage() {
  const navigate = useNavigate();
  const { user, users } = useAuthStore();
  const { campaigns } = useCampaignStore();
  const { addDeliverable } = useDeliverableStore();
  const { isDarkMode } = useUIStore();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    campaignId: '',
    channel: 'linkedin',
    priority: 'medium',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    assignedTo: user?.id || '',
    stage: 'planning', // new custom field
    estimatedHours: 4,
    tags: []
  });

  const [tagInput, setTagInput] = useState('');

  const handleNext = () => setStep(prev => Math.min(prev + 1, 3));
  const handlePrev = () => setStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!formData.title) return toast.error('Please add a title at minimum.');
    
    try {
      await addDeliverable(formData, user?.id);
      toast.success('Successfully provisioned new operational node!');
      navigate('/calendar');
    } catch (err) {
      toast.error('Failed to provision node.');
    }
  };

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const StepIndicators = () => (
    <div className="flex items-center gap-2 mb-12">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center gap-2">
          <div className={cn(
            "flex items-center justify-center w-8 h-8 rounded-full border-2 text-xs font-black transition-all",
            step === i 
              ? (isDarkMode ? "border-indigo-500 bg-indigo-500/20 text-indigo-300" : "border-slate-900 bg-slate-900 text-white")
              : step > i 
                ? (isDarkMode ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" : "border-slate-200 bg-emerald-50 text-emerald-600")
                : (isDarkMode ? "border-white/10 text-slate-600" : "border-slate-200 text-slate-400")
          )}>
            {step > i ? <Check size={14} strokeWidth={3} /> : i}
          </div>
          {i < 3 && <div className={cn("w-12 h-px", isDarkMode ? "bg-white/10" : "bg-slate-200")} />}
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("min-h-screen font-sans selection:bg-indigo-500/30 pb-20", isDarkMode ? "bg-[#09090b] text-slate-300" : "bg-[#fafafa]")}>
      <header className={cn("sticky top-0 z-40 backdrop-blur-xl border-b", isDarkMode ? "bg-[#09090b]/80 border-white/5" : "bg-white/80 border-slate-200")}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)}
            className={cn("flex items-center gap-2 text-[11px] font-black uppercase tracking-widest transition-colors", isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900")}
          >
            <ArrowLeft size={16} strokeWidth={2.5} /> Cancel Setup
          </button>
          <div className="flex gap-4">
             {step > 1 && (
               <button onClick={handlePrev} className={cn("px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors", isDarkMode ? "bg-white/5 text-slate-300 hover:bg-white/10" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>
                 Previous
               </button>
             )}
             {step < 3 ? (
               <button onClick={handleNext} className={cn("px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg active:scale-95", isDarkMode ? "bg-indigo-500 text-white shadow-indigo-500/20" : "bg-slate-900 text-white shadow-slate-900/10")}>
                 Next Step
               </button>
             ) : (
               <button onClick={handleSubmit} className={cn("px-6 py-2 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg active:scale-95", isDarkMode ? "bg-emerald-500 text-white shadow-emerald-500/20 hover:scale-105" : "bg-emerald-600 text-white shadow-emerald-600/20 hover:scale-105")}>
                 Initialize Node
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className={cn("text-4xl sm:text-5xl font-black tracking-tighter italic font-display uppercase mb-4", isDarkMode ? "text-white" : "text-slate-900")}>Launch Node</h1>
          <p className={cn("text-sm font-medium", isDarkMode ? "text-slate-400" : "text-slate-500")}>Configure the attributes for the new operations node.</p>
        </motion.div>

        <StepIndicators />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              <div className="space-y-4">
                <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Node Identity (Title)</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Q3 Brand Campaign Launch"
                  className={cn(
                    "w-full px-6 py-5 rounded-2xl text-2xl font-black tracking-tight placeholder:italic focus:outline-none focus:ring-4 transition-all shadow-sm border",
                    isDarkMode ? "bg-white/5 border-white/10 text-white placeholder:text-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-300 focus:border-indigo-400 focus:ring-indigo-500/10"
                  )}
                  autoFocus
                />
              </div>

              <div className="space-y-4">
                <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Briefing & Objectives</label>
                <textarea 
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide context, goals, and strategic insights..."
                  rows={4}
                  className={cn(
                    "w-full px-6 py-5 rounded-2xl text-base font-medium focus:outline-none focus:ring-4 transition-all shadow-sm border resize-none",
                    isDarkMode ? "bg-white/5 border-white/10 text-slate-300 placeholder:text-slate-600 focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-700 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-500/10"
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                   <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Parent Campaign</label>
                   <select 
                     value={formData.campaignId}
                     onChange={e => setFormData(prev => ({ ...prev, campaignId: e.target.value }))}
                     className={cn(
                       "w-full px-5 py-4 rounded-xl text-sm font-bold appearance-none cursor-pointer focus:outline-none focus:ring-4 border shadow-sm transition-all",
                       isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-500/10"
                     )}
                   >
                     <option value="">Independent Operation (No Parent)</option>
                     {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                   </select>
                 </div>
                 
                 <div className="space-y-4">
                   <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Primary Owner</label>
                   <select 
                     value={formData.assignedTo}
                     onChange={e => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
                     className={cn(
                       "w-full px-5 py-4 rounded-xl text-sm font-bold appearance-none cursor-pointer focus:outline-none focus:ring-4 border shadow-sm transition-all",
                       isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-500/10"
                     )}
                   >
                     <option value="">Unassigned</option>
                     {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
                   </select>
                 </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              <div className="space-y-4">
                <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Platform / Medium</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(CHANNEL_CONFIG).map(([id, cfg]) => {
                    const isSelected = formData.channel === id;
                    return (
                      <div 
                        key={id}
                        onClick={() => setFormData(prev => ({ ...prev, channel: id }))}
                        className={cn(
                          "flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all gap-2",
                          isSelected 
                            ? (isDarkMode ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10" : "border-indigo-600 bg-indigo-50 shadow-md transform -translate-y-1")
                            : (isDarkMode ? "border-white/5 bg-white/5 hover:border-white/20" : "border-slate-100 bg-white hover:border-slate-200")
                        )}
                      >
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-sm", isDarkMode ? "bg-white/10" : "bg-white shadow")}>
                           {/* Add an icon representing each channel if possible, fallback to Layout */}
                           <Layout size={20} className={isSelected ? (isDarkMode ? "text-indigo-400" : "text-indigo-600") : "text-slate-400"} />
                         </div>
                         <span className={cn("text-[10px] font-black uppercase tracking-widest text-center", isSelected ? (isDarkMode ? "text-indigo-300" : "text-indigo-700") : (isDarkMode ? "text-slate-400" : "text-slate-500"))}>
                           {cfg.label}
                         </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-dashed border-slate-200 dark:border-white/10">
                <div className="space-y-4">
                  <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Commencement Date</label>
                  <input 
                    type="date"
                    value={formData.startDate}
                    onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className={cn(
                       "w-full px-5 py-4 rounded-xl text-sm font-bold focus:outline-none focus:ring-4 border shadow-sm transition-all",
                       isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-500/10"
                    )}
                  />
                </div>
                <div className="space-y-4">
                  <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Target Horizon (Deadline)</label>
                  <input 
                    type="date"
                    value={formData.dueDate}
                    onChange={e => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                    className={cn(
                       "w-full px-5 py-4 rounded-xl text-sm font-bold focus:outline-none focus:ring-4 border shadow-sm transition-all",
                       isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-500/10"
                    )}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                   <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Bandwidth Allocation (Hrs)</label>
                   <div className="relative">
                      <Zap className={cn("absolute left-5 top-1/2 -translate-y-1/2", isDarkMode ? "text-emerald-400" : "text-emerald-500")} size={16} />
                      <input 
                        type="number"
                        min="1"
                        value={formData.estimatedHours}
                        onChange={e => setFormData(prev => ({ ...prev, estimatedHours: parseInt(e.target.value) || 0 }))}
                        className={cn(
                           "w-full pl-12 pr-5 py-4 rounded-xl text-sm font-black focus:outline-none focus:ring-4 border shadow-sm transition-all",
                           isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-emerald-500 focus:ring-emerald-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-emerald-400 focus:ring-emerald-500/10"
                        )}
                      />
                   </div>
                 </div>

                 <div className="space-y-4">
                   <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1", isDarkMode ? "text-slate-400" : "text-slate-500")}>Priority Level</label>
                   <select 
                     value={formData.priority}
                     onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                     className={cn(
                       "w-full px-5 py-4 rounded-xl text-sm font-black appearance-none cursor-pointer focus:outline-none focus:ring-4 border shadow-sm transition-all",
                       isDarkMode ? "bg-white/5 border-white/10 text-white focus:border-indigo-500 focus:ring-indigo-500/20" : "bg-white border-slate-200 text-slate-900 focus:border-indigo-400 focus:ring-indigo-500/10",
                       PRIORITY_CONFIG[formData.priority]?.color
                     )}
                   >
                     {Object.entries(PRIORITY_CONFIG).map(([id, cfg]) => (
                       <option key={id} value={id}>{cfg.label.toUpperCase()}</option>
                     ))}
                   </select>
                 </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-dashed border-slate-200 dark:border-white/10">
                 <label className={cn("text-[10px] font-black uppercase tracking-widest pl-1 flex items-center justify-between", isDarkMode ? "text-slate-400" : "text-slate-500")}>
                    Operational Classifications (Tags)
                 </label>
                 <div className={cn("p-4 rounded-2xl border shadow-sm focus-within:ring-4 transition-all flex flex-wrap gap-2 items-center", isDarkMode ? "bg-white/5 border-white/10 focus-within:ring-indigo-500/20 focus-within:border-indigo-500" : "bg-white border-slate-200 focus-within:ring-indigo-500/10 focus-within:border-indigo-400")}>
                    {formData.tags.map(tag => (
                      <span key={tag} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest", isDarkMode ? "bg-indigo-500/20 text-indigo-300" : "bg-indigo-50 text-indigo-600")}>
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-rose-500 transition-colors"><Check size={12} strokeWidth={4} className="rotate-45" /></button>
                      </span>
                    ))}
                    <input 
                      type="text"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={addTag}
                      placeholder={formData.tags.length === 0 ? "Type and press enter..." : "Add more..."}
                      className="flex-1 min-w-[150px] bg-transparent text-sm font-bold focus:outline-none placeholder:text-slate-400"
                    />
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
