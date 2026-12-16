export type PackageCategory = 'ceiling' | 'wall';

export interface InstallationPackage {
  id: string;
  code: string;
  category: PackageCategory;
  name: string;
  tagline: string;
  featured?: boolean;
  ratePerSqm: number;
  unitLabel: string;
  image: string;
  specs: string[];
  highlights: Array<{ label: string; value: string }>;
  leadTime: string;
}

export type ProductCategory =
  | 'PVC Ceilings & Spandrels'
  | 'Fluted & UV Marble'
  | 'Metal Framing'
  | 'Accessories & Trims';

export interface FinishSwatch {
  name: string;
  hex: string;
  skuSuffix: string;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  summary: string;
  dimensions: string;
  price: number;
  unit: string;
  status: 'in-stock' | 'promo';
  statusLabel: string;
  swatches: FinishSwatch[];
  materialSpec: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  location: string;
  system: string;
  area: string;
  duration: string;
  image: string;
  beforeImage?: string;
  story?: string;
}

export interface BeforeAfterSet {
  id: string;
  num: string;
  title: string;
  emphasis: string;
  spaceType: 'Residential' | 'Commercial';
  location: string;
  summary: string;
  area: string;
  duration: string;
  ceilingPkg: string;
  wallPkg: string;
  beforeImage: string;
  afterImage: string;
}

export const BEFORE_AFTER_SETS: BeforeAfterSet[] = [
  {
    id: 'ba-01',
    num: '01',
    title: 'Modern Condo Living Room',
    emphasis: 'Turnkey',
    spaceType: 'Residential',
    location: 'BGC, Taguig',
    summary:
      'Overhead 0.40mm galvanized metal furring grid fitted with matte ivory PVC Cove Ceiling panels and warm 3000K LED strips, paired with a Calacatta Gold UV Marble slab and dark walnut Quadro fluted wings.',
    area: '34 sqm',
    duration: '2.5 Days',
    ceilingPkg: 'PKG-C03 · Cove',
    wallPkg: 'PKG-W03 · UV+Fluted',
    beforeImage: '/images/before-room.jpg',
    afterImage: '/images/after-room.jpg',
  },
  {
    id: 'ba-02',
    num: '02',
    title: 'Master Bedroom Sanctuary',
    emphasis: 'Warm Depth',
    spaceType: 'Residential',
    location: 'Alabang, Muntinlupa',
    summary:
      'Raw concrete bedroom shell upgraded with a two-tier matte ivory PVC Drop Ceiling, warm recessed pinlights, and a full-width Warm Teak Quadro 24mm fluted headboard wall with matte black trims.',
    area: '28 sqm',
    duration: '2 Days',
    ceilingPkg: 'PKG-C02 · Drop',
    wallPkg: 'PKG-W01 · Quadro',
    beforeImage: '/images/ba-02-before.jpg',
    afterImage: '/images/ba-02-after.jpg',
  },
  {
    id: 'ba-03',
    num: '03',
    title: 'Open-Plan Dining & Kitchen',
    emphasis: 'Cove Glow',
    spaceType: 'Residential',
    location: 'Quezon City',
    summary:
      'Exposed overhead conduits concealed behind a Matte Ivory & Ash Oak PVC Cove Ceiling with 3000K golden strip lights, anchored by a Matte Obsidian Quadro fluted dining accent wall.',
    area: '42 sqm',
    duration: '3 Days',
    ceilingPkg: 'PKG-C03 · Cove',
    wallPkg: 'PKG-W01 · Quadro',
    beforeImage: '/images/ba-03-before.jpg',
    afterImage: '/images/ba-03-after.jpg',
  },
  {
    id: 'ba-04',
    num: '04',
    title: 'Boutique Hotel Reception',
    emphasis: 'Statement',
    spaceType: 'Commercial',
    location: 'Ortigas Center',
    summary:
      'Multi-tier matte charcoal and warm ivory PVC Cove Ceiling with recessed amber LED channels paired with bookmatched Calacatta Gold UV Marble boards and champagne gold aluminum trims.',
    area: '68 sqm',
    duration: '4 Days',
    ceilingPkg: 'PKG-C03 · Cove',
    wallPkg: 'PKG-W02 · UV Marble',
    beforeImage: '/images/ba-05-before.jpg',
    afterImage: '/images/ba-05-after.jpg',
  },
  {
    id: 'ba-05',
    num: '05',
    title: 'Luxury Spa & Powder Room',
    emphasis: 'Waterproof',
    spaceType: 'Residential',
    location: 'San Juan City',
    summary:
      '100% moisture-proof Matte White PVC Plain Ceiling over galvanized furring paired with seamless High-Gloss Warm Travertine UV Marble wall boards and brushed gold transition profiles.',
    area: '16 sqm',
    duration: '1 Day',
    ceilingPkg: 'PKG-C01 · Plain',
    wallPkg: 'PKG-W02 · UV Marble',
    beforeImage: '/images/ba-06-before.jpg',
    afterImage: '/images/ba-06-after.jpg',
  },
  {
    id: 'ba-06',
    num: '06',
    title: 'Covered Lanai & Soffit',
    emphasis: 'All-Weather',
    spaceType: 'Residential',
    location: 'Antipolo, Rizal',
    summary:
      'Raw concrete outdoor soffit clad with Teak Grain 3-in-1 PVC Spandrels and recessed warm exterior downlights, paired with charcoal weather-resistant fluted architectural cladding.',
    area: '38 sqm',
    duration: '2 Days',
    ceilingPkg: 'PKG-C01 · Spandrel',
    wallPkg: 'EXT · Cladding',
    beforeImage: '/images/ba-08-before.jpg',
    afterImage: '/images/ba-08-after.jpg',
  },
  {
    id: 'ba-07',
    num: '07',
    title: 'Upscale Café & Espresso Bar',
    emphasis: 'Hospitality',
    spaceType: 'Commercial',
    location: 'Kapitolyo, Pasig',
    summary:
      'Bare commercial retail unit converted using Warm Walnut 2-in-1 PVC Drop Ceilings and Sandstone Oak Quadro fluted counter backdrops with vertical warm LED grazing.',
    area: '46 sqm',
    duration: '2.5 Days',
    ceilingPkg: 'PKG-C02 · Drop',
    wallPkg: 'PKG-W01 · Quadro',
    beforeImage: '/images/ba-09-before.jpg',
    afterImage: '/images/ba-09-after.jpg',
  },
];

export const HERO_FINISHES = [
  {
    id: 0,
    name: 'Natural Blonde Oak',
    orientation: 'Vertical Flute · 24mm',
    src: '/finishes/hero-finish-1.jpg',
    color: '#D8C3A5',
  },
  {
    id: 1,
    name: 'Warm Teak',
    orientation: 'Vertical Flute · 24mm',
    src: '/finishes/hero-finish-2.jpg',
    color: '#B67E4D',
  },
  {
    id: 2,
    name: 'Golden Oak',
    orientation: 'Horizontal Ceiling Plank',
    src: '/finishes/hero-finish-3.jpg',
    color: '#D49B55',
  },
  {
    id: 3,
    name: 'Dark Walnut',
    orientation: 'Horizontal Ceiling Plank',
    src: '/finishes/hero-finish-4.jpg',
    color: '#4E3321',
  },
  {
    id: 4,
    name: 'Smoked Charcoal',
    orientation: 'Vertical Flute · Matte',
    src: '/finishes/hero-finish-5.jpg',
    color: '#242322',
  },
];

export const INSTALLATION_PACKAGES: InstallationPackage[] = [
  {
    id: 'pkg-pvc-plain',
    code: 'PKG-C01',
    category: 'ceiling',
    name: 'PVC Ceiling — Plain Design',
    tagline: 'Clean single-plane architectural PVC ceiling with concealed 0.40mm galvanized steel grid.',
    ratePerSqm: 850,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/ba-06-after.jpg',
    leadTime: '1–2 Days / 30 sqm',
    specs: [
      '8mm Heavy-Duty Virgin PVC Ceiling Panels or 3-in-1 Spandrels',
      '0.40mm Galvanized Metal Furring & Carrying Channel Grid',
      'Wall Angle Perimeter, Clips, Fasteners & Color-Matched Sealant',
      'Includes Free Tri-Color Pin Light Wiring by In-House Crew',
    ],
    highlights: [
      { label: 'Panel Spec', value: '8mm Virgin PVC' },
      { label: 'Framing', value: '0.40mm Galv. Grid' },
      { label: 'Lighting', value: 'Free Pin Light Prep' },
      { label: 'Turnaround', value: '1–2 Days' },
    ],
  },
  {
    id: 'pkg-pvc-drop',
    code: 'PKG-C02',
    category: 'ceiling',
    name: 'PVC Ceiling — Drop Design',
    tagline: 'Recessed two-tier architectural drop ceiling engineered for modern living & dining zones.',
    ratePerSqm: 1050,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/ba-02-after.jpg',
    leadTime: '2–3 Days / 30 sqm',
    specs: [
      'Dual-Elevation Drop Framing with 0.40mm Carrying Channels & W-Clips',
      'Choice of Matte Ivory, Warm Teak, or Two-Tone PVC Spandrels',
      'Precision Internal Corner, L-Corner & J-Clip Molding Profiles',
      'Pre-Cut Provisions for Tri-Color Pinlights & Center Fixtures',
    ],
    highlights: [
      { label: 'Profile', value: 'Two-Tier Drop' },
      { label: 'Framing', value: '0.40mm Channels' },
      { label: 'Trims', value: 'J-Clip & L-Corner' },
      { label: 'Turnaround', value: '2–3 Days' },
    ],
  },
  {
    id: 'pkg-pvc-cove',
    code: 'PKG-C03',
    category: 'ceiling',
    name: 'PVC Ceiling — Cove Design',
    tagline: 'Signature architectural cove ceiling with integrated warm 3000K / RGB LED strip channels.',
    featured: true,
    ratePerSqm: 1280,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/pkg-ceiling-cove.jpg',
    leadTime: '2–4 Days / 30 sqm',
    specs: [
      'Engineered Light-Cove Perimeter with 3000K Warm / RGB Strip Channels',
      'Full 0.40mm Galvanized Metal Furring, Carrying Channel & Wall Angle',
      '100% Waterproof, Zero-Termite Interlocking PVC Ceiling Planks',
      'One Team, One Payment — Materials, Fasteners & Certified Install',
    ],
    highlights: [
      { label: 'Lighting', value: '3000K / RGB Cove' },
      { label: 'Framing', value: '0.40mm Galv. Grid' },
      { label: 'Protection', value: '100% Waterproof' },
      { label: 'Turnaround', value: '2–4 Days' },
    ],
  },
  {
    id: 'pkg-wall-fluted',
    code: 'PKG-W01',
    category: 'wall',
    name: 'Wall — Fluted Panel (Quadro)',
    tagline: 'Deep-profile Quadro 24mm fluted wall cladding for vertical rhythm and acoustic warmth.',
    ratePerSqm: 1450,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/ba-09-after.jpg',
    leadTime: '1 Day / Feature Wall',
    specs: [
      'Quadro 24mm High-Relief Fluted Panels (2.90m × 160mm × 24mm)',
      'Interlocking Tongue-and-Groove Concealed Stainless Clip System',
      'Matte Black or Brushed Gold Aluminum Edge Trims',
      'Zero Visible Nail Heads, Sealant, Adhesive & Touch-Up Included',
    ],
    highlights: [
      { label: 'Profile', value: 'Quadro 24mm Flute' },
      { label: 'Mounting', value: 'Concealed Clips' },
      { label: 'Edge Trim', value: 'Black / Gold Alum.' },
      { label: 'Turnaround', value: '1 Day' },
    ],
  },
  {
    id: 'pkg-wall-uv',
    code: 'PKG-W02',
    category: 'wall',
    name: 'Wall — UV Marble Boards',
    tagline: 'Mirror-gloss 3mm PVC UV marble slabs delivering seamless luxury stone aesthetics.',
    ratePerSqm: 1350,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/ba-05-after.jpg',
    leadTime: '1 Day / Feature Wall',
    specs: [
      'Full-Height High-Gloss PVC UV Marble Boards (1.22m × 2.44m × 3mm)',
      'Scratch-Resistant UV Cured Clearcoat Top Layer',
      'Precision H-Joint, Inside Corner & Gold/Black L-Trim Profiles',
      'Industrial Structural Adhesive + Zero-Grout Turnkey Finish',
    ],
    highlights: [
      { label: 'Board Spec', value: '3mm UV Marble' },
      { label: 'Finish', value: 'Mirror Clearcoat' },
      { label: 'Joints', value: 'H-Joint & L-Trim' },
      { label: 'Turnaround', value: '1 Day' },
    ],
  },
  {
    id: 'pkg-wall-combined',
    code: 'PKG-W03',
    category: 'wall',
    name: 'Combined UV + Fluted Accent Wall',
    tagline: 'Flagship TV & lobby feature wall pairing bookmatched UV marble with Quadro fluted wings.',
    featured: true,
    ratePerSqm: 1680,
    unitLabel: 'per sqm (supply + install)',
    image: '/images/pkg-wall-combined.jpg',
    leadTime: '1–2 Days / Feature Wall',
    specs: [
      'Center High-Gloss UV Marble Focal Slab + Dual Quadro Fluted Wings',
      'Recessed Vertical Warm LED Grazing Strip Provision',
      'Anodized Matte Black & Champagne Gold Transition Profiles',
      'Turnkey Measurement, Cutting, Alignment & Finishing',
    ],
    highlights: [
      { label: 'Focal Slab', value: 'UV Marble Center' },
      { label: 'Side Wings', value: 'Quadro 24mm Flute' },
      { label: 'Accent', value: 'Warm LED Grazing' },
      { label: 'Turnaround', value: '1–2 Days' },
    ],
  },
];

export const CATALOG_CATEGORIES: Array<'All Systems' | ProductCategory> = [
  'All Systems',
  'PVC Ceilings & Spandrels',
  'Fluted & UV Marble',
  'Metal Framing',
  'Accessories & Trims',
];

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-pvc-3in1',
    sku: 'GEM-PVC-310',
    name: 'PVC Spandrel 3-in-1 Panel',
    category: 'PVC Ceilings & Spandrels',
    summary: 'Triple-rib architectural spandrel engineered for soffits, eaves, and crisp interior ceilings.',
    dimensions: '3.00m × 200mm × 8mm',
    price: 215,
    unit: 'pc',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Virgin PVC Composite · Class B1 Flame Retardant',
    swatches: [
      { name: 'Matte Ivory', hex: '#F3EFE6', skuSuffix: 'IVR' },
      { name: 'Teak Grain', hex: '#8E623A', skuSuffix: 'TEK' },
      { name: 'Charcoal Slate', hex: '#2F3136', skuSuffix: 'CHR' },
    ],
  },
  {
    id: 'prod-pvc-2in1',
    sku: 'GEM-PVC-210',
    name: 'PVC Ceiling Board 2-in-1',
    category: 'PVC Ceilings & Spandrels',
    summary: 'Wide-profile double-groove PVC ceiling board for rapid, seamless interior overhead runs.',
    dimensions: '2.95m × 250mm × 8mm',
    price: 245,
    unit: 'pc',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Moisture-Proof Cellular PVC · UV-Stabilized Film',
    swatches: [
      { name: 'Pure Matte White', hex: '#FAF8F4', skuSuffix: 'WHT' },
      { name: 'Warm Walnut', hex: '#68472D', skuSuffix: 'WLN' },
      { name: 'Ash Oak', hex: '#B9A489', skuSuffix: 'ASH' },
    ],
  },
  {
    id: 'prod-quadro-fluted',
    sku: 'GEM-QDR-160',
    name: 'Quadro Fluted Wall Panel',
    category: 'Fluted & UV Marble',
    summary: 'Architectural 4-flute WPC interior wall cladding with crisp 24mm shadow depth.',
    dimensions: '2.90m × 160mm × 24mm',
    price: 190,
    unit: 'pc',
    status: 'promo',
    statusLabel: 'Trade Promo',
    materialSpec: 'High-Density WPC · Interlocking Edge Profile',
    swatches: [
      { name: 'Smoked Walnut', hex: '#4B3626', skuSuffix: 'SWL' },
      { name: 'Golden Teak', hex: '#9D6B3B', skuSuffix: 'GTK' },
      { name: 'Matte Obsidian', hex: '#1F2024', skuSuffix: 'OBS' },
      { name: 'Sandstone Oak', hex: '#C7B293', skuSuffix: 'SND' },
    ],
  },
  {
    id: 'prod-uv-marble',
    sku: 'GEM-UVM-244',
    name: 'High-Gloss UV Marble Board',
    category: 'Fluted & UV Marble',
    summary: 'Mirror-finish stone-veined PVC marble sheet for seamless TV walls, lobbies, and wet zones.',
    dimensions: '1.22m × 2.44m × 3mm',
    price: 1450,
    unit: 'sheet',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: '3mm SPC/PVC Core · Multi-Layer UV Lacquer',
    swatches: [
      { name: 'Calacatta Gold', hex: '#EFECE6', skuSuffix: 'CLG' },
      { name: 'Nero Marquina', hex: '#1B1C1E', skuSuffix: 'NMR' },
      { name: 'Warm Travertine', hex: '#D8CBB8', skuSuffix: 'TRV' },
    ],
  },
  {
    id: 'prod-metal-furring',
    sku: 'GEM-FRM-040',
    name: 'Double Metal Furring Channel',
    category: 'Metal Framing',
    summary: 'Precision roll-formed galvanized steel furring for rigid, sag-free PVC ceiling grids.',
    dimensions: '5.00m × 50mm × 19mm (0.40mm)',
    price: 138,
    unit: 'length',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Hot-Dip Galvanized Steel · Z120 Rust Protection',
    swatches: [{ name: 'Galvanized Zinc', hex: '#B9BEC4', skuSuffix: 'ZN' }],
  },
  {
    id: 'prod-carrying-channel',
    sku: 'GEM-FRM-080',
    name: 'Carrying Channel 0.80mm',
    category: 'Metal Framing',
    summary: 'Heavy-gauge primary load-bearing ceiling runner engineered for drop and cove spans.',
    dimensions: '5.00m × 38mm × 12mm (0.80mm)',
    price: 165,
    unit: 'length',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Structural Galvanized Steel · 0.80mm Gauge',
    swatches: [{ name: 'Galvanized Zinc', hex: '#AEB4BC', skuSuffix: 'ZN' }],
  },
  {
    id: 'prod-wall-angle',
    sku: 'GEM-FRM-025',
    name: 'Perimeter Wall Angle',
    category: 'Metal Framing',
    summary: 'True-90° perimeter ceiling support track for level wall-to-ceiling framing alignment.',
    dimensions: '3.00m × 25mm × 25mm (0.40mm)',
    price: 72,
    unit: 'length',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Galvanized Steel · Pre-Punched Fastener Line',
    swatches: [{ name: 'Galvanized Zinc', hex: '#C2C7CD', skuSuffix: 'ZN' }],
  },
  {
    id: 'prod-trims-kit',
    sku: 'GEM-ACC-TRM',
    name: 'L-Corner, J-Molding & Joint Trim',
    category: 'Accessories & Trims',
    summary: 'Architectural aluminum & PVC transition profiles for razor-sharp edges and panel joints.',
    dimensions: '2.90m Standard Profile Length',
    price: 115,
    unit: 'length',
    status: 'in-stock',
    statusLabel: 'In Stock',
    materialSpec: 'Anodized Aluminum / Color-Matched PVC',
    swatches: [
      { name: 'Matte Black', hex: '#191B20', skuSuffix: 'BLK' },
      { name: 'Gemini Gold', hex: '#F2A71B', skuSuffix: 'GLD' },
      { name: 'Satin Ivory', hex: '#EFECE3', skuSuffix: 'IVR' },
    ],
  },
  {
    id: 'prod-fasteners-pack',
    sku: 'GEM-ACC-FST',
    name: 'W-Clips, Blind Rivets & Screws Pack',
    category: 'Accessories & Trims',
    summary: 'Contractor hardware kit: W-clips, self-drilling metal screws, and 1/8" blind rivets.',
    dimensions: '100 pcs W-Clips + 250 Fasteners',
    price: 380,
    unit: 'kit',
    status: 'promo',
    statusLabel: 'Bundle Rate',
    materialSpec: 'Zinc-Plated Hardened Steel · Contractor Grade',
    swatches: [{ name: 'Zinc Silver', hex: '#9FA5AD', skuSuffix: 'ZNC' }],
  },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [];
