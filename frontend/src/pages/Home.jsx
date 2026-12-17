import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import CustomerReviewsSection from '../components/CustomerReviewsSection';
import FaqSection from '../components/FaqSection';
import ServicesSection from '../components/ServicesSection';
import { siteImages, stats, steps } from '../data/content';

function AnimatedStatValue({ value, active }) {
  const match = String(value).match(/^([\d,]+(?:\.\d+)?)(.*)$/);
  const rawNumber = match?.[1] || '0';
  const suffix = match?.[2] || '';
  const target = Number(rawNumber.replace(/,/g, ''));
  const isDecimal = rawNumber.includes('.');
  const [display, setDisplay] = useState(() => `${isDecimal ? '0.0' : '0'}${suffix}`);

  useEffect(() => {
    if (!active) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(String(value));
      return undefined;
    }

    if (!match) {
      setDisplay(String(value));
      return undefined;
    }

    const duration = 1800;
    let frameId = 0;
    let startTime = null;

    const tick = (timestamp) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = isDecimal ? target * eased : Math.round(target * eased);
      const formatted = isDecimal ? current.toFixed(1) : current.toLocaleString('en-US');
      setDisplay(`${formatted}${suffix}`);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frameId);
  }, [active, value]);

  return <>{display}</>;
}

/**
 * Home - landing page with a full-width hero, stats, services, process,
 * image feature, customer reviews and a final CTA.
 */
export default function Home() {
  const statsRef = useRef(null);
  const processRef = useRef(null);
  const workshopRef = useRef(null);
  const expertiseRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [processVisible, setProcessVisible] = useState(false);
  const [workshopVisible, setWorkshopVisible] = useState(false);
  const [expertiseVisible, setExpertiseVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const section = statsRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStatsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = processRef.current;
    if (!section) return undefined;

    let previousScrollY = window.scrollY;
    let isScrollingDown = false;
    let sectionIsIntersecting = false;
    let scrollDirectionTimeout;

    const observer = new IntersectionObserver(([entry]) => {
      sectionIsIntersecting = entry.isIntersecting;
      if (entry.isIntersecting && isScrollingDown) {
        setProcessVisible(true);
        observer.disconnect();
        window.removeEventListener('scroll', handleScroll);
      }
    }, { threshold: 0.1 });

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      isScrollingDown = currentScrollY > previousScrollY;
      previousScrollY = currentScrollY;

      window.clearTimeout(scrollDirectionTimeout);
      if (!isScrollingDown) return;

      if (sectionIsIntersecting) {
        setProcessVisible(true);
        observer.disconnect();
        window.removeEventListener('scroll', handleScroll);
        return;
      }

      scrollDirectionTimeout = window.setTimeout(() => {
        isScrollingDown = false;
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    observer.observe(section);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(scrollDirectionTimeout);
    };
  }, []);

  useEffect(() => {
    const image = workshopRef.current;
    if (!image) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setWorkshopVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(image);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = expertiseRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setExpertiseVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);

    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="home-hero">
        <div className="home-hero-media" aria-hidden="true">
          <img
            src={siteImages.hero}
            alt=""
            className="home-hero-image"
            fetchpriority="high"
          />
          {!prefersReducedMotion && (
            <video
              className="home-hero-video"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={siteImages.hero}
              aria-hidden="true"
            >
              <source src="/videos/home-hero.mp4" type="video/mp4" />
            </video>
          )}
        </div>
        <div className="home-hero-main">
          <div className="home-hero-copy">
            <p className="home-hero-eyebrow section-eyebrow">AUTO ELECTRICAL SPECIALISTS</p>
            <h1 className="home-hero-title">
              <span className="home-hero-title-line"><span>EXPERT CARE.</span></span>
              <span className="home-hero-title-line"><span className="home-hero-title-accent">RELIABLE PERFORMANCE.</span></span>
            </h1>
            <p className="home-hero-description">
              Professional car electrical diagnostics and repairs to keep your vehicle running at its best.
            </p>
            <div className="home-hero-actions">
              <Link to="/book" className="btn btn-primary home-hero-button">
                BOOK APPOINTMENT
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/services" className="btn btn-ghost home-hero-button">
                OUR SERVICES
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
        <div
          ref={statsRef}
          className={`home-hero-stats${statsVisible ? ' is-visible' : ''}`}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <dl className="stats-grid">
              {stats.map((stat) => (
                <div key={stat.label} className="stat-card group transition-transform duration-300 hover:-translate-y-1">
                  <dt className="stat-value transition-colors duration-300 group-hover:text-accent"><AnimatedStatValue value={stat.value} active={statsVisible} /></dt>
                  <dd className="stat-label transition-colors duration-300 group-hover:text-accent">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <ServicesSection />

      {/* ---------- How it works ---------- */}
      <section
        ref={processRef}
        className={`home-process-section section-spacing relative overflow-hidden border-y border-line bg-surface-deep${processVisible ? ' is-visible' : ''}`}
      >
        <span className="watermark" style={{ top: '1.5rem', left: '2rem' }} aria-hidden="true">PROCESS</span>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-heading is-centered process-heading">
            <span className="eyebrow section-eyebrow">OUR PROCESS</span>
            <h2>
              Expert Service. <span className="process-heading-accent">Simple Process</span>.
            </h2>
            <p>Getting your car&apos;s electrics sorted is easier than you think. Four steps from booking to back on the road.</p>
          </div>
          <ol className="process-timeline mt-14">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="process-timeline-step">
                  <div className="process-timeline-marker">
                    <span className="process-icon" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              );
            })}
          </ol>
          <div
            ref={workshopRef}
            className={`process-workshop ${workshopVisible ? ' is-visible' : ''}`}
          >
            <img
              src={siteImages.gallery.workshop}
              alt="Vehicle raised on a lift in an automotive workshop"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ---------- Image feature ---------- */}
      <section
        ref={expertiseRef}
        className={`home-expertise-section section-spacing relative overflow-hidden border-y border-line bg-surface-deep${expertiseVisible ? ' is-visible' : ''}`}
      >
        <span className="eyebrow section-eyebrow home-expertise-eyebrow">Why Choose Us</span>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="home-expertise-media relative h-72 overflow-hidden sm:h-96" style={{ clipPath: 'polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 40px 100%, 0 calc(100% - 40px))' }}>
            <img
              src={siteImages.promo}
              alt="Mechanic testing a car battery with diagnostic equipment"
              loading="lazy"
              className="home-expertise-image h-full w-full object-cover"
              style={{ filter: 'brightness(0.8) contrast(1.1) saturate(0.8)' }}
            />
            <span className="absolute bottom-5 left-5 border-l-2 border-accent bg-surface-deep/80 px-4 py-2 section-label section-eyebrow">
              AUTO ELECTRICAL SPECIALIST
            </span>
          </div>
          <div className="home-expertise-copy">
            <h2 className="mt-4 text-4xl font-bold uppercase sm:text-5xl lg:text-6xl">
              Expertise your <span className="home-expertise-accent">car can feel.</span>
            </h2>
            <p className="home-expertise-description mt-5 max-w-xl text-muted">
              Modern vehicles are complex machines. Our diagnostic-first approach finds the
              real fault instead of replacing parts on guesswork — saving you time, money and
              the frustration of a problem that keeps coming back.
            </p>
            <ul className="home-expertise-features mt-8 grid gap-2">
              {[
                'Manufacturer-level diagnostic equipment',
                'Certified automotive electricians',
                'Transparent quotes before any work begins',
              ].map((item) => (
                <li key={item} className="home-expertise-feature flex items-center gap-3 text-sm font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="home-expertise-check h-5 w-5 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/about" className="btn btn-ghost home-expertise-cta mt-9">
              About Sufyan
              <ArrowRight className="home-expertise-arrow h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <CustomerReviewsSection />

      <FaqSection />

    </>
  );
}
