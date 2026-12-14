import React, { useState } from 'react';
import { Camera, Check, Eye, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '../data/brandData';
import { assetUrl } from '../utils/assetUrl';
import { useReveal } from '../utils/useReveal';

const BOTTLE_VIEWS = [
  {
    id: 'filled',
    src: assetUrl('images/grf-bottles-filled.jpg'),
    badge: 'Fresh Harvest Batch',
    title: 'Golden Danedar Ghee — Filled 500 ML & 1 Litre Jars',
    caption:
      'Real batch photo from Gururaya Farm Product Limited showing rich natural yellow-gold hue and signature red tamper-safe caps.',
  },
  {
    id: 'compare',
    src: assetUrl('images/grf-bottles-compare.jpg'),
    badge: 'Crystal Clear Packaging',
    title: '500 ML [455g] & 1 Litre [905g] Bottle Silhouette & Label',
    caption:
      'Transparent food-grade jars displaying the GRF Pure & Organic Ghee emblem, green vegetarian mark, 100% Pure seal, and full nutritional panel.',
  },
];

const HOTSPOTS = [
  {
    label: 'Signature Red Ribbed Lid',
    detail: 'Airtight screw cap locking in fresh farm-churned aroma.',
    x: '24%',
    y: '16%',
  },
  {
    label: 'GRF Crest & Organic Seal',
    detail: '100% Pure · No Preservatives · Made from Organic Milk.',
    x: '51%',
    y: '46%',
  },
  {
    label: 'Rich Golden Danedar Body',
    detail: 'Natural golden granular crystals — zero artificial colour.',
    x: '51%',
    y: '80%',
  },
];

export const RealBottlesGallery: React.FC = () => {
  const [selectedView, setSelectedView] = useState<'filled' | 'compare'>('filled');
  const [activeSpot, setActiveSpot] = useState<number>(1);
  const { ref: galleryRef, visible } = useReveal(0.12);

  const activePhoto =
    BOTTLE_VIEWS.find((v) => v.id === selectedView) ?? BOTTLE_VIEWS[0];

  return (
    <section
      id="real-bottles"
      className="relative scroll-mt-20 overflow-x-clip border-t border-[#E6DAC0] bg-[#FAF5E8] py-14 sm:py-20 md:py-28"
    >
      <div
        ref={galleryRef}
        className={`mx-auto max-w-7xl px-5 transition-all duration-700 ease-out md:px-10 ${
          visible
            ? 'translate-y-0 opacity-100 blur-0'
            : 'translate-y-7 opacity-0 blur-[5px]'
        }`}
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Real Photo Interactive Frame */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-[#C89D3C]/40 bg-[#1E140E] p-3 ring-1 ring-[#F2B830]/15 shadow-[0_24px_60px_rgba(38,22,8,0.16)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#140D08]">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className={`h-full w-full transition-all duration-500 ${
                    selectedView === 'compare'
                      ? 'object-contain bg-[#16100B]'
                      : 'object-cover'
                  }`}
                />

                {/* Interactive Hotspots on Filled Bottle Photo */}
                {selectedView === 'filled' &&
                  HOTSPOTS.map((spot, idx) => {
                    const isSpotActive = activeSpot === idx;
                    return (
                      <button
                        key={spot.label}
                        type="button"
                        onClick={() => setActiveSpot(idx)}
                        style={{ left: spot.x, top: spot.y }}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                          isSpotActive ? 'scale-110 z-20' : 'z-10 hover:scale-105'
                        }`}
                        aria-label={spot.label}
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-lg transition ${
                            isSpotActive
                              ? 'border-[#FAF5E8] bg-[#6E1D16] text-[#FAF5E8]'
                              : 'animate-shimmer-pulse border-[#FAF5E8] bg-[#D99B16] text-[#1D1510]'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })}

                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#1D1510]/80 px-3 py-1 text-[11px] font-semibold text-[#F7CE5B] backdrop-blur-sm">
                  <Camera className="h-3.5 w-3.5" />
                  Unfiltered Real Bottle Photo
                </div>
              </div>

              {/* Caption / Active Hotspot Bar */}
              <div className="mt-3 flex flex-col justify-between gap-3 rounded-2xl bg-[#291C14] px-4 py-3.5 text-[#FAF5E8] sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-[#F2B830]">
                    {selectedView === 'filled'
                      ? HOTSPOTS[activeSpot].label
                      : activePhoto.badge}
                  </p>
                  <p className="mt-0.5 text-xs text-[#E4D5BB]">
                    {selectedView === 'filled'
                      ? HOTSPOTS[activeSpot].detail
                      : activePhoto.caption}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  {BOTTLE_VIEWS.map((view) => (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setSelectedView(view.id as 'filled' | 'compare')}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        selectedView === view.id
                          ? 'bg-[#D99B16] text-[#1D1510]'
                          : 'bg-[#3C2A1E] text-[#E6D9C2] hover:bg-[#4F3828]'
                      }`}
                    >
                      {view.id === 'filled' ? 'Filled Batch' : 'Size Compare'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Authenticity Narrative */}
          <div className="space-y-5 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C89D3C]" />
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C89D3C]/45 bg-[#FFF7DF] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#8C5808] uppercase font-mono-ledger">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D99B16]" />
                What You See Is What Arrives
              </div>
            </div>

            <h2 className="font-serif-editorial text-4xl leading-[1.08] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-[2.8rem]">
              Real Harvest Jars.
              <br />
              Nothing Hidden.
            </h2>

            <p className="text-sm leading-relaxed text-[#4E3D2E] sm:text-base">
              We pack GRF Pure &amp; Organic Ghee in crystal-clear jars so the
              authentic golden hue and natural granular texture speak for
              themselves before you even unscrew the red cap.
            </p>

            <div className="space-y-2.5 pt-1">
              {[
                '100% Pure cow ghee prepared from organic milk',
                'No preservatives, no artificial aroma, no palm or vanaspati oils',
                `Verified FSSAI License No: ${BRAND_INFO.fssai}`,
                'Available in 500 ML [455g] & 1 Litre [905g] sealed jars',
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-2.5 rounded-xl border border-[#E6DAC0] bg-[#FFFDF7] px-3.5 py-2.5"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#28402C] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="text-xs font-medium text-[#2C2016] sm:text-sm">
                    {line}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
