import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, Minus, Plus, Ruler, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { Product, ProductVariant } from '../types/shop';
import { formatINR } from '../data/catalog';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  initialVariant?: ProductVariant | null;
  onClose: () => void;
  onBuyNow: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialVariant,
  onClose,
  onBuyNow,
}) => {
  const { addToCart } = useCart();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedVariant(initialVariant || product.variants[0]);
      setQuantity(1);
      setCustomNote('');
      setAddedFeedback(false);
    }
  }, [product, initialVariant]);

  if (!product || !selectedVariant) return null;

  const activePrice = product.price + (selectedVariant.priceDelta ?? 0);

  const handleAddToBag = () => {
    addToCart(product, selectedVariant, quantity, customNote);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity, customNote);
    onClose();
    onBuyNow();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#2A1613]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          className="paper-surface w-full max-w-3xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#3A2320]/15 flex flex-col sm:flex-row"
        >
          {/* Left: Gallery */}
          <div className="sm:w-1/2 bg-[#EFE5D8] p-4 sm:p-6 flex flex-col justify-between">
            <div className="relative aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden border border-[#3A2320]/10 shadow-sm bg-white">
              <img
                src={product.images[activeImageIdx] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FAF5EE]/95 text-[#A62639] text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                  {product.badge}
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-[#A62639] shadow-xs'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Actions */}
          <div className="sm:w-1/2 p-5 sm:p-6 overflow-y-auto thin-scroll flex flex-col justify-between relative">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/80 hover:bg-white text-[#3A2320] border border-[#3A2320]/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A62639] font-semibold">
                Handmade Creation
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1 pr-8 leading-tight">
                {product.name}
              </h2>
              <p className="text-xs text-[#684944] mt-0.5">{product.subtitle}</p>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-editorial text-2xl font-bold text-[#A62639]">
                  {formatINR(activePrice)}
                </span>
                {product.isPlaceholderPrice && (
                  <span className="text-[10px] text-[#684944]">
                    (Placeholder sample price)
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs sm:text-[13px] text-[#5C3A35] leading-relaxed">
                {product.fullDescription}
              </p>

              {/* Specs */}
              <div className="mt-3.5 flex flex-wrap gap-3 text-[11px] text-[#684944]">
                {product.dimensions && (
                  <span className="inline-flex items-center gap-1">
                    <Ruler className="w-3.5 h-3.5 text-[#A62639]" />
                    {product.dimensions}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#A62639]" />
                  {product.craftingTime}
                </span>
              </div>

              {/* Variant Selector */}
              <div className="mt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#684944] mb-1.5">
                  Select Option: <strong className="text-[#3A2320]">{selectedVariant.label}</strong>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((v) => {
                    const active = v.id === selectedVariant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                            : 'bg-white/70 text-[#3A2320] border-[#3A2320]/15 hover:border-[#A62639]/50'
                        }`}
                      >
                        {v.colorHex && (
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/50"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        )}
                        <span>{v.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Note */}
              {product.customizableNote && (
                <div className="mt-4">
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#684944] mb-1">
                    Personalization / Handwritten Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Names, date, or short message..."
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/80 border border-[#3A2320]/15 text-xs focus:outline-none focus:border-[#A62639]"
                  />
                </div>
              )}

              {/* Quantity */}
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#684944]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-[#3A2320]/20 bg-white/80">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#3A2320] hover:text-[#A62639] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-[#3A2320] hover:text-[#A62639] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-5 pt-4 border-t border-[#3A2320]/10 flex gap-2.5">
              <button
                type="button"
                onClick={handleAddToBag}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full text-xs font-semibold transition cursor-pointer ${
                  addedFeedback
                    ? 'bg-[#2E6F40] text-white'
                    : 'border border-[#3A2320] text-[#3A2320] hover:bg-[#3A2320] hover:text-[#FAF5EE]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-xs font-semibold transition cursor-pointer shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
