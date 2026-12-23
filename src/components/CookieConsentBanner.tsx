import React, { useState, useEffect, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import { getAdConsent, isPixelConfigured, onOpenAdChoice, setAdConsent, type AdConsent } from '../utils/metaPixel';

// Full-width privacy choice. The page behind it is dimmed and locked until the shopper picks one,
// except on the policy pages, which must stay readable. The Meta Pixel only loads after Accept.
export const CookieConsentBanner: React.FC = () => {
  const { currentView, setCurrentView } = useShop();
  const [isVisible, setIsVisible] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const locksPage = currentView !== 'privacy' && currentView !== 'terms';

  useEffect(() => {
    if (!isPixelConfigured) return;
    const stopListening = onOpenAdChoice(() => setIsVisible(true));
    const timer = getAdConsent() ? undefined : setTimeout(() => setIsVisible(true), 400);
    return () => {
      stopListening();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isVisible || !dialog) return;
    if (!locksPage) {
      dialog.show();
      return () => dialog.close();
    }
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    dialog.showModal();
    dialog.focus(); // Focus the bar itself, so no button looks pre-selected.
    root.style.overflow = 'hidden';
    return () => {
      dialog.close();
      root.style.overflow = previousOverflow;
    };
  }, [isVisible, locksPage]);

  // Escape (or the phone's back gesture) doesn't count as a choice.
  const reopenIfUnanswered = () => {
    const dialog = dialogRef.current;
    if (dialog?.isConnected && !dialog.open && locksPage) dialog.showModal();
  };

  const choose = (choice: AdConsent) => {
    setAdConsent(choice);
    setIsVisible(false);
  };

  const openPrivacy = () => {
    setCurrentView('privacy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  const buttonClass =
    'flex-1 md:flex-none whitespace-nowrap px-4 md:px-6 py-2 text-[11px] font-mono-tech font-bold uppercase rounded-lg cursor-pointer border transition-colors';

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      onCancel={(e) => e.preventDefault()}
      onClose={reopenIfUnanswered}
      aria-label="Privacy choice"
      className="fixed top-auto bottom-0 inset-x-0 m-0 w-full max-w-none z-50 outline-none backdrop:bg-[#2C211B]/60 bg-[#FAF7F0] text-[#2C211B] border-t border-[#C8A96B] shadow-[0_-8px_24px_rgba(44,33,27,0.12)] animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-8">
        <p className="text-xs md:text-sm leading-snug text-[#2C211B]/85">
          We&rsquo;re a small homegrown brand. Can we use Meta cookies to see which ads reach you and show you relevant ones?{' '}
          <button type="button" onClick={openPrivacy} className="underline text-[#861F3A] hover:text-[#2C211B] cursor-pointer">
            Privacy
          </button>
        </p>
        <div className="flex gap-2.5 md:shrink-0">
          <button
            type="button"
            onClick={() => choose('declined')}
            className={`${buttonClass} border-[#2C211B] text-[#2C211B] hover:bg-[#2C211B]/5`}
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => choose('granted')}
            className={`${buttonClass} border-[#861F3A] bg-[#861F3A] hover:bg-[#6b182e] text-[#F5EFE3]`}
          >
            Accept
          </button>
        </div>
      </div>
    </dialog>
  );
};
