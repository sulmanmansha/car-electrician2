import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Loader2, MessageSquareWarning, Search } from 'lucide-react';
import api from '../services/api';
import Alert from '../components/Alert';
import StatusModal from '../components/StatusModal';
import { businessInfo, siteImages } from '../data/content';

/** Track - public status lookup using the reference sent after submission. */
export default function Track() {
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('type') === 'complaint' ? 'complaint' : 'appointment');
  const [values, setValues] = useState({
    trackingId: params.get('ref') || '',
    phone: '',
  });
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState({ type: null, message: '' });
  const [loading, setLoading] = useState(false);

  const isComplaint = type === 'complaint';
  const endpoint = isComplaint ? '/complaints/track' : '/appointments/track';

  const switchType = (nextType) => {
    setType(nextType);
    setResult(null);
    setFeedback({ type: null, message: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback({ type: null, message: '' });
    setResult(null);
    setLoading(true);

    try {
      const { data } = await api.post(endpoint, {
        trackingId: values.trackingId.trim(),
        phone: values.phone.trim(),
      });
      setResult(data.data);
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error.response?.data?.message ||
          'Unable to check the status right now. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <img
          className="page-hero-image"
          src={siteImages.pageHeaders.book}
          alt=""
          aria-hidden="true"
        />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="eyebrow section-eyebrow">Track Your Request</span>
          <h1>Know exactly where things stand</h1>
          <p>
            Enter the reference number from your confirmation and the phone number you
            used. No sign-in needed — just the details you gave us.
          </p>
        </div>
      </section>

      <section className="section-spacing">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <span className="eyebrow section-eyebrow">
              <Search className="h-4 w-4" /> Status lookup
            </span>
            <h2 className="mt-5 text-3xl font-bold uppercase">Simple, private and instant</h2>
            <p className="mt-4 text-muted">
              We match your reference number with your phone number before showing any
              details, so your information stays yours.
            </p>

            <div className="mt-8 flex flex-col gap-3 border-l-2 border-accent pl-5 text-sm text-muted">
              <p>
                <span className="font-bold text-ink">Where is my reference?</span>
                <br />
                It was shown right after you submitted the form. It looks like{' '}
                <span className="font-semibold text-accent">VE-2026-A1B2C3D4</span>.
              </p>
              <p>
                <span className="font-bold text-ink">No reference handy?</span>
                <br />
                Give us a call and we will find it for you.
              </p>
            </div>

            <Link to="/contact" className="accent-link mt-8">
              See contact details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-6 lg:col-span-3">
            <div className="panel p-6 sm:p-8">
              <div className="track-type-toggle" role="group" aria-label="Request type">
                <button
                  type="button"
                  onClick={() => switchType('appointment')}
                  className={!isComplaint ? 'is-active' : ''}
                >
                  <CalendarCheck className="h-4 w-4" />
                  Appointment
                </button>
                <button
                  type="button"
                  onClick={() => switchType('complaint')}
                  className={isComplaint ? 'is-active' : ''}
                >
                  <MessageSquareWarning className="h-4 w-4" />
                  Complaint
                </button>
              </div>

              {feedback.message && (
                <div className="mt-6">
                  <Alert
                    type={feedback.type}
                    message={feedback.message}
                    onClose={() => setFeedback({ type: null, message: '' })}
                  />
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <label className="field-label" htmlFor="tracking-id">
                  Reference Number
                </label>
                <input
                  id="tracking-id"
                  name="trackingId"
                  className="field-input uppercase"
                  placeholder="VE-2026-A1B2C3D4"
                  value={values.trackingId}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, trackingId: event.target.value }))
                  }
                  required
                />

                <label className="field-label" htmlFor="tracking-phone">
                  Phone Number Used
                </label>
                <input
                  id="tracking-phone"
                  name="phone"
                  type="tel"
                  className="field-input"
                  placeholder={businessInfo.phone}
                  value={values.phone}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, phone: event.target.value }))
                  }
                  required
                />

                <button type="submit" disabled={loading} className="btn btn-primary w-full sm:w-auto">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  {loading ? 'Checking...' : 'Check Status'}
                </button>
              </form>
            </div>

            {result && (
              <StatusModal result={result} type={type} onClose={() => setResult(null)} />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
