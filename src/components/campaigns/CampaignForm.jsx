import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { campaignSchema } from '@/lib/validators';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { 
  Building, Target, Shield, Calendar, 
  DollarSign, MapPin, ListTodo, FileText,
  Activity, Clock, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CampaignForm({ onSave, onCancel, initialData }) {
  const { users } = useAuthStore();
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(campaignSchema),
    defaultValues: initialData || {
      name: '',
      client: '',
      objective: 'Brand Awareness',
      startDate: new Date().toISOString().split('T')[0],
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
      kpis: ''
    }
  });

  const onSubmit = (data) => {
    onSave(data);
  };

  const SectionHeader = ({ icon: Icon, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-6 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
        <Icon size={18} className="text-slate-900" />
      </div>
      <div>
        <h4 className="text-[10px] font-medium text-slate-900 uppercase tracking-[0.2em]">{title}</h4>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{subtitle}</p>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 overflow-y-auto max-h-[75vh] pr-4 scrollbar-hide no-scrollbar">
      {/* Primary Intelligence Section */}
      <div className="space-y-6">
        <SectionHeader icon={Activity} title="Operations Mapping" subtitle="Core Campaign Directives" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <div className="group transition-all">
              <Input 
                label="Campaign Designation*" 
                placeholder="e.g. PROJECT_SUMMER_24" 
                {...register('name')} 
                error={errors.name} 
                className="bg-white"
              />
            </div>
          </div>
          
          <Input 
            label="Client Nexus*" 
            placeholder="e.g. Acme Industries" 
            {...register('client')} 
            error={errors.client} 
            className="bg-white"
          />

          <Select 
            label="Campaign Objective*" 
            options={[
              'Brand Awareness', 'Lead Generation', 'Product Launch', 
              'Sales Promotion', 'Event Promotion', 'Customer Retention', 'Other'
            ]} 
            {...register('objective')} 
            error={errors.objective} 
            className="bg-white"
          />
        </div>
      </div>

      {/* Chronos Section */}
      <div className="space-y-6 pt-2">
        <SectionHeader icon={Calendar} title="Temporal Parameters" subtitle="Window of Operation" />
        
        <div className="grid grid-cols-2 gap-4">
          <Input label="Commencement Date*" type="date" {...register('startDate')} error={errors.startDate} className="bg-white" />
          <Input label="Projected Termination*" type="date" {...register('endDate')} error={errors.endDate} className="bg-white" />
          
          <Select 
            label="Lead Officer" 
            options={users.map(u => ({ label: u.fullName, value: u.id }))} 
            {...register('managerId')} 
            error={errors.managerId} 
            className="bg-white"
          />

          <Select 
            label="Grid Priority" 
            options={[
              { label: 'Low Frequency', value: 'low' },
              { label: 'Standard', value: 'medium' },
              { label: 'High Priority', value: 'high' },
              { label: 'System Urgent', value: 'urgent' }
            ]} 
            {...register('priority')} 
            error={errors.priority} 
            className="bg-white"
          />
        </div>
      </div>

      {/* Financial & Regional Section */}
      <div className="space-y-6 pt-2">
        <SectionHeader icon={Shield} title="Operational Ledger" subtitle="Resource Allocation & Scaling" />
        
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Budget Allocation" 
            type="number" 
            {...register('totalBudget')} 
            error={errors.totalBudget} 
            className="bg-white"
          />

          <Select 
            label="Currency Protocol" 
            options={['INR', 'USD', 'EUR', 'GBP', 'AED']} 
            {...register('currency')} 
            error={errors.currency} 
            className="bg-white"
          />

          <Input label="Geographic Region" {...register('region')} error={errors.region} className="bg-white" placeholder="e.g. SEA / EMEA" />
          
          <Select 
            label="Operational Status" 
            options={[
              { label: 'Draft', value: 'draft' },
              { label: 'Active', value: 'active' },
              { label: 'Completed', value: 'completed' },
              { label: 'On Hold', value: 'on_hold' }
            ]} 
            {...register('status')} 
            error={errors.status} 
            className="bg-white"
          />
        </div>
      </div>

      {/* Strategy Buffers */}
      <div className="space-y-6 pt-2">
        <SectionHeader icon={Target} title="Strategic Directives" subtitle="Targeting & Success Metrics" />
        
        <div className="space-y-4">
          <Textarea 
            label="Target Demographics" 
            placeholder="Define the primary audience segments..." 
            rows={2}
            {...register('targetAudience')} 
            error={errors.targetAudience} 
            className="bg-white"
          />

          <Textarea 
            label="Success Thresholds (KPIs)" 
            placeholder="Quantitative metric targets..." 
            rows={2}
            {...register('kpis')} 
            error={errors.kpis} 
            className="bg-white"
          />

          <Textarea 
            label="Operational Brief" 
            placeholder="Primary goals, constraints, and tactical notes..." 
            rows={3}
            {...register('notes')} 
            error={errors.notes} 
            className="bg-white shadow-inner"
          />
        </div>
      </div>

      <div className="sticky bottom-0 bg-white flex justify-end gap-3 pt-6 border-t border-slate-100 pb-2 z-10">
        <button 
          type="button" 
          onClick={onCancel}
          className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
        >
          Discard Directive
        </button>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-black transition-all active:scale-95 disabled:opacity-50"
        >
          {isSubmitting ? 'Transmitting...' : (initialData ? 'Update Core Directive' : 'Commit New Campaign')}
        </button>
      </div>
    </form>
  );
}
