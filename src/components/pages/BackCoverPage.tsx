import React from 'react';
import { BookOpen, Mail, Heart } from 'lucide-react';
import { BookPageWrapper, stopFlipProps } from './BookPageWrapper';
import { BrandSeal, InstagramIcon } from '../BrandSeal';
import { BRAND_INFO } from '../../data/catalog';

interface BackCoverPageProps {
  pageNumber: number;
  side: 'left' | 'right';
  onReturnToCover: () => void;
}

export const BackCoverPage: React.FC<BackCoverPageProps> = ({
  pageNumber,
  side,
  onReturnToCover,
}) => {
  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel="Connect With Us" warm>
      <div className="h-full flex flex-col justify-between items-center text-center py-3" {...stopFlipProps}>
        <div className="pt-2">
          <BrandSeal size="md" variant="kraft" />
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-4">
            Made to be Kept
          </h2>
          <p className="text-xs text-[#684944] mt-1.5 max-w-[250px] mx-auto leading-relaxed">
            Want a completely custom card, colour palette, or memory book? Slide into our DMs on
            Instagram!
          </p>
        </div>

        <div className="w-full max-w-[260px] space-y-2.5">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-semibold transition"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>Follow {BRAND_INFO.handle}</span>
          </a>

          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#3A2320]/20 bg-white/70 hover:bg-white text-[#3A2320] text-xs font-medium transition"
          >
            <Mail className="w-3.5 h-3.5 text-[#A62639]" />
            <span>DM for Custom Orders</span>
          </a>
        </div>

        <div className="space-y-3 pb-1">
          <button
            type="button"
            onClick={onReturnToCover}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A62639] hover:underline cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Close &amp; Return to Cover</span>
          </button>

          <p className="text-[10px] text-[#684944]/80 flex items-center justify-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-2.5 h-2.5 fill-[#A62639] text-[#A62639]" />
            <span>by {BRAND_INFO.name}</span>
          </p>
        </div>
      </div>
    </BookPageWrapper>
  );
};
