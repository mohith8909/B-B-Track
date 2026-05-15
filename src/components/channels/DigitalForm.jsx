import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { metaDeliverableSchema } from '@/lib/validators';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { STATUSES } from '@/lib/constants';

const META_SUBTYPES = ['Feed Post', 'Story', 'Reel', 'Carousel', 'Sponsored Ad', 'Lead Ad', 'Event Ad', 'Retargeting Ad', 'Collection Ad'];
const OBJECTIVES = ['Awareness', 'Reach', 'Engagement', 'Lead Gen', 'Conversions', 'Traffic', 'App Installs'];
const CREATIVE_STATUSES = ['Brief Pending', 'Brief Approved', 'Design in Progress', 'Creative Ready', 'Creative Approved', 'Sent to Platform'];
const CTA_TYPES = ['Learn More', 'Sign Up', 'Get Quote', 'Shop Now', 'Contact Us', 'Download', 'Book Now'];
const GENDERS = ['All', 'Male', 'Female'];
const PLATFORMS = ['Facebook Feed', 'Facebook Stories', 'Instagram Feed', 'Instagram Stories', 'Instagram Reels', 'Audience Network'];

export default function DigitalForm({ campaign, onSave, onCancel, initialData }) {
  const { users } = useAuthStore();
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm({
    resolver: zodResolver(metaDeliverableSchema),
    defaultValues: initialData || {
      title: '',
      assignedTo: '',
      startDate: campaign?.startDate || '',
      dueDate: campaign?.endDate || '',
      status: STATUSES.NOT_STARTED,
      subType: 'Feed Post',
      targetRegions: [],
      adObjective: 'Awareness',
      ageMin: 18,
      ageMax: 65,
      gender: 'All',
      estBudget: 0,
      creativeStatus: 'Brief Pending',
      ctaType: 'Learn More',
      platforms: ['Facebook Feed', 'Instagram Feed']
    }
  });

  const onSubmit = (data) => {
    onSave({ ...data, channel: 'social_meta' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <Input label="Deliverable title*" {...register('title')} error={errors.title} />
        </div>
        
        <Select 
          label="Assigned to*" 
          options={users.map(u => ({ label: u.fullName, value: u.id }))} 
          {...register('assignedTo')} 
          error={errors.assignedTo} 
        />
        
        <Select 
          label="Sub-type*" 
          options={META_SUBTYPES} 
          {...register('subType')} 
          error={errors.subType} 
        />

        <Input label="Start date*" type="date" {...register('startDate')} error={errors.startDate} />
        <Input label="Due date*" type="date" {...register('dueDate')} error={errors.dueDate} />

        <div className="md:col-span-2">
          <Textarea label="Description / brief" {...register('description')} error={errors.description} />
        </div>

        <div className="md:col-span-2 pt-4 border-t border-slate-100">
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest">Meta Settings</h4>
        </div>

        <Select label="Ad Objective*" options={OBJECTIVES} {...register('adObjective')} error={errors.adObjective} />
        <Input label="Estimated Budget (₹)*" type="number" {...register('estBudget')} error={errors.estBudget} />

        <div className="flex gap-4">
          <Input label="Min Age" type="number" {...register('ageMin')} error={errors.ageMin} />
          <Input label="Max Age" type="number" {...register('ageMax')} error={errors.ageMax} />
        </div>
        
        <Select label="Gender targeting" options={GENDERS} {...register('gender')} error={errors.gender} />

        <div className="md:col-span-2">
           <Input label="Target regions (comma separated)" placeholder="Mumbai, Delhi, Bangalore" {...register('targetRegions')} />
        </div>

        <Select label="Creative Status*" options={CREATIVE_STATUSES} {...register('creativeStatus')} error={errors.creativeStatus} />
        <Select label="CTA Button Type" options={CTA_TYPES} {...register('ctaType')} error={errors.ctaType} />

        <div className="md:col-span-2">
           <Input label="Landing page URL" type="url" {...register('landingPageUrl')} error={errors.landingPageUrl} />
        </div>

        <div className="md:col-span-2 pt-2">
          <label className="block text-sm font-medium text-slate-700 mb-3">Platforms*</label>
          <div className="grid grid-cols-2 gap-3">
            {PLATFORMS.map(p => (
              <label key={p} className="flex items-center gap-2 cursor-pointer p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <input type="checkbox" value={p} {...register('platforms')} className="w-4 h-4 rounded text-accent focus:ring-accent" />
                <span className="text-xs font-semibold text-slate-600">{p}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>Save Deliverable</Button>
      </div>
    </form>
  );
}
