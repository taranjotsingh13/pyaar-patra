import React from 'react';
import { Sparkles } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';
import { InstagramIcon } from '../BrandSeal';
import { BRAND_INFO } from '../../data/catalog';

interface AboutPageProps {
  pageNumber: number;
}

export const AboutPage: React.FC<AboutPageProps> = ({ pageNumber }) => {
  return (
    <BookPageWrapper pageNumber={pageNumber} side="right" chapterLabel="About the Brand">
      <div className="h-full flex flex-col justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#A62639] font-semibold">
            Prologue • Our Atelier
          </p>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#3A2320] mt-0.5 leading-tight">
            Handmade with love,{' '}
            <span className="italic font-normal text-[#A62639]">just for you.</span>
          </h2>
        </div>

        {/* Editorial studio photograph */}
        <div className="my-1.5 relative rounded-xl overflow-hidden border border-[#3A2320]/12 shadow-sm h-[125px] sm:h-[150px] w-full shrink-0 bg-[#E9DEC9]">
          <img
            src="./images/editorial-studio.jpg"
            alt="Pyaarpatra handmade stationery studio flatlay"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FAF5EE]/92 backdrop-blur-xs text-[11px] text-[#3A2320] font-medium shadow-xs">
            Studio Desk • {BRAND_INFO.handle}
          </div>
        </div>

        {/* Brand story */}
        <div className="space-y-1.5 text-xs text-[#5C3A35] leading-relaxed">
          <p>
            <span className="font-editorial text-base font-semibold text-[#3A2320] mr-1">P</span>
            yaarpatra began with a simple belief: the best gifts aren’t rushed off a shelf—they are
            folded, tied with satin, and written by hand.
          </p>
          <p>
            From miniature love-letter envelopes to ribbon-bound memory books and DIY keepsake boxes,
            every creation is crafted in small batches to turn your feelings into something tangible.
          </p>
        </div>

        {/* Footer callout */}
        <div
          className="mt-2 pt-2.5 border-t border-[#3A2320]/10 flex items-center justify-between gap-2"
          {...stopFlipProps}
        >
          <div className="flex items-center gap-1.5 text-xs text-[#3A2320]">
            <Sparkles className="w-3.5 h-3.5 text-[#C59B5F]" />
            <span>Customizations welcome</span>
          </div>
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3A2320] text-[#FAF5EE] text-xs font-medium hover:bg-[#A62639] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <InstagramIcon className="w-3 h-3" />
            <span>{BRAND_INFO.handle}</span>
          </a>
        </div>
      </div>
    </BookPageWrapper>
  );
};
