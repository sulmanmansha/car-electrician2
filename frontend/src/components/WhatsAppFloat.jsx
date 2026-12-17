import { useEffect, useState } from 'react';

const message = 'Hello, I would like to inquire about your services. Could you please assist me?';
const whatsappUrl = `https://wa.me/923054537334?text=${encodeURIComponent(message)}`;

export default function WhatsAppFloat() {
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector('.footer');
    if (!footer) return undefined;

    const updateVisibility = ([entry]) => setIsFooterVisible(entry.isIntersecting);
    const observer = new IntersectionObserver(updateVisibility, { threshold: 0 });
    observer.observe(footer);

    const bounds = footer.getBoundingClientRect();
    setIsFooterVisible(bounds.top < window.innerHeight && bounds.bottom > 0);

    return () => observer.disconnect();
  }, []);

  if (isFooterVisible) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="fixed bottom-6 right-6 z-50 isolate flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
    >
      <span
        aria-hidden="true"
        className="whatsapp-wave pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
      />
      <span
        aria-hidden="true"
        className="whatsapp-wave whatsapp-wave-delayed pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
      />
      <svg
        viewBox="0 0 32 32"
        className="relative z-10 h-8 w-8"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.04 2.003A13.94 13.94 0 0 0 4.12 23.17L2.25 30l7.02-1.84a13.94 13.94 0 0 0 6.76 1.72h.01c7.67 0 13.92-6.24 13.92-13.92a13.84 13.84 0 0 0-4.08-9.85 13.84 13.84 0 0 0-9.84-4.1Zm0 25.52h-.01a11.58 11.58 0 0 1-5.9-1.61l-.42-.25-4.16 1.09 1.11-4.06-.27-.42a11.58 11.58 0 1 1 9.65 5.25Zm6.35-8.67c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.37-.2.23-.4.26-.75.09-.35-.18-1.48-.55-2.82-1.75-1.04-.93-1.75-2.08-1.95-2.43-.2-.35-.02-.54.15-.72.16-.16.35-.41.52-.61.17-.2.23-.35.35-.58.12-.23.06-.44-.03-.62-.09-.18-.78-1.88-1.07-2.57-.28-.67-.57-.58-.78-.59h-.67c-.23 0-.61.09-.93.44-.32.35-1.22 1.2-1.22 2.92s1.25 3.39 1.42 3.62c.17.23 2.46 3.76 5.96 5.27.83.36 1.48.57 1.99.73.84.27 1.6.23 2.2.14.67-.1 2.07-.85 2.36-1.67.29-.82.29-1.52.2-1.67-.09-.15-.32-.23-.67-.41Z" />
      </svg>
    </a>
  );
}
