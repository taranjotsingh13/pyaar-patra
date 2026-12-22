import type { CollectionChapter, Product } from '../types/shop';

/**
 * Brand metadata derived directly from @pyaarpatra Instagram presence.
 */
export const BRAND_INFO = {
  name: 'Pyaarpatra',
  handle: '@pyaarpatra',
  instagramUrl: 'https://www.instagram.com/pyaarpatra/',
  tagline: 'Handmade with love, just for you',
  subTagline: 'Customized gifts & DIY creations • Cards • Crafts • Personalized surprises',
  location: 'Handcrafted in India',
};

/**
 * Structured collection chapters — add or reorder chapters here without
 * redesigning the digital passport book.
 */
export const CHAPTERS: CollectionChapter[] = [
  {
    id: 'love-letter-cards',
    romanNumeral: 'I',
    title: 'Love-Letter Cards',
    tagline: 'Tactile cotton paper, tiny envelopes & satin bows',
    editorialNote:
      'Folded by hand, sealed with miniature hearts, and written to be kept inside a drawer for years.',
    heroImage: './images/envelope-card.jpg',
  },
  {
    id: 'memory-books',
    romanNumeral: 'II',
    title: 'Memory Books',
    tagline: 'Scrapbooks & keepsakes bound with crimson ribbon',
    editorialNote:
      'Every polaroid, handwritten margin note, and ticket stub deserves a home bound in kraft and satin.',
    heroImage: './images/memory-book.jpg',
  },
  {
    id: 'diy-surprises',
    romanNumeral: 'III',
    title: 'DIY & Gift Boxes',
    tagline: 'Personalized keepsake boxes & craft creations',
    editorialNote:
      'Curated DIY surprises with wooden heart cutouts, wax seals, and custom notes ready to assemble with love.',
    heroImage: './images/diy-surprise-box.jpg',
  },
];

/**
 * Product catalogue.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'always-there-envelope-card',
    slug: 'always-there-envelope-card',
    chapterId: 'love-letter-cards',
    name: 'Always There Envelope Card',
    subtitle: 'Four miniature crimson envelopes on deckle-edge paper',
    price: 349,
    shortDescription:
      'Textured cotton card holding four tiny crimson envelopes, each sealed with a crisp white heart and space for secret notes.',
    fullDescription:
      'Inspired by classic love letters, this handmade card features four miniature crimson envelopes mounted on heavy cream cotton cardstock. Each tiny envelope opens to reveal a blank keepsake slip for your own handwritten promises, inside jokes, or reasons why they matter.',
    images: ['./images/envelope-card.jpg', './images/editorial-studio.jpg'],
    variants: [
      { id: 'crimson-cream', label: 'Crimson & Cream', colorHex: '#A62639' },
      { id: 'blush-ivory', label: 'Blush & Ivory', colorHex: '#E8B4B8', priceDelta: 0 },
      { id: 'kraft-red', label: 'Kraft & Red', colorHex: '#C59B5F', priceDelta: 30 },
    ],
    dimensions: '15 cm × 21 cm (A5 Folded)',
    craftingTime: '2–3 days handmade',
    badge: 'Signature',
    customizableNote: true,
  },
  {
    id: 'pink-gingham-bow-card',
    slug: 'pink-gingham-bow-card',
    chapterId: 'love-letter-cards',
    name: 'Pink Gingham Ribbon Card',
    subtitle: 'Playful pastel gingham with a real crimson satin bow',
    price: 299,
    shortDescription:
      'A sweet handmade pink gingham card finished with a hand-tied crimson satin ribbon bow and custom "for you" lettering.',
    fullDescription:
      'Playful, warm, and unmistakably handmade. Printed and layered on pastel pink gingham stock, this card is topped with a real crimson satin ribbon bow and hand-lettered ink accents. Ideal for birthdays, anniversaries, or "just because" moments.',
    images: ['./images/gingham-bow-card.jpg', './images/editorial-studio.jpg'],
    variants: [
      { id: 'pink-crimson', label: 'Pink Gingham', colorHex: '#F2B8C6' },
      { id: 'peach-satin', label: 'Soft Peach', colorHex: '#F4C9B8' },
    ],
    dimensions: '14 cm × 14 cm Square',
    craftingTime: '1–2 days handmade',
    badge: 'Bestseller',
    customizableNote: true,
  },
  {
    id: 'little-book-of-memories',
    slug: 'little-book-of-memories',
    chapterId: 'memory-books',
    name: 'A Little Book of Our Memories',
    subtitle: 'Black & kraft scrapbook album with ribbon & heart bunting',
    price: 899,
    shortDescription:
      'Hand-bound black and kraft memory album tied with a crimson satin bow, miniature heart bunting, and polaroid corners.',
    fullDescription:
      'Our signature keepsake scrapbook designed to hold your favourite polaroids, handwritten letters, and milestones. Bound with thick black archival pages, kraft accents, miniature heart bunting, and a lush crimson satin ribbon closure.',
    images: ['./images/memory-book.jpg', './images/editorial-studio.jpg'],
    variants: [
      { id: '12-pages', label: '12 Pages (Classic)', colorHex: '#2B2322' },
      { id: '20-pages', label: '20 Pages (Deluxe)', colorHex: '#A62639', priceDelta: 250 },
    ],
    dimensions: '20 cm × 20 cm Hardbound',
    craftingTime: '4–5 days handmade',
    badge: 'Keepsake',
    customizableNote: true,
  },
  {
    id: 'sisters-keepsake-card',
    slug: 'sisters-keepsake-card',
    chapterId: 'memory-books',
    name: "Sister's Keepsake Photo Card",
    subtitle: 'Grid-paper handmade card with mini polaroid frames',
    price: 399,
    shortDescription:
      'Nostalgic grid-paper card crafted for sisters and best friends, featuring layered polaroid frames and heartfelt calligraphy.',
    fullDescription:
      'Crafted on warm aesthetic grid paper with layered photo mounts, delicate washi accents, and personalized title lettering. A thoughtful handmade tribute for a sister’s birthday or milestone.',
    images: ['./images/gingham-bow-card.jpg', './images/memory-book.jpg'],
    variants: [
      { id: 'sister-edition', label: 'Sister Edition', colorHex: '#E8B4B8' },
      { id: 'bestie-edition', label: 'Best Friend Edition', colorHex: '#C59B5F' },
    ],
    dimensions: '15 cm × 21 cm',
    craftingTime: '2–3 days handmade',
    customizableNote: true,
  },
  {
    id: 'heartfelt-diy-surprise-box',
    slug: 'heartfelt-diy-surprise-box',
    chapterId: 'diy-surprises',
    name: 'Heartfelt DIY Surprise Box',
    subtitle: 'Curated craft kit with wooden hearts, twine & mini letters',
    price: 699,
    shortDescription:
      'A kraft & blush keepsake box filled with wooden heart cutouts, folded love-letter envelopes, jute twine, and gold-foil seals.',
    fullDescription:
      'For the ones who love adding their own personal touch. This curated DIY surprise box arrives with pre-cut kraft & blush envelopes, miniature wooden heart tokens, natural jute twine, and gold-foil stickers so you can assemble a one-of-a-kind gift.',
    images: ['./images/diy-surprise-box.jpg', './images/editorial-studio.jpg'],
    variants: [
      { id: 'blush-kraft', label: 'Blush & Kraft', colorHex: '#E8B4B8' },
      { id: 'crimson-gold', label: 'Crimson & Gold', colorHex: '#A62639', priceDelta: 100 },
    ],
    dimensions: '22 cm × 16 cm × 6 cm Box',
    craftingTime: '2–4 days handmade',
    badge: 'DIY Favorite',
    customizableNote: true,
    boxOptions: [
      'Handmade Mini Card',
      'Wooden Heart Cutouts',
      'Polaroid Prints',
      'Jute Twine & Wax Seals',
    ],
  },
  {
    id: 'wax-sealed-letter-set',
    slug: 'wax-sealed-letter-set',
    chapterId: 'diy-surprises',
    name: 'Wax-Sealed Letter Trio',
    subtitle: 'Deckled cotton stationery with crimson & gold wax seals',
    price: 449,
    shortDescription:
      'Three hand-torn cotton letter sheets paired with kraft envelopes and botanical crimson & gold wax seals.',
    fullDescription:
      'Slow down and write something unforgettable. Includes three sheets of textured deckle-edge cotton paper, matching kraft envelopes, and three ready-to-stick botanical wax seals poured by hand in crimson and antique gold.',
    images: ['./images/editorial-studio.jpg', './images/envelope-card.jpg'],
    variants: [
      { id: 'crimson-seal', label: 'Crimson Wax Seal', colorHex: '#A62639' },
      { id: 'antique-gold', label: 'Antique Gold Seal', colorHex: '#C59B5F' },
    ],
    dimensions: 'Set of 3 A5 Sheets + Envelopes',
    craftingTime: '1–2 days handmade',
    customizableNote: true,
  },
  {
    id: 'custom-curated-gift-box',
    slug: 'custom-curated-gift-box',
    chapterId: 'diy-surprises',
    name: 'Custom Curated Gift Hamper',
    subtitle: 'Build-your-own keepsake box with cards, earrings & perfume',
    price: 1199,
    shortDescription:
      'Choose what goes inside your handmade gift box—pair a handwritten card with earrings, mini perfume, polaroids, or chocolates.',
    fullDescription:
      'A bespoke Pyaarpatra gift hamper tailored to the person you are celebrating. Pick your favourite combination of handmade love-letter cards, delicate earrings, pocket perfume, polaroid prints, and sweet treats, all nestled in shredded kraft and tied with satin ribbon.',
    images: ['./images/diy-surprise-box.jpg', './images/editorial-studio.jpg'],
    variants: [
      { id: 'blush-ivory', label: 'Blush & Ivory Box', colorHex: '#E8B4B8' },
      { id: 'crimson-velvet', label: 'Crimson Ribbon', colorHex: '#A62639', priceDelta: 100 },
    ],
    dimensions: '24 cm × 18 cm × 8 cm Hamper Box',
    craftingTime: '3–4 days handmade',
    badge: 'Build Your Box',
    customizableNote: true,
    boxOptions: [
      'Handmade Love Card',
      'Jhumka / Stud Earrings',
      'Mini Pocket Perfume',
      'Polaroid Prints (4)',
      'Satin Scrunchie',
      'Chocolates',
    ],
  },
  {
    id: 'blush-keepsake-fragrance-box',
    slug: 'blush-keepsake-fragrance-box',
    chapterId: 'diy-surprises',
    name: 'Blush Keepsake & Fragrance Box',
    subtitle: 'Pocket perfume, delicate earrings & a wax-sealed note',
    price: 949,
    shortDescription:
      'A romantic mini hamper featuring a pocket perfume vial, dainty gold earrings, and a handwritten wax-sealed card.',
    fullDescription:
      'Designed for birthdays, anniversaries, and thoughtful surprises. Includes a travel-friendly pocket perfume, a pair of dainty handcrafted earrings, and a cotton-paper card sealed in crimson wax—plus your choice of extra keepsake touches inside.',
    images: ['./images/editorial-studio.jpg', './images/gingham-bow-card.jpg'],
    variants: [
      { id: 'rose-gold', label: 'Rose & Gold', colorHex: '#E8B4B8' },
      { id: 'vanilla-kraft', label: 'Vanilla & Kraft', colorHex: '#C59B5F' },
    ],
    dimensions: '18 cm × 14 cm × 6 cm Gift Box',
    craftingTime: '2–3 days handmade',
    badge: 'New',
    customizableNote: true,
    boxOptions: [
      'Mini Pocket Perfume',
      'Gold Stud Earrings',
      'Wax-Sealed Mini Card',
      'Dried Rose Petals',
      'Handwritten Promise Scroll',
    ],
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
