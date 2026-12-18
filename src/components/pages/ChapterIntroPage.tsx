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
          <span className="inline-block text-[10px] uppercase tracking-[0.28em] text-[#A62639] font-semibold">
            Chapter {chapter.romanNumeral}
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-0.5 leading-tight">
            {chapter.title}
          </h2>
          <p className="font-handwritten text-base sm:text-lg text-[#684944]">{chapter.tagline}</p>
        </div>

        {/* Framed Editorial Image */}
        <div className="my-2 mx-auto w-full max-w-[235px] h-[145px] sm:h-[175px] rounded-2xl overflow-hidden border-4 border-white shadow-[0_12px_28px_rgba(58,35,32,0.14)] rotate-[-1deg] shrink-0">
          <img
            src={chapter.heroImage}
            alt={chapter.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="pb-1">
          <p className="font-editorial italic text-xs sm:text-sm text-[#5C3A35] max-w-[260px] mx-auto leading-snug">
            “{chapter.editorialNote}”
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#A62639]/80 mt-2">
            Turn page to explore →
          </p>
        </div>
      </div>
    </BookPageWrapper>
  );
};
