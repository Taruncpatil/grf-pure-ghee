import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { JAR_VARIANTS, JarSizeId } from './data/brandData';
import { Navbar } from './components/Navbar';
import { UnsealHeroStage } from './components/UnsealHeroStage';
import { FarmJourneySection } from './components/FarmJourneySection';
import { RealBottlesGallery } from './components/RealBottlesGallery';
import { PurityNutritionSection } from './components/PurityNutritionSection';
import { OrderJarsSection } from './components/OrderJarsSection';
import { BagItem, FarmBagDrawer } from './components/FarmBagDrawer';
import { HeritageTrustStrip } from './components/HeritageTrustStrip';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';

export function App() {
  const [selectedSize, setSelectedSize] = useState<JarSizeId>('1000ml');
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleAddToBag = (size: JarSizeId) => {
    setBagItems((prev) => {
      const existing = prev.find((i) => i.id === size);
      if (existing) {
        return prev.map((i) => (i.id === size ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: size, qty: 1 }];
    });
    const label = JAR_VARIANTS[size].volumeLabel;
    setToastMsg(`Added ${label} GRF Ghee Jar to your Farm Bag`);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleUpdateQty = (id: JarSizeId, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const totalCount = bagItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="relative min-h-screen bg-[#FAF5E8] text-[#1D1510]">
      <CustomCursor />
      <div
        aria-hidden="true"
        className="paper-grain-overlay pointer-events-none fixed inset-0 z-[60] opacity-[0.028]"
      />
      <Navbar
        selectedSize={selectedSize}
        onSelectSize={setSelectedSize}
        bagCount={totalCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main>
        <UnsealHeroStage
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          onAddToBag={handleAddToBag}
        />

        <HeritageTrustStrip />

        <FarmJourneySection />

        <RealBottlesGallery />

        <PurityNutritionSection />

        <OrderJarsSection
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          onAddToBag={handleAddToBag}
        />
      </main>

      <Footer />

      <FarmBagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateQty}
        onClear={() => setBagItems([])}
      />

      {/* Toast Notification */}
      {toastMsg && !bagOpen && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#D99B16]/40 bg-[#1D1510] px-4 py-2.5 text-xs font-semibold text-[#FAF5E8] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#F2B830]" />
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              setToastMsg(null);
              setBagOpen(true);
            }}
            className="ml-1 font-bold text-[#F2B830] underline underline-offset-2"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
