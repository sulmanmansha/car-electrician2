import { Check, Circle } from 'lucide-react';
import { formatDateTime } from '../data/statuses';

/** Vertical stepper showing where a request currently stands. */
export default function StatusTimeline({ statuses, currentStatus, history = [] }) {
  const currentIndex = Math.max(0, statuses.indexOf(currentStatus));
  const entryFor = (status) => [...history].reverse().find((entry) => entry.status === status);

  return (
    <ol className="status-timeline">
      {statuses.map((status, index) => {
        const entry = entryFor(status);
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isCancelled = ['Cancelled', 'Closed'].includes(currentStatus);

        return (
          <li
            key={status}
            className={`timeline-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${
              isCurrent && isCancelled ? 'is-cancelled' : ''
            }`}
          >
            <span className="timeline-marker" aria-hidden="true">
              {isDone ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-2.5 w-2.5" />}
            </span>
            <span className="timeline-content">
              <span className="timeline-title">{status}</span>
              <span className="timeline-meta">
                {entry ? formatDateTime(entry.updatedAt) : isCurrent ? 'Current stage' : 'Pending'}
              </span>
              {entry?.note && <span className="timeline-note">{entry.note}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
