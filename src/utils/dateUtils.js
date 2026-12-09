/**
 * Timezone-aware date utility functions for local Indian Standard Time (and other local client timezones)
 * Prevents UTC timezone conversions (e.g. toISOString().split('T')[0]) from showing yesterday's date
 * between 12:00 AM and 5:30 AM in IST (+05:30).
 */

export const getLocalDateString = (d = new Date()) => {
  const date = typeof d === 'string' || typeof d === 'number' ? new Date(d) : d;
  if (!date || isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getLocalYesterdayString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
};
