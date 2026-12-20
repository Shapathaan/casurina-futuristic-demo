// All product data, categories, FAQs, policies, banners and paths below were audited from https://casurina.in (Dec 2026).
// Future WooCommerce: replace products.json import with live fetch('/wp-json/wc/store/v1/products').
const U = 'https://casurina.in/wp-content/uploads/';
const wpCfg = typeof window !== 'undefined' ? window.__CASURINA_WP__ : null;
const B = wpCfg?.imgBase || import.meta.env.VITE_IMG_BASE;

export const decodeHtml = (value) =>
  String(value || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');

const KEEP_PNG_FILES = new Set([
  'Casurina-Logo.png',
  'guaranteed-safe-checkout-filled.png',
  'lingerie-cursor.png',
]);

const toOptimized = (filename) => {
  if (!filename || KEEP_PNG_FILES.has(filename)) return filename;
  return filename.replace(/\.(?:png|jpe?g)$/i, '.webp');
};

export const img = (p) => {
  if (!p) return null;
  const base = B || './img/';
  if (p.startsWith('local:')) {
    const rel = p.slice(6);
    return base + (rel.includes('/') ? rel.replace(/\.(?:png|jpe?g)$/i, '.webp') : toOptimized(rel));
  }
  if (p.startsWith('./') || p.startsWith('http')) return p;
  return base + toOptimized(p.split('/').pop());
};

const cutList = Object.values(import.meta.glob('./cutouts.json', { eager: true }))[0]?.default || [];
const cutStems = new Set(cutList.map((f) => f.replace(/\.\w+$/, '')));
const CUT_ALIASES = {
  '1J5A8514': '1J5A8514-683x1024', // Product 149 matches existing spotless rose-pink cutout
};

export const cutUrl = (p) => {
  if (!p) return null;
  const b = p.startsWith('local:') ? p.slice(6) : p.split('/').pop();
  const stem = b.replace(/\.\w+$/, '');
  const resolved = CUT_ALIASES[stem] || stem;
  return cutStems.has(resolved) ? (B || './img/') + 'cut/' + resolved + '.webp' : null;
};

export const LOGO = '2025/12/Casurina-Logo.png';
export const PAYMENT_BADGES = '2025/12/guaranteed-safe-checkout-filled.png';
export const PANTY_CLUB_BANNER = '2026/10/The-Panty-Club-Editorial-Banner.png';
export const SITE = 'https://casurina.in';

export const HERO_PRIMARY = '2026/09/1J5A9059.png';
export const HERO_COMPANION = '2026/09/1J5A9211-1.png';

// Confirmed Mumbai studio contact & policies from casurina.in/about-us/ & /contact-us/
export const BRAND_INFO = {
  office: 'Casurina, 100A Om Hira Panna Mall, Oshiwara, Jogeshwari West, Mumbai, Maharashtra 400102',
  hours: 'Monday – Friday · 09:00 AM – 06:00 PM IST',
  stats: [
    { value: '1M+', label: 'Happy Customers' },
    { value: '32%', label: 'Pan-India Online Growth' },
    { value: '+100', label: 'Curated Intimate Essentials' },
  ],
  promises: [
    { id: 'shipping', title: 'Free Pan-India Shipping', text: 'Fast & reliable doorstep delivery across India.' },
    { id: 'discreet', title: '100% Discreet Packaging', text: 'Plain, tamper-proof boxes with zero product description for your privacy.' },
    { id: 'support', title: '24/7 WhatsApp Support', text: 'Reach out anytime for sizing help, order tracking, or exchange assistance.' },
    { id: 'checkout', title: 'Secure & Easy Checkout', text: 'Pay safely via UPI, credit/debit cards, or Cash on Delivery (COD).' },
  ],
  paymentMethods: [
    { id: 'upi', label: 'UPI', note: 'GPay, PhonePe, Paytm or any UPI ID (demo)' },
    { id: 'card', label: 'Credit / Debit Card', note: 'Visa, Mastercard, Maestro (no card data collected)' },
    { id: 'cod', label: 'Cash on Delivery (COD)', note: 'Pay upon delivery across serviceable PIN codes' },
  ],
};

// Authentic 6 categories for 3D Showroom Exhibition (clean studio cutouts, no text flyers or broken alpha masks)
export const collections = [
  {
    id: 'bra',
    name: 'Bra',
    subtitle: 'Signature wire-free & padded cotton silhouettes',
    img: '2026/09/1J5A9059.png',
    filterType: 'Bra',
  },
  {
    id: 'two-pieces-set',
    name: 'Two Pieces Set',
    subtitle: 'Coordinated cotton bra & panty pairings',
    img: '2026/09/white-Bikini-5.jpg',
    filterType: 'Set',
  },
  {
    id: 'active-wear',
    name: 'Active Wear',
    subtitle: 'Breathable stretch built for effortless movement',
    img: '2026/12/WhatsApp-Image-2026-11-19-at-1.45.31-PM-1.jpeg',
    filterType: 'Sports',
  },
  {
    id: 'panty',
    name: 'Panty',
    subtitle: 'Soft-waist hipster essentials for daily wear',
    img: '2026/09/1J5A9474.png',
    filterType: 'Panty',
  },
  {
    id: 'sports-wear',
    name: 'Sports Wear',
    subtitle: 'Sculpted support with minimalist detailing',
    img: '2026/12/WhatsApp-Image-2026-11-19-at-1.45.33-PM.jpeg',
    filterType: 'Sports',
  },
  {
    id: 'camisole',
    name: 'Camisole',
    subtitle: 'Featherlight layering & everyday cotton comfort',
    img: '2026/12/WhatsApp-Image-2026-11-19-at-1.45.32-PM.jpeg',
    filterType: 'Bra',
  },
];

// Authentic "Best For Best You" showcase artworks downloaded directly from casurina.in homepage
export const bestForYou = [
  {
    id: 'bf-seamless',
    title: 'Seamless T-Shirt Bra',
    subtitle: 'Invisible smooth finish under fitted tees',
    img: '2026/10/Elegant-Pink-Seamless-Bra-Advertisement-1.png',
    filterType: 'Bra',
    productId: '2487',
  },
  {
    id: 'bf-nursing',
    title: 'Nursing & Maternity Bras',
    subtitle: 'Easy-drop cotton comfort for new mothers',
    img: '2026/10/Pink-Nursing-Bra-Showcase.png',
    filterType: 'Bra',
    productId: '2341',
  },
  {
    id: 'bf-basic',
    title: 'Basic Cotton Panties',
    subtitle: 'Pure everyday breathability & soft waistband',
    img: '2026/10/Casurina-Basic-Panties-in-Pink-Floral-Setting.png',
    filterType: 'Panty',
    productId: '2363',
  },
  {
    id: 'bf-tile',
    title: 'Tile Blossom Edit',
    subtitle: 'Micro-geometric pastel cotton hipster',
    img: '2026/10/Casurina-Tile-Blossom-Lingerie-Ad.png',
    filterType: 'Panty',
    productId: '2367',
  },
  {
    id: 'bf-printed',
    title: 'Printed Cotton Panties',
    subtitle: 'Delicate botanical motifs on soft cotton',
    img: '2026/10/Casurina-Printed-Panties-in-Pink-Arch.png',
    filterType: 'Panty',
    productId: '2371',
  },
  {
    id: 'bf-bow',
    title: 'Bow Blossom Edit',
    subtitle: 'Muted rose printed daily-wear hipster',
    img: '2026/10/Casurina-Bow-Blossom-Panties.png',
    filterType: 'Panty',
    productId: '2369',
  },
];

// Authentic "Shape Up For The Shenanigans" 5 categories cropped cleanly from Shape-Up-Shapewear-Collection.png
export const shapeCategories = [
  {
    id: 'belly',
    label: 'BELLY',
    headline: 'Core Smoothing',
    text: 'High-waist panels gently flatten and support the lower midsection under tailored silhouettes.',
    img: 'local:shape/belly.png',
    relatedType: 'Panty',
    relatedIds: ['2371', '2369', '2367', '2363'],
  },
  {
    id: 'waist',
    label: 'WAIST',
    headline: 'Sculpted Waistline',
    text: 'Firm yet breathable compression hugs the torso smoothly without rolling or pinching.',
    img: 'local:shape/waist.png',
    relatedType: 'Sports',
    relatedIds: ['2601', '2590', '2572', '2615'],
  },
  {
    id: 'rear',
    label: 'REAR',
    headline: 'Natural Lift',
    text: 'Contoured knit zones support and define natural curves with seamless edge transitions.',
    img: 'local:shape/rear.png',
    relatedType: 'Set',
    relatedIds: ['151', '2389', '2365', '2371'],
  },
  {
    id: 'thigh',
    label: 'THIGH',
    headline: 'Anti-Chafe Ease',
    text: 'Extended mid-thigh coverage prevents friction while keeping hemlines sleek and smooth.',
    img: 'local:shape/thigh.png',
    relatedType: 'Sports',
    relatedIds: ['2590', '2560', '2601', '2615'],
  },
  {
    id: 'hips',
    label: 'HIPS',
    headline: '360° Balanced Fit',
    text: 'Smooth side paneling creates an uninterrupted drape beneath ethnic wear and dresses.',
    img: 'local:shape/hips.png',
    relatedType: 'Panty',
    relatedIds: ['2367', '2365', '2369', '151'],
  },
];

// Authentic "Shop the Savings" deals
export const deals = [
  {
    title: 'Get 50% Off',
    kicker: 'Second Piece Privilege',
    text: 'Buy 1, get 50% off the 2nd everyday bra.',
    img: '2026/10/1J5A8663-e1793275862685.jpg',
    bg: 'linear-gradient(165deg, #f3e6db 0%, #e4c8b5 58%, #cfb09d 100%)',
    href: `${SITE}/product-category/bra/`,
  },
  {
    title: 'Complete The Look',
    kicker: 'Matching Sets',
    text: '20% off when you buy any matching bra & panty set.',
    img: '2026/10/1J5A8588-e1793276010777.jpg',
    bg: 'linear-gradient(165deg, #efe4e8 0%, #dbc5ce 58%, #bf9faf 100%)',
    href: `${SITE}/product-category/two-pieces-set/`,
  },
  {
    title: '15% Off All Nightwear',
    kicker: 'Evening Edit',
    text: 'Soft cotton sets & breathable silhouettes for restful nights.',
    img: '2026/09/1J5A9211-1.png',
    bg: 'linear-gradient(165deg, #f7efe8 0%, #ebd6cf 62%, #d8b9b3 100%)',
    href: `${SITE}/shop/`,
    editorial: true,
  },
];

// Authentic "Get the Look" campaign images paired with REAL matching Casurina WooCommerce products
// (replacing the unfinished "Aestex" placeholder cards shown on the live WordPress site)
export const getTheLookItems = [
  {
    id: 'look-1',
    img: '2026/09/1J5A9042.png',
    label: 'Look 01 · Signature Burgundy',
    productId: '2339',
    tagX: 52,
    tagY: 46,
  },
  {
    id: 'look-2',
    img: '2026/10/1J5A8809-e1793275489975.jpg',
    label: 'Look 02 · Everyday Jet Black',
    productId: '2502',
    tagX: 54,
    tagY: 64,
  },
  {
    id: 'look-3',
    img: '2026/09/1J5A9559.png',
    label: 'Look 03 · Blush Floral Daily',
    productId: '2365',
    tagX: 50,
    tagY: 68,
  },
  {
    id: 'look-4',
    img: '2026/09/1J5A9201-1.png',
    label: 'Look 04 · Vintage Floral Set',
    productId: '151',
    tagX: 50,
    tagY: 44,
  },
];

// Clearly marked demonstration review entries — casurina.in's WooCommerce Store API returned 0 real reviews
// and its live homepage contains theme placeholder text ("Exceptional Support and Clean Code").
export const demoReviews = [
  {
    id: 'demo-r1',
    isDemo: true,
    rating: 5,
    title: 'Sample layout · Soft everyday cotton fit',
    text: 'Demonstration review card — replace with verified customer reviews once connected to WooCommerce or Judge.me. Live casurina.in currently exposes 0 public product reviews.',
    author: 'Sample Customer A',
    location: 'Mumbai · Demo entry',
    date: 'Demo placeholder',
    productId: '2339',
  },
  {
    id: 'demo-r2',
    isDemo: true,
    rating: 5,
    title: 'Sample layout · Wire-free active support',
    text: 'Demonstration review card illustrating how multi-column ratings, verified product tags, and star animations appear once real customer feedback is imported.',
    author: 'Sample Customer B',
    location: 'Bengaluru · Demo entry',
    date: 'Demo placeholder',
    productId: '2601',
  },
  {
    id: 'demo-r3',
    isDemo: true,
    rating: 4,
    title: 'Sample layout · Breathable matching sets',
    text: 'Demonstration review card highlighting coordinated cotton sets. No customer testimonials or ratings have been fabricated as real buyers.',
    author: 'Sample Customer C',
    location: 'Delhi · Demo entry',
    date: 'Demo placeholder',
    productId: '151',
  },
  {
    id: 'demo-r4',
    isDemo: true,
    rating: 5,
    title: 'Sample layout · Discreet doorstep delivery',
    text: 'Demonstration review card showcasing Casurina’s confirmed plain tamper-proof packaging and pan-India delivery promise.',
    author: 'Sample Customer D',
    location: 'Pune · Demo entry',
    date: 'Demo placeholder',
    productId: '2371',
  },
];

// Authentic FAQ pulled verbatim from casurina.in homepage
export const faqs = [
  {
    q: 'How do I choose the right bra size?',
    a: 'Start by measuring your underbust and bust in centimeters or inches, then compare those measurements against the size chart for cup and band size. Sizes may vary slightly between styles, so always check specific product details. If you are between sizes, we recommend choosing the larger band for a comfortable fit.',
  },
  {
    q: 'Can I return or exchange items?',
    a: 'Yes, we offer hassle-free returns and exchanges within 14 days of purchase. Items must be unworn, unwashed, and have all original tags attached. For hygiene reasons, panties and bodysuits can only be returned if the hygiene seal is intact. Contact our support team with your order number to initiate a return or size exchange.',
  },
  {
    q: 'How should I care for my lingerie?',
    a: 'Hand wash bras, panties, and delicate items in cold water using mild detergent. If machine washing, place items in a lingerie bag on a gentle cycle. Avoid bleach, fabric softeners, and tumble drying, and always air dry flat or hang to preserve shape, color, and elastic.',
  },
  {
    q: 'Do you offer pan-India and international shipping?',
    a: 'We offer free pan-India shipping in discreet, tamper-proof boxes with zero product description, plus worldwide shipping to most countries. Orders are processed within 1–3 business days with a tracking number sent after dispatch. Customs duties or local taxes may apply for international orders.',
  },
];

// Garment-tuned backdrop palettes for 3-layer product cards (Layer 1)
const PALETTES = {
  '2615': { bg: 'linear-gradient(165deg, #f3e4e2 0%, #e5c6c3 62%, #d6aeb0 100%)', halo: '#fbf2f0', accent: '#7a3f4a' },
  '2601': { bg: 'linear-gradient(165deg, #f5ede6 0%, #e4d4c5 62%, #cdb4a1 100%)', halo: '#fcf7f2', accent: '#5a3a2e' },
  '2590': { bg: 'linear-gradient(165deg, #f4e6e8 0%, #e2c5cb 62%, #cca3ad 100%)', halo: '#faf2f4', accent: '#6d3042' },
  '2572': { bg: 'linear-gradient(165deg, #ede1e5 0%, #d8bcc6 62%, #bf98a7 100%)', halo: '#f7f0f2', accent: '#5c2c3d' },
  '2560': { bg: 'linear-gradient(165deg, #f8ebe0 0%, #ebd2be 60%, #dbb39c 100%)', halo: '#fdf6f0', accent: '#8c4b43' },
  '2502': { bg: 'linear-gradient(165deg, #f2ebe7 0%, #dfd2cc 62%, #cab6ae 100%)', halo: '#faf6f3', accent: '#593d3b' },
  '2499': { bg: 'linear-gradient(165deg, #f4e9e4 0%, #e2cfc6 62%, #c9aea3 100%)', halo: '#fbf6f3', accent: '#52342e' },
  '2497': { bg: 'linear-gradient(165deg, #f2ece8 0%, #dfd4ce 62%, #c8b8b0 100%)', halo: '#faf7f5', accent: '#423338' },
  '2495': { bg: 'linear-gradient(165deg, #f5e6e6 0%, #e3c8cb 62%, #caa4ab 100%)', halo: '#fbf3f4', accent: '#5e232e' },
  '2493': { bg: 'linear-gradient(165deg, #f6eee6 0%, #e6d4c3 62%, #d2b69d 100%)', halo: '#fcf8f3', accent: '#7c5b43' },
  '2491': { bg: 'linear-gradient(165deg, #f9e6e8 0%, #ecc8ce 62%, #dca7b1 100%)', halo: '#fdf4f5', accent: '#8c2036' },
  '2489': { bg: 'linear-gradient(165deg, #efe4e9 0%, #dbc7d0 62%, #c2a4b2 100%)', halo: '#f8f2f5', accent: '#6d4455' },
  '2487': { bg: 'linear-gradient(165deg, #f8e8ea 0%, #ebd0d5 62%, #d9b2ba 100%)', halo: '#fcf4f6', accent: '#8f4a5a' },
  '2389': { bg: 'linear-gradient(165deg, #f6ece6 0%, #e7d5cb 62%, #d2b6a8 100%)', halo: '#fcf6f2', accent: '#4a5c62' },
  '151': { bg: 'linear-gradient(165deg, #f7efe8 0%, #e9d9cd 62%, #d6beae 100%)', halo: '#fcf8f4', accent: '#7a5248' },
  '2371': { bg: 'linear-gradient(165deg, #efe2e6 0%, #dbc2cb 62%, #c39eae 100%)', halo: '#f8f0f3', accent: '#652d44' },
  '2369': { bg: 'linear-gradient(165deg, #f5e6e9 0%, #e5c7cd 62%, #d1a7b0 100%)', halo: '#fbf3f5', accent: '#7d3a4b' },
  '2367': { bg: 'linear-gradient(165deg, #eee5e7 0%, #dac7cc 62%, #c2a8af 100%)', halo: '#f7f2f3', accent: '#6b4c57' },
  '2365': { bg: 'linear-gradient(165deg, #f8eaf0 0%, #ebd2dd 62%, #dbb8c8 100%)', halo: '#fcf5f8', accent: '#8d536c' },
  '2363': { bg: 'linear-gradient(165deg, #f9e6e9 0%, #edc7ce 62%, #dfa5b1 100%)', halo: '#fdf3f5', accent: '#99223e' },
  '2341': { bg: 'linear-gradient(165deg, #f8efe9 0%, #ebd9ce 62%, #dcc0b3 100%)', halo: '#fdf8f4', accent: '#96545f' },
  '2339': { bg: 'linear-gradient(165deg, #f7e9e7 0%, #ead0cd 62%, #dab6b3 100%)', halo: '#fcf4f3', accent: '#6b192c' },
  '2337': { bg: 'linear-gradient(165deg, #f6eaec 0%, #e7cfd4 62%, #d6b3bc 100%)', halo: '#fbf4f6', accent: '#874c5b' },
  '2335': { bg: 'linear-gradient(165deg, #f8ebe6 0%, #e9d0c7 62%, #d9b2a5 100%)', halo: '#fcf6f3', accent: '#8e4d47' },
  '149': { bg: 'linear-gradient(165deg, #f7eae9 0%, #e9d0cf 62%, #d9b3b2 100%)', halo: '#fcf5f5', accent: '#8d4c55' },
};

const DEFAULT_PALETTE = [
  { bg: 'linear-gradient(165deg, #f6e8e6 0%, #e6c9c8 62%, #d4aeb0 100%)', halo: '#fcf5f4', accent: '#6b2536' },
  { bg: 'linear-gradient(165deg, #f5ede6 0%, #e4d4c5 62%, #cfb6a1 100%)', halo: '#fbf6f1', accent: '#755442' },
];

export const getPalette = (id) => {
  if (PALETTES[id]) return PALETTES[id];
  const n = [...String(id || '')].reduce((s, c) => s + c.charCodeAt(0), 0);
  return DEFAULT_PALETTE[n % DEFAULT_PALETTE.length];
};

const synced = Object.values(import.meta.glob('./products.json', { eager: true }))[0]?.default;
export const products = (synced || []).map((p) => ({
  ...p,
  name: decodeHtml(p.name),
  gallery: p.gallery?.length ? p.gallery : p.img ? [p.img] : [],
}));

export const byId = (id) => products.find((p) => String(p.id) === String(id)) || products[0];
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const discountPct = (price, was) => (was && was > price ? Math.round(((was - price) / was) * 100) : 0);

// Honest demonstration coupons mirroring promotions displayed on casurina.in
export const DEMO_COUPONS = {
  CASURINA15: { pct: 15, label: '15% off first purchase (demo)' },
  MATCH20: { pct: 20, label: '20% off matching sets promo (demo)' },
  SAVE25: { pct: 25, label: '25% off weekly edit (demo)' },
};
