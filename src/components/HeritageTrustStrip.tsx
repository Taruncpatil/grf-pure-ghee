import React from 'react';
import { Sparkles } from 'lucide-react';
import { BRAND_INFO } from '../data/brandData';

const TRUST_ITEMS = [
  '100% Pure Cow Ghee',
  'Made from Organic Milk',
  'Zero Preservatives',
  'Traditional Slow-Crafted Method',
  'Rich Danedar Aroma',
  `FSSAI No. ${BRAND_INFO.fssai}`,
  'Megaldodi Village, Chamarajanagar',
];

export const HeritageTrustStrip: React.FC = () => {
  return (
    <div className="relative overflow-hidden border-y border-[#3B2616] bg-[#1B120C] py-3.5 text-[#F6EFA8]">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-mono-ledger text-[11px] font-semibold tracking-[0.18em] text-[#F2D58B] uppercase sm:text-xs">
              {item}
            </span>
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D99B16]" />
          </div>
        ))}
      </div>
    </div>
  );
};
