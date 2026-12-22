import React, { useState } from 'react';
import { Check, Eye, ShoppingBag } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';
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
    addToCart(
      product,
      selectedVariant,
      1,
      undefined,
      product.boxOptions ? product.boxOptions.slice(0, 2) : undefined
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel={chapterTitle}>
      <article className="h-full flex flex-col justify-between">
        {/* Large Editorial Product Photo (single button, no nested interactive elements) */}
        <button
          type="button"
          data-no-flip="true"
          {...stopFlipProps}
          onClick={() => onInspectProduct(product, selectedVariant)}
          aria-label={`View details for ${product.name}`}
          className="relative rounded-xl overflow-hidden border border-[#3A2320]/12 shadow-sm h-[132px] sm:h-[180px] w-full shrink-0 bg-[#E9DEC9] group cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
          />
          {product.badge && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#FAF5EE]/95 text-[#A62639] text-[11px] font-semibold uppercase tracking-wider shadow-xs">
              {product.badge}
            </span>
          )}
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3A2320]/85 text-[#FAF5EE] text-[11px] font-medium backdrop-blur-xs group-hover:bg-[#A62639] transition">
            <Eye className="w-3 h-3" />
            <span>View Details</span>
          </span>
        </button>

        {/* Title & Price */}
        <div className="mt-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#3A2320] leading-tight truncate">
                {product.name}
              </h3>
              <p className="text-xs text-[#684944] line-clamp-1">{product.subtitle}</p>
            </div>
            <div className="text-right shrink-0">
              <span className="font-editorial text-lg sm:text-xl font-bold text-[#A62639]">
                {formatINR(activePrice)}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#5C3A35] leading-snug mt-1 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        {/* Variant Pills */}
        <div className="mt-1.5" {...stopFlipProps}>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#684944] mb-1">
            Style: <span className="text-[#3A2320] font-medium">{selectedVariant.label}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A62639] ${
                    active
                      ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                      : 'bg-white/65 text-[#3A2320] border-[#3A2320]/15 hover:border-[#A62639]/50'
                  }`}
                >
                  {variant.colorHex && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/50"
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
        <div className="mt-2 mb-1 pr-3 flex items-center gap-2 shrink-0" {...stopFlipProps}>
          <button
            type="button"
            onClick={handleAdd}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-xs font-semibold transition cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639] ${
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
            className="px-4 py-2.5 rounded-full border border-[#3A2320]/25 bg-white/80 hover:bg-white text-[#3A2320] text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            View Details
          </button>
        </div>
      </article>
    </BookPageWrapper>
  );
};
