import type { AuctionLot } from '../types/auction';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const BASE_END = Date.now();

export const HOUSE_LOT_IDS = new Set([
  'lot-001-chronograph',
  'lot-002-sports-coupe',
  'lot-003-ochre-composition',
  'lot-004-rosewood-lounge',
  'lot-005-emerald-collar',
  'lot-006-rangefinder-1959',
]);

export const CURATED_LOTS: AuctionLot[] = [
  {
    id: 'lot-001-chronograph',
    lotNumber: 'Lot 001',
    title: '1968 Rose Gold Mechanical Chronograph',
    subtitle: 'Brushed 18k case, ivory tachymeter dial, hand-stitched alligator strap',
    category: 'Timepieces',
    description:
      'Preserved in unpolished original condition, this 1968 Swiss two-register mechanical chronograph pairs a warm 38mm brushed rose gold case with a finely grained ivory dial and recessed baton indices. Powered by a column-wheel manual-wind movement serviced in Geneva, the timepiece delivers crisp pusher action and retains its factory-stamped gold pin buckle.',
    provenance:
      'Private Zurich family collection (1969–2018); exhibited at Geneva Horology Salon 2019; consigned directly by the second owner.',
    conditionReport:
      'Dial exhibits even warm patina with no spotting or refinishing. Case retains crisp chamfered lugs. Movement winds smoothly and tracks +2 sec/day over a 48-hour bench test.',
    location: 'Geneva Salon',
    imageUrl: '/src/assets/images/hero_auction_watch_1797947192775.jpg',
    estimateLow: 48000,
    estimateHigh: 65000,
    startingBid: 38000,
    currentBid: 38000,
    bidIncrement: 1000,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: true,
    endsAtMs: BASE_END + 2 * DAY + 7 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale Geneva',
    isLocalSeed: true,
  },
  {
    id: 'lot-002-sports-coupe',
    lotNumber: 'Lot 002',
    title: '1973 Silver Air-Cooled Sports Coupe',
    subtitle: 'Matching-numbers chassis, restored five-spoke forged wheels, full dossier',
    category: 'Automobiles',
    description:
      'Finished in period-correct metallic silver over black leatherette sport seats, this European-delivery 1973 coupe completed a documented bare-metal mechanical restoration in Stuttgart in 2022. Accompanied by original service booklets, tool roll, and Certificate of Authenticity confirming its factory flat-six engine and five-speed manual transaxle.',
    provenance:
      'Delivered new to Munich in April 1973; held in a climate-controlled Milanese collection for 26 years prior to comprehensive specialist restoration.',
    conditionReport:
      'Concours-level paint depth across steel panels with uniform gaps. Undercarriage is dry and properly zinc-plated. Cold start and compression readings verified in inspection dossier.',
    location: 'London Gallery',
    imageUrl: '/src/assets/images/lot_classic_porsche_1797947193269.jpg',
    estimateLow: 210000,
    estimateHigh: 265000,
    startingBid: 175000,
    currentBid: 175000,
    bidIncrement: 5000,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: false,
    endsAtMs: BASE_END + 4 * DAY + 3 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale London',
    isLocalSeed: true,
  },
  {
    id: 'lot-003-ochre-composition',
    lotNumber: 'Lot 003',
    title: 'Study in Ochre and Slate IV',
    subtitle: 'Oil on raw Belgian linen in walnut float frame, 162 × 214 cm, 1961',
    category: 'Fine Art',
    description:
      'Executed at the height of mid-century gestural abstraction, Study in Ochre and Slate IV builds sculptural impasto passages in earth ochre, Prussian slate, warm ivory, and carbon black across unprimed Belgian linen. Signed and dated on the reverse, the canvas demonstrates exceptional chromatic balance under natural daylight.',
    provenance:
      'Acquired directly from the artist studio, New York, 1962; Estate of Eleanor & Martin Hale, Boston; exhibited at Post-War Materiality Retrospective, 1998.',
    conditionReport:
      'Canvas tension is firm on its original cedar stretcher. Minor hairline drying craquelure visible solely in the heaviest ivory impasto ridge under raking light. UV inspection shows no overpainting.',
    location: 'New York Flagship',
    imageUrl: '/src/assets/images/lot_abstract_painting_1797947191753.jpg',
    estimateLow: 85000,
    estimateHigh: 120000,
    startingBid: 65000,
    currentBid: 65000,
    bidIncrement: 2500,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: false,
    endsAtMs: BASE_END + 1 * DAY + 14 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale New York',
    isLocalSeed: true,
  },
  {
    id: 'lot-004-rosewood-lounge',
    lotNumber: 'Lot 004',
    title: '1958 Rosewood & Saddle Leather Lounge Chair',
    subtitle: 'Early five-star cast swivel base, molded veneer shells, original down cushions',
    category: 'Design',
    description:
      'An early production lounge chair pairing richly figured Brazilian rosewood shells with supple cognac aniline saddle leather cushions. Retained on its original matte cast-aluminum swivel base with articulated neoprene shock mounts, this example captures the unmistakable patina of six decades in an architectural residence.',
    provenance:
      'Originally commissioned for a modernist residence in New Canaan, Connecticut (1959); offered with archival CITES documentation and original dealer receipt.',
    conditionReport:
      'Rosewood shells remain lustrous with no delamination. Leather cushions show inviting supple creasing without tears or structural sagging. Swivel action is smooth and silent.',
    location: 'New York Flagship',
    imageUrl: '/src/assets/images/lot_midcentury_chair_1797947192261.jpg',
    estimateLow: 16000,
    estimateHigh: 24000,
    startingBid: 12000,
    currentBid: 12000,
    bidIncrement: 500,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: false,
    endsAtMs: BASE_END + 3 * DAY + 9 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale Design',
    isLocalSeed: true,
  },
  {
    id: 'lot-005-emerald-collar',
    lotNumber: 'Lot 005',
    title: 'Colombian Emerald & Diamond Platinum Collar',
    subtitle: 'Approx. 42.6 ct graduated step-cut emeralds with baguette diamond spacers',
    category: 'Jewelry',
    description:
      'Articulated in solid hand-forged platinum, this graduated collar necklace centers nine vividly saturated step-cut Colombian emeralds flanked by geometric baguette-cut and pavé-set white diamond links. Accompanied by a gemological report verifying Colombian origin and minimal traditional cedarwood oil clarity enhancement.',
    provenance:
      'Estate of a prominent European patron; originally crafted in Paris, circa 1954; accompanied by fitted suede presentation case.',
    conditionReport:
      'Platinum links articulate fluidly without kinks. Concealed box clasp and twin figure-eight safety catches lock securely. Gemstones show lively internal brilliance under neutral daylight.',
    location: 'Geneva Salon',
    imageUrl: '/src/assets/images/lot_emerald_necklace_1797947193230.jpg',
    estimateLow: 145000,
    estimateHigh: 195000,
    startingBid: 120000,
    currentBid: 120000,
    bidIncrement: 5000,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: false,
    endsAtMs: BASE_END + 5 * DAY + 2 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale Jewels',
    isLocalSeed: true,
  },
  {
    id: 'lot-006-rangefinder-1959',
    lotNumber: 'Lot 006',
    title: '1959 Black-Paint Brass Rangefinder & 50mm f/1.4',
    subtitle: 'Honest working brassing patina, early chrome lens elements, factory shutter check',
    category: 'Cameras',
    description:
      'A coveted early black-paint brass rangefinder body paired with its period-matching silver 50mm f/1.4 lens. Natural edge brassing along the top plate and film advance lever confirms decades of careful photojournalistic use. Shutter curtains, rangefinder patch alignment, and helical lens focus remain silky and accurate.',
    provenance:
      'From the archive of Swiss architectural photographer H. Keller; includes matching black-lacquer lens cap and original leather half-case.',
    conditionReport:
      'Viewfinder optics are bright and free of haze or separation. Slow shutter speeds from 1/15s to 1s are calibrated within 8%. Lens aperture blades are dry and oil-free.',
    location: 'London Gallery',
    imageUrl: '/src/assets/images/lot_leica_camera_1797947192682.jpg',
    estimateLow: 28000,
    estimateHigh: 38000,
    startingBid: 22000,
    currentBid: 22000,
    bidIncrement: 500,
    bidCount: 0,
    highestBidderId: '',
    highestBidderName: '',
    status: 'live',
    featured: false,
    endsAtMs: BASE_END + 19 * HOUR,
    sellerId: 'alden_vale_house',
    sellerName: 'Alden & Vale Optical',
    isLocalSeed: true,
  },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCountdown(endsAtMs: number, nowMs: number): string {
  const diff = Math.max(0, endsAtMs - nowMs);
  if (diff === 0) return 'Closed';

  const days = Math.floor(diff / DAY);
  const hours = Math.floor((diff % DAY) / HOUR);
  const minutes = Math.floor((diff % HOUR) / (60 * 1000));
  const seconds = Math.floor((diff % (60 * 1000)) / 1000);

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export function generatePaddleNumber(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 9000;
  }
  return `AV-${1000 + Math.abs(hash)}`;
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}
