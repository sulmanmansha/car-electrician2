import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, Copy, Mail, X } from 'lucide-react';
import { formatDate } from '../data/statuses';

function TicketDetails({ ticket }) {
  const isComplaint = ticket.type === 'complaint';
  const details = ticket.details || {};
  const rows = [
    ['Customer', details.fullName],
    ['Phone', details.phone],
    ['Vehicle', [details.carBrand, details.carModel].filter(Boolean).join(' ')],
    isComplaint
      ? ['Complaint date', formatDate(details.complaintDate)]
      : ['Preferred date', formatDate(details.preferredDate)],
    !isComplaint && ['Service', details.service],
    [
      isComplaint ? 'Complaint' : 'Problem',
      details.complaintDescription || details.problemDescription,
    ],
  ].filter(Boolean);

  return (
    <div className="ticket-details">
      <p className="eyebrow section-eyebrow">Submitted details</p>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * TicketModal - shown immediately after a request is submitted.
 *
 * If an email was provided in the form, the customer is told that their
 * reference and details were emailed and closes via the Done button.
 * Otherwise the modal only shows the reference for safe-keeping and closes
 * when the customer confirms they saved it.
 */
export default function TicketModal({ ticket, onClose }) {
  const [copied, setCopied] = useState(false);

  const noun = ticket.type === 'complaint' ? 'complaint' : 'appointment';
  const email = (ticket.email || '').trim();
  const hasEmail = Boolean(email);
  const canDismiss = hasEmail;

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape' && canDismiss) onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [canDismiss, onClose]);

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(ticket.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; the reference is still selectable in the box.
    }
  };

  return createPortal(
    <div
      className="modal-overlay"
      role="presentation"
      onMouseDown={canDismiss ? onClose : undefined}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {canDismiss && (
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close dialog">
            <X className="h-4 w-4" />
          </button>
        )}

        {hasEmail ? (
          <div className="modal-thanks">
            <span className="modal-thanks-icon">
              <Mail className="h-6 w-6" />
            </span>
            <h2 id="ticket-modal-title">Check your inbox</h2>
            <p>
              Your {noun} has been logged. We have emailed your reference number and full
              details to <strong>{email}</strong>.
            </p>
            <p className="modal-thanks-ref">{ticket.reference}</p>
            <TicketDetails ticket={ticket} />
            <p className="modal-thanks-note">Status updates will keep coming to this email.</p>
            <button type="button" onClick={onClose} className="btn btn-primary modal-done-btn">
              <Check className="h-4 w-4" />
              Done
            </button>
          </div>
        ) : (
          <>
            <span className="eyebrow section-eyebrow">Your support ticket</span>
            <h2 id="ticket-modal-title" className="modal-title">
              Save your reference
            </h2>
            <p className="modal-intro">
              Your {noun} has been logged. Keep this number safe — you need it to check the
              status later.
            </p>

            <div className="ticket-box">
              <span className="ticket-label">Reference number</span>
              <strong className="ticket-number">{ticket.reference}</strong>
              <button type="button" onClick={copyReference} className="ticket-copy">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <TicketDetails ticket={ticket} />

            <div className="modal-warning">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <strong>Save it now — it will not be shown again.</strong>
                <p>
                  Check your status any time with this reference and the phone number you
                  used. Add an email on the form next time to get updates automatically.
                </p>
              </div>
            </div>

            <div className="modal-actions">
              <Link
                to={`/track?ref=${encodeURIComponent(ticket.reference)}&type=${ticket.type}`}
                className="btn btn-ghost"
              >
                Track status <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={onClose} className="btn btn-primary">
                <Check className="h-4 w-4" />
                I have saved my reference
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
