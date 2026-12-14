import React, { useState } from 'react';
import {
  Check,
  Copy,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_INFO, JAR_VARIANTS, JarSizeId } from '../data/brandData';

export interface BagItem {
  id: JarSizeId;
  qty: number;
}

interface FarmBagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onUpdateQty: (id: JarSizeId, delta: number) => void;
  onClear: () => void;
}

export const FarmBagDrawer: React.FC<FarmBagDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onClear,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + JAR_VARIANTS[item.id].mrp * item.qty,
    0
  );

  const summaryText = [
    `Order Request — ${BRAND_INFO.title}`,
    `Company: ${BRAND_INFO.company}`,
    ...items.map((item) => {
      const v = JAR_VARIANTS[item.id];
      return `• ${item.qty} × ${v.volumeLabel} [${v.netWeight}] (${v.mrpLabel} each) = ₹${(
        v.mrp * item.qty
      ).toLocaleString('en-IN')}`;
    }),
    `Total Estimate: ₹${subtotal.toLocaleString('en-IN')}/-`,
    customerName ? `Customer: ${customerName}` : '',
    customerPhone ? `Phone: ${customerPhone}` : '',
    deliveryCity ? `Delivery Address/City: ${deliveryCity}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setOrderSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#140D08]/55 backdrop-blur-xs">
      <div
        className="flex h-[100dvh] w-full max-w-md flex-col justify-between border-l border-[#DFD1B0] bg-[#FAF5E8] shadow-2xl"
        role="dialog"
        aria-label="Your GRF Farm Bag"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5D8B8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#6E1D16]" />
            <div>
              <h3 className="font-serif-editorial text-2xl font-bold text-[#1D1510]">
                Your Farm Bag
              </h3>
              <p className="text-[11px] text-[#6B5847]">
                Fresh harvest from Megaldodi Village
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#5A4736] transition hover:bg-[#EDE2C7]"
            aria-label="Close Farm Bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F2E6C9] text-[#6E1D16]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-serif-editorial mt-4 text-2xl font-bold text-[#1D1510]">
                Your farm bag is empty
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#6B5847]">
                Choose a 500 ML or 1 Litre jar of pure organic ghee to prepare
                your farm-direct order.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const v = JAR_VARIANTS[item.id];
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2D6B8] bg-[#FFFDF7] p-4"
                  >
                    <div>
                      <p className="font-serif-editorial text-xl font-bold text-[#1D1510]">
                        {v.volumeLabel} Jar
                      </p>
                      <p className="text-xs text-[#6B5847]">
                        Net {v.netWeight} · {v.mrpLabel} each
                      </p>
                      <p className="mt-1 font-mono-ledger text-xs font-bold text-[#6E1D16]">
                        ₹{(v.mrp * item.qty).toLocaleString('en-IN')}/-
                      </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-[#DFD1B0] bg-[#FAF5E8] p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="rounded-lg p-1.5 text-[#5D4938] transition hover:bg-[#EADFC6]"
                        aria-label="Decrease quantity"
                      >
                        {item.qty === 1 ? (
                          <Trash2 className="h-3.5 w-3.5 text-[#6E1D16]" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-[#1D1510]">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="rounded-lg p-1.5 text-[#5D4938] transition hover:bg-[#EADFC6]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {orderSubmitted ? (
                <div className="rounded-2xl border border-[#28402C]/30 bg-[#EAF1EA] p-4 text-[#1E3322]">
                  <div className="flex items-center gap-2 font-bold">
                    <Sparkles className="h-4 w-4 text-[#28402C]" />
                    <span>Farm Order Summary Prepared!</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    Your order summary for{' '}
                    <strong>₹{subtotal.toLocaleString('en-IN')}/-</strong> is
                    ready. Copy it below to send via WhatsApp or phone to{' '}
                    {BRAND_INFO.company}.
                  </p>
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-[#28402C]/20 bg-white/80 p-3 font-mono-ledger text-[11px] whitespace-pre-wrap text-[#1D1510]">
                    {summaryText}
                  </pre>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#28402C] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1E3122]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied Order Summary
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Order Details
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSubmitted(false);
                        onClear();
                      }}
                      className="rounded-xl border border-[#28402C]/30 px-3 py-2 text-xs font-bold text-[#28402C]"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-3 pt-2">
                  <p className="font-mono-ledger text-[11px] font-bold tracking-wider text-[#6E1D16] uppercase">
                    Direct Farm Inquiry Details
                  </p>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full rounded-xl border border-[#DECFA9] bg-white px-3.5 py-2.5 text-sm text-[#1D1510] placeholder:text-[#9A8976] focus:border-[#6E1D16] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone / WhatsApp Number"
                    className="w-full rounded-xl border border-[#DECFA9] bg-white px-3.5 py-2.5 text-sm text-[#1D1510] placeholder:text-[#9A8976] focus:border-[#6E1D16] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="Delivery City & Pincode"
                    className="w-full rounded-xl border border-[#DECFA9] bg-white px-3.5 py-2.5 text-sm text-[#1D1510] placeholder:text-[#9A8976] focus:border-[#6E1D16] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-[#6E1D16] py-3.5 text-sm font-bold text-[#FAF5E8] shadow-md transition hover:bg-[#8B271E]"
                  >
                    Generate Farm Order — ₹{subtotal.toLocaleString('en-IN')}/-
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer subtotal */}
        {items.length > 0 && (() => {
          const totalJars = items.reduce((s, i) => s + i.qty, 0);
          return (
            <div className="border-t border-[#E5D8B8] bg-[#F4EAD2] px-6 py-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5E4A38]">
                  Estimated Total ({totalJars} {totalJars === 1 ? 'jar' : 'jars'})
                </span>
                <span className="font-serif-editorial text-2xl font-bold text-[#6E1D16]">
                  ₹{subtotal.toLocaleString('en-IN')}/-
                </span>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
