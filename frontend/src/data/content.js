/**
 * Static content for services, gallery and imagery.
 * Kept in one place so pages stay clean and content is easy to edit.
 *
 * IMAGERY NOTE
 * Everything inside `/public/images` is temporary automotive stock imagery
 * used only to complete the design. Replace the files there with final brand
 * assets (keeping the filenames, or update the references below) when ready.
 */

import {
  Battery,
  Wrench,
  Car,
  Gauge,
  Cpu,
  Zap,
  Lightbulb,
  Cable,
  Snowflake,
  Speaker,
  Monitor,
  Camera,
} from 'lucide-react';

export const businessInfo = {
  address: 'Airport Rd, Khuda Buksh Colony, Lahore, 45373, Pakistan',
  phone: '03054537334',
  tel: '+923054537334',
  workingHours:
    'Mon–Sun: 8am–9pm | 24/7 Emergency Service Available',
};

export const services = [
  {
    icon: Cpu,
    title: 'ECU & Computer Diagnostics',
    description:
      'Advanced OBD-II scanning to read and clear fault codes, pinpoint driveability issues and reset warning lights.',
    showOnHome: true,
    pricing: {
      price: 'PKR 1,000',
      summary: 'Full OBD-II scan and fault diagnosis.',
    },
  },
  {
    icon: Battery,
    title: 'Battery Testing & Replacement',
    description:
      'Full health diagnostics, charging tests and same-day replacement with premium-grade batteries for every vehicle make.',
    showOnHome: true,
    pricing: {
      price: 'From PKR 2,000',
      summary: 'Battery health, charging tests and replacement.',
    },
  },
  {
    icon: Cable,
    title: 'Wiring & Harness Repair',
    description:
      'Fault tracing, rewiring and repair of damaged harnesses, connectors and grounding points throughout the vehicle.',
    showOnHome: true,
    pricing: {
      price: 'From PKR 4,000',
      summary: 'Fault tracing and harness or connector repair.',
    },
  },
  {
    icon: Snowflake,
    title: 'Car Ac service',
    description:
      'Inspection, troubleshooting and servicing of vehicle air-conditioning systems to restore reliable cooling and airflow.',
    showOnHome: true,
    pricing: {
      title: 'Car AC Diagnostics & Repair',
      price: 'On Request',
      summary: 'Cooling, airflow and AC fault diagnostics.',
    },
  },
  {
    icon: Wrench,
    title: 'Starter Repair',
    description:
      'Bench testing, rebuild and replacement of alternators and starters to keep your engine cranking and charging right.',
    showOnHome: true,
    pricing: {
      title: 'Starter & Alternator Repair',
      price: 'From PKR 3,000',
      summary: 'Bench testing and alternator or starter repair.',
    },
  },
  {
    icon: Monitor,
    title: 'Car LED & Multimedia Systems',
    description:
      'Professional installation of car LED screens, Android panels and multimedia displays for enhanced entertainment and connectivity.',
    showOnHome: true,
    pricing: {
      price: 'On Request',
      summary: 'LED screen, Android panel and multimedia setup.',
    },
  },
  {
    icon: Speaker,
    title: 'Car Audio & Sound Systems',
    description:
      'Professional installation of car speakers and amplifiers with precise wiring for clear sound and optimal audio performance.',
    showOnHome: false,
    pricing: {
      price: 'On Request',
      summary: 'Speaker, amplifier and audio wiring installation.',
    },
  },
  {
    icon: Lightbulb,
    title: 'Lighting & Electronics',
    description:
      'Headlight restoration, LED upgrades, fog lights, interior lighting and full electronic accessory installation.',
    showOnHome: false,
    pricing: {
      price: 'On Request',
      summary: 'Headlights, LED upgrades and accessory installation.',
    },
  },
  {
    icon: Camera,
    title: 'Car Camera Installation',
    description:
      'Professional installation and configuration of vehicle camera systems for improved visibility, driving safety and parking assistance.',
    showOnHome: false,
    pricing: {
      price: 'On Request',
      summary: 'Camera installation and parking assistance setup.',
    },
  },
];

export const servicePricingPlans = [
  {
    name: 'Basic',
    price: 'On Request',
    featured: false,
    serviceTitles: [
      'Battery Testing & Replacement',
      'Wiring & Harness Repair',
      'Lighting & Electronics',
    ],
  },
  {
    name: 'Standard',
    price: 'On Request',
    featured: true,
    serviceTitles: [
      'ECU & Computer Diagnostics',
      'Starter Repair',
      'Car Ac service',
    ],
  },
  {
    name: 'Premium',
    price: 'On Request',
    featured: false,
    serviceTitles: [
      'Car LED & Multimedia Systems',
      'Car Audio & Sound Systems',
      'Car Camera Installation',
    ],
  },
];

export const serviceOptions = [
  'Battery Testing & Replacement',
  'ECU & Computer Diagnostics',
  'Starter Repair',
  'Wiring & Harness Repair',
  'Lighting & Electronics',
  'Car Ac service',
  'Full Electrical Inspection',
  'Other',
];

/** Centralised asset map — swap these paths when final imagery is available. */
export const siteImages = {
  hero: '/images/home-hero.webp',
  promo: '/images/home-expertise.webp',
  about: '/images/mechanic-electronics.jpeg',
  pageHeaders: {
    services: '/images/engine-parts.png',
    gallery: '/images/luxury-car.png',
    contact: '/images/Nightshift Garage Repair.png',
    book: '/images/sports-car-dusk.png',
    complaints: '/images/mechanic-in-garage.png',
  },
  gallery: {
    engine: '/images-2/gallery-1.png',
    battery: '/images-2/gallery-2.png',
    diagnostics: '/images-2/gallery-3.jpeg',
    workshop: '/images-2/gallery-4.png',
    wiring: '/images-2/gallery-5.png',
    repair: '/images-2/gallery-6.png',
    tools: '/images-2/gallery-7.png',
    detail: '/images-2/gallery-8.png',
    ev: '/images-2/gallery-9.png',
    car: '/images-2/gallery-1.png',
    audio: '/images/focused-car-audio-installation.png',
    multimedia: '/images/car-led-multimedia-installation.png',
    camera: '/images/car-camera-installation.png',
    lighting: '/images/lighting-electrical-accessories.png',
  },
  // Backwards-compatible aliases used by existing page components
  homeHero: '/images/home-hero.webp',
};

export const galleryItems = [
  {
    url: siteImages.gallery.engine,
    alt: 'Automotive components and engine bay parts',
    label: 'Engine Bay Diagnostics',
  },
  {
    url: siteImages.gallery.battery,
    alt: 'Mechanic inspecting a vehicle battery on the workshop floor',
    label: 'Workshop Floor',
  },
  {
    url: siteImages.gallery.diagnostics,
    alt: 'Mechanic working on a car electrical system',
    label: 'Computer Diagnostics',
  },
  {
    url: siteImages.gallery.workshop,
    alt: 'Vehicle raised on a lift in an automotive workshop',
    label: 'Our Workshop',
  },
  {
    url: siteImages.gallery.wiring,
    alt: 'Technician working on vehicle wiring in a garage',
    label: 'Wiring Inspection',
  },
  {
    url: siteImages.gallery.repair,
    alt: 'Mechanic servicing a vehicle engine',
    label: 'After-Hours Repair',
  },
  {
    url: siteImages.gallery.tools,
    alt: 'Technicians working in a modern automotive workshop',
    label: 'Starter Repair',
  },
  {
    url: siteImages.gallery.detail,
    alt: 'High performance automotive parts on a dark surface',
    label: 'Parts & Components',
  },
  {
    url: siteImages.gallery.ev,
    alt: 'Electric vehicle charging cable plugged into a car',
    label: 'EV Systems',
  },
];

export const stats = [
  { value: '08+', label: 'Years Experience' },
  { value: '5,000+', label: 'Cars Serviced' },
  { value: '24/7', label: 'Emergency Support' },
  { value: '4.5★', label: 'Customer Rating' },
];

export const steps = [
  {
    icon: Gauge,
    title: 'Book Your Slot',
    description:
      'Pick a date and tell us what is wrong using the online appointment form. It takes under two minutes.',
  },
  {
    icon: Cpu,
    title: 'Full Diagnostics',
    description:
      'We run a complete electrical diagnostic to find the real root cause before any work begins.',
  },
  {
    icon: Car,
    title: 'Expert Repair',
    description:
      'Our certified car electricians fix the issue using quality parts and proven procedures.',
  },
  {
    icon: Zap,
    title: 'Back On The Road',
    description:
      'We test everything, explain the work, and hand back a vehicle you can rely on.',
  },
];
