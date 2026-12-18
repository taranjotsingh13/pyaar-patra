import React from 'react';

export const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

interface BrandSealProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'gold' | 'kraft';
  className?: string;
}

/**
 * Circular Pyaarpatra emblem inspired directly by @pyaarpatra's Instagram seal:
 * envelope with heart loop, script logotype, ribbon bow, and handmade subtitle.
 */
export const BrandSeal: React.FC<BrandSealProps> = ({
  size = 'md',
  variant = 'kraft',
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'lg'
        ? 'w-36 h-36 sm:w-44 sm:h-44'
        : 'w-24 h-24';

  const isGold = variant === 'gold';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none ${dims} ${
        isGold
          ? 'bg-gradient-to-br from-[#F7E5CA] via-[#E9CCA4] to-[#D4A76A] text-[#3A2320] ring-2 ring-[#D4AF37]/70 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
          : 'bg-gradient-to-br from-[#F7E9D7] via-[#ECCDB0] to-[#DFB693] text-[#3A2320] ring-1 ring-[#3A2320]/20 shadow-md'
      } ${className}`}
    >
      {/* Subtle glitter/sparkle accent on top-left like the Instagram avatar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-3 h-3 w-3 rounded-full bg-white/50 blur-[2px]"
      />
      <div className="flex flex-col items-center justify-center text-center px-2">
        {/* Envelope + Heart Flourish SVG */}
        <svg
          viewBox="0 0 80 34"
          className={size === 'sm' ? 'w-7 h-3 mb-0.5' : size === 'lg' ? 'w-16 h-7 mb-1' : 'w-10 h-4 mb-0.5'}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 22 C16 24, 24 12, 31 11 C36 10, 39 16, 35 20 C32 23, 27 19, 31 14 C35 9, 43 10, 48 15" />
          <rect x="49" y="8" width="22" height="15" rx="2" transform="rotate(-8 49 8)" />
          <path d="M50 10 L61 17 L71 8" />
          <path d="M58 14 C57 12.5, 59.5 11.5, 60.5 13 C61.5 11.5, 64 12.5, 63 14 C62 15.5, 60.5 16.5, 60.5 16.5 C60.5 16.5, 59 15.5, 58 14 Z" fill="#A62639" stroke="none" />
        </svg>

        <span
          className={`font-script font-bold tracking-tight leading-none ${
            size === 'sm'
              ? 'text-xs'
              : size === 'lg'
                ? 'text-2xl sm:text-3xl'
                : 'text-base'
          }`}
        >
          pyaarpatra
        </span>

        {/* Tiny ribbon bow */}
        <svg
          viewBox="0 0 36 14"
          className={size === 'sm' ? 'w-4 h-2 mt-0.5' : size === 'lg' ? 'w-9 h-3.5 mt-1' : 'w-6 h-2.5 mt-0.5'}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M18 7 C13 2, 7 3, 9 7 C11 10, 16 8, 18 7 Z" />
          <path d="M18 7 C23 2, 29 3, 27 7 C25 10, 20 8, 18 7 Z" />
          <path d="M17 8 L13 13 M19 8 L23 13" />
        </svg>

        {size !== 'sm' && (
          <span
            className={`uppercase tracking-[0.14em] text-[#5C3A35] font-medium ${
              size === 'lg' ? 'text-[7px] sm:text-[8px] mt-1' : 'text-[5px] mt-0.5'
            }`}
          >
            customized ♥ handmade ♥ with love
          </span>
        )}
      </div>
    </div>
  );
};
