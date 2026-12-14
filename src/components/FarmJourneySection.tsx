import React, { useState } from 'react';
import { MapPin, Sparkles, Sprout } from 'lucide-react';
import { BRAND_INFO, FARM_JOURNEY_STEPS } from '../data/brandData';
import { useReveal } from '../utils/useReveal';

export const FarmJourneySection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { ref: sectionRevealRef, visible } = useReveal(0.12);

  return (
    <section
      id="farm-journey"
      className="relative scroll-mt-20 overflow-hidden border-t border-[#E6DAC0] bg-[#F5EDD9] py-14 sm:py-20 md:py-28"
    >
      <div
        ref={sectionRevealRef}
        className={`mx-auto max-w-7xl px-5 transition-all duration-700 ease-out md:px-10 ${
          visible
            ? 'translate-y-0 opacity-100 blur-0'
            : 'translate-y-7 opacity-0 blur-[5px]'
        }`}
      >
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C89D3C]" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#28402C]/25 bg-[#EAF0E6] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#28402C] uppercase font-mono-ledger">
                <Sprout className="h-3.5 w-3.5" />
                From Farm to You · Transparent Origin
              </div>
            </div>
            <h2 className="font-serif-editorial text-4xl leading-[1.06] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-5xl">
              Crafted Slowly at Gururaya Farm,
              <br />
              Delivered Pure to Your Table.
            </h2>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#DFD1B0] bg-[#FAF5E8] px-4 py-3 text-xs text-[#4D3B2B] shadow-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6E1D16]" />
            <div>
              <p className="font-bold text-[#1D1510]">{BRAND_INFO.company}</p>
              <p className="text-[11px] text-[#665240]">
                Kollegala Taluk, Megaldodi Village, Chamarajanagar - 571440
              </p>
            </div>
          </div>
        </div>

        {/* Interactive 3-Pillar Story Showcase */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Step Selector Cards */}
          <div className="space-y-4 lg:col-span-5">
            {FARM_JOURNEY_STEPS.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                    active
                      ? 'border-[#6E1D16] bg-[#FFFDF6] shadow-lg ring-1 ring-[#D99B16]/30'
                      : 'border-[#E2D6B8] bg-[#FAF5E8]/70 hover:border-[#D99B16]/60 hover:bg-[#FFFDF6]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-ledger text-[11px] font-bold tracking-wider text-[#6E1D16] sm:text-xs">
                      CHAPTER {item.step} · {item.location}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? 'bg-[#D99B16]/20 text-[#7A4B04]'
                          : 'bg-[#EADFC6] text-[#6B5847]'
                      }`}
                    >
                      {item.stat}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial mt-2 text-2xl font-bold text-[#1D1510]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4F3E2F]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Spotlight Editorial Photograph */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-[#C89D3C]/40 bg-[#1D1510] ring-1 ring-[#F2B830]/20 shadow-[0_24px_60px_rgba(38,22,8,0.18)]">
              <div className="aspect-[16/11] w-full overflow-hidden">
                <img
                  src={FARM_JOURNEY_STEPS[activeIndex].image}
                  alt={FARM_JOURNEY_STEPS[activeIndex].title}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A110B]/92 via-[#1A110B]/55 to-transparent p-6 text-[#FAF5E8]">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F2B830] px-3 py-1 text-[11px] font-bold text-[#1D1510]">
                  <Sparkles className="h-3 w-3" />
                  {FARM_JOURNEY_STEPS[activeIndex].stat}
                </div>
                <p className="font-serif-editorial mt-2 text-2xl font-bold sm:text-3xl">
                  {FARM_JOURNEY_STEPS[activeIndex].title}
                </p>
                <p className="mt-1 max-w-xl text-xs text-[#E8DBC2] sm:text-sm">
                  {BRAND_INFO.bottleDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
