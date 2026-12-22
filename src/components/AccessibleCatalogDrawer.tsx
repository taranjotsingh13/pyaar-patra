import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Check, ShoppingBag, X } from 'lucide-react';
import { CHAPTERS, PRODUCTS, formatINR } from '../data/catalog';
import type { Product, ProductVariant } from '../types/shop';
import { useCart } from '../context/CartContext';

interface AccessibleCatalogDrawerProps {
  open: boolean;
  onClose: () => void;
  onInspectProduct: (product: Product, variant: ProductVariant) => void;
  onJumpToPage: (pageIndex: number) => void;
  onOpenBag?: () => void;
  productPageMap: Record<string, number>;
  bagPageIndex: number;
}

export const AccessibleCatalogDrawer: React.FC<AccessibleCatalogDrawerProps> = ({
  open,
  onClose,
  onInspectProduct,
  onJumpToPage,
  onOpenBag,
  productPageMap,
  bagPageIndex,
}) => {
  const { addToCart, totalCount } = useCart();
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  const handleQuickAdd = (product: Product) => {
    addToCart(product, product.variants[0], 1);
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A1613]/55 backdrop-blur-xs flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Quick Index — All Handmade Creations"
            className="paper-surface w-full max-w-md h-full flex flex-col shadow-2xl border-l border-[#3A2320]/15"
          >
            <div className="px-5 py-4 border-b border-[#3A2320]/10 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A62639] font-semibold">
                  Quick Index
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#3A2320]">
                  All Handmade Creations
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close catalogue index"
                className="p-2 rounded-full hover:bg-[#3A2320]/10 text-[#3A2320] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto thin-scroll p-5 space-y-6">
              {CHAPTERS.map((chapter) => {
                const chapterProducts = PRODUCTS.filter((p) => p.chapterId === chapter.id);
                return (
                  <section key={chapter.id}>
                    <h3 className="font-editorial text-lg font-semibold text-[#3A2320] border-b border-[#3A2320]/10 pb-1 mb-3">
                      Chapter {chapter.romanNumeral}: {chapter.title}
                    </h3>
                    <div className="space-y-3">
                      {chapterProducts.map((product) => {
                        const isAdded = recentlyAddedId === product.id;
                        return (
                          <div
                            key={product.id}
                            className="flex gap-3 p-3 rounded-xl bg-white/80 border border-[#3A2320]/10"
                          >
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-16 h-16 rounded-lg object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-editorial text-base font-semibold text-[#3A2320] truncate">
                                  {product.name}
                                </h4>
                                <span className="text-xs font-bold text-[#A62639] shrink-0">
                                  {formatINR(product.price)}
                                </span>
                              </div>
                              <p className="text-xs text-[#684944] line-clamp-1">
                                {product.subtitle}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdd(product)}
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
                                    isAdded
                                      ? 'bg-[#2E6F40] text-white'
                                      : 'bg-[#A62639] text-[#FAF5EE] hover:bg-[#8C1D2D]'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingBag className="w-3 h-3" />
                                      <span>Add</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onInspectProduct(product, product.variants[0]);
                                  }}
                                  className="px-3 py-1.5 rounded-full border border-[#3A2320]/20 text-xs font-medium text-[#3A2320] hover:bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
                                >
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onJumpToPage(productPageMap[product.id] ?? 2);
                                  }}
                                  className="ml-auto inline-flex items-center gap-1 text-xs text-[#684944] hover:text-[#A62639] cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>Turn to page</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            <div className="p-4 border-t border-[#3A2320]/10 bg-white/70">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenBag) {
                    onOpenBag();
                  } else {
                    onJumpToPage(bagPageIndex);
                  }
                }}
                className="w-full py-3 px-4 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
              >
                Open Shopping Bag &amp; Checkout ({totalCount})
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
