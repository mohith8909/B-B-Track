import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  registerSchema,
  genericDeliverableSchema,
  campaignSchema,
  metaDeliverableSchema,
  googleDeliverableSchema,
} from './validators';

describe('loginSchema', () => {
  it('accepts valid login data', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('accepts optional rememberMe field', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'password123',
      rememberMe: true,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing email', () => {
    const result = loginSchema.safeParse({ password: 'password123' });
    expect(result.success).toBe(false);
  });

  it('rejects missing password', () => {
    const result = loginSchema.safeParse({ email: 'user@example.com' });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  const validData = {
    fullName: 'John Doe',
    email: 'john@example.com',
    password: 'Password1',
    confirmPassword: 'Password1',
    department: 'Creative',
  };

  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('rejects short name', () => {
    const result = registerSchema.safeParse({ ...validData, fullName: 'J' });
    expect(result.success).toBe(false);
  });

  it('rejects password without uppercase', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'password1', confirmPassword: 'password1' });
    expect(result.success).toBe(false);
  });

  it('rejects password without number', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'Password', confirmPassword: 'Password' });
    expect(result.success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({ ...validData, confirmPassword: 'Different1' });
    expect(result.success).toBe(false);
  });

  it('rejects empty department', () => {
    const result = registerSchema.safeParse({ ...validData, department: '' });
    expect(result.success).toBe(false);
  });
});

describe('genericDeliverableSchema', () => {
  const validDeliverable = {
    title: 'Banner Ad',
    channel: 'social_meta',
    startDate: '2024-06-01',
    dueDate: '2024-06-30',
    status: 'in_progress',
  };

  it('accepts valid deliverable', () => {
    const result = genericDeliverableSchema.safeParse(validDeliverable);
    expect(result.success).toBe(true);
  });

  it('sets default values for optional fields', () => {
    const result = genericDeliverableSchema.safeParse(validDeliverable);
    expect(result.success).toBe(true);
    expect(result.data.approvalStatus).toBe('pending');
    expect(result.data.creativeStatus).toBe('pending');
    expect(result.data.priority).toBe('medium');
    expect(result.data.phase).toBe('selected_period');
  });

  it('rejects short title', () => {
    const result = genericDeliverableSchema.safeParse({ ...validDeliverable, title: 'AB' });
    expect(result.success).toBe(false);
  });

  it('rejects missing channel', () => {
    const result = genericDeliverableSchema.safeParse({ ...validDeliverable, channel: '' });
    expect(result.success).toBe(false);
  });

  it('rejects missing startDate', () => {
    const result = genericDeliverableSchema.safeParse({ ...validDeliverable, startDate: '' });
    expect(result.success).toBe(false);
  });

  it('accepts valid priority values', () => {
    for (const p of ['low', 'medium', 'high', 'urgent']) {
      const result = genericDeliverableSchema.safeParse({ ...validDeliverable, priority: p });
      expect(result.success).toBe(true);
    }
  });

  it('rejects invalid priority', () => {
    const result = genericDeliverableSchema.safeParse({ ...validDeliverable, priority: 'critical' });
    expect(result.success).toBe(false);
  });
});

describe('campaignSchema', () => {
  const validCampaign = {
    name: 'Summer Campaign',
    client: 'Acme Corp',
    objective: 'Brand Awareness',
    startDate: '2024-06-01',
    endDate: '2024-08-31',
  };

  it('accepts valid campaign data', () => {
    const result = campaignSchema.safeParse(validCampaign);
    expect(result.success).toBe(true);
  });

  it('sets default currency to USD', () => {
    const result = campaignSchema.safeParse(validCampaign);
    expect(result.success).toBe(true);
    expect(result.data.currency).toBe('USD');
  });

  it('sets default priority and status', () => {
    const result = campaignSchema.safeParse(validCampaign);
    expect(result.success).toBe(true);
    expect(result.data.priority).toBe('medium');
    expect(result.data.status).toBe('active');
  });

  it('rejects end date before start date', () => {
    const result = campaignSchema.safeParse({
      ...validCampaign,
      startDate: '2024-08-31',
      endDate: '2024-06-01',
    });
    expect(result.success).toBe(false);
  });

  it('accepts same start and end date', () => {
    const result = campaignSchema.safeParse({
      ...validCampaign,
      startDate: '2024-06-01',
      endDate: '2024-06-01',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short campaign name', () => {
    const result = campaignSchema.safeParse({ ...validCampaign, name: 'AB' });
    expect(result.success).toBe(false);
  });

  it('rejects notes exceeding 2000 characters', () => {
    const result = campaignSchema.safeParse({ ...validCampaign, notes: 'a'.repeat(2001) });
    expect(result.success).toBe(false);
  });

  it('accepts valid status values', () => {
    for (const s of ['active', 'draft', 'completed', 'on_hold']) {
      const result = campaignSchema.safeParse({ ...validCampaign, status: s });
      expect(result.success).toBe(true);
    }
  });

  it('rejects invalid status', () => {
    const result = campaignSchema.safeParse({ ...validCampaign, status: 'archived' });
    expect(result.success).toBe(false);
  });

  it('accepts optional phases array', () => {
    const result = campaignSchema.safeParse({
      ...validCampaign,
      phases: [{ title: 'Phase 1', startDate: '2024-06-01', endDate: '2024-07-01' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts optional milestones array', () => {
    const result = campaignSchema.safeParse({
      ...validCampaign,
      milestones: [{ title: 'Launch', date: '2024-06-15' }],
    });
    expect(result.success).toBe(true);
  });

  it('coerces totalBudget from string to number', () => {
    const result = campaignSchema.safeParse({ ...validCampaign, totalBudget: '5000' });
    expect(result.success).toBe(true);
    expect(result.data.totalBudget).toBe(5000);
  });
});

describe('metaDeliverableSchema', () => {
  const validMeta = {
    title: 'FB Campaign',
    assignedTo: 'user1',
    startDate: '2024-06-01',
    dueDate: '2024-06-30',
    status: 'in_progress',
    subType: 'image',
    targetRegions: ['US', 'UK'],
    adObjective: 'conversions',
    ageMin: 25,
    ageMax: 55,
    gender: 'all',
    estBudget: 1000,
    creativeStatus: 'pending',
    ctaType: 'learn_more',
    platforms: ['facebook', 'instagram'],
  };

  it('accepts valid meta deliverable', () => {
    const result = metaDeliverableSchema.safeParse(validMeta);
    expect(result.success).toBe(true);
  });

  it('rejects ageMin below 18', () => {
    const result = metaDeliverableSchema.safeParse({ ...validMeta, ageMin: 15 });
    expect(result.success).toBe(false);
  });

  it('rejects ageMax above 100', () => {
    const result = metaDeliverableSchema.safeParse({ ...validMeta, ageMax: 150 });
    expect(result.success).toBe(false);
  });
});

describe('googleDeliverableSchema', () => {
  const validGoogle = {
    title: 'Search Campaign',
    assignedTo: 'user2',
    startDate: '2024-06-01',
    dueDate: '2024-06-30',
    status: 'draft',
    subType: 'search',
    matchType: 'broad',
    adFormat: 'responsive',
    dailyBudget: 50,
  };

  it('accepts valid google deliverable', () => {
    const result = googleDeliverableSchema.safeParse(validGoogle);
    expect(result.success).toBe(true);
  });

  it('rejects missing title', () => {
    const { title, ...noTitle } = validGoogle;
    const result = googleDeliverableSchema.safeParse(noTitle);
    expect(result.success).toBe(false);
  });

  it('coerces dailyBudget from string', () => {
    const result = googleDeliverableSchema.safeParse({ ...validGoogle, dailyBudget: '100' });
    expect(result.success).toBe(true);
    expect(result.data.dailyBudget).toBe(100);
  });
});
