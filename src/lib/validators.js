import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid work email'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .refine(val => /[A-Z]/.test(val), 'Must include 1 uppercase letter')
    .refine(val => /[0-9]/.test(val), 'Must include 1 number'),
  confirmPassword: z.string(),
  department: z.string().min(1, 'Required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const genericDeliverableSchema = z.object({
  title: z.string().min(3, 'Title is required (min 3 chars)'),
  channel: z.string().min(2, 'Channel name is required'),
  assignedTo: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.string(),
  description: z.string().optional(),
  parentId: z.string().optional(),
  approvalStatus: z.string().default('pending'),
  creativeStatus: z.string().default('pending'),
  creativeUrl: z.string().max(850000, 'Asset data is too large. Please use a URL link instead of a high-res upload.').optional().nullable().or(z.literal('')),
  creativeMetadata: z.object({
    width: z.number().optional(),
    height: z.number().optional(),
    fileSize: z.string().optional(),
    fileName: z.string().optional(),
  }).optional().nullable(),
  phase: z.string().default('selected_period'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

export const campaignSchema = z.object({
  name: z.string().min(3, 'Campaign name is required'),
  client: z.string().min(2, 'Client name is required'),
  objective: z.string().min(1, 'Objective is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  notes: z.string().max(2000, 'Max 2000 characters').optional(),
  managerId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  totalBudget: z.coerce.number().min(0).optional(),
  currency: z.string().default('USD'),
  targetAudience: z.string().optional(),
  kpis: z.string().optional(),
  region: z.string().optional(),
  market: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  status: z.enum(['active', 'draft', 'completed', 'on_hold']).default('active'),
  phases: z.array(z.object({
    title: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    status: z.string().optional(),
  })).optional(),
  milestones: z.array(z.object({
    title: z.string(),
    date: z.string(),
    type: z.string().optional(),
  })).optional(),
  dependencies: z.array(z.string()).optional(),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: "End date must be after start date",
  path: ["endDate"],
});

// Shared deliverable base
const deliverableBase = z.object({
  title: z.string().min(3, 'Title is required'),
  assignedTo: z.string().min(1, 'Assignment required'),
  startDate: z.string().min(1, 'Start date required'),
  dueDate: z.string().min(1, 'Due date required'),
  status: z.string().min(1, 'Status required'),
  description: z.string().optional(),
});

export const metaDeliverableSchema = deliverableBase.extend({
  subType: z.string(),
  targetRegions: z.array(z.string()),
  adObjective: z.string(),
  ageMin: z.coerce.number().min(18),
  ageMax: z.coerce.number().max(100),
  gender: z.string(),
  estBudget: z.coerce.number(),
  creativeStatus: z.string(),
  caption: z.string().optional(),
  ctaType: z.string(),
  landingPageUrl: z.string().url().optional().or(z.literal('')),
  platforms: z.array(z.string()),
});

export const googleDeliverableSchema = deliverableBase.extend({
  subType: z.string(),
  campaignName: z.string().optional(),
  keywords: z.string().optional(),
  matchType: z.string(),
  adFormat: z.string(),
  dailyBudget: z.coerce.number(),
});
