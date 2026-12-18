import React, { useState } from 'react';
import { Check, Eye, ShoppingBag } from 'lucide-react';
import { BookPageWrapper, stopFlipProps } from './BookPageWrapper';
import type { Product, ProductVariant } from '../../types/shop';
import { formatINR } from '../../data/catalog';
import { useCart } from '../../context/CartContext';

interface ProductPageProps {
  product: Product;
  chapterTitle: string;
  pageNumber: number;
  side: 'left' | 'right';
  onInspectProduct: (product: Product, selectedVariant: ProductVariant) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  product,
  chapterTitle,
  pageNumber,
  side,
  onInspectProduct,
}) => {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);

  const activePrice = product.price + (selectedVariant.priceDelta ?? 0);

  const handleAdd = () => {
    addToCart(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel={chapterTitle}>
      <div className="h-full flex flex-col justify-between">
        {/* Large Editorial Product Photo */}
        <div
          data-no-flip="true"
          className="relative rounded-xl overflow-hidden border border-[#3A2320]/12 shadow-sm h-[155px] sm:h-[185px] w-full shrink-0 bg-[#E9DEC9] group cursor-pointer"
          {...stopFlipProps}
          onClick={() => onInspectProduct(product, selectedVariant)}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
          />
          {product.badge && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#FAF5EE]/95 text-[#A62639] text-[10px] font-semibold uppercase tracking-wider shadow-xs">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspectProduct(product, selectedVariant);
            }}
            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3A2320]/80 text-[#FAF5EE] text-[10px] font-medium backdrop-blur-xs hover:bg-[#A62639] transition cursor-pointer"
          >
            <Eye className="w-3 h-3" />
            <span>Details</span>
          </button>
        </div>

        {/* Title & Price */}
        <div className="mt-1.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#3A2320] leading-tight">
                {product.name}
              </h3>
              <p className="text-[10.5px] text-[#684944] line-clamp-1">{product.subtitle}</p>
            </div>
            <div className="text-right shrink-0">
              <span className="font-editorial text-lg sm:text-xl font-bold text-[#A62639]">
                {formatINR(activePrice)}
              </span>
              {product.isPlaceholderPrice && (
                <p className="text-[9px] text-[#684944]/70 leading-none">Est. price</p>
              )}
            </div>
          </div>

          <p className="text-[11px] text-[#5C3A35] leading-snug mt-1 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        {/* Variant Pills */}
        <div className="mt-1.5" {...stopFlipProps}>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#684944] mb-1">
            Style: <span className="text-[#3A2320] font-medium">{selectedVariant.label}</span>
          </p>
          <div className="flex flex-wrap gap-1">
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] border transition cursor-pointer ${
                    active
                      ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                      : 'bg-white/60 text-[#3A2320] border-[#3A2320]/15 hover:border-[#A62639]/50'
                  }`}
                >
                  {variant.colorHex && (
                    <span
                      className="w-2 h-2 rounded-full border border-white/50"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                  )}
                  <span>{variant.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons — inset slightly from bottom-right corner curl zone */}
        <div className="mt-2 mb-1.5 pr-3 flex items-center gap-2 shrink-0" {...stopFlipProps}>
          <button
            type="button"
            onClick={handleAdd}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 sm:py-2 px-3 rounded-full text-xs font-semibold transition cursor-pointer shadow-xs ${
              justAdded
                ? 'bg-[#2E6F40] text-white'
                : 'bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE]'
            }`}
          >
            {justAdded ? (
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
            onClick={() => onInspectProduct(product, selectedVariant)}
            className="px-4 py-2.5 sm:py-2 rounded-full border border-[#3A2320]/25 bg-white/75 hover:bg-white text-[#3A2320] text-xs font-medium transition cursor-pointer"
          >
            Inspect
          </button>
        </div>
      </div>
    </BookPageWrapper>
  );
};
