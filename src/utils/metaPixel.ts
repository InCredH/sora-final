import type { Product, ProductVariant } from '../data/products';

// Meta Pixel (dataset) ID for "SORA Website" in the SORA business. Empty = nothing loads and no choice is shown.
export const META_PIXEL_ID: string = '1216010254447363';

// Only report from the live site, so local and preview builds never pollute the data.
const LIVE_HOSTS = ['yoursora.shop', 'www.yoursora.shop'];
const CONSENT_KEY = 'sora_ad_consent';
const OPEN_CHOICE_EVENT = 'sora:open-ad-choice';

export type AdConsent = 'granted' | 'declined';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: unknown;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** A frame the shopper is looking at or ordering. */
export interface PixelLine {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

export const isPixelConfigured = META_PIXEL_ID !== '';

export const getAdConsent = (): AdConsent | null => {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    return saved === 'granted' || saved === 'declined' ? saved : null;
  } catch {
    return null;
  }
};

let started = false;
// The page on screen, so it can still be counted if the shopper accepts after it has opened.
let currentPage: { product: Product | null } | null = null;

const canTrack = (): boolean =>
  isPixelConfigured && LIVE_HOSTS.includes(window.location.hostname) && getAdConsent() === 'granted';

const start = (): void => {
  if (started) return;
  started = true;

  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as Fbq;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  // We send page views ourselves (the site uses # links).
  window.fbq.disablePushState = true;
  // Stops Meta from collecting button and form details on its own: only the events below are sent.
  window.fbq('set', 'autoConfig', false, META_PIXEL_ID);
  window.fbq('init', META_PIXEL_ID);
};

const track = (event: string, params?: Record<string, unknown>): void => {
  // Tracking must never break the shop.
  try {
    if (!canTrack()) return;
    start();
    if (params) window.fbq?.('track', event, params);
    else window.fbq?.('track', event);
  } catch {}
};

const lineParams = (lines: PixelLine[], value: number): Record<string, unknown> => ({
  content_type: 'product',
  content_ids: lines.map((l) => l.product.id),
  content_name: lines.map((l) => l.product.name).join(', '),
  contents: lines.map((l) => ({ id: l.product.id, quantity: l.quantity, item_price: l.product.price })),
  num_items: lines.reduce((sum, l) => sum + l.quantity, 0),
  value,
  currency: 'INR',
});

const sendCurrentPage = (): void => {
  if (!currentPage) return;
  track('PageView');
  const { product } = currentPage;
  if (product) track('ViewContent', lineParams([{ product, quantity: 1 }], product.price));
};

/** Call when the page changes. Pass the product on a product page, otherwise null. */
export const trackPage = (product: Product | null): void => {
  currentPage = { product };
  sendCurrentPage();
};

export const trackAddToCart = (line: PixelLine): void =>
  track('AddToCart', lineParams([line], line.product.price * line.quantity));

/** "Checkout on WhatsApp" tapped with valid delivery details. No name, address or city is ever sent. */
export const trackCheckout = (lines: PixelLine[], total: number): void =>
  track('InitiateCheckout', lineParams(lines, total));

const clearMetaCookies = (): void => {
  const root = window.location.hostname.replace(/^www\./, '');
  for (const name of ['_fbp', '_fbc']) {
    for (const domain of ['', `; domain=.${root}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
};

export const setAdConsent = (choice: AdConsent): void => {
  const before = getAdConsent();
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Not saved: treated as no consent, and the choice is shown again next visit.
  }
  try {
    if (choice === 'granted') {
      if (started) window.fbq?.('consent', 'grant');
      if (before !== 'granted') sendCurrentPage();
    } else {
      if (started) window.fbq?.('consent', 'revoke');
      clearMetaCookies();
    }
  } catch {}
};

/** Lets the shopper change their mind from the Privacy Policy page. */
export const openAdChoice = (): void => {
  window.dispatchEvent(new Event(OPEN_CHOICE_EVENT));
};

export const onOpenAdChoice = (handler: () => void): (() => void) => {
  window.addEventListener(OPEN_CHOICE_EVENT, handler);
  return () => window.removeEventListener(OPEN_CHOICE_EVENT, handler);
};
