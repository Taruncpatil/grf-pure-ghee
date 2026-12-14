import React from 'react';
import { Flame, HeartHandshake, Leaf, ShieldCheck, Sun } from 'lucide-react';
import { BRAND_INFO, NUTRITION_PER_100G } from '../data/brandData';
import { useReveal } from '../utils/useReveal';

const KITCHEN_RITUALS = [
  {
    icon: Flame,
    title: 'Everyday Tadka & Phulkas',
    detail:
      'High smoke point keeps natural flavour intact while elevating dals, khichdi, and warm rotis.',
  },
  {
    icon: Sun,
    title: 'Morning Spoonful Ritual',
    detail:
      'Naturally rich in fat-soluble Vitamin A (90.2 mg) and Vitamin E (2.2 mg) per 100g.',
  },
  {
    icon: HeartHandshake,
    title: 'Festive Sweets & Prasadam',
    detail:
      'Rich granular danedar body lends authentic aroma to laddoos, halwa, and traditional recipes.',
  },
];

export const PurityNutritionSection: React.FC = () => {
  const { ref: sectionRef, visible } = useReveal(0.12);

  return (
    <section
      id="purity-nutrition"
      className="relative scroll-mt-20 overflow-hidden border-t border-[#E6DAC0] bg-[#1E140E] py-14 text-[#FAF5E8] sm:py-20 md:py-28"
    >
      {/* Subtle Golden Ambient Light */}
      <div className="pointer-events-none absolute top-0 left-1/2 hidden h-80 w-full max-w-[620px] -translate-x-1/2 rounded-full bg-[#D99B16]/12 blur-3xl md:block" />

      <div
        ref={sectionRef}
        className={`relative z-10 mx-auto max-w-7xl px-5 transition-[transform,opacity] duration-500 ease-out md:px-10 ${
          visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-5 opacity-0'
        }`}
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Purity & Kitchen Uses */}
          <div className="space-y-6 lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C89D3C]/70" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F2B830]/35 bg-[#2D1E14] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#F2B830] uppercase font-mono-ledger">
                <Leaf className="h-3.5 w-3.5" />
                Label Transparency · Per 100g
              </div>
            </div>

            <h2 className="font-serif-editorial text-4xl leading-[1.06] font-bold tracking-[-0.02em] text-[#FAF5E8] sm:text-5xl">
              Purest Nutrition.
              <br />
              Verified on Every Jar.
            </h2>

            <p className="max-w-lg text-sm leading-relaxed text-[#DFD2B8] sm:text-base">
              {BRAND_INFO.bottleDescription} Every jar carries our official
              nutritional panel, batch manufacturing date, and traceable farm
              house details.
            </p>

            <div className="grid grid-cols-1 gap-3.5 pt-2">
              {KITCHEN_RITUALS.map((ritual) => {
                const Icon = ritual.icon;
                return (
                  <div
                    key={ritual.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#C89D3C]/20 bg-[#261911]/90 p-4 transition hover:border-[#C89D3C]/45"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D99B16]/15 text-[#F2B830]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif-editorial text-xl font-bold text-[#FAF5E8]">
                        {ritual.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#D7C8AE] sm:text-sm">
                        {ritual.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Official Label Nutrition Ledger */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#D99B16]/50 bg-gradient-to-br from-[#FBF4D2] via-[#F4E7A8] to-[#EBDA8E] p-5 text-[#1D1510] ring-1 ring-[#7A4E1A]/25 ring-inset shadow-[0_28px_70px_rgba(0,0,0,0.45)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#4A2511]/30 pb-4">
                <div>
                  <p className="font-mono-ledger text-[11px] font-bold tracking-wider text-[#6E1D16] uppercase">
                    Official Bottle Nutrition Panel
                  </p>
                  <h3 className="font-serif-editorial text-2xl font-bold text-[#1D1510] sm:text-3xl">
                    Nutritional Information
                  </h3>
                  <p className="text-xs font-semibold text-[#5A4736]">
                    (Approx. Value per 100g)
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#28402C]/30 bg-white/70 px-3 py-1.5">
                  <span className="flex h-4 w-4 items-center justify-center border-2 border-[#1E7E34] bg-white">
                    <span className="h-2 w-2 rounded-full bg-[#1E7E34]" />
                  </span>
                  <span className="text-xs font-bold text-[#1E7E34]">
                    100% Veg
                  </span>
                </div>
              </div>

              <div className="mt-4 divide-y divide-[#4A2511]/20 rounded-2xl border-2 border-[#4A2511]/40 bg-[#FAF4C0]/60">
                {NUTRITION_PER_100G.map((row, idx) => (
                  <div
                    key={row.nutrient}
                    style={{
                      transitionDelay: visible ? `${idx * 40}ms` : '0ms',
                    }}
                    className={`flex items-center justify-between px-4 py-3 transition-[transform,opacity] duration-300 ${
                      visible
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-2 opacity-0'
                    } ${row.highlight ? 'bg-[#F2B830]/15' : ''}`}
                  >
                    <span className="text-sm font-semibold text-[#2A1D13]">
                      {row.nutrient}
                    </span>
                    <span className="font-mono-ledger text-sm font-bold text-[#6E1D16]">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#4A2511]/25 bg-[#FFF9DC]/75 p-4 text-xs sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 font-bold text-[#1D1510]">
                  <ShieldCheck className="h-4 w-4 text-[#28402C]" />
                  <span>FSSAI No: {BRAND_INFO.fssai}</span>
                </div>
                <div className="font-mono-ledger text-[11px] font-semibold text-[#5D4837]">
                  MFD: Nov - 2026 · Used by: Dec - 2027
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
