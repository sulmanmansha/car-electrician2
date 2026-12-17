import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  SlidersHorizontal,
  Youtube,
} from 'lucide-react';
import { businessInfo } from '../data/content';

const email = 'sa7074502@gmail.com';
const whatsappMessage = 'Hello, I would like to inquire about your services. Could you please assist me?';
const whatsappUrl = `https://wa.me/${businessInfo.tel.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

const exploreLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
];

const serviceLinks = [
  'Battery Testing & Replacement',
  'ECU & Computer Diagnostics',
  'Alternator & Starter Repair',
  'Wiring & Harness Repair',
  'Lighting & Electronics',
  'Car AC Service',
];

const supportLinks = [
  { to: '/book', label: 'Book a Service' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/complaints', label: 'Complaints' },
  { to: '/track', label: 'Track Request' },
];

/**
 * Footer - shared site footer with navigation, service links and contact details.
 */
export default function Footer({ isMotorsLayout, onToggleLayout }) {
  const footerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const year = new Date().getFullYear();

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.05 });

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={footerRef} className={`footer${isVisible ? ' is-visible' : ''}`}>
      <video
        className="footer-background-video"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      >
        <source src="/footer-bg.mp4" type="video/mp4" />
      </video>
      <div className="footer-inner">
        <div className="footer-top">
          <Link to="/" className="navbar-brand" aria-label="Sufyan Auto Electrician home">
            <img
              src="/sufyan-auto-logo.png"
              alt="Sufyan Auto Electrician"
              className="footer-logo-image"
            />
          </Link>
          <div className="footer-socials" aria-label="Social media">
            <a href="#" aria-label="Facebook" className="footer-social">
              <Facebook className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#" aria-label="Instagram" className="footer-social">
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#" aria-label="YouTube" className="footer-social">
              <Youtube className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer-main-grid">
          <section className="footer-column" aria-labelledby="footer-explore-heading">
            <h2 id="footer-explore-heading" className="footer-heading">Explore</h2>
            <ul className="footer-list">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer-link">{link.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="footer-column" aria-labelledby="footer-services-heading">
            <h2 id="footer-services-heading" className="footer-heading">Our Services</h2>
            <ul className="footer-list">
              {serviceLinks.map((service) => (
                <li key={service} className="footer-service">{service}</li>
              ))}
            </ul>
          </section>

          <section className="footer-column" aria-labelledby="footer-support-heading">
            <h2 id="footer-support-heading" className="footer-heading">Quick Support</h2>
            <ul className="footer-list">
              {supportLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer-link">{link.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="footer-column" aria-labelledby="footer-contact-heading">
            <h2 id="footer-contact-heading" className="footer-heading">Get In Touch</h2>
            <div className="footer-contact-card">
              <ul className="footer-contact-list">
                <li className="footer-contact-item">
                  <MapPin className="footer-contact-icon" aria-hidden="true" />
                  <span>{businessInfo.address}</span>
                </li>
                <li className="footer-contact-item">
                  <Phone className="footer-contact-icon" aria-hidden="true" />
                  <a href={`tel:${businessInfo.tel}`} className="footer-link">{businessInfo.phone}</a>
                </li>
                <li className="footer-contact-item">
                  <Mail className="footer-contact-icon" aria-hidden="true" />
                  <a href={`mailto:${email}`} className="footer-link">{email}</a>
                </li>
                <li className="footer-contact-item">
                  <Clock className="footer-contact-icon" aria-hidden="true" />
                  <span>{businessInfo.workingHours}</span>
                </li>
              </ul>
              <Link to="/book" className="btn btn-primary footer-booking">
                Book a Service
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-meta">
            <span>© {year} Sufyan Auto Electrician. All rights reserved.</span>
            <button
              type="button"
              onClick={onToggleLayout}
              aria-label={isMotorsLayout ? 'Switch to comfortable layout' : 'Switch to compact layout'}
              aria-pressed={isMotorsLayout}
              className="footer-layout-toggle"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-question"
          >
            Have a question? Talk to us.
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
