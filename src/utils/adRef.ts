// Remembers which ad link opened the site (e.g. ?ref=ad-kumo) so it can be added to the
// WhatsApp order. Kept only until the tab is closed, and never sent anywhere by the site itself.
const STORAGE_KEY = 'sora_ad_ref';
// Strict format, so a link can't put any other text into a customer's message.
const VALID_REF = /^ad-[a-z0-9-]{1,30}$/;

let currentRef: string | null = null;

const clean = (value: string | null): string | null => {
  const ref = value?.trim().toLowerCase() ?? '';
  return VALID_REF.test(ref) ? ref : null;
};

/** Call once when the site loads. */
export const captureAdRef = (): void => {
  currentRef = clean(new URLSearchParams(window.location.search).get('ref'));
  try {
    if (currentRef) sessionStorage.setItem(STORAGE_KEY, currentRef);
    else currentRef = clean(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage unavailable: the ref still works until the page is reloaded.
  }
};

export const getAdRef = (): string | null => currentRef;
