import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  ShoppingBag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FlipBook, type FlipBookApi } from './FlipBook';
import { CHAPTERS, PRODUCTS } from '../data/catalog';
import type { Product, ProductVariant } from '../types/shop';
import { useCart } from '../context/CartContext';
import { soundEngine } from '../utils/sound';
import { TitleInsidePage } from './pages/TitleInsidePage';
import { AboutPage } from './pages/AboutPage';
import { ChapterIntroPage } from './pages/ChapterIntroPage';
import { ProductPage } from './pages/ProductPage';
import { BagPage } from './pages/BagPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { BackCoverPage } from './pages/BackCoverPage';

interface PassportBookProps {
  onReturnToCover: () => void;
  onInspectProduct: (product: Product, variant: ProductVariant) => void;
  onOpenCatalogIndex: () => void;
  registerJumpHelpers: (helpers: {
    jumpToPage: (pageIdx: number) => void;
    bagPageIndex: number;
    productPageMap: Record<string, number>;
  }) => void;
}

export const PassportBook: React.FC<PassportBookProps> = ({
  onReturnToCover,
  onInspectProduct,
  onOpenCatalogIndex,
  registerJumpHelpers,
}) => {
  const flipBookRef = useRef<FlipBookApi | null>(null);
  const { totalCount } = useCart();

  const [currentPage, setCurrentPage] = useState(0);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = viewport.width < 768;

  // Responsive page dimensions
  const pageSize = useMemo(() => {
    const availableH = viewport.height - 132;
    if (isMobile) {
      const w = Math.min(viewport.width - 24, 410);
      const h = Math.min(Math.max(availableH, 420), 590);
      return { width: w, height: h };
    }
    const maxSingleWidth = Math.floor((viewport.width - 64) / 2);
    const w = Math.min(maxSingleWidth, 430);
    const h = Math.min(Math.max(availableH, 440), 580);
    return { width: w, height: h };
  }, [isMobile, viewport]);

  // Build dynamic page list from structured CHAPTERS & PRODUCTS
  const { pages, chapterStartPages, productPageMap, bagPageIndex, checkoutPageIndex } =
    useMemo(() => {
      const list: React.ReactNode[] = [];
      const chapStarts: Record<string, number> = {};
      const prodMap: Record<string, number> = {};

      // Index 0: Inside Title / Passport Index
      // Index 1: About the Brand
      // We push placeholders first or compute indices cleanly
      let idx = 2;
      const chapterElements: React.ReactNode[] = [];

      CHAPTERS.forEach((chapter) => {
        chapStarts[chapter.id] = idx;
        chapterElements.push(
          <div key={`chap-${chapter.id}`} className="h-full w-full">
            <ChapterIntroPage
              chapter={chapter}
              pageNumber={idx + 1}
              side={idx % 2 === 0 ? 'left' : 'right'}
            />
          </div>
        );
        idx += 1;

        const chapterProducts = PRODUCTS.filter((p) => p.chapterId === chapter.id);
        chapterProducts.forEach((product) => {
          prodMap[product.id] = idx;
          chapterElements.push(
            <div key={`prod-${product.id}`} className="h-full w-full">
              <ProductPage
                product={product}
                chapterTitle={`Ch. ${chapter.romanNumeral} • ${chapter.title}`}
                pageNumber={idx + 1}
                side={idx % 2 === 0 ? 'left' : 'right'}
                onInspectProduct={onInspectProduct}
              />
            </div>
          );
          idx += 1;
        });
      });

      const bagIdx = idx;
      const checkoutIdx = idx + 1;
      const backIdx = idx + 2;

      const jumpFn = (targetIdx: number) => {
        try {
          flipBookRef.current?.flip(targetIdx);
        } catch {
          // ignore if not mounted
        }
      };

      list.push(
        <div key="title-inside" className="h-full w-full">
          <TitleInsidePage
            pageNumber={1}
            onJumpToPage={jumpFn}
            chapterStartPages={chapStarts}
            bagPageIndex={bagIdx}
          />
        </div>
      );

      list.push(
        <div key="about-brand" className="h-full w-full">
          <AboutPage pageNumber={2} />
        </div>
      );

      list.push(...chapterElements);

      list.push(
        <div key="bag-page" className="h-full w-full">
          <BagPage
            pageNumber={bagIdx + 1}
            side={bagIdx % 2 === 0 ? 'left' : 'right'}
            onGoToCheckout={() => jumpFn(checkoutIdx)}
            onContinueBrowsing={() => jumpFn(2)}
          />
        </div>
      );

      list.push(
        <div key="checkout-page" className="h-full w-full">
          <CheckoutPage
            pageNumber={checkoutIdx + 1}
            side={checkoutIdx % 2 === 0 ? 'left' : 'right'}
          />
        </div>
      );

      list.push(
        <div key="back-cover" className="h-full w-full">
          <BackCoverPage
            pageNumber={backIdx + 1}
            side={backIdx % 2 === 0 ? 'left' : 'right'}
            onReturnToCover={onReturnToCover}
          />
        </div>
      );

      return {
        pages: list,
        chapterStartPages: chapStarts,
        productPageMap: prodMap,
        bagPageIndex: bagIdx,
        checkoutPageIndex: checkoutIdx,
      };
    }, [onInspectProduct, onReturnToCover]);

  const totalPages = pages.length;

  const jumpToPage = useCallback((pageIdx: number) => {
    try {
      flipBookRef.current?.flip(pageIdx);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    registerJumpHelpers({ jumpToPage, bagPageIndex, productPageMap });
  }, [registerJumpHelpers, jumpToPage, bagPageIndex, productPageMap]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') {
        flipBookRef.current?.flipNext();
      } else if (e.key === 'ArrowLeft') {
        flipBookRef.current?.flipPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleFlip = useCallback((pageIndex: number) => {
    setCurrentPage(pageIndex);
    soundEngine.playPageFlip();
  }, []);

  const progressPercent = Math.min(
    100,
    Math.round(((currentPage + (isMobile ? 1 : 2)) / totalPages) * 100)
  );

  //Suppress unused var warning for chapterStartPages & checkoutPageIndex
  void chapterStartPages;
  void checkoutPageIndex;

  return (
    <div className="min-h-dvh w-full flex flex-col justify-between bg-[#EFE5D8] relative overflow-hidden">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.45),transparent_70%)]"
      />

      {/* Discreet Floating Top Controls (No heavy navbar) */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-2.5 sm:pt-3 pb-1 flex items-center justify-between">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onReturnToCover}
            title="Return to Passport Cover"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full bg-[#FAF5EE]/90 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] text-xs font-medium shadow-2xs backdrop-blur-xs transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#A62639]" />
            <span>Cover</span>
          </button>

          <button
            type="button"
            onClick={onOpenCatalogIndex}
            title="Browse All Creations"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full bg-[#FAF5EE]/90 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] text-xs font-medium shadow-2xs backdrop-blur-xs transition cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-[#A62639]" />
            <span>Index</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute page turn sound' : 'Mute page turn sound'}
            title={muted ? 'Unmute page sound' : 'Mute page sound'}
            className="p-2.5 sm:p-2 rounded-full bg-[#FAF5EE]/90 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] shadow-2xs backdrop-blur-xs transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => jumpToPage(bagPageIndex)}
            aria-label="Open Shopping Bag"
            className="relative inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-medium shadow-xs transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag</span>
            {totalCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#E8B4B8] text-[#3A2320] text-[10px] font-bold">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Center 3D Book Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-2 py-1">
        <div className="relative flex items-center justify-center">
          {/* Desk shadow under the book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 left-6 right-6 h-8 rounded-full bg-[#2A1613]/20 blur-xl"
          />

          <FlipBook
            ref={flipBookRef}
            width={pageSize.width}
            height={pageSize.height}
            usePortrait={isMobile}
            flippingTime={650}
            maxShadowOpacity={0.42}
            swipeDistance={25}
            onFlip={handleFlip}
            className="rounded-lg"
          >
            {pages}
          </FlipBook>
        </div>
      </main>

      {/* Bottom Subtle Navigation & Progress */}
      <footer className="relative z-20 w-full max-w-md mx-auto px-4 pb-3 pt-1 flex flex-col items-center gap-1.5">
        <div className="w-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => flipBookRef.current?.flipPrev()}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className="p-2 rounded-full bg-[#FAF5EE]/90 hover:bg-white disabled:opacity-35 border border-[#3A2320]/12 text-[#3A2320] shadow-2xs transition cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full h-1 rounded-full bg-[#3A2320]/10 overflow-hidden">
              <div
                className="h-full bg-[#A62639] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-[#684944] tracking-wider uppercase">
              Page {currentPage + 1} of {totalPages} • Swipe or click corners
            </span>
          </div>

          <button
            type="button"
            onClick={() => flipBookRef.current?.flipNext()}
            disabled={currentPage >= totalPages - (isMobile ? 1 : 2)}
            aria-label="Next page"
            className="p-2 rounded-full bg-[#FAF5EE]/90 hover:bg-white disabled:opacity-35 border border-[#3A2320]/12 text-[#3A2320] shadow-2xs transition cursor-pointer disabled:cursor-default"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};
