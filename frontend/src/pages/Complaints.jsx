import { Link } from 'react-router-dom';
import {
  MessageSquareWarning,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import ComplaintForm from '../components/ComplaintForm';
import { businessInfo, siteImages } from '../data/content';

const process = [
  {
    icon: MessageSquareWarning,
    title: 'Tell us what happened',
    text: 'Share the details of your visit using the form. The more specific you are, the faster we can look into it.',
  },
  {
    icon: Clock,
    title: 'Owner review within 48 hours',
    text: 'Every complaint goes straight to the owner, who reviews it personally and gets back to you.',
  },
  {
    icon: ShieldCheck,
    title: 'We make it right',
    text: 'We never charge for a return visit on the same fault and will work with you on a fair resolution.',
  },
];

/** Complaints - dedicated page for customers to report a service issue. */
export default function Complaints() {
  return (
    <>
      {/* Header */}
      <section className="page-hero">
        <img
          className="page-hero-image"
          src={siteImages.pageHeaders.complaints}
          alt=""
          aria-hidden="true"
        />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="eyebrow section-eyebrow">Customer Support</span>
          <h1>Tell us how we can do better</h1>
          <p>
            Not happy with a recent visit? We take every complaint seriously.
            Tell us what happened and the owner will personally review it.
          </p>
        </div>
      </section>

      {/* Form + process */}
      <section className="section-spacing">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <span className="eyebrow section-eyebrow">
              <MessageSquareWarning className="h-4 w-4" /> Raise a complaint
            </span>
            <h2 className="mt-5 text-3xl font-bold uppercase">We're listening</h2>
            <p className="mt-4 text-muted">
              Your feedback helps us improve. Fill in the form and we will get
              back to you within two business days — no call centre, no runaround.
            </p>

            <div className="mt-10 space-y-6">
              {process.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex items-start gap-4">
                    <span className="service-icon shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base uppercase">{step.title}</h3>
                      <p className="mt-1 text-sm text-muted">{step.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <p className="text-sm text-muted">Prefer to talk it through?</p>
              <a href={`tel:${businessInfo.tel}`} className="mt-2 flex items-center gap-2 text-ink transition hover:text-accent">
                <Phone className="h-4 w-4 text-accent" /> {businessInfo.phone}
              </a>
              <a href="mailto:service@voltedgeauto.com" className="mt-2 flex items-center gap-2 text-ink transition hover:text-accent">
                <Mail className="h-4 w-4 text-accent" /> service@voltedgeauto.com
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="panel p-6 sm:p-8">
              <ComplaintForm />
            </div>
          </div>
        </div>
      </section>

      {/* CTA back to booking */}
      <section className="section-spacing border-t border-line bg-surface-deep">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 border border-line border-l-4 border-l-accent bg-card px-8 py-10 sm:px-12 lg:flex-row lg:text-left">
            <div>
              <h2 className="text-2xl font-bold uppercase">Need to book a service instead?</h2>
              <p className="mt-3 text-muted">Bookings live on our contact page.</p>
            </div>
            <Link to="/book" className="btn btn-primary">
              Book an Appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
