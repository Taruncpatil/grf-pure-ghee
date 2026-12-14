import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { BRAND_INFO, JarSizeId } from '../data/brandData';

interface NavbarProps {
  selectedSize: JarSizeId;
  onSelectSize: (size: JarSizeId) => void;
  bagCount: number;
  onOpenBag: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedSize,
  onSelectSize,
  bagCount,
  onOpenBag,
}) => {
  const [pageProgress, setPageProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setPageProgress(Math.max(0, Math.min(1, window.scrollY / scrollable)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header className="fixed top-0 right-0 left-0 z-50 w-full px-3 pt-2.5 sm:px-4 sm:pt-3 md:px-8">
      <nav className="relative mx-auto flex w-full max-w-7xl min-w-0 items-center justify-between gap-2 overflow-hidden rounded-full border border-[#DFD2B2]/95 bg-[#FAF5E8]/92 px-3 py-2 ring-1 ring-[#D99B16]/15 shadow-[0_8px_30px_rgba(38,22,8,0.08)] backdrop-blur-md sm:px-4 sm:py-2.5 md:px-6">
        {/* Hairline Scroll Progress Thread */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-0 left-6 h-[2px] overflow-hidden rounded-full bg-transparent"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6E1D16] via-[#D99B16] to-[#F2B830] transition-all duration-150"
            style={{ width: `${Math.round(pageProgress * 100)}%` }}
          />
        </div>
        {/* Brand Crest */}
        <a href="#unseal-stage" className="flex min-w-0 items-center gap-2 group sm:gap-2.5">
          <div className="flex h-8 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#6E1D16] bg-[#F6EFA8] ring-1 ring-[#C89D3C]/60 ring-offset-1 ring-offset-[#FAF5E8] shadow-inner transition-transform group-hover:scale-105 sm:h-9 sm:w-14">
            <span className="font-serif-editorial text-base font-bold tracking-tight text-[#8F231A] sm:text-lg">
              {BRAND_INFO.shortName}
            </span>
          </div>
          <div className="truncate">
            <p className="font-serif-editorial truncate text-sm leading-none font-bold text-[#1D1510] sm:text-base">
              Pure &amp; Organic Ghee
            </p>
            <p className="mt-0.5 hidden truncate text-[10px] font-semibold tracking-wider text-[#6E5947] uppercase sm:block">
              Gururaya Farm Product Ltd.
            </p>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-6 text-xs font-semibold text-[#4D3B2B] lg:flex">
          <a href="#unseal-stage" className="transition hover:text-[#6E1D16]">
            Unseal Jar
          </a>
          <a href="#farm-journey" className="transition hover:text-[#6E1D16]">
            Farm to You
          </a>
          <a href="#real-bottles" className="transition hover:text-[#6E1D16]">
            Real Bottles
          </a>
          <a href="#purity-nutrition" className="transition hover:text-[#6E1D16]">
            Purity &amp; Nutrition
          </a>
          <a href="#order-jars" className="transition hover:text-[#6E1D16]">
            Order Jars
          </a>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-[#DECFA9] bg-[#F3E9D0] p-0.5 sm:flex">
            {(['500ml', '1000ml'] as JarSizeId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSize(id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  selectedSize === id
                    ? 'bg-[#6E1D16] text-[#FAF5E8]'
                    : 'text-[#5A4736] hover:text-[#1D1510]'
                }`}
              >
                {id === '500ml' ? '500 ML' : '1 Litre'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenBag}
            className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1D1510] px-3 py-1.5 text-[11px] font-bold text-[#FAF5E8] shadow-sm transition hover:bg-[#6E1D16] sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#F2B830]" />
            <span className="hidden sm:inline">Farm </span>
            <span>Bag</span>
            {bagCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2B830] px-1 text-[10px] font-extrabold text-[#1D1510]">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
};
