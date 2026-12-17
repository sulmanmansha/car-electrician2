import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Telescope,
  Heart,
  BadgeCheck,
  Users,
  Award,
  Wrench,
  ThumbsUp,
  Building2,
  Zap,
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';

const values = [
  {
    icon: Target,
    title: 'Our Mission',
    text: 'To deliver honest, accurate and affordable car electrical repair so every driver leaves with a vehicle they can trust.',
  },
  {
    icon: Telescope,
    title: 'Our Vision',
    text: "To be the region's most trusted auto-electric shop, known for diagnostic precision and genuine customer care.",
  },
  {
    icon: Heart,
    title: 'Core Values',
    text: 'Integrity first. We explain the problem in plain language, quote fairly, and never replace parts you do not need.',
  },
];

const milestones = [
  { year: '2018', title: 'The Beginning', text: 'Started learning the craft of automotive electrical repair, building a strong foundation in diagnostics and technical skills.', icon: Wrench },
  { year: '2020', title: 'Mastering Electrical & AC', text: 'Gained two years of hands-on training in automotive electrical systems, car AC repair and diagnostics.', icon: Building2 },
  { year: '2022', title: 'Advanced Technology', text: 'Expanded expertise in EV and hybrid systems, gaining practical experience in modern vehicle technologies and diagnostics.', icon: Zap },
  { year: '2025', title: 'Major Achievement', text: 'Established his own workshop after years of training and experience, servicing 5,000+ vehicles with a 4.5-star rating.', icon: Award },
];

const team = [
  { name: 'Abu sufyan', role: 'Master Electrician & Founder', photo: '/images/team/abu-sufyan.png' },
  { name: 'Aisha Khan', role: 'Diagnostics Specialist', photo: '/images/team/abu-sufyan.png' },
  { name: 'Marco Bianchi', role: 'Wiring & Harness Lead', photo: '/images/team/abu-sufyan.png' },
  { name: 'Lena Park', role: 'Customer Care Manager', photo: '/images/team/abu-sufyan.png' },
];

/** About - company story, mission/vision/values, milestones and team. */
export default function About() {
  const storyRef = useRef(null);
  const valuesSectionRef = useRef(null);
  const teamRef = useRef(null);
  const journeyRef = useRef(null);
  const [storyVisible, setStoryVisible] = useState(false);
  const [valuesVisible, setValuesVisible] = useState(false);
  const [teamVisible, setTeamVisible] = useState(false);
  const [journeyVisible, setJourneyVisible] = useState(false);
  const [journeyLineDrawn, setJourneyLineDrawn] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [hoveredMilestone, setHoveredMilestone] = useState(null);
  const activeMilestone = hoveredMilestone ?? selectedMilestone ?? 0;
  const hasActiveMilestone = hoveredMilestone !== null || selectedMilestone !== null;
  const timelineProgress = activeMilestone / (milestones.length - 1);

  useEffect(() => {
    const section = storyRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStoryVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = valuesSectionRef.current;
    if (!section) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setValuesVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setValuesVisible(true);
      observer.disconnect();
    }, { threshold: 0, rootMargin: '0px 0px 12% 0px' });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = teamRef.current;
    if (!section) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setTeamVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setTeamVisible(true);
      observer.disconnect();
    }, { threshold: 0, rootMargin: '0px 0px 12% 0px' });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = journeyRef.current;
    if (!section) return undefined;

    let previousScrollY = window.scrollY;
    let isScrollingDown = false;
    let sectionIsIntersecting = false;
    let scrollDirectionTimeout;

    const observer = new IntersectionObserver(([entry]) => {
      sectionIsIntersecting = entry.isIntersecting;
      if (entry.isIntersecting && isScrollingDown) {
        setJourneyVisible(true);
        observer.disconnect();
        window.removeEventListener('scroll', handleScroll);
      }
    }, { threshold: 0.12 });

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      isScrollingDown = currentScrollY > previousScrollY;
      previousScrollY = currentScrollY;

      window.clearTimeout(scrollDirectionTimeout);
      if (!isScrollingDown) return;

      if (sectionIsIntersecting) {
        setJourneyVisible(true);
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

  return (
    <>
      <section className="about-hero">
        <div className="about-hero-inner">
          <div className="about-hero-copy">
            <span className="eyebrow section-eyebrow about-hero-label">ABOUT US</span>
            <h1 className="about-hero-heading">
              <span className="about-hero-heading-line"><span>YOUR TRUSTED AUTO</span></span>
              <span className="about-hero-heading-line">
                <span className="about-hero-heading-accent"> ELECTRICAL EXPERTS.</span>
              </span>
            </h1>
            <p className="about-hero-description about-hero-description-reveal">
              At Sufyan Auto, we specialize in car electrical repairs, computer diagnostics,
              and car AC services. With over 10 years of experience, our goal is simple: to
              keep your car running safely and reliably through honest service and expert care.
            </p>
            <div className="about-hero-actions">
              <Link to="/services" className="btn btn-primary">Explore Our Services</Link>
              <Link to="/contact" className="btn btn-ghost">Contact Us</Link>
            </div>
          </div>
          <div className="about-hero-visual">
            <img
              className="about-hero-image"
              src="/electrion-1%20(2).png"
              alt="Sufyan at work in his automotive workshop"
            />
            <div className="about-story-experience about-hero-experience" aria-label="Over 10 years of expertise">
              <p>08+</p>
              <span>Years of expertise</span>
            </div>
          </div>
        </div>
      </section>

      {/* Story + image */}
      <section
        ref={storyRef}
        className={`section-spacing about-story-section${storyVisible ? ' is-visible' : ''}`}
      >
        <div className="about-story-layout">
          <div className="about-story-visual">
            <img
              src="/images/mechanic-battery-feature.jpg"
              alt="Automotive technician testing a vehicle's electrical system with a multimeter"
              loading="lazy"
              className="about-story-image"
            />
          </div>
          <div className="about-story-content">
            <span className="eyebrow section-eyebrow about-story-label">OUR STORY</span>
            <h2 className="about-story-heading">
              <span className="about-story-heading-line"><span>BUILT ON EXPERIENCE.</span></span>
              <span className="about-story-heading-line">
                <span className="about-story-accent">DRIVEN BY TRUST.</span>
              </span>
            </h2>
            <div className="about-story-description">
              <p className="about-story-paragraph">
                For over a decade, Sufyan Auto has specialized in automotive electrical
                repairs, computer diagnostics, and car AC services.
              </p>
              <p className="about-story-paragraph">
                We believe in honest advice, expert workmanship, and reliable solutions that
                keep your vehicle running at its best.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section
        ref={valuesSectionRef}
        className={`about-values-section section-spacing border-y border-line bg-surface-deep${valuesVisible ? ' is-visible' : ''}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-heading is-centered about-journey-heading">
            <span className="eyebrow section-eyebrow">OUR FOUNDATION</span>
            <h2><span>WHAT DRIVES US</span></h2>
            <p>The principles that guide our work and define our commitment to every customer.</p>
          </div>
          <div className="about-values-grid mt-14">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <article key={value.title} className="about-value-card">
                  <div className="about-value-card-top">
                    <span className="about-value-icon-badge" aria-hidden="true">
                      <Icon className="h-8 w-8" />
                    </span>
                    <span className="about-value-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="about-value-heading">{value.title}</h3>
                  <span className="about-value-accent-line" aria-hidden="true" />
                  <p className="about-value-description">{value.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section
        ref={journeyRef}
        className={`about-journey-section section-spacing${journeyVisible ? ' is-visible' : ''}${journeyLineDrawn ? ' is-drawn' : ''}${hasActiveMilestone ? ' has-interaction' : ''}`}
      >
        <div className="about-journey-container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="section-heading is-centered about-journey-heading">
            <span className="eyebrow section-eyebrow">Our journey</span>
            <h2><span>Milestones over the years</span></h2>
            <p>From a single bay to a full-service electrical workshop.</p>
          </div>
          <div
            className="about-journey-timeline"
            style={{ '--journey-progress': timelineProgress }}
          >
            <span className="about-journey-track" aria-hidden="true" />
            <span
              className="about-journey-progress"
              aria-hidden="true"
              onAnimationEnd={() => setJourneyLineDrawn(true)}
            />
            <ol className="about-journey-grid">
              {milestones.map((milestone, index) => {
                const Icon = milestone.icon;
                const isActive = activeMilestone === index;
                const isPassed = index < activeMilestone;
                const isInteracted = isActive && hasActiveMilestone;
                return (
                  <li
                    key={milestone.year}
                    className={`about-journey-item${isActive ? ' is-current' : ''}${isPassed ? ' is-passed' : ''}${isInteracted ? ' is-interacted' : ''}`}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') {
                        setHoveredMilestone(index);
                        if (journeyVisible) setJourneyLineDrawn(true);
                      }
                    }}
                    onPointerLeave={(event) => {
                      const nextItem = event.relatedTarget instanceof Element
                        ? event.relatedTarget.closest('.about-journey-item')
                        : null;
                      if (event.pointerType === 'mouse' && !nextItem) {
                        setHoveredMilestone(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="about-journey-node"
                      aria-label={`Select ${milestone.year} milestone`}
                      aria-pressed={selectedMilestone === index}
                      onClick={(event) => {
                        if (event.detail === 0 || window.matchMedia('(pointer: coarse)').matches) {
                          setSelectedMilestone((current) => current === index ? null : index);
                          if (journeyVisible) setJourneyLineDrawn(true);
                        }
                      }}
                      onFocus={() => {
                        setHoveredMilestone(index);
                        if (journeyVisible) setJourneyLineDrawn(true);
                      }}
                      onBlur={(event) => {
                        const nextItem = event.relatedTarget instanceof Element
                          ? event.relatedTarget.closest('.about-journey-item')
                          : null;
                        if (!nextItem) setHoveredMilestone(null);
                      }}
                    />
                    <span className="about-journey-connector" aria-hidden="true" />
                    <article className="about-milestone-card">
                      <div className="about-milestone-card-top">
                        <h3 className="about-milestone-year">{milestone.year}</h3>
                        <span className="about-milestone-icon" aria-hidden="true">
                          <Icon className="h-6 w-6" />
                        </span>
                      </div>
                      <h4 className="about-milestone-title">{milestone.title}</h4>
                      <p className="about-milestone-description">{milestone.text}</p>
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Team */}
      <section
        ref={teamRef}
        className={`about-team-section section-spacing relative overflow-hidden border-y border-line bg-surface-deep${teamVisible ? ' is-visible' : ''}`}
      >
        <span className="watermark" style={{ top: '1.5rem', right: '2rem' }} aria-hidden="true">TEAM</span>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="about-team-section-heading">
            <SectionHeading
              eyebrow="The team"
              title={<span>People who know your car inside out</span>}
              subtitle="Friendly, certified and genuinely invested in fixing your vehicle right."
            />
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => {
              const Icon = member.icon;
              return (
                <article key={member.name} className="about-team-card">
                  <div className="about-team-card-top">
                    {member.photo ? (
                      <img
                        className="about-team-photo"
                        src={member.photo}
                        alt={`${member.name} portrait`}
                        loading="lazy"
                      />
                    ) : (
                      <span className="about-team-icon" aria-hidden="true">
                        <Icon className="h-8 w-8" />
                      </span>
                    )}
                  </div>
                  <h3 className="about-team-heading">{member.name}</h3>
                  <span className="about-team-accent-line" aria-hidden="true" />
                  <p className="about-team-description">{member.role}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

    </>
  );
}
