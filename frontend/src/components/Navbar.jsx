import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageSquareWarning, Sun, Moon, ChevronDown } from 'lucide-react';
import { businessInfo } from '../data/content';
import ServicesMegaMenu from './ServicesMegaMenu';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
   { to: '/about', label: 'About' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
  { to: '/track', label: 'Track', wideOnly: true },
];

/**
 * Navbar - fixed responsive navigation: logo left, links centred,
 * complaints and booking CTA right. Active links get an orange underline.
 */
export default function Navbar({ isWashTheme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesMegaOpen, setServicesMegaOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const servicesLinkRef = useRef(null);
  const servicesTriggerRef = useRef(null);
  const servicesCloseTimerRef = useRef(null);
  const { pathname } = useLocation();

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    window.clearTimeout(servicesCloseTimerRef.current);
    servicesCloseTimerRef.current = null;
    setOpen(false);
    setServicesMegaOpen(false);
    setMobileServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!servicesTriggerRef.current?.contains(event.target)) {
        closeServicesMegaMenu();
      }
    };
    const handleWindowBlur = () => closeServicesMegaMenu();
    const handleVisibilityChange = () => closeServicesMegaMenu();

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearTimeout(servicesCloseTimerRef.current);
      servicesCloseTimerRef.current = null;
    };
  }, []);

  const cancelServicesMegaClose = () => {
    window.clearTimeout(servicesCloseTimerRef.current);
    servicesCloseTimerRef.current = null;
  };

  const openServicesMegaMenu = () => {
    cancelServicesMegaClose();
    setServicesMegaOpen(true);
  };

  const closeServicesMegaMenu = () => {
    cancelServicesMegaClose();
    setServicesMegaOpen(false);
  };

  const scheduleServicesMegaClose = () => {
    cancelServicesMegaClose();
    servicesCloseTimerRef.current = window.setTimeout(() => {
      setServicesMegaOpen(false);
      servicesCloseTimerRef.current = null;
    }, 300);
  };

  const handleServicesMouseLeave = (event) => {
    const menu = document.getElementById('services-mega-menu');
    if (
      event.relatedTarget &&
      (event.currentTarget.contains(event.relatedTarget) ||
        menu?.contains(event.relatedTarget))
    ) {
      return;
    }

    const menuRect = menu?.getBoundingClientRect();
    const isMovingThroughBridge =
      menuRect &&
      event.clientX >= menuRect.left &&
      event.clientX <= menuRect.right &&
      event.clientY <= menuRect.top;

    if (isMovingThroughBridge) {
      scheduleServicesMegaClose();
    } else {
      closeServicesMegaMenu();
    }
  };

  const handleServicesKeyDown = (event) => {
    if (event.key === 'Escape' && servicesMegaOpen) {
      event.preventDefault();
      closeServicesMegaMenu();
      servicesLinkRef.current?.focus();
    }
  };

  return (
    <header className={`site-navbar fixed inset-x-0 top-0 border-b${pathname === '/' ? ' site-navbar-home' : ''}${isScrolled ? ' is-scrolled' : ''}`}>
      <nav className="site-navbar-inner mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="navbar-brand" aria-label="Sufyan Auto Electrician home">
          <img
            src="/sufyan-auto-logo.png"
            alt="Sufyan Auto Electrician"
            className="navbar-logo-image"
          />
        </Link>

        {/* Desktop links */}
        <ul className="navbar-links hidden xl:flex">
          {navLinks.map((link) => (
            <li
              key={link.to}
              ref={link.to === '/services' ? servicesTriggerRef : undefined}
              className={`${link.wideOnly ? 'hidden xl:block' : ''}${link.to === '/services' ? ' navbar-services-trigger' : ''}`}
              onMouseEnter={
                link.to === '/services'
                  ? openServicesMegaMenu
                  : closeServicesMegaMenu
              }
              onMouseLeave={link.to === '/services' ? handleServicesMouseLeave : undefined}
              onFocusCapture={link.to === '/services' ? openServicesMegaMenu : undefined}
              onBlurCapture={
                link.to === '/services'
                  ? (event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        closeServicesMegaMenu();
                      }
                    }
                  : undefined
              }
              onKeyDown={link.to === '/services' ? handleServicesKeyDown : undefined}
            >
              <NavLink
                to={link.to}
                end={link.to === '/'}
                ref={link.to === '/services' ? servicesLinkRef : undefined}
                className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
                aria-expanded={link.to === '/services' ? servicesMegaOpen : undefined}
                aria-haspopup={link.to === '/services' ? 'true' : undefined}
                aria-controls={link.to === '/services' ? 'services-mega-menu' : undefined}
                onClick={link.to === '/services' ? closeServicesMegaMenu : undefined}
              >
                {link.label}
              </NavLink>
              {link.to === '/services' ? (
                <ServicesMegaMenu
                  id="services-mega-menu"
                  isOpen={servicesMegaOpen}
                  onMouseEnter={openServicesMegaMenu}
                  onNavigate={closeServicesMegaMenu}
                />
              ) : null}
            </li>
          ))}
        </ul>

        {/* Right side CTAs */}
        <div className="navbar-actions hidden xl:flex">
          <a
            href={`tel:${businessInfo.tel}`}
            className="navbar-phone hidden xl:flex"
            aria-label={`Call ${businessInfo.phone}`}
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{businessInfo.phone}</span>
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isWashTheme ? 'Switch to original theme' : 'Switch to navy and yellow design'}
            aria-pressed={isWashTheme}
            title={isWashTheme ? 'Switch to original theme' : 'Switch to navy and yellow design'}
            className="navbar-theme-toggle"
          >
            <span className={`navbar-theme-option ${isWashTheme ? 'is-active' : ''}`}>
              <Sun aria-hidden="true" />
            </span>
            <span className={`navbar-theme-option ${!isWashTheme ? 'is-active' : ''}`}>
              <Moon aria-hidden="true" />
            </span>
          </button>
          <Link to="/complaints" className="btn btn-ghost btn-sm navbar-complaints">
            <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
            Complaints
          </Link>
          <Link to="/book" className="btn btn-primary btn-sm navbar-cta">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Book Now
          </Link>
        </div>

        {/* Mobile theme and menu controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isWashTheme ? 'Switch to original theme' : 'Switch to navy and yellow design'}
            aria-pressed={isWashTheme}
            title={isWashTheme ? 'Switch to original theme' : 'Switch to navy and yellow design'}
            className="navbar-theme-toggle"
          >
            <span className={`navbar-theme-option ${isWashTheme ? 'is-active' : ''}`}>
              <Sun aria-hidden="true" />
            </span>
            <span className={`navbar-theme-option ${!isWashTheme ? 'is-active' : ''}`}>
              <Moon aria-hidden="true" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            className="navbar-menu-toggle"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`navbar-mobile-menu xl:hidden${open ? ' is-open' : ''}`}
        aria-hidden={!open}
      >
        <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
          {navLinks.map((link) => (
            <li key={link.to}>
              {link.to === '/services' ? (
                <div className="navbar-mobile-services">
                  <div className="navbar-mobile-services-heading">
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) => `navbar-mobile-link ${isActive ? 'is-active' : ''}`}
                    >
                      {link.label}
                    </NavLink>
                    <button
                      type="button"
                      className="navbar-mobile-services-toggle"
                      aria-expanded={mobileServicesOpen}
                      aria-controls="mobile-services-menu"
                      aria-label={`${mobileServicesOpen ? 'Close' : 'Open'} Services submenu`}
                      onClick={() => setMobileServicesOpen((current) => !current)}
                    >
                      <ChevronDown aria-hidden="true" />
                    </button>
                  </div>
                  <ServicesMegaMenu
                    id="mobile-services-menu"
                    isOpen={mobileServicesOpen}
                    variant="mobile"
                    onNavigate={() => setMobileServicesOpen(false)}
                  />
                </div>
              ) : (
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `navbar-mobile-link ${isActive ? 'is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
              )}
            </li>
          ))}
          <li className="mt-3 border-t border-line pt-4">
            <Link to="/complaints" className="btn btn-ghost btn-sm mb-2 w-full navbar-complaints">
              <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
              Raise a Complaint
            </Link>
            <Link to="/book" className="btn btn-primary w-full">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Book an Appointment
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
