import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FinalCta from './FinalCta';

/**
 * Layout - wraps every page with the navbar and footer and scrolls
 * to the top on route changes (Vite/React-Router doesn't do this by default).
 */
export default function Layout() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname === '/dashboard';
  const shouldShowFinalCta = !isAdminRoute && pathname !== '/track';
  const [isMotorsLayout, setIsMotorsLayout] = useState(
    () => window.localStorage.getItem('voltedge-layout') === 'motors',
  );
  const [isWashTheme, setIsWashTheme] = useState(
    () => window.localStorage.getItem('voltedge-theme') === 'wash',
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dataset.layout = isMotorsLayout ? 'motors' : 'classic';
    window.localStorage.setItem('voltedge-layout', isMotorsLayout ? 'motors' : 'classic');
  }, [isMotorsLayout]);

  useEffect(() => {
    document.documentElement.dataset.theme = isWashTheme ? 'wash' : 'classic';
    window.localStorage.setItem('voltedge-theme', isWashTheme ? 'wash' : 'classic');
  }, [isWashTheme]);

  return (
    <div className="flex min-h-screen flex-col">
      {!isAdminRoute ? (
        <Navbar
          isWashTheme={isWashTheme}
          onToggleTheme={() => setIsWashTheme((current) => !current)}
        />
      ) : null}
      <main className="flex-1">
        <Outlet />
      </main>
      {shouldShowFinalCta ? <FinalCta /> : null}
      {!isAdminRoute ? (
        <Footer
          isMotorsLayout={isMotorsLayout}
          onToggleLayout={() => setIsMotorsLayout((current) => !current)}
        />
      ) : null}
    </div>
  );
}
