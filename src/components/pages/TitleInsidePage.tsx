import React from 'react';
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';
import { BrandSeal } from '../BrandSeal';
import { CHAPTERS } from '../../data/catalog';

interface TitleInsidePageProps {
  pageNumber: number;
  onJumpToPage: (pageIndex: number) => void;
  chapterStartPages: Record<string, number>;
  bagPageIndex: number;
}

export const TitleInsidePage: React.FC<TitleInsidePageProps> = ({
  pageNumber,
  onJumpToPage,
  chapterStartPages,
  bagPageIndex,
}) => {
  return (
    <BookPageWrapper pageNumber={pageNumber} side="left" chapterLabel="Passport Index" warm>
      <div className="h-full flex flex-col justify-between">
        {/* Top Passport Stamp & Greeting */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#A62639]/30 bg-[#A62639]/5 text-[#A62639] text-[11px] uppercase tracking-[0.18em]">
            <Heart className="w-2.5 h-2.5 fill-current" />
            <span>Official Keepsake Edition</span>
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#3A2320] mt-1.5">
            Your Shopping Passport
          </h2>
          <p className="text-xs text-[#684944] mt-0.5 max-w-[260px] mx-auto leading-snug">
            Turn the pages like a real journal, or tap any chapter below.
          </p>
        </div>

        {/* Table of Contents */}
        <div className="my-auto py-1 space-y-1.5" {...stopFlipProps}>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#684944] mb-0.5">
            Chapters Inside
          </p>

          <button
            type="button"
            onClick={() => onJumpToPage(1)}
            className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-white/60 hover:bg-white/95 border border-[#3A2320]/10 text-left transition cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#A62639] font-medium block leading-none">
                Prologue
              </span>
              <p className="font-editorial text-sm font-semibold text-[#3A2320] leading-tight mt-0.5">
                The Story of Pyaarpatra
              </p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#684944] group-hover:translate-x-0.5 transition" />
          </button>

          {CHAPTERS.map((chap) => (
            <button
              key={chap.id}
              type="button"
              onClick={() => onJumpToPage(chapterStartPages[chap.id] ?? 2)}
              className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-white/60 hover:bg-white/95 border border-[#3A2320]/10 text-left transition cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#A62639] font-medium block leading-none">
                  Chapter {chap.romanNumeral}
                </span>
                <p className="font-editorial text-sm font-semibold text-[#3A2320] leading-tight mt-0.5">
                  {chap.title}
                </p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#684944] group-hover:translate-x-0.5 transition" />
            </button>
          ))}

          <button
            type="button"
            onClick={() => onJumpToPage(bagPageIndex)}
            className="w-full flex items-center justify-between py-2 px-2.5 rounded-lg bg-[#A62639]/8 hover:bg-[#A62639]/14 border border-[#A62639]/25 text-left transition cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-3.5 h-3.5 text-[#A62639]" />
              <span className="font-editorial text-sm font-semibold text-[#A62639]">
                Your Bag &amp; Checkout
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#A62639] group-hover:translate-x-0.5 transition" />
          </button>
        </div>

        {/* Bottom Seal Stamp */}
        <div className="flex items-center justify-between pt-1.5 border-t border-[#3A2320]/10">
          <div className="text-xs text-[#684944] leading-snug">
            <p className="font-handwritten text-base text-[#3A2320]">Swipe left to begin →</p>
            <p className="text-[11px] opacity-85">Crafted in small batches</p>
          </div>
          <BrandSeal size="sm" variant="kraft" />
        </div>
      </div>
    </BookPageWrapper>
  );
};
