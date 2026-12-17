import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Book from './pages/Book';
import Complaints from './pages/Complaints';
import Track from './pages/Track';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';
import WhatsAppFloat from './components/WhatsAppFloat';

/**
 * App - defines all client-side routes.
 * Each route renders inside the shared Layout (navbar + footer).
 */
export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<Book />} />
          <Route path="/complaints" element={<Complaints />} />
          <Route path="/track" element={<Track />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/dashboard" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <WhatsAppFloat />
    </>
  );
}
