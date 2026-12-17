import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    question: 'What car electrical services do you offer?',
    answer:
      'We handle battery testing and replacement, starter and alternator repairs, wiring and harness work, lighting and electronics, and computer diagnostics.',
  },
  {
    question: 'Do you provide car AC repair and servicing?',
    answer:
      'Yes. Our car AC service includes system inspection, troubleshooting, and servicing to help restore cooling and airflow.',
  },
  {
    question: 'How long does a car repair take?',
    answer:
      'Repair time depends on the fault and the work needed. We diagnose the issue first and explain the repair involved.',
  },
  {
    question: 'Do I need to book an appointment?',
    answer:
      'You can request a visit through our online booking form. Booking ahead helps us understand what your vehicle needs.',
  },
  {
    question: 'Can you diagnose electrical problems in my car?',
    answer:
      'Yes. We use electrical inspections and OBD-II computer scans to identify fault codes and help locate the underlying issue.',
  },
  {
    question: 'How much does car repair cost?',
    answer:
      'Cost depends on the vehicle and the repair required. We can inspect the issue and provide a quote before work begins.',
  },
];

export default function FaqSection() {
  const sectionRef = useRef(null);
  const [activeFaq, setActiveFaq] = useState(0);
  const [isVisible, setIsVisible] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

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
    }, { threshold: 0.15 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => {
      if (motionPreference.matches) setIsVisible(true);
    };

    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`home-faq section-spacing${isVisible ? ' is-visible' : ''}`}
      aria-labelledby="home-faq-heading"
    >
      <div className="home-faq-container">
        <div className="home-faq-intro">
          <span className="section-eyebrow home-faq-reveal">FREQUENTLY ASKED QUESTIONS</span>
          <h2 id="home-faq-heading" className="home-faq-heading home-faq-reveal">
            GOT QUESTIONS? <span>WE HAVE ANSWERS.</span>
          </h2>
          <p className="home-faq-description home-faq-reveal">
            Find answers to common questions about our car electrical, AC repair, and diagnostic services.
          </p>
        </div>

        <div className="home-faq-list" aria-label="Frequently asked questions">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            const questionId = `home-faq-question-${index + 1}`;
            const answerId = `home-faq-answer-${index + 1}`;

            return (
              <article
                className={`home-faq-item home-faq-reveal${isOpen ? ' is-open' : ''}`}
                key={faq.question}
                style={{ '--home-faq-item-index': index }}
              >
                <h3 className="home-faq-item-heading">
                  <button
                    className="home-faq-question"
                    id={questionId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setActiveFaq(isOpen ? -1 : index)}
                  >
                    <span>{faq.question}</span>
                    <span className={`home-faq-icon${isOpen ? ' is-open' : ''}`} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className={`home-faq-answer${isOpen ? ' is-open' : ''}`}
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  aria-hidden={!isOpen}
                >
                  <div className="home-faq-answer-inner">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="home-faq-footer home-faq-reveal">
          <p>Still have questions?</p>
          <Link to="/contact" className="btn btn-primary home-faq-contact">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
