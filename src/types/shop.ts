export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  priceDelta?: number;
}

export interface Product {
  id: string;
  slug: string;
  chapterId: string;
  name: string;
  subtitle: string;
  price: number; // In INR (₹) — placeholder pricing until final catalog prices are set
  isPlaceholderPrice?: boolean;
  shortDescription: string;
  fullDescription: string;
  images: string[];
  variants: ProductVariant[];
  dimensions?: string;
  craftingTime: string;
  badge?: string;
  customizableNote?: boolean;
}

export interface CollectionChapter {
  id: string;
  romanNumeral: string;
  title: string;
  tagline: string;
  editorialNote: string;
  heroImage: string;
}

export interface CartItem {
  key: string; // productId + variantId + customNote
  product: Product;
  variant: ProductVariant;
  quantity: number;
  customNote?: string;
}

export interface ShippingDetails {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  giftMessage?: string;
}

export interface OrderRecord {
  orderId: string;
  paymentId?: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  shippingDetails: ShippingDetails;
  createdAt: string;
  paymentMethod: 'razorpay' | 'cod_request';
}
