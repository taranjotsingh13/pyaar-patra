import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { BookPageWrapper, stopFlipProps } from './BookPageWrapper';
import {
  FREE_SHIPPING_THRESHOLD,
  useCart,
} from '../../context/CartContext';
import { formatINR } from '../../data/catalog';

interface BagPageProps {
  pageNumber: number;
  side: 'left' | 'right';
  onGoToCheckout: () => void;
  onContinueBrowsing: () => void;
}

export const BagPage: React.FC<BagPageProps> = ({
  pageNumber,
  side,
  onGoToCheckout,
  onContinueBrowsing,
}) => {
  const { items, subtotal, shippingFee, total, updateQuantity, removeItem } = useCart();

  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel="Shopping Bag" warm>
      <div className="h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320]">
              Your Bag
            </h2>
            <span className="text-xs text-[#684944]">
              {items.reduce((s, i) => s + i.quantity, 0)} item(s)
            </span>
          </div>

          {/* Free shipping progress */}
          {items.length > 0 && (
            <div className="mt-2 px-3 py-1.5 rounded-lg bg-white/65 border border-[#3A2320]/10 text-[11px] text-[#5C3A35]">
              {amountForFreeShipping > 0 ? (
                <span>
                  Add <strong className="text-[#A62639]">{formatINR(amountForFreeShipping)}</strong>{' '}
                  more for free shipping across India
                </span>
              ) : (
                <span className="text-[#2E6F40] font-medium">
                  ✓ You unlocked complimentary shipping across India!
                </span>
              )}
            </div>
          )}
        </div>

        {/* Cart Items List — no scroll inside book page */}
        <div className="flex-1 min-h-0 overflow-hidden my-2 space-y-2" {...stopFlipProps}>
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-6">
              <div className="w-12 h-12 rounded-full bg-[#A62639]/10 flex items-center justify-center text-[#A62639] mb-3">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="font-editorial text-lg font-semibold text-[#3A2320]">
                Your passport bag is empty
              </p>
              <p className="text-xs text-[#684944] mt-1 max-w-[220px]">
                Flip back through our chapters to add handmade cards, memory books, or DIY kits.
              </p>
              <button
                type="button"
                onClick={onContinueBrowsing}
                className="mt-4 px-4 py-2 rounded-full bg-[#3A2320] text-[#FAF5EE] text-xs font-medium hover:bg-[#A62639] transition cursor-pointer"
              >
                Explore Chapters
              </button>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice = item.product.price + (item.variant.priceDelta ?? 0);
              return (
                <div
                  key={item.key}
                  className="flex gap-2.5 p-2.5 rounded-xl bg-white/75 border border-[#3A2320]/10 shadow-2xs"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#3A2320]/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <p className="font-editorial text-sm font-semibold text-[#3A2320] truncate">
                        {item.product.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.product.name}`}
                        className="text-[#684944] hover:text-[#A62639] p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-[#684944]">{item.variant.label}</p>
                    {item.customNote && (
                      <p className="text-[10px] italic text-[#A62639] truncate mt-0.5">
                        Note: “{item.customNote}”
                      </p>
                    )}

                    <div className="mt-1.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#3A2320]/15 bg-[#FAF5EE]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-[#3A2320] hover:text-[#A62639] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-[#3A2320] hover:text-[#A62639] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#3A2320]">
                        {formatINR(unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Order Summary */}
        {items.length > 0 && (
          <div className="pt-2.5 border-t border-[#3A2320]/12 space-y-1.5" {...stopFlipProps}>
            <div className="flex justify-between text-xs text-[#5C3A35]">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#5C3A35]">
              <span>Shipping (India)</span>
              <span>{shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#3A2320] pt-1 border-t border-[#3A2320]/10">
              <span>Order Total</span>
              <span className="text-[#A62639]">{formatINR(total)}</span>
            </div>

            <button
              type="button"
              onClick={onGoToCheckout}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-xs font-semibold transition cursor-pointer shadow-xs sm:hidden"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <p className="hidden sm:block text-[10px] text-center text-[#684944] pt-0.5">
              Complete your shipping details on the right page →
            </p>
          </div>
        )}
      </div>
    </BookPageWrapper>
  );
};
