import { useState } from 'react';
import { Loader2, CalendarCheck } from 'lucide-react';
import FormField from './FormField';
import Alert from './Alert';
import TicketModal from './TicketModal';
import api from '../services/api';
import { businessInfo, serviceOptions } from '../data/content';

const initialState = {
  fullName: '',
  phone: '',
  contactEmail: '',
  carBrand: '',
  carModel: '',
  service: '',
  preferredDate: '',
  problemDescription: '',
};

/**
 * AppointmentForm - the main booking form.
 * Validates input client-side, then POSTs to /api/appointments.
 */
export default function AppointmentForm() {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: null, message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    // Clear field-level error as the user corrects it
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
    if (!values.service) e.service = 'Please select a service.';

    if (!values.preferredDate) e.preferredDate = 'Please choose a date.';
    else {
      const chosen = new Date(values.preferredDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) e.preferredDate = 'Date cannot be in the past.';
    }

    if (!values.problemDescription.trim()) {
      e.problemDescription = 'Please describe the problem.';
    } else if (values.problemDescription.trim().length < 10) {
      e.problemDescription = 'Please add a little more detail (at least 10 characters).';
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
      const { data } = await api.post('/appointments', values);
      const bookingPhone = values.phone;
      const bookingEmail = values.contactEmail.trim();
      const reference = data?.data?.trackingId || '';
      const details = {
        fullName: values.fullName,
        phone: bookingPhone,
        carBrand: values.carBrand,
        carModel: values.carModel,
        service: values.service,
        preferredDate: values.preferredDate,
        problemDescription: values.problemDescription,
      };
      setValues(initialState);
      setStatus({
        type: 'success',
        message: 'Your appointment request was submitted successfully.',
      });
      if (reference) {
        setTicket({ reference, phone: bookingPhone, email: bookingEmail, type: 'appointment', details });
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
          placeholder="e.g. Toyota"
        />
        <FormField
          label="Car Model"
          name="carModel"
          value={values.carModel}
          onChange={handleChange}
          error={errors.carModel}
          placeholder="e.g. Camry 2019"
        />
        <FormField
          label="Required Service"
          name="service"
          type="select"
          options={serviceOptions}
          value={values.service}
          onChange={handleChange}
          error={errors.service}
        />
        <FormField
          label="Preferred Date"
          name="preferredDate"
          type="date"
          min={new Date().toISOString().split('T')[0]}
          value={values.preferredDate}
          onChange={handleChange}
          error={errors.preferredDate}
        />
      </div>

      <FormField
        label="Problem Description"
        name="problemDescription"
        type="textarea"
        rows={5}
        value={values.problemDescription}
        onChange={handleChange}
        error={errors.problemDescription}
        placeholder="Describe the electrical issue you are experiencing..."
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
            <CalendarCheck className="h-4 w-4" />
            Request Appointment
          </>
        )}
      </button>
      </form>

      {ticket && <TicketModal ticket={ticket} onClose={() => setTicket(null)} />}
    </>
  );
}
