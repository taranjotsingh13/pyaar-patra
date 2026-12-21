import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles } from 'lucide-react';
import { BrandSeal, InstagramIcon } from './BrandSeal';
import { BRAND_INFO } from '../data/catalog';

interface CoverScreenProps {
  onOpenBook: () => void;
}

export const CoverScreen: React.FC<CoverScreenProps> = ({ onOpenBook }) => {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      onOpenBook();
    }, 560);
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center px-4 py-4 sm:py-8 relative overflow-hidden bg-[#EFE5D8]">
      {/* Ambient studio background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(232,180,184,0.28),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(197,155,95,0.18),transparent_50%)]"
      />

      {/* Closed Luxury Passport Book */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={
          isOpening
            ? {
                rotateY: -36,
                scale: 1.04,
                opacity: 0,
                transition: { duration: 0.56, ease: [0.22, 1, 0.36, 1] },
              }
            : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
        }
        style={{ perspective: 1500, transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
        className="relative z-10 w-full max-w-[390px] sm:max-w-[430px]"
      >
        {/* Subtle inner paper shadow revealed during opening */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-2 left-2 right-0 rounded-r-2xl bg-[#FAF5EE] shadow-inner transition-opacity duration-500 ${
            isOpening ? 'opacity-90' : 'opacity-0'
          }`}
        />

        {/* Realistic stacked page edges on the right */}
        <div
          aria-hidden="true"
          className="absolute top-2.5 -right-2.5 bottom-2.5 w-4 rounded-r-xl bg-gradient-to-r from-[#E6D9C6] via-[#F7F0E6] to-[#DFD0BA] border-y border-r border-[#C59B5F]/40 shadow-md"
        />
        <div
          aria-hidden="true"
          className="absolute top-1.5 -right-1.5 bottom-1.5 w-3 rounded-r-xl bg-[#FAF5EE] border-y border-r border-[#C59B5F]/30"
        />

        {/* Main Passport Cover */}
        <div className="relative passport-cover-bg rounded-r-2xl rounded-l-md p-4 sm:p-9 text-[#F7E9D7] shadow-[0_28px_60px_-15px_rgba(42,22,19,0.55)] border border-[#D4AF37]/35">
          {/* Book spine groove */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-3 w-[2px] bg-gradient-to-b from-black/30 via-[#D4AF37]/25 to-black/30"
          />
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-3 rounded-l-md bg-gradient-to-r from-black/35 to-transparent"
          />

          {/* Gold-foil inner frame */}
          <div className="border border-[#D4AF37]/45 rounded-xl p-5 sm:p-7 flex flex-col items-center text-center relative">
            {/* Corner ornaments */}
            <span className="absolute top-2 left-2 w-3 h-3 border-t border-l border-[#D4AF37]/70" />
            <span className="absolute top-2 right-2 w-3 h-3 border-t border-r border-[#D4AF37]/70" />
            <span className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-[#D4AF37]/70" />
            <span className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[#D4AF37]/70" />

            <p className="text-[11px] uppercase tracking-[0.28em] text-[#E6C79C] font-medium mb-4">
              Digital Shopping Passport
            </p>

            <motion.div
              whileHover={{ scale: 1.03, rotate: -1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <BrandSeal size="lg" variant="gold" />
            </motion.div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-wide text-[#FDF6EC] mt-5">
              Pyaarpatra
            </h1>
            <p className="font-handwritten text-xl sm:text-2xl text-[#E8B4B8] mt-1">
              Handmade Gifts &amp; Keepsakes
            </p>

            <div className="w-16 h-[1px] bg-[#D4AF37]/50 my-4" />

            <p className="font-editorial italic text-base sm:text-lg text-[#F5E6D3]/90">
              “Discover Something Special”
            </p>
            <p className="text-xs text-[#E6C79C]/85 mt-1.5 max-w-[260px] leading-relaxed">
              Cards, memory books &amp; personalized surprises crafted with love.
            </p>

            {/* Primary Open Book CTA */}
            <motion.button
              type="button"
              onClick={handleOpen}
              disabled={isOpening}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-5 sm:mt-7 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#E6C79C] via-[#F2D9B3] to-[#DFB985] text-[#3A2320] font-semibold text-sm tracking-wide shadow-[0_10px_25px_rgba(0,0,0,0.3)] hover:brightness-105 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDF6EC]"
            >
              <BookOpen className="w-4 h-4 text-[#8C1D2D]" />
              <span>{isOpening ? 'Opening Passport…' : 'Open Your Book'}</span>
              <Sparkles className="w-3.5 h-3.5 text-[#8C1D2D]" />
            </motion.button>

            <div className="mt-5 flex items-center gap-1.5 text-xs text-[#E6C79C]/80">
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>{BRAND_INFO.handle}</span>
              <span>•</span>
              <span>Edition 01</span>
            </div>
          </div>
        </div>
      </motion.div>

      <p className="relative z-10 mt-5 text-xs text-[#684944] tracking-wide text-center">
        Swipe or click pages inside to turn through our handmade chapters
      </p>
    </div>
  );
};
