import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, PackageCheck, Plus, Sparkles } from 'lucide-react';
import { JAR_VARIANTS, JarSizeId } from '../data/brandData';
import { useReveal } from '../utils/useReveal';

interface OrderJarsSectionProps {
  selectedSize: JarSizeId;
  onSelectSize: (size: JarSizeId) => void;
  onAddToBag: (size: JarSizeId) => void;
}

export const OrderJarsSection: React.FC<OrderJarsSectionProps> = ({
  selectedSize,
  onSelectSize,
  onAddToBag,
}) => {
  const { ref: sectionRef, visible } = useReveal(0.12);
  const [spotlight, setSpotlight] = useState<{
    id: JarSizeId | null;
    x: number;
    y: number;
  }>({ id: null, x: 50, y: 50 });

  return (
    <section
      id="order-jars"
      className="relative scroll-mt-20 overflow-x-clip border-t border-[#E6DAC0] bg-[#FAF5E8] py-14 sm:py-20 md:py-28"
    >
      <div
        ref={sectionRef}
        className={`mx-auto max-w-7xl px-5 transition-all duration-700 ease-out md:px-10 ${
          visible
            ? 'translate-y-0 opacity-100 blur-0'
            : 'translate-y-7 opacity-0 blur-[5px]'
        }`}
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-3">
            <span className="h-[1px] w-7 bg-[#C89D3C]" />
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C89D3C]/45 bg-[#FFF7DF] px-3.5 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#8C5808] uppercase font-mono-ledger">
              <PackageCheck className="h-3.5 w-3.5 text-[#D99B16]" />
              Direct Farm Dispatch · Fresh Harvest
            </div>
            <span className="h-[1px] w-7 bg-[#C89D3C]" />
          </div>
          <h2 className="font-serif-editorial mt-3 text-4xl leading-tight font-bold tracking-[-0.02em] text-[#1D1510] sm:text-5xl">
            Bring Home Purest GRF Ghee
          </h2>
          <p className="mt-3 text-sm text-[#564433] sm:text-base">
            Select your jar size below. Every jar is packed fresh at Gururaya
            Farm Product Limited with tamper-safe red sealing.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
          {(['500ml', '1000ml'] as JarSizeId[]).map((id) => {
            const v = JAR_VARIANTS[id];
            const isSelected = selectedSize === id;
            const isPopular = id === '1000ml';

            return (
              <div
                key={id}
                onClick={() => onSelectSize(id)}
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setSpotlight({
                    id,
                    x: ((e.clientX - r.left) / r.width) * 100,
                    y: ((e.clientY - r.top) / r.height) * 100,
                  });
                }}
                onPointerLeave={() =>
                  setSpotlight((prev) =>
                    prev.id === id ? { ...prev, id: null } : prev
                  )
                }
                style={{
                  backgroundImage:
                    spotlight.id === id
                      ? `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(242,184,48,0.16), transparent 72%)`
                      : undefined,
                }}
                className={`group relative flex cursor-pointer flex-col justify-between rounded-3xl border p-5 transition-all duration-300 sm:p-7 ${
                  isSelected
                    ? 'border-[#6E1D16] bg-[#FFFDF7] shadow-[0_20px_50px_rgba(110,29,22,0.12)] ring-2 ring-[#D99B16]/40'
                    : 'border-[#E2D6B8] bg-[#F5EDD9]/65 hover:border-[#D99B16] hover:bg-[#FFFDF7] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                        isPopular
                          ? 'bg-[#6E1D16] text-[#FAF5E8]'
                          : 'bg-[#EADFC5] text-[#4E3A28]'
                      }`}
                    >
                      <Sparkles className="h-3 w-3 text-[#F2B830]" />
                      {v.badge}
                    </span>
                    <span className="font-mono-ledger text-xs font-semibold text-[#5E4A38]">
                      Net {v.netWeight}
                    </span>
                  </div>

                  <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-[#E6DAC0] pb-5">
                    <div>
                      <p className="font-serif-editorial text-3xl font-bold text-[#1D1510] sm:text-4xl">
                        {v.volumeLabel} Jar
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#6B5847]">
                        {v.name} · {v.servings}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif-editorial text-4xl font-bold text-[#6E1D16]">
                        {v.mrpLabel}
                      </p>
                      <p className="text-[11px] text-[#6E5B4A]">
                        MRP (Incl. of all taxes)
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5 text-sm text-[#3E2F21]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#28402C]" />
                      <span>{v.idealFor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#28402C]" />
                      <span>
                        Batch MFD: <strong>{v.mfd}</strong> · Best Before:{' '}
                        <strong>{v.usedBy}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#28402C]" />
                      <span>100% Pure Organic Milk · Zero Preservatives</span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSize(id);
                      onAddToBag(id);
                    }}
                    className="btn-gold-sheen inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#5E1610] to-[#3B0C08] px-5 py-3.5 text-sm font-bold text-[#FAF5E8] shadow-[0_10px_25px_rgba(94,22,16,0.22)] transition hover:brightness-110"
                  >
                    <Plus className="h-4 w-4 text-[#F2B830]" />
                    Add {v.volumeLabel} to Farm Bag
                  </button>

                  <a
                    href="#unseal-stage"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSize(id);
                    }}
                    className="inline-flex items-center gap-1 rounded-2xl border border-[#D8C8A6] bg-white px-4 py-3.5 text-xs font-bold text-[#1D1510] transition hover:border-[#6E1D16]"
                  >
                    Preview 3D
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
