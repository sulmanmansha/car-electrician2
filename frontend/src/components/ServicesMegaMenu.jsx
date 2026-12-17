import { Link } from 'react-router-dom';
import { services } from '../data/content';

export default function ServicesMegaMenu({
  id,
  isOpen,
  variant = 'desktop',
  onMouseEnter,
  onNavigate,
}) {
  return (
    <ul
      id={id}
      className={`navbar-services-menu navbar-services-menu-${variant}${isOpen ? ' is-open' : ''}`}
      aria-hidden={!isOpen}
      aria-label="Services"
      onMouseEnter={onMouseEnter}
    >
      {services.map((service) => {
        const Icon = service.icon;

        return (
          <li key={service.title}>
            <Link
              to="/services"
              className="navbar-services-menu-link"
              onClick={onNavigate}
            >
              <Icon className="navbar-services-menu-icon" aria-hidden="true" />
              <span>{service.title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
