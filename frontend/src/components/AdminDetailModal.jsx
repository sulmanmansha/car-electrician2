import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import StatusBadge from './StatusBadge';
import StatusTimeline from './StatusTimeline';
import { formatDate, formatDateTime, getStatuses } from '../data/statuses';

const displayValue = (value) => {
  if (value === undefined || value === null || value === '') return '—';
  return String(value);
};

/** AdminDetailModal - full record view opened by clicking a dashboard card. */
export default function AdminDetailModal({ record, type, onClose }) {
  const isAppointment = type === 'appointments';
  const noun = isAppointment ? 'Appointment' : 'Complaint';
  const singular = isAppointment ? 'appointment' : 'complaint';
  const currentStatus = record.status || (isAppointment ? 'Pending' : 'Open');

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

  const fields = [
    { label: 'Customer', value: displayValue(record.fullName || record.name) },
    { label: 'Phone', value: displayValue(record.phone || record.contactNumber) },
    { label: 'Email', value: displayValue(record.contactEmail) },
    {
      label: 'Vehicle',
      value: `${displayValue(record.carBrand)} ${displayValue(record.carModel)}`.trim(),
    },
    ...(isAppointment ? [{ label: 'Service', value: displayValue(record.service) }] : []),
    {
      label: isAppointment ? 'Preferred date' : 'Complaint date',
      value: formatDate(isAppointment ? record.preferredDate : record.complaintDate),
    },
    { label: 'Submitted', value: formatDateTime(record.createdAt) },
    { label: 'Last updated', value: formatDateTime(record.updatedAt) },
    { label: 'Internal ID', value: displayValue(record._id) },
  ];

  const description = isAppointment
    ? record.problemDescription || record.description || record.notes
    : record.complaintDescription || record.description || record.message;

  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal-panel detail-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-detail-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" onClick={onClose} className="modal-close" aria-label="Close dialog">
          <X className="h-4 w-4" />
        </button>

        <span className="eyebrow section-eyebrow">Admin · Record details</span>
        <h2 id="admin-detail-title" className="modal-title">
          {noun} details
        </h2>
        <p className="modal-intro">Full information submitted by the customer.</p>

        <div className="status-modal-head">
          <div>
            <p className="eyebrow section-eyebrow">Generated reference</p>
            <p className="status-modal-ref">{displayValue(record.trackingId)}</p>
          </div>
          <StatusBadge status={currentStatus} large />
        </div>

        <dl className="track-summary">
          {fields.map((field) => (
            <div key={field.label}>
              <dt>{field.label}</dt>
              <dd className="break-all">{field.value}</dd>
            </div>
          ))}
        </dl>

        <div className="detail-description">
          <p className="eyebrow section-eyebrow">{isAppointment ? 'Problem description' : 'Complaint details'}</p>
          <p>{displayValue(description)}</p>
        </div>

        <div className="mt-8">
          <p className="eyebrow section-eyebrow mb-5">Progress</p>
          <StatusTimeline
            statuses={getStatuses(type)}
            currentStatus={currentStatus}
            history={record.statusHistory || []}
          />
        </div>

        <button type="button" onClick={onClose} className="btn btn-ghost modal-done-btn">
          <X className="h-4 w-4" />
          Close details
        </button>
      </div>
    </div>,
    document.body,
  );
}
