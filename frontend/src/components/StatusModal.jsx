import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import StatusBadge from './StatusBadge';
import StatusTimeline from './StatusTimeline';
import { formatDate, getStatuses } from '../data/statuses';

/** StatusModal - shows a successful status lookup in an overlay on top of the page. */
export default function StatusModal({ result, type, onClose }) {
  const isComplaint = type === 'complaint';
  const statuses = getStatuses(type);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal-panel status-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="status-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" onClick={onClose} className="modal-close" aria-label="Close dialog">
          <X className="h-4 w-4" />
        </button>

        <span className="eyebrow section-eyebrow">Status lookup</span>
        <h2 id="status-modal-title" className="modal-title">
          Request status
        </h2>
        <p className="modal-intro">
          Live status for your {isComplaint ? 'complaint' : 'appointment'}.
        </p>

        <div className="status-modal-head">
          <div>
            <p className="eyebrow section-eyebrow">Reference number</p>
            <p className="status-modal-ref">{result.trackingId}</p>
          </div>
          <StatusBadge status={result.status} large />
        </div>

        <dl className="track-summary">
          <div>
            <dt>Customer</dt>
            <dd>{result.fullName || '—'}</dd>
          </div>
          <div>
            <dt>Vehicle</dt>
            <dd>{`${result.carBrand || ''} ${result.carModel || ''}`.trim() || '—'}</dd>
          </div>
          <div>
            <dt>{isComplaint ? 'Complaint date' : 'Preferred date'}</dt>
            <dd>{formatDate(isComplaint ? result.complaintDate : result.preferredDate)}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>{formatDate(result.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-8">
          <p className="eyebrow section-eyebrow mb-5">Progress</p>
          <StatusTimeline
            statuses={statuses}
            currentStatus={result.status}
            history={result.statusHistory}
          />
        </div>

        <button type="button" onClick={onClose} className="btn btn-ghost modal-done-btn">
          <X className="h-4 w-4" />
          Close
        </button>
      </div>
    </div>,
    document.body,
  );
}
