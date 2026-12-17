import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { galleryItems, siteImages } from '../data/content';

/**
 * Gallery - responsive grid of workshop photos with a lightbox modal.
 */
export default function Gallery() {
  const [active, setActive] = useState(null);

  return (
    <>
      {/* Header */}
      <section className="page-hero">
        <img className="page-hero-image" src={siteImages.pageHeaders.gallery} alt="" aria-hidden="true" />
        <div className="page-hero-content mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* <span className="eyebrow">Gallery</span> */}
          <h1>A look inside our workshop</h1>
          <p>Real jobs, real cars, real results. Browse moments from our daily work.</p>
        </div>
      </section>

      {/* Grid */}
      <section className="section-spacing">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Recent work"
            title="Photos from the shop floor"
            subtitle="Click any photo to view it larger."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <button
                key={item.url}
                type="button"
                onClick={() => setActive(item)}
                className="gallery-card"
                aria-label={`View ${item.label}`}
              >
                <img src={item.url} alt={item.alt} loading="lazy" />
                <span className="gallery-overlay" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5">
                  <span className="font-display text-base font-bold uppercase tracking-wider text-white">
                    {item.label}
                  </span>
                  <span className="gallery-zoom">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {active && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-surface-deep/95 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label={active.label}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center border border-line bg-card text-ink transition hover:border-accent hover:text-accent"
          >
            <X className="h-6 w-6" />
          </button>
          <figure className="max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <img
              src={active.url}
              alt={active.alt}
              className="max-h-[80vh] w-full border border-line object-contain"
            />
            <figcaption className="section-label section-eyebrow mt-4 text-center">{active.label}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
