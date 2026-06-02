export const filterDeleted = (items) => items.filter(item => !item.deleted);

const METRIC_STATUS_MAP = {
  audit: ['draft', 'in_progress', 'review', 'pending_approval'],
  approved: ['completed', 'approved', 'live', 'active'],
  risk: ['on_hold', 'cancelled'],
};

export const filterByMetricCategory = (items, metric) => {
  if (metric === 'all') return items;

  const statuses = METRIC_STATUS_MAP[metric];
  if (!statuses) return items;

  return items.filter(d => {
    if (statuses.includes(d.status)) return true;
    if (metric === 'risk' && d.creativeStatus === 'rejected') return true;
    return false;
  });
};
