import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { services, siteImages } from '../data/content';

const serviceImages = [
  siteImages.gallery.diagnostics,
  siteImages.gallery.battery,
  siteImages.gallery.repair,
  siteImages.gallery.wiring,
  siteImages.gallery.tools,
  siteImages.gallery.multimedia,
  siteImages.gallery.audio,
  siteImages.gallery.lighting,
  siteImages.gallery.camera,
];

export default function ServicesSection({
  showViewAllButton = true,
  showAdditionalServices = false,
  id,
  className,
}) {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const visibleServices = showAdditionalServices
    ? services
    : services.filter((service) => service.showOnHome !== false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`home-services-section section-spacing${isVisible ? ' is-visible' : ''}${className ? ` ${className}` : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="OUR SERVICES"
          title="EXPERT SOLUTIONS FOR YOUR CAR"
        />
        <div className="home-services-grid mt-14 grid grid-cols-1 gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service, index) => {
            const Icon = service.icon;
            return (
              <article key={service.title} className="home-service-card">
                <div className="home-service-image-wrap">
                  <img
                    className="home-service-image"
                    src={serviceImages[index]}
                    alt=""
                    loading="lazy"
                  />
                </div>
                <div className="home-service-panel">
                  <span className="home-service-icon" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <Link to="/services" className="home-service-link">
                    Read More
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        {showViewAllButton ? (
          <div className="home-services-action mt-14 text-center">
            <Link to="/services" className="btn btn-primary">
              View All Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
