import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, CalendarCheck, ArrowRight } from 'lucide-react';
import FaqSection from '../components/FaqSection';
import { businessInfo, siteImages } from '../data/content';

const MAP_EMBED_URL = 'https://maps.google.com/maps?q=Sufyan+Auto+Electrician+%26+Car+AC+Lahore,+Airport+Rd,+Khuda+Buksh+Colony,+Lahore&t=&z=15&ie=UTF8&iwloc=B&output=embed';
const SHOP_MAPS_URL = 'https://share.google/vwnpcIOR73LeO55hU';

const contactInfo = [
  {
    icon: MapPin,
    title: 'Visit Us',
    lines: [businessInfo.address],
  },
  {
    icon: Phone,
    title: 'Call Us',
    lines: [businessInfo.phone, 'Available for bookings'],
  },
  {
    icon: Mail,
    title: 'Email Us',
    lines: ['sa7074502@gmail.com', 'Replies within 1 business day'],
  },
  {
    icon: Clock,
    title: 'Working Hours',
    lines: [businessInfo.workingHours],
  },
];

/** Contact - contact details, map and a link to the dedicated booking page. */
export default function Contact() {
  return (
    <>
      {/* Header */}
      <section className="page-hero">
        <img className="page-hero-image" src={siteImages.pageHeaders.contact} alt="" aria-hidden="true" />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="eyebrow section-eyebrow">Contact</span>
          <h1>Come see us or get in touch</h1>
          <p>
            Address, phone, email and opening hours — everything you need to reach
            the VoltEdge Auto team.
          </p>
        </div>
      </section>

      {/* Contact info cards */}
      <section className="section-spacing">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="service-card">
                  <span className="service-icon"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-4">{item.title}</h3>
                  {item.lines.map((line) => (
                    <p key={line} className="mt-1 text-sm text-muted">{line}</p>
                  ))}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="section-spacing border-y border-line bg-surface-deep">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 border border-line border-l-4 border-l-accent bg-card px-8 py-10 sm:px-12 lg:flex-row lg:text-left">
            <div>
              <span className="eyebrow section-eyebrow"><CalendarCheck className="h-4 w-4" /> Online booking</span>
              <h2 className="mt-4 text-2xl font-bold uppercase sm:text-3xl">Ready to book a service?</h2>
              <p className="mt-3 text-muted">
                Use our dedicated booking page to pick a date and tell us what's wrong.
              </p>
            </div>
            <Link to="/book" className="btn btn-primary">
              Book an Appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <FaqSection />

      {/* Map */}
      <section className="section-spacing">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold uppercase">Find our workshop</h2>
            <span className="section-label section-eyebrow">Lahore, Pakistan</span>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-accent/40">
            <iframe
              title="Sufyan Auto Electrician & Car AC Lahore location"
              src={MAP_EMBED_URL}
              width="100%"
              height="350"
              className="block h-[350px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-3 top-3 z-10 rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-md transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
