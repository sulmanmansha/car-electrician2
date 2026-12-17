import { useState } from 'react';
import { Loader2, MessageSquareWarning } from 'lucide-react';
import FormField from './FormField';
import Alert from './Alert';
import TicketModal from './TicketModal';
import api from '../services/api';
import { businessInfo } from '../data/content';

const initialState = {
  fullName: '',
  phone: '',
  contactEmail: '',
  carBrand: '',
  carModel: '',
  complaintDate: '',
  complaintDescription: '',
};

/**
 * ComplaintForm - lets a customer report an issue with previous service.
 * Validates input client-side, then POSTs to /api/complaints.
 */
export default function ComplaintForm() {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: null, message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = () => {
    const e = {};
    if (!values.fullName.trim()) e.fullName = 'Please enter your full name.';
    else if (values.fullName.trim().length < 2) e.fullName = 'Name is too short.';

    const phoneClean = values.phone.replace(/[^0-9]/g, '');
    if (!values.phone.trim()) e.phone = 'Phone number is required.';
    else if (phoneClean.length < 7) e.phone = 'Enter a valid phone number.';

    if (
      values.contactEmail.trim() &&
      !/^\S+@\S+\.\S+$/.test(values.contactEmail.trim())
    ) {
      e.contactEmail = 'Enter a valid email address.';
    }

    if (!values.carBrand.trim()) e.carBrand = 'Car brand is required.';
    if (!values.carModel.trim()) e.carModel = 'Car model is required.';

    if (!values.complaintDate) {
      e.complaintDate = 'Please choose a date.';
    } else {
      const chosen = new Date(values.complaintDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) e.complaintDate = 'Date cannot be in the past.';
    }

    if (!values.complaintDescription.trim()) {
      e.complaintDescription = 'Please describe your complaint.';
    } else if (values.complaintDescription.trim().length < 10) {
      e.complaintDescription = 'Please add a little more detail (at least 10 characters).';
    }

    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setStatus({ type: null, message: '' });

    const foundErrors = validate();
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      setStatus({ type: 'error', message: 'Please fix the highlighted fields and try again.' });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const { data } = await api.post('/complaints', values);
      const complaintPhone = values.phone;
      const complaintEmail = values.contactEmail.trim();
      const reference = data?.data?.trackingId || '';
      const details = {
        fullName: values.fullName,
        phone: complaintPhone,
        carBrand: values.carBrand,
        carModel: values.carModel,
        complaintDate: values.complaintDate,
        complaintDescription: values.complaintDescription,
      };
      setValues(initialState);
      setStatus({
        type: 'success',
        message: 'Your complaint was submitted successfully.',
      });
      if (reference) {
        setTicket({ reference, phone: complaintPhone, email: complaintEmail, type: 'complaint', details });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Something went wrong while submitting. Please try again or call us.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {status.message && (
          <Alert
            type={status.type}
            message={status.message}
            onClose={() => setStatus({ type: null, message: '' })}
          />
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Full Name"
            name="fullName"
            value={values.fullName}
            onChange={handleChange}
            error={errors.fullName}
            placeholder="e.g. Jordan Smith"
          />
          <FormField
            label="Phone Number"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            error={errors.phone}
            placeholder={businessInfo.phone}
          />
          <FormField
            label="Email (optional — for updates)"
            name="contactEmail"
            type="email"
            required={false}
            value={values.contactEmail}
            onChange={handleChange}
            error={errors.contactEmail}
            placeholder="you@example.com"
          />
          <FormField
            label="Car Brand"
            name="carBrand"
            value={values.carBrand}
            onChange={handleChange}
            error={errors.carBrand}
            placeholder="e.g. Honda"
          />
          <FormField
            label="Car Model"
            name="carModel"
            value={values.carModel}
            onChange={handleChange}
            error={errors.carModel}
            placeholder="e.g. Civic 2021"
          />
          <FormField
            label="Complaint Date"
            name="complaintDate"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={values.complaintDate}
            onChange={handleChange}
            error={errors.complaintDate}
          />
        </div>

        <FormField
          label="Complaint Description"
          name="complaintDescription"
          type="textarea"
          rows={5}
          value={values.complaintDescription}
          onChange={handleChange}
          error={errors.complaintDescription}
          placeholder="Tell us what went wrong so we can make it right..."
        />

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <MessageSquareWarning className="h-4 w-4" />
              Submit Complaint
            </>
          )}
        </button>
      </form>

      {ticket && <TicketModal ticket={ticket} onClose={() => setTicket(null)} />}
    </>
  );
}
