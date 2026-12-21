import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';

interface AtelierNotePageProps {
  pageNumber: number;
  side: 'left' | 'right';
  chapterLabel: string;
  eyebrow: string;
  title: string;
  quote: string;
  detail: string;
  nextLabel: string;
  onNextChapter: () => void;
}

export const AtelierNotePage: React.FC<AtelierNotePageProps> = ({
  pageNumber,
  side,
  chapterLabel,
  eyebrow,
  title,
  quote,
  detail,
  nextLabel,
  onNextChapter,
}) => {
  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel={chapterLabel} warm>
      <div className="h-full flex flex-col justify-between items-center text-center py-3">
        <div className="pt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#A62639] font-semibold">
            <Sparkles className="w-3 h-3 text-[#C59B5F]" />
            <span>{eyebrow}</span>
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1 leading-tight">
            {title}
          </h2>
        </div>

        <div className="my-auto px-4 py-5 rounded-2xl border border-[#C59B5F]/35 bg-white/55 max-w-[280px] shadow-2xs relative">
          <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#C59B5F]/70" />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#C59B5F]/70" />
          <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#C59B5F]/70" />
          <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#C59B5F]/70" />

          <p className="font-editorial italic text-base sm:text-lg text-[#3A2320] leading-snug">
            “{quote}”
          </p>
          <div className="w-10 h-[1px] bg-[#C59B5F]/50 mx-auto my-3" />
          <p className="text-xs text-[#5C3A35] leading-relaxed">{detail}</p>
        </div>

        <div className="pb-1" {...stopFlipProps}>
          <button
            type="button"
            onClick={onNextChapter}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#3A2320]/20 bg-white/80 hover:bg-white text-[#3A2320] text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#A62639]" />
          </button>
        </div>
      </div>
    </BookPageWrapper>
  );
};
