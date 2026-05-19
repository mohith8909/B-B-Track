export const STATUSES = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  PENDING_APPROVAL: 'pending_approval',
  APPROVED: 'approved',
  LIVE: 'live',
  COMPLETED: 'completed',
  ON_HOLD: 'on_hold',
  CANCELLED: 'cancelled',
  DRAFT: 'draft',
  ACTIVE: 'active'
};

export const STATUS_CONFIG = {
  [STATUSES.NOT_STARTED]: { label: 'Not Started', classes: 'bg-slate-50 text-slate-500 border-slate-200 shadow-none', dotColor: 'bg-slate-300' },
  [STATUSES.IN_PROGRESS]: { label: 'In Progress', classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/50 ring-1 ring-indigo-500/10', dotColor: 'bg-indigo-500' },
  [STATUSES.PENDING_APPROVAL]: { label: 'In Review', classes: 'bg-amber-50 text-amber-700 border-amber-200/50 ring-1 ring-amber-500/10', dotColor: 'bg-amber-500' },
  [STATUSES.APPROVED]: { label: 'Approved', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/50 ring-1 ring-emerald-500/10', dotColor: 'bg-emerald-500' },
  [STATUSES.LIVE]: { label: 'Live', classes: 'bg-rose-50 text-rose-700 border-rose-200/50 ring-1 ring-rose-500/10', hasDot: true },
  [STATUSES.COMPLETED]: { label: 'Completed', classes: 'bg-emerald-500 text-white border-emerald-600 shadow-sm font-medium', dotColor: 'bg-white/50' },
  [STATUSES.ON_HOLD]: { label: 'On Hold', classes: 'bg-slate-800 text-slate-100 border-slate-900', dotColor: 'bg-slate-400' },
  [STATUSES.CANCELLED]: { label: 'Cancelled', classes: 'bg-red-50 text-red-600 border-red-200/50', dotColor: 'bg-red-300' },
  [STATUSES.DRAFT]: { label: 'Draft', classes: 'bg-white text-slate-400 border-slate-200', dotColor: 'bg-slate-200' },
  [STATUSES.ACTIVE]: { label: 'Active', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/50 ring-1 ring-emerald-500/10', dotColor: 'bg-emerald-500' }
};

export const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

export const PRIORITY_CONFIG = {
  [PRIORITIES.LOW]: { label: 'Low', color: 'text-slate-400', bgColor: 'bg-slate-50', dotColor: 'bg-slate-300', iconColor: 'text-slate-400' },
  [PRIORITIES.MEDIUM]: { label: 'Medium', color: 'text-blue-500', bgColor: 'bg-blue-50', dotColor: 'bg-blue-500', iconColor: 'text-blue-400' },
  [PRIORITIES.HIGH]: { label: 'High', color: 'text-amber-500', bgColor: 'bg-amber-50', dotColor: 'bg-amber-500', iconColor: 'text-amber-400' },
  [PRIORITIES.URGENT]: { label: 'Urgent', color: 'text-rose-600', bgColor: 'bg-rose-50', dotColor: 'bg-rose-600', iconColor: 'text-rose-400' }
};

export const CHANNELS = {
  SOCIAL_META: 'social_meta',
  GOOGLE_ADS: 'google_ads',
  LINKEDIN_ADS: 'linkedin_ads',
  EMAIL: 'email',
  WHATSAPP_SMS: 'whatsapp_sms',
  NEWSPAPER: 'newspaper',
  MAGAZINE: 'magazine',
  OOH: 'ooh',
  RADIO_TV: 'radio_tv'
};

export const CHANNEL_CONFIG = {
  [CHANNELS.SOCIAL_META]: { label: 'Meta (FB/IG)', color: '#6366F1', bgColor: 'bg-indigo-50', icon: 'Facebook' },
  [CHANNELS.GOOGLE_ADS]: { label: 'Google Ads', color: '#3B82F6', bgColor: 'bg-blue-50', icon: 'Search' },
  [CHANNELS.LINKEDIN_ADS]: { label: 'LinkedIn Ads', color: '#0891B2', bgColor: 'bg-cyan-50', icon: 'Linkedin' },
  [CHANNELS.EMAIL]: { label: 'Email Marketing', color: '#10B981', bgColor: 'bg-emerald-50', icon: 'Mail' },
  [CHANNELS.WHATSAPP_SMS]: { label: 'WhatsApp/SMS', color: '#22C55E', bgColor: 'bg-green-50', icon: 'MessageSquare' },
  [CHANNELS.NEWSPAPER]: { label: 'Newspaper', color: '#F59E0B', bgColor: 'bg-amber-50', icon: 'Newspaper' },
  [CHANNELS.MAGAZINE]: { label: 'Magazine', color: '#F97316', bgColor: 'bg-orange-50', icon: 'BookOpen' },
  [CHANNELS.OOH]: { label: 'OOH / Outdoor', color: '#F43F5E', bgColor: 'bg-rose-50', icon: 'Map' },
  [CHANNELS.RADIO_TV]: { label: 'Radio / TV', color: '#A855F7', bgColor: 'bg-purple-50', icon: 'Tv' }
};

export const DEPARTMENTS = [
  'Operations Officer', 'Strategy', 'Creative', 'Graphics Designer', 'Intern', 'Business Development', 'Business Development Intern', 'Media', 'Account', 'System', 'Analytics', 'Other'
];

export const ROLES = {
  MASTER_ADMIN: 'master_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  MEMBER: 'member',
  VIEWER: 'viewer'
};

export const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

export const NUMBER_FORMATTER = new Intl.NumberFormat('en-IN');

export const ACTIVITY_TYPES = {
  CREATE: 'create',
  STATUS_CHANGE: 'status_change',
  DELETE: 'delete',
  COMMENT: 'comment',
  UPDATE: 'update'
};

export const ACTIVITY_CONFIG = {
  [ACTIVITY_TYPES.CREATE]: { label: 'Created', icon: 'Plus', color: 'bg-indigo-500', textColor: 'text-indigo-600', ringColor: 'ring-indigo-100' },
  [ACTIVITY_TYPES.STATUS_CHANGE]: { label: 'Status Change', icon: 'RefreshCcw', color: 'bg-emerald-500', textColor: 'text-emerald-600', ringColor: 'ring-emerald-100' },
  [ACTIVITY_TYPES.DELETE]: { label: 'Archived', icon: 'Trash2', color: 'bg-rose-500', textColor: 'text-rose-600', ringColor: 'ring-rose-100' },
  [ACTIVITY_TYPES.COMMENT]: { label: 'Comment', icon: 'MessageSquare', color: 'bg-amber-500', textColor: 'text-amber-600', ringColor: 'ring-amber-100' },
  [ACTIVITY_TYPES.UPDATE]: { label: 'Updated', icon: 'Edit3', color: 'bg-blue-500', textColor: 'text-blue-600', ringColor: 'ring-blue-100' }
};
