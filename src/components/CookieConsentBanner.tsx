import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { getAdConsent, isPixelConfigured, onOpenAdChoice, setAdConsent, type AdConsent } from '../utils/metaPixel';

// Slim privacy choice. The Meta Pixel only loads after the shopper taps Accept.
export const CookieConsentBanner: React.FC = () => {
  const { setCurrentView } = useShop();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isPixelConfigured) return;
    const stopListening = onOpenAdChoice(() => setIsVisible(true));
    const timer = getAdConsent() ? undefined : setTimeout(() => setIsVisible(true), 1200);
    return () => {
      stopListening();
      clearTimeout(timer);
    };
  }, []);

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
    'shrink-0 px-3 py-1.5 text-[11px] font-mono-tech font-bold uppercase rounded-lg cursor-pointer border';

  return (
    <aside
      aria-label="Privacy choice"
      className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="bg-[#2C211B] text-[#F5EFE3] border border-[#C8A96B]/30 rounded-xl px-3.5 py-2.5 shadow-xl flex items-center gap-2.5">
        <p className="flex-1 text-[11px] leading-snug text-[#F5EFE3]/85">
          Can we use Meta cookies to see which ads work and show you relevant ones?{' '}
          <button type="button" onClick={openPrivacy} className="underline text-[#C8A96B] hover:text-[#F5EFE3] cursor-pointer">
            Privacy
          </button>
        </p>
        <button
          type="button"
          onClick={() => choose('declined')}
          className={`${buttonClass} border-[#F5EFE3]/60 text-[#F5EFE3] hover:bg-[#F5EFE3]/10`}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose('granted')}
          className={`${buttonClass} border-[#861F3A] bg-[#861F3A] hover:bg-[#6b182e] text-[#F5EFE3]`}
        >
          Accept
        </button>
      </div>
    </aside>
  );
};
