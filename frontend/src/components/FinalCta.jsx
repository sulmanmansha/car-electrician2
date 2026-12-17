import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PhoneCall } from 'lucide-react';
import { businessInfo } from '../data/content';

export default function FinalCta() {
  const ctaRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const cta = ctaRef.current;
    if (!cta) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });

    observer.observe(cta);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="home-final-cta-section section-spacing">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ctaRef}
          className={`home-final-cta-card${isVisible ? ' is-visible' : ''}`}
        >
          <div className="home-final-cta-content">
            <span className="home-final-cta-eyebrow section-eyebrow home-final-cta-reveal">
              YOUR JOURNEY STARTS HERE
            </span>
            <h2 className="home-final-cta-heading">
              <span className="home-final-cta-heading-line home-final-cta-reveal">
                DRIVE WITH CONFIDENCE.
              </span>
              <span className="home-final-cta-heading-line home-final-cta-heading-accent home-final-cta-reveal">
                LEAVE THE REST TO US.
              </span>
            </h2>
            <p className="home-final-cta-description home-final-cta-reveal">
              Expert care for your car. Peace of mind for every journey.
            </p>
            <div className="home-final-cta-actions home-final-cta-reveal">
              <Link to="/book" className="btn home-final-cta-button home-final-cta-book">
                BOOK APPOINTMENT
                <ArrowRight className="home-final-cta-arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={`tel:${businessInfo.tel}`}
                className="btn home-final-cta-button home-final-cta-call"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                CALL NOW
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
