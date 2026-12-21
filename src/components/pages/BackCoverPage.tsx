import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Mail, Heart } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';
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
      <div
        className="h-full flex flex-col justify-between items-center text-center py-3"
        data-no-flip="true"
        {...stopFlipProps}
      >
        <div className="pt-2">
          <motion.div
            initial={{ scale: 0.96, opacity: 0.9 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block"
          >
            <BrandSeal size="md" variant="kraft" />
          </motion.div>

          <p className="text-[11px] uppercase tracking-[0.22em] text-[#A62639] font-semibold mt-4">
            Thank You For Reading
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1">
            Made to be Kept
          </h2>
          <p className="font-editorial italic text-sm text-[#5C3A35] mt-1">
            “Every fold, ribbon, and note carries a piece of your story.”
          </p>
          <p className="text-xs text-[#684944] mt-2 max-w-[260px] mx-auto leading-relaxed">
            Want a completely custom card, colour palette, or memory book? Slide into our DMs on
            Instagram.
          </p>
        </div>

        <div className="w-full max-w-[260px] space-y-2.5">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>Follow {BRAND_INFO.handle}</span>
          </a>

          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#3A2320]/20 bg-white/75 hover:bg-white text-[#3A2320] text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <Mail className="w-3.5 h-3.5 text-[#A62639]" />
            <span>DM for Custom Orders</span>
          </a>
        </div>

        <div className="space-y-3 pb-1">
          <button
            type="button"
            onClick={onReturnToCover}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium text-[#A62639] hover:bg-[#A62639]/8 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Close &amp; Return to Cover</span>
          </button>

          <p className="text-[11px] text-[#684944]/85 flex items-center justify-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3 h-3 fill-[#A62639] text-[#A62639]" />
            <span>by {BRAND_INFO.name}</span>
          </p>
        </div>
      </div>
    </BookPageWrapper>
  );
};
