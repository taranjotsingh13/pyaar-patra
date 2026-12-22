import React from 'react';

interface BookPageWrapperProps {
  pageNumber?: number;
  side?: 'left' | 'right';
  chapterLabel?: string;
  warm?: boolean;
  scrollable?: boolean;
  children: React.ReactNode;
}

export const BookPageWrapper = React.forwardRef<HTMLDivElement, BookPageWrapperProps>(
  ({ pageNumber, side = 'right', chapterLabel, warm = false, scrollable = false, children }, ref) => {
    return (
      <div
        ref={ref}
        className={`h-full w-full relative overflow-hidden flex flex-col justify-between select-none ${
          warm ? 'paper-surface-warm' : 'paper-surface'
        } ${side === 'left' ? 'book-page-left' : 'book-page-right'} border border-[#3A2320]/10`}
      >
        {/* Subtle gold corner hairline accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 border border-[#C59B5F]/15 rounded-sm"
        />

        {/* Subtle top running header */}
        <div className="relative z-10 px-4 sm:px-6 pt-3 pb-1.5 flex items-center justify-between border-b border-[#3A2320]/8 text-[11px] uppercase tracking-[0.18em] text-[#684944]/85 shrink-0">
          <span className="truncate">{chapterLabel || 'Pyaarpatra Passport'}</span>
          <span className="font-script normal-case tracking-normal text-sm text-[#A62639]/85 shrink-0 ml-2">
            pyaarpatra
          </span>
        </div>

        {/* Main page content */}
        <div
          className={`relative z-10 flex-1 min-h-0 px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col ${
            scrollable ? 'overflow-y-auto thin-scroll' : 'overflow-y-auto md:overflow-hidden thin-scroll'
          }`}
        >
          {children}
        </div>

        {/* Subtle bottom folio & page number */}
        <div className="relative z-10 px-4 sm:px-6 pb-2.5 pt-1 flex items-center justify-between text-[11px] text-[#684944]/80 shrink-0">
          <span>Handmade with love</span>
          {typeof pageNumber === 'number' && (
            <span className="font-editorial italic text-xs text-[#3A2320]/85">
              — {pageNumber} —
            </span>
          )}
        </div>
      </div>
    );
  }
);

BookPageWrapper.displayName = 'BookPageWrapper';
