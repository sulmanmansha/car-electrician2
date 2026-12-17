import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';
import AppointmentForm from '../components/AppointmentForm';
import { businessInfo, siteImages } from '../data/content';

const highlights = [
  {
    icon: Phone,
    title: 'Confirmed by phone',
    text: 'We call to lock in your time and let you know what to expect before you arrive.',
  },
  {
    icon: Clock,
    title: 'Same-day slots',
    text: 'Many jobs can be done the same day. Pick your preferred date and we will find a slot.',
  },
  {
    icon: ShieldCheck,
    title: 'No charge until approved',
    text: 'You get a clear quote first. No work begins and no payment is taken without your go-ahead.',
  },
];

/** Book - dedicated, focused appointment page. */
export default function Book() {
  return (
    <>
      {/* Header */}
      <section className="page-hero">
        <img
          className="page-hero-image"
          src={siteImages.pageHeaders.book}
          alt=""
          aria-hidden="true"
        />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="eyebrow section-eyebrow">Book a Service</span>
          <h1>Book your service appointment</h1>
          <p>
            Tell us what your car is doing and pick a date that suits you. Our team
            confirms every booking by phone before any work begins.
          </p>
        </div>
      </section>

      {/* Form + reassurance */}
      <section className="section-spacing">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <span className="eyebrow section-eyebrow">
              <CalendarCheck className="h-4 w-4" /> Appointment request
            </span>
            <h2 className="mt-5 text-3xl font-bold uppercase">Two minutes to book</h2>
            <p className="mt-4 text-muted">
              Fill in the details below. We use them only to prepare for your visit
              and to confirm your slot — nothing else.
            </p>

            <div className="mt-10 space-y-6">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <span className="service-icon shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base uppercase">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <p className="text-sm text-muted">Questions before you book?</p>
              <a href={`tel:${businessInfo.tel}`} className="mt-2 flex items-center gap-2 text-ink transition hover:text-accent">
                <Phone className="h-4 w-4 text-accent" /> {businessInfo.phone}
              </a>
              <a href="mailto:service@voltedgeauto.com" className="mt-2 flex items-center gap-2 text-ink transition hover:text-accent">
                <Mail className="h-4 w-4 text-accent" /> service@voltedgeauto.com
              </a>
              <Link to="/contact" className="accent-link mt-5">
                See contact details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="panel p-6 sm:p-8">
              <AppointmentForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
