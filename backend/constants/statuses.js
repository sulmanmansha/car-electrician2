export const APPOINTMENT_STATUSES = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const COMPLAINT_STATUSES = ['Open', 'In Review', 'Resolved', 'Closed'];

/** Terminal states cannot be changed afterwards. */
export const TERMINAL_STATUSES = ['Completed', 'Cancelled', 'Resolved', 'Closed'];

export const STATUS_META = {
  Pending: { tone: 'amber', description: 'Request received, awaiting confirmation' },
  Confirmed: { tone: 'blue', description: 'Booking confirmed by our team' },
  'In Progress': { tone: 'orange', description: 'Our technicians are working on it' },
  Completed: { tone: 'green', description: 'Work finished — thank you!' },
  Cancelled: { tone: 'red', description: 'This request was cancelled' },
  Open: { tone: 'amber', description: 'Complaint received and logged' },
  'In Review': { tone: 'blue', description: 'Our team is reviewing your complaint' },
  Resolved: { tone: 'green', description: 'Complaint resolved' },
  Closed: { tone: 'red', description: 'Complaint closed' },
};
