export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export function daysUntil(value, today = localDate()) {
  if (!value) return null;
  return Math.round((Date.parse(value + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
}
export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'));
}
export const isActive = (item) => !['Offer', 'Rejected'].includes(item.status);
export function deadlineLabel(item) {
  const days = daysUntil(item.deadline);
  if (days === null) return { text: 'No deadline', type: 'neutral' };
  if (!isActive(item)) return { text: formatDate(item.deadline), type: 'neutral' };
  if (days < 0) return { text: Math.abs(days) + 'd overdue', type: 'danger' };
  if (days === 0) return { text: 'Due today', type: 'danger' };
  if (days <= 7) return { text: days + 'd left', type: 'warn' };
  return { text: formatDate(item.deadline), type: 'neutral' };
}
