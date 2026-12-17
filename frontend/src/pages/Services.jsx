import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
import FaqSection from '../components/FaqSection';
import ServicesSection from '../components/ServicesSection';
import { servicePricingPlans, services, siteImages } from '../data/content';

/** Services - full list of services, what's included, and a pricing guide. */
export default function Services() {
  const scrollToServices = (event) => {
    event.preventDefault();
    document.getElementById('services-listing')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <>
      {/* Header */}
      <section className="page-hero services-hero">
        <img className="page-hero-image" src={siteImages.pageHeaders.services} alt="" aria-hidden="true" />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="services-hero-copy">
            <span className="eyebrow section-eyebrow services-hero-eyebrow">OUR SERVICES</span>
            <h1 className="services-hero-heading">
              <span className="services-hero-heading-line">
                <span>COMPLETE CAR</span>
              </span>
              <span className="services-hero-heading-line services-hero-heading-accent">
                <span>ELECTRICAL CARE</span>
              </span>
            </h1>
            <p className="services-hero-description">
              From simple battery swaps to full rewiring – we cover every electrical system in your vehicle.
            </p>
            <div className="services-hero-actions">
              <Link to="/book" className="btn btn-primary services-hero-button">
                BOOK APPOINTMENT
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#services-listing"
                className="btn btn-ghost services-hero-button"
                onClick={scrollToServices}
              >
                EXPLORE SERVICES
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <ServicesSection
        id="services-listing"
        className="services-listing-section"
        showViewAllButton={false}
        showAdditionalServices
      />

      {/* Service pricing guide */}
      <section className="section-spacing border-y border-line bg-surface-deep">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Service pricing"
            title="Service Pricing Guide"
            subtitle="Indicative pricing — final quotes given after inspection."
          />
          <div className="service-pricing-grid mt-14">
            {servicePricingPlans.map((plan) => (
              <article
                key={plan.name}
                className={`service-pricing-card${plan.featured ? ' is-featured' : ''}`}
              >
                <h3>{plan.name}</h3>
                <div className="service-pricing-price">
                  {plan.price === 'On Request' ? (
                    <span className="service-pricing-price-request">{plan.price}</span>
                  ) : (
                    <>
                      <span className="service-pricing-currency">PKR</span>
                      <span className="service-pricing-price-value">{plan.price}</span>
                    </>
                  )}
                </div>
                <ul className="service-pricing-services">
                  {plan.serviceTitles.map((title) => {
                    const service = services.find((item) => item.title === title);
                    const cardTitle = service.pricing.title ?? service.title;

                    return (
                      <li key={title} className="service-pricing-service">
                        <ChevronRight className="service-pricing-chevron" aria-hidden="true" />
                        <h4>{cardTitle}</h4>
                        <span className="service-pricing-service-price">
                          {service.pricing.price}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Link to="/book" className="service-pricing-cta">
                  Get a Quote
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FaqSection />

    </>
  );
}
