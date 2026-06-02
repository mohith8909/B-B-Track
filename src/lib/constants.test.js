import { describe, it, expect } from 'vitest';
import {
  STATUSES,
  STATUS_CONFIG,
  PRIORITIES,
  PRIORITY_CONFIG,
  CHANNELS,
  CHANNEL_CONFIG,
  DEPARTMENTS,
  ROLES,
  CURRENCY_FORMATTER,
  NUMBER_FORMATTER,
  ACTIVITY_TYPES,
  ACTIVITY_CONFIG,
} from './constants';

describe('STATUSES', () => {
  it('contains all expected status keys', () => {
    const expectedKeys = [
      'NOT_STARTED', 'IN_PROGRESS', 'PENDING_APPROVAL', 'APPROVED',
      'LIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED', 'DRAFT', 'ACTIVE',
    ];
    expectedKeys.forEach(key => {
      expect(STATUSES).toHaveProperty(key);
    });
  });

  it('values are lowercase snake_case strings', () => {
    Object.values(STATUSES).forEach(val => {
      expect(typeof val).toBe('string');
      expect(val).toMatch(/^[a-z_]+$/);
    });
  });
});

describe('STATUS_CONFIG', () => {
  it('has a config entry for every status value', () => {
    Object.values(STATUSES).forEach(status => {
      expect(STATUS_CONFIG).toHaveProperty(status);
    });
  });

  it('each config has label and classes properties', () => {
    Object.values(STATUS_CONFIG).forEach(config => {
      expect(config).toHaveProperty('label');
      expect(config).toHaveProperty('classes');
      expect(typeof config.label).toBe('string');
      expect(typeof config.classes).toBe('string');
    });
  });
});

describe('PRIORITIES', () => {
  it('contains LOW, MEDIUM, HIGH, URGENT', () => {
    expect(PRIORITIES.LOW).toBe('low');
    expect(PRIORITIES.MEDIUM).toBe('medium');
    expect(PRIORITIES.HIGH).toBe('high');
    expect(PRIORITIES.URGENT).toBe('urgent');
  });
});

describe('PRIORITY_CONFIG', () => {
  it('has a config entry for every priority value', () => {
    Object.values(PRIORITIES).forEach(priority => {
      expect(PRIORITY_CONFIG).toHaveProperty(priority);
    });
  });

  it('each config has label, color, bgColor, dotColor, iconColor', () => {
    Object.values(PRIORITY_CONFIG).forEach(config => {
      expect(config).toHaveProperty('label');
      expect(config).toHaveProperty('color');
      expect(config).toHaveProperty('bgColor');
      expect(config).toHaveProperty('dotColor');
      expect(config).toHaveProperty('iconColor');
    });
  });
});

describe('CHANNELS', () => {
  it('contains all expected channel keys', () => {
    const expectedKeys = [
      'SOCIAL_META', 'GOOGLE_ADS', 'LINKEDIN_ADS', 'EMAIL',
      'WHATSAPP_SMS', 'NEWSPAPER', 'MAGAZINE', 'OOH', 'RADIO_TV',
    ];
    expectedKeys.forEach(key => {
      expect(CHANNELS).toHaveProperty(key);
    });
  });
});

describe('CHANNEL_CONFIG', () => {
  it('has a config entry for every channel value', () => {
    Object.values(CHANNELS).forEach(channel => {
      expect(CHANNEL_CONFIG).toHaveProperty(channel);
    });
  });

  it('each config has label, color, bgColor, icon', () => {
    Object.values(CHANNEL_CONFIG).forEach(config => {
      expect(config).toHaveProperty('label');
      expect(config).toHaveProperty('color');
      expect(config).toHaveProperty('bgColor');
      expect(config).toHaveProperty('icon');
    });
  });
});

describe('DEPARTMENTS', () => {
  it('is a non-empty array of strings', () => {
    expect(Array.isArray(DEPARTMENTS)).toBe(true);
    expect(DEPARTMENTS.length).toBeGreaterThan(0);
    DEPARTMENTS.forEach(d => expect(typeof d).toBe('string'));
  });

  it('contains Operations Officer', () => {
    expect(DEPARTMENTS).toContain('Operations Officer');
  });
});

describe('ROLES', () => {
  it('contains all expected role keys', () => {
    expect(ROLES.MASTER_ADMIN).toBe('master_admin');
    expect(ROLES.ADMIN).toBe('admin');
    expect(ROLES.MANAGER).toBe('manager');
    expect(ROLES.MEMBER).toBe('member');
    expect(ROLES.VIEWER).toBe('viewer');
  });
});

describe('CURRENCY_FORMATTER', () => {
  it('formats numbers in INR currency', () => {
    const formatted = CURRENCY_FORMATTER.format(100000);
    expect(formatted).toContain('1,00,000');
  });
});

describe('NUMBER_FORMATTER', () => {
  it('formats numbers in en-IN locale', () => {
    const formatted = NUMBER_FORMATTER.format(100000);
    expect(formatted).toBe('1,00,000');
  });
});

describe('ACTIVITY_TYPES', () => {
  it('contains CREATE, STATUS_CHANGE, DELETE, COMMENT, UPDATE', () => {
    expect(ACTIVITY_TYPES.CREATE).toBe('create');
    expect(ACTIVITY_TYPES.STATUS_CHANGE).toBe('status_change');
    expect(ACTIVITY_TYPES.DELETE).toBe('delete');
    expect(ACTIVITY_TYPES.COMMENT).toBe('comment');
    expect(ACTIVITY_TYPES.UPDATE).toBe('update');
  });
});

describe('ACTIVITY_CONFIG', () => {
  it('has a config entry for every activity type', () => {
    Object.values(ACTIVITY_TYPES).forEach(type => {
      expect(ACTIVITY_CONFIG).toHaveProperty(type);
    });
  });

  it('each config has label, icon, color, textColor, ringColor', () => {
    Object.values(ACTIVITY_CONFIG).forEach(config => {
      expect(config).toHaveProperty('label');
      expect(config).toHaveProperty('icon');
      expect(config).toHaveProperty('color');
      expect(config).toHaveProperty('textColor');
      expect(config).toHaveProperty('ringColor');
    });
  });
});
