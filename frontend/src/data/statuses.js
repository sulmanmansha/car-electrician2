export const APPOINTMENT_STATUSES = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const COMPLAINT_STATUSES = ['Open', 'In Review', 'Resolved', 'Closed'];

export const TERMINAL_STATUSES = ['Completed', 'Cancelled', 'Resolved', 'Closed'];

export const STATUS_TONES = {
  Pending: 'amber',
  Open: 'amber',
  Confirmed: 'blue',
  'In Review': 'blue',
  'In Progress': 'orange',
  Completed: 'green',
  Resolved: 'green',
  Cancelled: 'red',
  Closed: 'red',
};

export function getStatuses(type) {
  // Callers use both singular ('complaint') and plural ('complaints') forms.
  const isComplaint = type === 'complaint' || type === 'complaints';
  return isComplaint ? COMPLAINT_STATUSES : APPOINTMENT_STATUSES;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
