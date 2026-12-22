import React, { useEffect, useRef, useState } from 'react';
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

const ProductDetailBody: React.FC<{
  product: Product;
  initialVariant?: ProductVariant | null;
  onClose: () => void;
  onBuyNow: () => void;
}> = ({ product, initialVariant, onClose, onBuyNow }) => {
  const { addToCart } = useCart();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    () => initialVariant || product.variants[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [selectedBoxItems, setSelectedBoxItems] = useState<string[]>(() =>
    product.boxOptions ? product.boxOptions.slice(0, 2) : []
  );
  const [addedFeedback, setAddedFeedback] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const activePrice = product.price + (selectedVariant.priceDelta ?? 0);

  const toggleBoxItem = (item: string) => {
    setSelectedBoxItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleAddToBag = () => {
    addToCart(
      product,
      selectedVariant,
      quantity,
      customNote,
      product.boxOptions ? selectedBoxItems : undefined
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleBuyNow = () => {
    addToCart(
      product,
      selectedVariant,
      quantity,
      customNote,
      product.boxOptions ? selectedBoxItems : undefined
    );
    onClose();
    onBuyNow();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 bg-[#2A1613]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="paper-surface w-full max-w-3xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#3A2320]/15 flex flex-col sm:flex-row"
      >
        {/* Mobile bottom-sheet drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#EFE5D8] shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#3A2320]/20" aria-hidden="true" />
        </div>

        {/* Left: Gallery */}
        <div className="sm:w-1/2 bg-[#EFE5D8] px-4 pb-4 pt-2 sm:p-6 flex flex-col justify-between shrink-0">
          <div className="relative aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden border border-[#3A2320]/10 shadow-sm bg-white">
            <img
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {product.badge && (
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FAF5EE]/95 text-[#A62639] text-[11px] font-semibold uppercase tracking-wider shadow-xs">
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
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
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
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/85 hover:bg-white text-[#3A2320] border border-[#3A2320]/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A62639] font-semibold">
              Handmade Creation
            </p>
            <h2
              id="product-modal-title"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1 pr-9 leading-tight"
            >
              {product.name}
            </h2>
            <p className="text-xs text-[#684944] mt-0.5">{product.subtitle}</p>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-editorial text-2xl font-bold text-[#A62639]">
                {formatINR(activePrice)}
              </span>
            </div>

            <p className="mt-3 text-xs sm:text-[13px] text-[#5C3A35] leading-relaxed">
              {product.fullDescription}
            </p>

            {/* Specs */}
            <div className="mt-3.5 flex flex-wrap gap-3 text-xs text-[#684944]">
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
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#684944] mb-1.5">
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
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
                        active
                          ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                          : 'bg-white/75 text-[#3A2320] border-[#3A2320]/15 hover:border-[#A62639]/50'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/50"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      <span>{v.label}</span>
                      {v.priceDelta ? (
                        <span className="text-[11px] opacity-80">(+{formatINR(v.priceDelta)})</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Box Contents Selector */}
            {product.boxOptions && product.boxOptions.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#684944] mb-1.5">
                  What would you like inside this box?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.boxOptions.map((option) => {
                    const checked = selectedBoxItems.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => toggleBoxItem(option)}
                        aria-pressed={checked}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
                          checked
                            ? 'bg-[#A62639]/12 text-[#8C1D2D] border-[#A62639] font-medium'
                            : 'bg-white/75 text-[#3A2320] border-[#3A2320]/15 hover:border-[#A62639]/40'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 shrink-0" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Note */}
            {product.customizableNote && (
              <div className="mt-4">
                <label
                  htmlFor="product-custom-note"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#684944] mb-1"
                >
                  Personalization / Handwritten Note (Optional)
                </label>
                <input
                  id="product-custom-note"
                  type="text"
                  placeholder="e.g., Names, date, or short message..."
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/85 border border-[#3A2320]/15 text-xs focus:outline-none focus:border-[#A62639]"
                />
              </div>
            )}

            {/* Quantity */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#684944]">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-full border border-[#3A2320]/20 bg-white/85">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#3A2320] hover:text-[#A62639] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A62639]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2.5 text-[#3A2320] hover:text-[#A62639] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A62639]"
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
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
                addedFeedback
                  ? 'bg-[#2E6F40] text-white'
                  : 'border border-[#3A2320] text-[#3A2320] hover:bg-[#3A2320] hover:text-[#FAF5EE]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to Bag</span>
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
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-xs font-semibold transition cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialVariant,
  onClose,
  onBuyNow,
}) => {
  return (
    <AnimatePresence>
      {product && (
        <ProductDetailBody
          key={`${product.id}-${initialVariant?.id ?? 'default'}`}
          product={product}
          initialVariant={initialVariant}
          onClose={onClose}
          onBuyNow={onBuyNow}
        />
      )}
    </AnimatePresence>
  );
};
