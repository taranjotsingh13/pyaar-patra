import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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
import { AtelierNotePage } from './pages/AtelierNotePage';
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

const ATELIER_NOTES: Record<
  string,
  {
    eyebrow: string;
    title: string;
    quote: string;
    detail: string;
    nextLabel: string;
  }
> = {
  'love-letter-cards': {
    eyebrow: 'Atelier Craft',
    title: 'Folded With Patience',
    quote: 'A letter takes five minutes to write, and stays inside a keepsake drawer for years.',
    detail:
      'Each card is scored on heavyweight cotton stock, paired with miniature hand-cut envelopes and satin ribbon.',
    nextLabel: 'Turn to Memory Books',
  },
  'memory-books': {
    eyebrow: 'Keepsake Care',
    title: 'Pages for Polaroids',
    quote: 'Ticket stubs, margin notes, and faded prints deserve thick archival pages.',
    detail:
      'Our scrapbooks are bound flat so you can layer polaroids, pressed flowers, and handwritten captions without bulging.',
    nextLabel: 'Turn to DIY & Gift Boxes',
  },
};

export const PassportBook: React.FC<PassportBookProps> = ({
  onReturnToCover,
  onInspectProduct,
  onOpenCatalogIndex,
  registerJumpHelpers,
}) => {
  const flipBookRef = useRef<FlipBookApi | null>(null);
  const { totalCount, lastAnnouncement, bagPulseKey } = useCart();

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
    const availableH = viewport.height - 136;
    if (isMobile) {
      const w = Math.min(viewport.width - 20, 400);
      const h = Math.min(Math.max(availableH, 460), 610);
      return { width: w, height: h };
    }
    const maxSingleWidth = Math.floor((viewport.width - 64) / 2);
    const w = Math.min(maxSingleWidth, 430);
    const h = Math.min(Math.max(availableH, 460), 590);
    return { width: w, height: h };
  }, [isMobile, viewport]);

  const jumpToPage = useCallback((pageIdx: number) => {
    try {
      flipBookRef.current?.flip(pageIdx);
    } catch {
      // ignore if not mounted
    }
  }, []);

  // Build 16-page structured book where every chapter starts on a left-hand page (even index)
  const { pages, productPageMap, bagPageIndex } = useMemo(() => {
    const list: React.ReactNode[] = [];
    const chapStarts: Record<string, number> = {};
    const prodMap: Record<string, number> = {};

    let idx = 2; // 0 = TitleInsidePage (L), 1 = AboutPage (R)
    const chapterElements: React.ReactNode[] = [];

    CHAPTERS.forEach((chapter, chapIdx) => {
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

      // Add a right-hand Atelier Note after chapters I & II so the next chapter begins on a left-hand page
      const note = ATELIER_NOTES[chapter.id];
      if (note && chapIdx < CHAPTERS.length - 1) {
        const nextChapIdx = idx + 1;
        chapterElements.push(
          <div key={`note-${chapter.id}`} className="h-full w-full">
            <AtelierNotePage
              pageNumber={idx + 1}
              side="right"
              chapterLabel={`Chapter ${chapter.romanNumeral} • Note`}
              eyebrow={note.eyebrow}
              title={note.title}
              quote={note.quote}
              detail={note.detail}
              nextLabel={note.nextLabel}
              onNextChapter={() => jumpToPage(nextChapIdx)}
            />
          </div>
        );
        idx += 1;
      }
    });

    const bagIdx = idx;
    const checkoutIdx = idx + 1;
    const backIdx = idx + 2;

    list.push(
      <div key="title-inside" className="h-full w-full">
        <TitleInsidePage
          pageNumber={1}
          onJumpToPage={jumpToPage}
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
          onGoToCheckout={() => jumpToPage(checkoutIdx)}
          onContinueBrowsing={() => jumpToPage(2)}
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
      productPageMap: prodMap,
      bagPageIndex: bagIdx,
    };
  }, [jumpToPage, onInspectProduct, onReturnToCover]);

  const totalPages = pages.length;

  useEffect(() => {
    registerJumpHelpers({ jumpToPage, bagPageIndex, productPageMap });
  }, [registerJumpHelpers, jumpToPage, bagPageIndex, productPageMap]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (document.querySelector('[role="dialog"]')) return;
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
    setCurrentPage((prev) => {
      if (prev !== pageIndex) {
        soundEngine.playPageFlip();
      }
      return pageIndex;
    });
  }, []);

  // Compute spread / page indicator labels
  const totalSpreads = Math.ceil(totalPages / 2);
  const spreadLeftIdx = isMobile ? currentPage : Math.floor(currentPage / 2) * 2;
  const currentSpread = Math.floor(spreadLeftIdx / 2) + 1;
  const leftPageNum = spreadLeftIdx + 1;
  const rightPageNum = Math.min(totalPages, spreadLeftIdx + 2);

  const pageStatusLabel = isMobile
    ? `Page ${currentPage + 1} of ${totalPages}`
    : `Spread ${currentSpread} of ${totalSpreads} • Pages ${leftPageNum}–${rightPageNum} of ${totalPages}`;

  const progressPercent = Math.min(
    100,
    Math.round(((isMobile ? currentPage + 1 : rightPageNum) / totalPages) * 100)
  );

  const isAtStart = isMobile ? currentPage === 0 : spreadLeftIdx === 0;
  const isAtEnd = isMobile ? currentPage >= totalPages - 1 : rightPageNum >= totalPages;

  return (
    <div className="min-h-dvh w-full flex flex-col justify-between bg-[#EFE5D8] relative overflow-hidden">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.45),transparent_70%)]"
      />

      {/* Screen-reader live announcements for cart & page changes */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {pageStatusLabel}. {lastAnnouncement}
      </div>

      {/* Discreet Floating Top Controls */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-2.5 sm:pt-3 pb-1 flex items-center justify-between">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onReturnToCover}
            title="Return to Passport Cover"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full bg-[#FAF5EE]/92 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] text-xs font-medium shadow-2xs backdrop-blur-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#A62639]" />
            <span>Cover</span>
          </button>

          <button
            type="button"
            onClick={onOpenCatalogIndex}
            title="Browse All Creations"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-full bg-[#FAF5EE]/92 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] text-xs font-medium shadow-2xs backdrop-blur-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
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
            className="p-2.5 sm:p-2 rounded-full bg-[#FAF5EE]/92 hover:bg-white border border-[#3A2320]/12 text-[#3A2320] shadow-2xs backdrop-blur-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <motion.button
            key={bagPulseKey}
            type="button"
            onClick={() => jumpToPage(bagPageIndex)}
            aria-label={`Open Shopping Bag (${totalCount} items)`}
            initial={bagPulseKey > 0 ? { scale: 1.08 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className="relative inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-medium shadow-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag</span>
            {totalCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#E8B4B8] text-[#3A2320] text-[11px] font-bold leading-tight">
                {totalCount}
              </span>
            )}
          </motion.button>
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
            flippingTime={680}
            maxShadowOpacity={0.44}
            swipeDistance={24}
            onFlip={handleFlip}
            className="rounded-lg"
          >
            {pages}
          </FlipBook>
        </div>
      </main>

      {/* Bottom Subtle Navigation & Progress */}
      <footer className="relative z-20 w-full max-w-md mx-auto px-4 pb-3 pt-1 flex flex-col items-center gap-1.5">
        <nav aria-label="Book page navigation" className="w-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => flipBookRef.current?.flipPrev()}
            disabled={isAtStart}
            aria-label="Previous page"
            className="p-2.5 sm:p-2 rounded-full bg-[#FAF5EE]/92 hover:bg-white disabled:opacity-35 border border-[#3A2320]/12 text-[#3A2320] shadow-2xs transition cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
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
            <span className="text-[11px] text-[#684944] tracking-wider uppercase text-center">
              {pageStatusLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => flipBookRef.current?.flipNext()}
            disabled={isAtEnd}
            aria-label="Next page"
            className="p-2.5 sm:p-2 rounded-full bg-[#FAF5EE]/92 hover:bg-white disabled:opacity-35 border border-[#3A2320]/12 text-[#3A2320] shadow-2xs transition cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      </footer>
    </div>
  );
};
