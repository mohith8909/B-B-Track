import { isToday, isYesterday, isValid, format, parseISO } from 'date-fns';
import { safeParseDate } from './dateUtils';

export const filterActivities = (activities, { typeFilter = 'all', search = '', campaigns = [] } = {}) => {
  let filtered = activities;

  if (typeFilter !== 'all') {
    filtered = filtered.filter(a => a.type === typeFilter);
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(a =>
      a.content.toLowerCase().includes(q) ||
      campaigns.find(c => c.id === a.campaignId)?.name.toLowerCase().includes(q)
    );
  }

  return filtered;
};

export const groupActivitiesByDate = (activities) => {
  const groups = [];

  activities.forEach(act => {
    const date = safeParseDate(act.timestamp);
    if (!date) return;

    let label = format(date, 'MMMM d, yyyy');
    if (isToday(date)) label = 'Today';
    else if (isYesterday(date)) label = 'Yesterday';

    let group = groups.find(g => g.label === label);
    if (!group) {
      group = { label, activities: [] };
      groups.push(group);
    }
    group.activities.push(act);
  });

  return groups;
};
