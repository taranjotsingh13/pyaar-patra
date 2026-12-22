import React from 'react';
import { BookPageWrapper } from './BookPageWrapper';
import type { CollectionChapter } from '../../types/shop';

interface ChapterIntroPageProps {
  chapter: CollectionChapter;
  pageNumber: number;
  side: 'left' | 'right';
}

export const ChapterIntroPage: React.FC<ChapterIntroPageProps> = ({
  chapter,
  pageNumber,
  side,
}) => {
  return (
    <BookPageWrapper
      pageNumber={pageNumber}
      side={side}
      chapterLabel={`Chapter ${chapter.romanNumeral}`}
      warm
    >
      <div className="h-full flex flex-col justify-between text-center">
        <div className="pt-1">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#A62639] font-semibold">
            <span className="w-5 h-[1px] bg-[#C59B5F]/60" />
            <span>Chapter {chapter.romanNumeral}</span>
            <span className="w-5 h-[1px] bg-[#C59B5F]/60" />
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1 leading-tight">
            {chapter.title}
          </h2>
          <p className="font-handwritten text-lg sm:text-xl text-[#684944] mt-0.5">
            {chapter.tagline}
          </p>
        </div>

        {/* Framed Editorial Image */}
        <div className="my-2 mx-auto w-full max-w-[240px] h-[135px] sm:h-[180px] rounded-2xl overflow-hidden border-4 border-white shadow-[0_12px_28px_rgba(58,35,32,0.14)] rotate-[-1deg] shrink-0 bg-[#E9DEC9]">
          <img
            src={chapter.heroImage}
            alt={chapter.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="pb-1">
          <p className="font-editorial italic text-xs sm:text-sm text-[#5C3A35] max-w-[265px] mx-auto leading-relaxed">
            “{chapter.editorialNote}”
          </p>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A62639]/85 mt-2">
            Turn page to explore →
          </p>
        </div>
      </div>
    </BookPageWrapper>
  );
};
