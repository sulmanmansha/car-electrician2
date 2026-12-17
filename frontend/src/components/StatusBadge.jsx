import { STATUS_TONES } from '../data/statuses';

/** Small colour-coded status pill used in the dashboard and tracking page. */
export default function StatusBadge({ status, large = false }) {
  const tone = STATUS_TONES[status] || 'amber';
  return (
    <span className={`status-badge status-${tone} ${large ? 'status-badge-lg' : ''}`}>
      <span className="status-dot" aria-hidden="true" />
      {status || 'Pending'}
    </span>
  );
}
