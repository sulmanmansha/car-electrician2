import { Link } from 'react-router-dom';
import { Home as HomeIcon, AlertTriangle } from 'lucide-react';

/** NotFound - friendly 404 page for unknown routes. */
export default function NotFound() {
  return (
    <section className="section-spacing relative flex min-h-[70vh] items-center justify-center overflow-hidden px-4">
      <span className="watermark" style={{ top: '1.5rem', left: '50%', transform: 'translateX(-50%)' }} aria-hidden="true">404</span>
      <div className="relative z-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center bg-accent text-white">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-7 text-7xl font-bold tracking-tight sm:text-9xl">404</h1>
        <p className="section-label section-eyebrow mt-3">Page not found</p>
        <p className="mx-auto mt-4 max-w-md text-muted">
          We couldn't find that page. It may have moved or never existed.
        </p>
        <Link to="/" className="btn btn-primary mt-9">
          <HomeIcon className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </section>
  );
}
