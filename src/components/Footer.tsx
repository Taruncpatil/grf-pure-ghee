import React from 'react';
import { ArrowUp, MapPin, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '../data/brandData';

export const Footer: React.FC = () => {
  return (
    <footer className="relative overflow-x-clip bg-[#140C07] py-14 text-[#E6DAC2]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-[1px] bg-gradient-to-r from-transparent via-[#C89D3C]/55 to-transparent"
      />
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
          {/* Brand */}
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-16 items-center justify-center rounded-full border-2 border-[#C9952C] bg-[#F6EFA8] ring-1 ring-[#C89D3C]/50 ring-offset-2 ring-offset-[#140C07]">
                <span className="font-serif-editorial text-xl font-bold text-[#8F231A]">
                  {BRAND_INFO.shortName}
                </span>
              </div>
              <div>
                <p className="font-serif-editorial text-2xl font-bold text-[#FAF5E8]">
                  Pure &amp; Organic Ghee
                </p>
                <p className="text-xs text-[#B9A68B]">{BRAND_INFO.company}</p>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#C4B49A]">
              {BRAND_INFO.bottleDescription}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B16]/30 bg-[#241810] px-3 py-1 text-xs font-semibold text-[#F2B830]">
              <ShieldCheck className="h-3.5 w-3.5" />
              FSSAI No: {BRAND_INFO.fssai}
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2 md:col-span-5">
            <p className="font-mono-ledger text-[11px] font-bold tracking-wider text-[#F2B830] uppercase">
              Packed &amp; Marketed By
            </p>
            <p className="text-sm font-bold text-[#FAF5E8]">
              {BRAND_INFO.company}
            </p>
            <div className="flex items-start gap-2 text-xs leading-relaxed text-[#C4B49A]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B16]" />
              <div>
                {BRAND_INFO.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Back to Top */}
          <div className="flex flex-col items-start md:col-span-2 md:items-end">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('grf:replay-unseal'))}
              className="inline-flex items-center gap-2 rounded-full border border-[#D99B16]/40 bg-[#261911] px-4 py-2 text-xs font-bold text-[#FAF5E8] transition hover:border-[#F2B830] hover:text-[#F2B830]"
            >
              Replay Unseal
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[#2C1E14] pt-6 text-[11px] text-[#94836B] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_INFO.company}. 100% Pure &amp;
            Organic Ghee.
          </p>
          <p>500 ML [455g] · 1 Litre [905g] · No Preservatives</p>
          <p className="font-semibold text-[#D8C5A0]">Created by Tarun</p>
        </div>
      </div>
    </footer>
  );
};
