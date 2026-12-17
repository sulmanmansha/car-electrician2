import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const AUTOPLAY_INTERVAL_MS = 3000;
const TRANSITION_DURATION_MS = 700;

// Add only genuine, verified review records and Google summary data here.
const verifiedReviews = [];
const googleReviewSummary = null;

const sampleReviews = [
  {
    id: 'sample-01',
    name: 'Sulman',
    quote: 'Great service and reasonable prices. I am very satisfied with the work and would highly recommend them.',
  },
  {
    id: 'sample-02',
    name: 'Ali',
    quote: 'Very professional and friendly service. They explained the problem clearly and fixed it properly.',
    photo: '/images/customer-reviews/customer-ali.png',
  },
  {
    id: 'sample-03',
    name: 'Waqas',
    quote: 'Excellent car electrical service and quality work. My car is running perfectly now.',
    photo: '/images/customer-reviews/customer-waqas.png',
  },
  {
    id: 'sample-04',
    name: 'Sufyan',
    quote: 'Quick service and a very helpful team. I had a great experience with their work.',
    photo: '/images/customer-reviews/customer-sufyan.png',
  },
  {
    id: 'sample-05',
    name: 'Abdullah',
    quote: 'My car AC is working much better now. Really happy with the service and reasonable charges.',
    photo: '/images/customer-reviews/customer-abdullah.png',
  },
  {
    id: 'sample-06',
    name: 'Zia',
    quote: 'Honest advice and professional service. I appreciate their attention to detail and quality work.',
  },
];

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

function getVisibleCardCount() {
  if (window.matchMedia('(max-width: 640px)').matches) return 1;
  if (window.matchMedia('(max-width: 1024px)').matches) return 2;
  return 3;
}

export default function CustomerReviewsSection() {
  const isDevelopmentPreview = import.meta.env.DEV;
  const reviews = verifiedReviews.length > 0
    ? verifiedReviews
    : isDevelopmentPreview ? sampleReviews : [];
  const sectionRef = useRef(null);
  const touchStartX = useRef(null);
  const trackPositionRef = useRef(reviews.length);
  const activeIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const transitionTimeoutRef = useRef(null);
  const resetFrameRef = useRef(null);
  const pendingReviewRef = useRef(null);
  const [trackPosition, setTrackPosition] = useState(reviews.length);
  const [isTrackResetting, setIsTrackResetting] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isNavigatingToTarget, setIsNavigatingToTarget] = useState(false);
  const [autoplayResetKey, setAutoplayResetKey] = useState(0);
  const [visibleCardCount, setVisibleCardCount] = useState(getVisibleCardCount);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const cardsPerView = Math.min(visibleCardCount, reviews.length);
  const autoplayPaused = isHovered || prefersReducedMotion || !isVisible || isNavigatingToTarget;

  useEffect(() => {
    const updateCardCount = () => setVisibleCardCount(getVisibleCardCount());
    window.addEventListener('resize', updateCardCount);
    return () => window.removeEventListener('resize', updateCardCount);
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);

    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return undefined;
    }

    const section = sectionRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(section);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const trackReviews = [
    ...reviews.map((review, index) => ({ review, index, copy: 'before' })),
    ...reviews.map((review, index) => ({ review, index, copy: 'original' })),
    ...reviews.map((review, index) => ({ review, index, copy: 'after' })),
  ];

  const moveOneCard = useCallback((direction) => {
    if (reviews.length < 2 || isTransitioningRef.current) return false;

    isTransitioningRef.current = true;

    const nextPosition = trackPositionRef.current + direction;
    const nextIndex = (activeIndexRef.current + direction + reviews.length) % reviews.length;
    trackPositionRef.current = nextPosition;
    activeIndexRef.current = nextIndex;
    setTrackPosition(nextPosition);
    setActiveIndex(nextIndex);

    transitionTimeoutRef.current = window.setTimeout(
      () => finishTransitionRef.current(),
      prefersReducedMotion ? 0 : TRANSITION_DURATION_MS + 100,
    );
    return true;
  }, [prefersReducedMotion, reviews.length]);

  const moveTowardPendingReview = useCallback(() => {
    const targetIndex = pendingReviewRef.current;
    if (targetIndex === null) return;

    const forwardSteps = (targetIndex - activeIndexRef.current + reviews.length) % reviews.length;
    if (forwardSteps === 0) {
      pendingReviewRef.current = null;
      setIsNavigatingToTarget(false);
      return;
    }

    moveOneCard(forwardSteps <= reviews.length / 2 ? 1 : -1);
  }, [moveOneCard, reviews.length]);

  const finishTransition = useCallback(() => {
    if (!isTransitioningRef.current) return;

    if (transitionTimeoutRef.current !== null) {
      window.clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }
    isTransitioningRef.current = false;

    const position = trackPositionRef.current;
    const needsReset = position < reviews.length || position >= reviews.length * 2;
    if (needsReset) {
      const resetPosition = position < reviews.length
        ? position + reviews.length
        : position - reviews.length;
      trackPositionRef.current = resetPosition;
      setIsTrackResetting(true);
      setTrackPosition(resetPosition);
      resetFrameRef.current = window.requestAnimationFrame(() => {
        resetFrameRef.current = window.requestAnimationFrame(() => {
          setIsTrackResetting(false);
          moveTowardPendingReview();
        });
      });
      return;
    }

    moveTowardPendingReview();
  }, [moveTowardPendingReview, reviews.length]);

  const finishTransitionRef = useRef(finishTransition);
  finishTransitionRef.current = finishTransition;

  useEffect(() => {
    if (reviews.length < 2 || autoplayPaused) return undefined;

    const timer = window.setTimeout(() => moveOneCard(1), AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, autoplayPaused, autoplayResetKey, moveOneCard, reviews.length]);

  useEffect(() => () => {
    if (transitionTimeoutRef.current !== null) {
      window.clearTimeout(transitionTimeoutRef.current);
    }
    if (resetFrameRef.current !== null) {
      window.cancelAnimationFrame(resetFrameRef.current);
    }
  }, []);

  const handleManualMove = (direction) => {
    pendingReviewRef.current = null;
    setIsNavigatingToTarget(false);
    setAutoplayResetKey((key) => key + 1);
    moveOneCard(direction);
  };

  const showReview = (targetIndex) => {
    setAutoplayResetKey((key) => key + 1);
    if (targetIndex === activeIndexRef.current) {
      pendingReviewRef.current = null;
      setIsNavigatingToTarget(false);
      return;
    }

    pendingReviewRef.current = targetIndex;
    setIsNavigatingToTarget(true);
    moveTowardPendingReview();
  };

  const handleTrackTransitionEnd = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    finishTransition();
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null) return;
    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;

    const swipeDistance = endX - startX;
    if (Math.abs(swipeDistance) >= 48) {
      if (swipeDistance > 0) handleManualMove(-1);
      else handleManualMove(1);
    }
  };

  if (reviews.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className={`home-testimonials section-spacing${isVisible ? ' is-visible' : ''}${prefersReducedMotion ? ' prefers-reduced-motion' : ''}`}
      aria-labelledby="home-customer-reviews-heading"
      aria-roledescription="carousel"
    >
      <div className="home-testimonials-container">
        <header className="home-testimonials-header">
          <span className="home-testimonials-eyebrow section-eyebrow">CUSTOMER REVIEWS</span>
          <h2 id="home-customer-reviews-heading">
            REAL EXPERIENCES. <span>REAL TRUST.</span>
          </h2>
          <p>See what our customers say about their experience with us.</p>
        </header>

        <div
          className="home-testimonials-carousel"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={`home-testimonials-grid${isTrackResetting ? ' is-resetting' : ''}`}
            style={{
              '--visible-card-count': cardsPerView,
              '--track-position': trackPosition,
            }}
            aria-live="polite"
            aria-atomic="false"
            onTransitionEnd={handleTrackTransitionEnd}
          >
            {trackReviews.map(({ review, index, copy }, cardIndex) => (
              <article
                key={`${copy}-${review.id}`}
                className={`home-testimonials-card${cardIndex === trackPosition && index === activeIndex ? ' is-highlighted' : ''}`}
                aria-label={`Review ${index + 1} of ${reviews.length} by ${review.name}`}
                aria-roledescription="slide"
                aria-hidden={copy === 'original' ? undefined : true}
              >
                <Quote className="home-testimonials-quote" aria-hidden="true" />
                <p className="home-testimonials-review">{review.quote}</p>
                <div className="home-testimonials-profile">
                  {review.photo ? (
                    <img src={review.photo} alt="" loading="lazy" />
                  ) : (
                    <span className="home-testimonials-initials" aria-hidden="true">
                      {getInitials(review.name)}
                    </span>
                  )}
                  <span className="home-testimonials-name">{review.name}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="home-testimonials-navigation">
          <button
            type="button"
            className="home-testimonials-arrow"
            aria-label="Previous customer review"
            onClick={() => handleManualMove(-1)}
            disabled={reviews.length < 2}
          >
            <ChevronLeft aria-hidden="true" />
          </button>

          <div className="home-testimonials-pagination" role="group" aria-label="Choose a customer review">
            {reviews.map((review, index) => (
              <button
                key={review.id}
                type="button"
                className={`home-testimonials-indicator${index === activeIndex ? ' is-active' : ''}`}
                aria-label={`Show review ${index + 1} by ${review.name}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => showReview(index)}
              >
                <span className="home-testimonials-indicator-track" aria-hidden="true">
                  {index === activeIndex && (
                    <span
                      className="home-testimonials-indicator-progress"
                      style={{ animationPlayState: autoplayPaused ? 'paused' : 'running' }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="home-testimonials-arrow"
            aria-label="Next customer review"
            onClick={() => handleManualMove(1)}
            disabled={reviews.length < 2}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>

        {googleReviewSummary && (
          <p className="home-testimonials-rating">
            {googleReviewSummary.rating.toFixed(1)} · {googleReviewSummary.reviewCount} Google reviews
          </p>
        )}
      </div>
    </section>
  );
}
