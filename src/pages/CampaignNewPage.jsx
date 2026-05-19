import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { campaignSchema } from '@/lib/validators';
import { useCampaignStore } from '@/store/campaignStore';
import { useDeliverableStore } from '@/store/deliverableStore';
import { useAuthStore } from '@/store/authStore';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CHANNELS, CHANNEL_CONFIG, DEPARTMENTS } from '@/lib/constants';
import DigitalForm from '@/components/channels/DigitalForm';
import ChannelSelector from '@/components/channels/ChannelSelector';
import { ChannelIcon } from '@/components/ui/Avatar';
import { ChevronRight, CheckCircle2, Search, ArrowLeft, Plus, Trash2, Rocket, Star, Flag, Link as LinkIcon, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { Avatar } from '@/components/ui/Avatar';

export default function CampaignNewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialDate = location.state?.initialDate || new Date().toISOString().split('T')[0];
  
  const { addCampaign, campaigns } = useCampaignStore();
  const { users, user } = useAuthStore();
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, control } = useForm({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: '', 
      client: '', 
      objective: 'Brand Awareness',
      startDate: initialDate,
      endDate: '', 
      notes: '', 
      managerId: '', 
      tags: [],
      totalBudget: 0,
      currency: 'INR',
      priority: 'medium',
      status: 'active',
      region: '',
      market: '',
      targetAudience: '',
      kpis: '',
      phases: [],
      milestones: [],
      dependencies: []
    }
  });

  const { fields: phaseFields, append: appendPhase, remove: removePhase } = useFieldArray({
    control,
    name: "phases"
  });

  const { fields: milestoneFields, append: appendMilestone, remove: removeMilestone } = useFieldArray({
    control,
    name: "milestones"
  });

  const { fields: dependencyFields, append: appendDependency, remove: removeDependency } = useFieldArray({
    control,
    name: "dependencies"
  });

  const onCampaignSubmit = async (data) => {
    try {
      const campaign = await addCampaign(data, user?.id);
      if (campaign?.id) {
        toast.success('Campaign created successfully!');
        navigate(`/campaigns/${campaign.id}`);
      }
    } catch (e) {
      toast.error('Failed to create campaign');
    }
  };

  const Section = ({ title, description, children, icon: Icon, className }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn("bg-white p-8 rounded-[2rem] border border-slate-200 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] space-y-8 relative overflow-hidden", className)}
    >
      <div className="flex items-center gap-4 border-b border-slate-50 pb-6">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-900/10">
          <Icon size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-xs font-medium text-slate-900 uppercase tracking-[0.3em] italic font-display">{title}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-60">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 pt-2">
        {children}
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-5xl mx-auto py-16 px-6 font-sans">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <button 
            onClick={() => navigate('/campaigns')}
            className="group text-[10px] font-black text-slate-400 hover:text-indigo-600 flex items-center gap-2 uppercase tracking-[0.3em] transition-all"
          >
            <ArrowLeft size={14} strokeWidth={3} className="group-hover:-translate-x-1 transition-transform" /> 
            Protocol Return // Initiatives
          </button>
          <div>
            <div className="flex items-center gap-3 mb-2">
               <h2 className="text-5xl font-black text-slate-900 tracking-tighter italic font-display uppercase leading-none">New Initiative</h2>
               <div className="px-3 py-1 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-indigo-200">v4.2 Sync</div>
            </div>
            <p className="text-slate-400 text-lg font-medium tracking-tight">Structured environment for high-impact marketing deployment.</p>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100 italic">
          <div className="flex -space-x-3">
             {users.slice(0, 4).map(u => (
               <Avatar key={u.id} initials={u.initials} size={40} className="ring-4 ring-slate-50 shadow-md" />
             ))}
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none mb-1">Roster Active</p>
             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{users.length} Nodes Online</p>
          </div>
        </div>
      </div>

      <div className="relative">
        {/* Progress side indicator */}
        <div className="hidden xl:block absolute -left-24 top-0 bottom-0 w-px bg-slate-100">
           <div className="sticky top-40 space-y-12 py-10">
              {[Search, ChevronRight, CheckCircle2, Layers].map((Icon, i) => (
                <div key={i} className="relative flex items-center justify-center">
                   <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 shadow-sm relative z-10 transition-all hover:scale-110 hover:border-indigo-600 hover:text-indigo-600">
                      <Icon size={18} strokeWidth={2.5} />
                   </div>
                   <div className="absolute top-1/2 left-full w-14 h-px bg-slate-100 -z-10" />
                </div>
              ))}
           </div>
        </div>

        <form onSubmit={handleSubmit(onCampaignSubmit)} className="space-y-10">
          {/* Section 1: Core Identity */}
          <Section 
            title="Core Identity Registry" 
            description="Foundational identifiers for strategic alignment."
            icon={Search}
          >
            <div className="md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Initiative Nomenclature*</label>
              <Input 
                placeholder="e.g. Q4 GROWTH_ACCELERATION_2024" 
                className="text-lg font-black italic tracking-tighter uppercase font-display h-16 rounded-2xl border-slate-200 focus:border-indigo-600 focus:ring-indigo-100 transition-all bg-slate-50/30 px-6 font-sans"
                {...register('name')} 
                error={errors.name} 
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Brand / Entity*</label>
              <Input 
                 placeholder="e.g. ACME_GLOBAL" 
                 className="text-[13px] font-bold h-12 rounded-xl border-slate-200 focus:border-indigo-600 bg-slate-50/30 px-4 font-sans"
                 {...register('client')} 
                 error={errors.client} 
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Primary Objective*</label>
              <Select 
                className="text-[13px] font-bold h-12 rounded-xl border-slate-200 focus:border-indigo-600 bg-slate-50/30 px-4 font-sans"
                options={[
                  'Brand Awareness', 'Lead Generation', 'Product Launch', 
                  'Sales Promotion', 'Event Promotion', 'Customer Retention', 
                  'Market Penetration', 'Rebranding', 'Other'
                ]} 
                {...register('objective')} 
                error={errors.objective} 
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Assigned Manager</label>
              <Select 
                className="text-[13px] font-bold h-12 rounded-xl border-slate-200 focus:border-indigo-600 bg-slate-50/30 px-4 font-sans"
                options={users.map(u => ({ label: `${u.fullName} (${u.initials})`, value: u.id }))} 
                {...register('managerId')} 
                error={errors.managerId} 
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Deployment Readiness</label>
              <Select 
                className="text-[13px] font-bold h-12 rounded-xl border-slate-200 focus:border-indigo-600 bg-slate-50/30 px-4 font-sans"
                options={[
                  { label: 'DRAFT // LOCAL ONLY', value: 'draft' },
                  { label: 'ACTIVE // BROADCAST READY', value: 'active' }
                ]} 
                {...register('status')} 
                error={errors.status} 
              />
            </div>
          </Section>

          {/* Section 2: Timeline & Fiscal Scope */}
          <Section 
            title="Temporal & Fiscal Mapping" 
            description="Synchronizing schedule and resource allocation."
            icon={ChevronRight}
          >
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Inception Date*</label>
              <Input type="date" className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4" {...register('startDate')} error={errors.startDate} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Conclusion Date*</label>
              <Input type="date" className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4" {...register('endDate')} error={errors.endDate} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Budget Capacity</label>
                <Input 
                  type="number" 
                  step="0.01"
                  placeholder="0.00" 
                  className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4"
                  {...register('totalBudget')} 
                  error={errors.totalBudget} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Denom</label>
                <Select 
                  className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4"
                  options={['INR', 'USD', 'EUR', 'GBP', 'AED']} 
                  {...register('currency')} 
                  error={errors.currency} 
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Urgency Tier</label>
              <Select 
                className={cn(
                  "font-black h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4 transition-all uppercase tracking-widest text-[11px]",
                  watch('priority') === 'urgent' && "bg-rose-50 border-rose-200 text-rose-600",
                  watch('priority') === 'high' && "bg-amber-50 border-amber-200 text-amber-600"
                )}
                options={[
                  { label: 'LOW // STANDARD TURNAROUND', value: 'low' },
                  { label: 'MEDIUM // NORMAL PRIORITY', value: 'medium' },
                  { label: 'HIGH // FAST TRACK', value: 'high' },
                  { label: 'URGENT // CRITICAL TIMING', value: 'urgent' }
                ]} 
                {...register('priority')} 
                error={errors.priority} 
              />
            </div>
          </Section>

          {/* Section 3: Market Strategy Matrix */}
          <Section 
            title="Strategic Market Matrix" 
            description="Defining geographic footprint and audience impact."
            icon={CheckCircle2}
          >
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Geographic Focus</label>
              <Input placeholder="e.g. South Asia, APAC" className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4" {...register('region')} error={errors.region} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Market Segment</label>
              <Input placeholder="e.g. Tier 1 Cities" className="font-bold h-12 rounded-xl border-slate-200 bg-slate-50/30 px-4" {...register('market')} error={errors.market} />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Target Persona Mapping</label>
              <Textarea 
                placeholder="Psychographic details: age, interests, specific pain points..." 
                rows={3}
                className="rounded-2xl border-slate-200 bg-slate-50/30 focus:bg-white focus:border-indigo-600 transition-all text-sm font-bold p-4 font-sans"
                {...register('targetAudience')} 
                error={errors.targetAudience} 
              />
            </div>
            
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Performance Benchmarks (KPIs)</label>
              <Textarea 
                placeholder="e.g. 5% CTR, 500 Qualified Leads, 1.2M Reach..." 
                rows={3}
                className="rounded-2xl border-slate-200 bg-slate-50/30 focus:bg-white focus:border-indigo-600 transition-all text-sm font-bold p-4 font-sans"
                {...register('kpis')} 
                error={errors.kpis} 
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Executive Directive / Brief</label>
              <Textarea 
                placeholder="High-level constraints, creative direction, or critical context..." 
                rows={4} 
                className="rounded-2xl border-slate-200 bg-slate-50/30 focus:bg-white focus:border-indigo-600 transition-all text-sm font-bold p-4 font-sans"
                {...register('notes')} 
                error={errors.notes} 
              />
            </div>
          </Section>

          {/* Section 4: Operational Framework */}
          <Section 
            title="Operational Framework" 
            description="Phase-gate management and dependency mapping."
            icon={Layers}
          >
            <div className="md:col-span-2 space-y-10">
              {/* Phases */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                  <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 italic">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                      <Flag size={12} strokeWidth={3} />
                    </div>
                    Deployment Phases
                  </h4>
                  <button 
                    type="button"
                    onClick={() => appendPhase({ title: '', startDate: '', endDate: '', status: 'pending' })}
                    className="group px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2 shadow-xl shadow-slate-900/10 active:scale-95"
                  >
                    <Plus size={14} strokeWidth={3} /> Add Phase
                  </button>
                </div>
                
                <div className="space-y-4">
                  {phaseFields.map((field, index) => (
                    <motion.div 
                      key={field.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 p-6 bg-slate-50/50 rounded-2xl border border-slate-200 relative group/phase hover:border-indigo-200 hover:bg-white transition-all"
                    >
                      <div className="md:col-span-4">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Phase Title</label>
                        <Input 
                          placeholder="e.g. RESEARCH_AUDIT" 
                          {...register(`phases.${index}.title`)} 
                          className="bg-white text-[11px] font-bold h-10 border-slate-100 uppercase tracking-tight"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Start</label>
                        <Input 
                          type="date" 
                          {...register(`phases.${index}.startDate`)} 
                          className="bg-white text-[11px] font-bold h-10 border-slate-100"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">End</label>
                        <Input 
                          type="date" 
                          {...register(`phases.${index}.endDate`)} 
                          className="bg-white text-[11px] font-bold h-10 border-slate-100"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Protocol Status</label>
                        <Select 
                          options={['pending', 'in_progress', 'completed']} 
                          {...register(`phases.${index}.status`)}
                          className="bg-white text-[10px] font-black h-10 border-slate-100 uppercase tracking-widest"
                        />
                      </div>
                      <div className="flex items-end justify-center md:col-span-1 pb-1">
                        <button 
                          type="button" 
                          onClick={() => removePhase(index)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {phaseFields.length === 0 && (
                    <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/50">
                      <Layers size={32} className="mx-auto text-slate-200 mb-4 stroke-1" />
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] max-w-[200px] mx-auto">Initialize phases to develop the master timeline.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                  <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 italic">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                      <Star size={12} strokeWidth={3} />
                    </div>
                    Critical Milestones
                  </h4>
                  <button 
                    type="button"
                    onClick={() => appendMilestone({ title: '', date: '', type: 'milestone' })}
                    className="group px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center gap-2 active:scale-95 shadow-sm"
                  >
                    <Plus size={14} strokeWidth={3} /> Add Milestone
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {milestoneFields.map((field, index) => (
                    <motion.div 
                      key={field.id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-indigo-200 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3">
                         <div className="flex-1">
                           <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block ml-1">Event Identifier</label>
                           <Input 
                              placeholder="e.g. GO_LIVE_LAUNCH" 
                              {...register(`milestones.${index}.title`)} 
                              className="text-[11px] font-black h-10 bg-slate-50/50 border-slate-100 uppercase tracking-tight"
                           />
                         </div>
                         <button 
                            type="button" 
                            onClick={() => removeMilestone(index)}
                            className="mt-6 w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all"
                         >
                            <Trash2 size={16} />
                         </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                           <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-1">Target Date</label>
                           <Input 
                              type="date" 
                              {...register(`milestones.${index}.date`)} 
                              className="text-[11px] font-bold h-9 bg-slate-50/50 border-slate-100"
                           />
                        </div>
                        <div className="space-y-1">
                           <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-1">Type</label>
                           <Select 
                              options={['launch', 'review', 'deadline', 'milestone', 'event']} 
                              {...register(`milestones.${index}.type`)}
                              className="text-[10px] font-black h-9 bg-slate-50/50 border-slate-100 uppercase tracking-widest"
                           />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {milestoneFields.length === 0 && (
                    <div className="md:col-span-2 py-10 text-center border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/50">
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Map critical delivery dates.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Dependencies */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                  <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3 italic">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                      <LinkIcon size={12} strokeWidth={3} />
                    </div>
                    Nexus Dependencies
                  </h4>
                  <button 
                    type="button"
                    onClick={() => appendDependency('')}
                    className="group px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center gap-2 active:scale-95 shadow-sm"
                  >
                    <Plus size={14} strokeWidth={3} /> Link Dependency
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dependencyFields.map((field, index) => (
                    <motion.div 
                       key={field.id}
                       initial={{ opacity: 0, scale: 0.98 }}
                       animate={{ opacity: 1, scale: 1 }}
                       className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-indigo-600 shrink-0">
                         <Layers size={14} />
                      </div>
                      <Select 
                        options={campaigns.filter(c => c.id !== user?.id).map(c => ({ label: c.name, value: c.name }))} 
                        {...register(`dependencies.${index}`)}
                        className="flex-1 text-[11px] font-bold h-9 bg-transparent border-none focus:ring-0 px-0"
                      />
                      <button 
                        type="button" 
                        onClick={() => removeDependency(index)}
                        className="text-slate-300 hover:text-rose-500 transition-colors h-8 w-8 flex items-center justify-center"
                      >
                        <Trash2 size={16} />
                      </button>
                    </motion.div>
                  ))}
                  {dependencyFields.length === 0 && (
                    <div className="md:col-span-2 py-8 text-center border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/50">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">No inter-campaign link identified.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Section>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-12 border-t border-slate-200">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-white ring-8 ring-slate-100">
                  <Rocket size={20} className="animate-pulse" />
               </div>
               <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.25em] leading-tight max-w-[200px]">
                 All mandatory registries (*) must be valid before sync.
               </div>
            </div>
            <div className="flex gap-4 w-full sm:w-auto">
              <button 
                type="button" 
                onClick={() => navigate('/campaigns')} 
                className="flex-1 sm:w-40 h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all hover:bg-slate-50 active:scale-95"
              >
                Cancel Protocol
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="flex-[2] sm:w-64 h-14 bg-slate-900 hover:bg-black text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/10 transition-all active:scale-95 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {isSubmitting ? 'Syncing Infrastructure...' : 'Launch Initiative Registry'}
                  {!isSubmitting && <ChevronRight size={16} strokeWidth={3} />}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
