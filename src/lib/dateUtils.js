import { format, parseISO, isValid, formatDistanceToNow, differenceInCalendarDays } from 'date-fns';

export const safeParseDate = (dateStr) => {
  if (!dateStr) return null;
  let date = dateStr;
  
  if (dateStr && typeof dateStr.toDate === 'function') {
    date = dateStr.toDate();
  } else if (dateStr && typeof dateStr.seconds === 'number') {
    date = new Date(dateStr.seconds * 1000 + (dateStr.nanoseconds || 0) / 1000000);
  } else if (typeof dateStr === 'string') {
    try {
      date = parseISO(dateStr);
    } catch (e) {
      return null;
    }
  } else if (dateStr instanceof Date) {
    date = dateStr;
  }
  
  return isValid(date) ? date : null;
};

export const formatDate = (dateStr, formatStr = 'dd MMM yyyy') => {
  const date = safeParseDate(dateStr);
  if (!date) return '—';
  return format(date, formatStr);
};

export const formatRelative = (dateStr) => {
  const date = safeParseDate(dateStr);
  if (!date) return 'Recent';
  return formatDistanceToNow(date, { addSuffix: true });
};

export const isOverdue = (dueDateStr, status) => {
  if (!dueDateStr) return false;
  if (['completed', 'cancelled'].includes(status)) return false;
  const dueDate = safeParseDate(dueDateStr);
  if (!dueDate) return false;
  return dueDate < new Date();
};

export const calculateDays = (start, end) => {
  if (!start || !end) return 0;
  try {
    const startDate = safeParseDate(start);
    const endDate = safeParseDate(end);
    if (!startDate || !endDate) return 0;
    
    // Using differenceInCalendarDays for accurate day counting
    // +1 to make it inclusive (e.g., start May 1, end May 1 = 1 day)
    const diff = differenceInCalendarDays(endDate, startDate);
    return Math.max(0, diff + 1);
  } catch (e) {
    return 0;
  }
};
