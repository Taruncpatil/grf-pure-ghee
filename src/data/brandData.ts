import { assetUrl } from '../utils/assetUrl';

export type JarSizeId = '500ml' | '1000ml';

export interface JarVariant {
  id: JarSizeId;
  name: string;
  volumeLabel: string;
  packText: string;
  netWeight: string;
  mrp: number;
  mrpLabel: string;
  mfd: string;
  usedBy: string;
  badge: string;
  servings: string;
  idealFor: string;
  scaleFactor: number;
}

export const BRAND_INFO = {
  shortName: 'GRF',
  title: 'GRF Pure & Organic Ghee',
  company: 'Gururaya Farm Product Limited',
  addressLines: [
    'Serve No 1128/3 Farm House,',
    'Chanal Road, Prakashpalya Main Road,',
    'Kollegala Taluk, Megaldodi Village,',
    'Chamarajanagar - 571440.',
  ],
  fssai: '21226044000372',
  bottleDescription:
    'Prepared from organic milk using traditional methods, our pure ghee is rich in flavour, naturally aromatic and perfect for everyday cooking.',
  purityPillars: [
    '100% Pure',
    'No Preservatives',
    'Made from Organic Milk',
    'Traditional Methods',
  ],
  originShort: 'Megaldodi Village, Chamarajanagar',
};

export const JAR_VARIANTS: Record<JarSizeId, JarVariant> = {
  '500ml': {
    id: '500ml',
    name: 'GRF Classic Pantry Jar',
    volumeLabel: '500 ML',
    packText: '500 ML [455g]',
    netWeight: '455g',
    mrp: 599,
    mrpLabel: '₹599/-',
    mfd: 'Nov - 2026',
    usedBy: 'Dec - 2027',
    badge: 'Everyday Purity',
    servings: '~90 Daily Spoons',
    idealFor: 'Daily phulkas, dal tadka & sacred rituals',
    scaleFactor: 0.9,
  },
  '1000ml': {
    id: '1000ml',
    name: 'GRF Family Heritage Jar',
    volumeLabel: '1 Litre',
    packText: '1 Litre [905g]',
    netWeight: '905g',
    mrp: 1198,
    mrpLabel: '₹1,198/-',
    mfd: 'Nov - 2026',
    usedBy: 'Dec - 2027',
    badge: 'Family Harvest',
    servings: '~180 Daily Spoons',
    idealFor: 'Joint families, festive mithai & daily nourishment',
    scaleFactor: 1.0,
  },
};

export const NUTRITION_PER_100G = [
  { nutrient: 'Energy', value: '881 Kcal', highlight: true },
  { nutrient: 'Total Fat', value: '100 g', highlight: false },
  { nutrient: 'Saturated Fat', value: '66.5 g', highlight: false },
  { nutrient: 'Monounsaturated Fat', value: '26.2 g', highlight: false },
  { nutrient: 'Polyunsaturated Fat', value: '3.2 g', highlight: false },
  { nutrient: 'Vitamin A', value: '90.2 mg', highlight: true },
  { nutrient: 'Vitamin E', value: '2.2 mg', highlight: true },
];

export const UNSEAL_CHAPTERS = [
  {
    id: 'sealed',
    range: [0, 0.24] as const,
    eyebrow: '01 · SEALED AT MEGALDODI FARM',
    title: 'Purest Golden Heritage.\nFarm to Your Kitchen.',
    body: 'Every transparent jar is filled fresh at our farmhouse in Megaldodi Village, Chamarajanagar and locked tight under our signature red seal—preserving golden aroma until the very moment you twist it open.',
    highlight: 'FSSAI No. 21226044000372 · 100% Vegetarian',
  },
  {
    id: 'unscrew',
    range: [0.24, 0.54] as const,
    eyebrow: '02 · TWIST & BREAK THE SEAL',
    title: 'Unscrew Tradition.\nZero Preservatives Inside.',
    body: 'As the red lid turns and lifts, there are no artificial thickeners, no synthetic essence, and no shortcuts—just organic milk transformed slowly using traditional methods.',
    highlight: '100% Pure · No Preservatives · Organic Milk',
  },
  {
    id: 'aroma',
    range: [0.54, 0.82] as const,
    eyebrow: '03 · BREATHE IN THE GOLDEN AROMA',
    title: 'Rich Danedar Grains.\nWarm Nutty Fragrance.',
    body: 'Peer inside the open jar: sunlit amber ghee rich in natural Vitamin A (90.2 mg) and Vitamin E (2.2 mg), melting effortlessly over steaming rice, hot rotis, and wholesome family meals.',
    highlight: 'Rich in Flavour · Naturally Aromatic',
  },
  {
    id: 'serve',
    range: [0.82, 1.0] as const,
    eyebrow: '04 · FROM FARM HOUSE TO TABLE',
    title: 'Honest Batch Purity.\nReady for Your Home.',
    body: 'Packed and marketed directly by Gururaya Farm Product Limited with full batch transparency—500 ML (455g) at ₹599 and 1 Litre (905g) at ₹1,198.',
    highlight: 'Direct from Kollegala Taluk · Fresh Harvest',
  },
];

export const FARM_JOURNEY_STEPS = [
  {
    step: '01',
    location: 'Megaldodi Village, Kollegala Taluk',
    title: 'Sun-Drenched Organic Pastures',
    description:
      'Nestled along Chanal Road & Prakashpalya Main Road in Chamarajanagar, our cattle graze on clean, chemical-free greens nourished by rural Karnataka sunlight.',
    image: assetUrl('images/farm-pasture.jpg'),
    stat: '571440 · Chamarajanagar',
  },
  {
    step: '02',
    location: 'Serve No 1128/3 Farm House',
    title: 'Traditional Slow-Simmered Craft',
    description:
      'Prepared from fresh organic milk using time-honoured traditional methods—cultured and gently clarified so every golden grain locks in nutty fragrance and natural fat-soluble vitamins.',
    image: assetUrl('images/traditional-churning.jpg'),
    stat: '881 Kcal · 90.2 mg Vit A / 100g',
  },
  {
    step: '03',
    location: 'Straight to Your Dining Table',
    title: 'Velvety Spoonfuls of Warmth',
    description:
      'Whether drizzled on steaming hot phulkas, stirred into morning khichdi, or tempered for festive sweets, GRF Ghee carries unmistakable homemade warmth.',
    image: assetUrl('images/ghee-drizzle.jpg'),
    stat: '0% Preservatives · 100% Pure',
  },
];
