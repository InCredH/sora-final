import React from 'react';
import { ArrowRight, Car, ShieldCheck, Waves } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { BUNDLE_TIERS, PRODUCTS, isBundleEligible, isProductInStock } from '../data/products';

/* Home page spotlight for the polarized frames: the studio front view, switching
   to an on-model photo on hover (or the angled studio view if there is none). */

const polarized = PRODUCTS.filter((p) => p.polarized);

// Matches the light grey studio backdrop of the product photos.
const PHOTO_BG = 'bg-[#E6E6E8]';

const BENEFITS = [
  { icon: <Waves size={15} />, text: 'Cuts glare off water and glass' },
  { icon: <Car size={15} />, text: 'Clearer, calmer on the road' },
  { icon: <ShieldCheck size={15} />, text: 'UV400 protected, like every SORA pair' }
];

export const PolarizedSpotlight: React.FC = () => {
  const { openProductDetail, setCurrentView, setSelectedCategoryFilter, setPolarizedOnly, formatPrice } = useShop();

  if (polarized.length === 0) return null;

  const shopPolarized = () => {
    setSelectedCategoryFilter('All');
    setPolarizedOnly(true);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <section aria-labelledby="polarized-heading" className="w-full bg-[#F5EFE3] px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      <div className="relative max-w-7xl mx-auto overflow-hidden rounded-2xl bg-[#2C211B] text-[#F5EFE3] shadow-xl">
        {/* 偏光 (henkō) = polarized light */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-4 font-japanese text-[150px] sm:text-[220px] leading-none text-[#F5EFE3]/[0.04] select-none"
        >
          偏光
        </span>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Copy */}
          <div className="lg:col-span-5 p-5 pb-2 sm:p-10 lg:p-12">
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-[0.2em] font-bold text-[#C8A96B]">
              <span className="rounded bg-[#C8A96B] px-1.5 py-0.5 text-[#2C211B] tracking-wider">New</span>
              Polarized lenses
            </span>

            <h2
              id="polarized-heading"
              className="mt-3 font-display text-[32px] leading-[1.02] sm:text-5xl font-black uppercase tracking-tight"
            >
              Less glare.
              <br />
              <span className="font-serif-editorial italic font-normal normal-case text-[#C8A96B]">More sky.</span>
            </h2>

            <p className="mt-3 sm:mt-4 max-w-md text-[13px] sm:text-sm leading-relaxed text-[#F5EFE3]/80">
              Our first polarized frames. Polarized lenses filter out the harsh glare that bounces off water, roads
              and glass, so bright days look sharper and feel easier on the eyes.
            </p>

            <ul className="mt-4 sm:mt-5 space-y-2">
              {BENEFITS.map((b) => (
                <li key={b.text} className="flex items-center gap-2.5 text-xs sm:text-[13px] font-mono-tech text-[#F5EFE3]/90">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C8A96B]/40 text-[#C8A96B]">
                    {b.icon}
                  </span>
                  {b.text}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={shopPolarized}
              className="group mt-5 sm:mt-7 hidden lg:inline-flex items-center gap-2 rounded bg-[#F5EFE3] px-6 py-3 text-xs font-mono-tech font-bold uppercase tracking-widest text-[#2C211B] shadow-lg transition-all hover:bg-[#C8A96B] active:scale-[0.98] cursor-pointer"
            >
              Shop Polarized
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Frames */}
          <div className="lg:col-span-7 p-3 sm:p-6 lg:p-8 lg:pl-0">
            <div className={`grid gap-2.5 sm:gap-4 ${polarized.length > 1 ? 'grid-cols-2' : 'grid-cols-1 max-w-sm'}`}>
              {polarized.map((p) => {
                const front = p.images[0];
                const angle =
                  p.images.find((src) => /model/.test(src)) ??
                  p.images.find((src) => /cross/.test(src)) ??
                  p.images[1];
                const inStock = isProductInStock(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProductDetail(p)}
                    className={`group text-left rounded-xl overflow-hidden bg-[#F5EFE3] text-[#2C211B] shadow-lg transition-transform duration-300 hover:-translate-y-1 cursor-pointer ${
                      inStock ? '' : 'grayscale opacity-75'
                    }`}
                  >
                    <div className={`relative aspect-square overflow-hidden ${PHOTO_BG}`}>
                      <img
                        src={front}
                        alt={`SORA ${p.name} polarized sunglasses, front view`}
                        loading="lazy"
                        className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                          angle ? 'group-hover:opacity-0' : ''
                        } group-hover:scale-105`}
                      />
                      {angle && (
                        <img
                          src={angle}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className={`absolute inset-0 h-full w-full object-cover ${
                            /model/.test(angle) ? 'object-[center_25%]' : ''
                          } opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105`}
                        />
                      )}
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 rounded-md bg-[#2C211B] px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-mono-tech font-bold uppercase tracking-wide text-[#F5EFE3] shadow-md">
                        Polarized
                      </span>
                      {!inStock && (
                        <span className="absolute top-2 right-2 sm:top-3 sm:right-3 rounded-md bg-[#2C211B]/85 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-mono-tech font-semibold uppercase text-[#F5EFE3]">
                          Sold out
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 sm:p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm sm:text-lg font-extrabold uppercase tracking-tight">{p.name}</span>
                        <span className="font-japanese text-sm sm:text-base text-[#861F3A]">{p.japaneseMeaning}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-wide text-[#6B7055] truncate">
                        {p.shape}
                        <span className="hidden sm:inline"> · {p.subtitle}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs sm:text-sm font-mono-tech font-bold">{formatPrice(p.price)}</span>
                        {isBundleEligible(p) ? (
                          <span className="rounded bg-[#861F3A] px-1.5 py-0.5 text-[9px] sm:text-[10px] font-mono-tech font-bold uppercase text-white">
                            {BUNDLE_TIERS[0].label}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono-tech font-bold uppercase text-[#861F3A]">
                            Shop <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile CTA sits under the frames */}
            <button
              type="button"
              onClick={shopPolarized}
              className="group mt-3 mb-2 flex w-full lg:hidden items-center justify-center gap-2 rounded bg-[#F5EFE3] px-6 py-3 text-[11px] font-mono-tech font-bold uppercase tracking-widest text-[#2C211B] shadow-lg cursor-pointer"
            >
              Shop Polarized
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
