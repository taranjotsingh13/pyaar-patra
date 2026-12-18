import React from 'react';

interface BookPageWrapperProps {
  pageNumber?: number;
  side?: 'left' | 'right';
  chapterLabel?: string;
  warm?: boolean;
  children: React.ReactNode;
}

/**
 * Helper to prevent react-pageflip from capturing clicks/touches on
 * interactive buttons, inputs, and links inside a book page.
 */
export const stopFlipProps = {
  onMouseDown: (e: React.MouseEvent) => e.stopPropagation(),
  onTouchStart: (e: React.TouchEvent) => e.stopPropagation(),
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
};

export const BookPageWrapper = React.forwardRef<HTMLDivElement, BookPageWrapperProps>(
  ({ pageNumber, side = 'right', chapterLabel, warm = false, children }, ref) => {
    return (
      <div
        ref={ref}
        className={`h-full w-full relative overflow-hidden flex flex-col justify-between select-none ${
          warm ? 'paper-surface-warm' : 'paper-surface'
        } ${side === 'left' ? 'book-page-left' : 'book-page-right'} border border-[#3A2320]/10`}
      >
        {/* Subtle top running header */}
        <div className="px-5 sm:px-6 pt-3 pb-1.5 flex items-center justify-between border-b border-[#3A2320]/8 text-[10px] uppercase tracking-[0.2em] text-[#684944]/80 shrink-0">
          <span className="truncate">{chapterLabel || 'Pyaarpatra Passport'}</span>
          <span className="font-script normal-case tracking-normal text-sm text-[#A62639]/80">
            pyaarpatra
          </span>
        </div>

        {/* Main page content — strictly no internal scrolling, like real paper */}
        <div className="flex-1 min-h-0 overflow-hidden px-5 sm:px-6 py-2.5 sm:py-3 flex flex-col">
          {children}
        </div>

        {/* Subtle bottom folio & page number */}
        <div className="px-5 sm:px-6 pb-2.5 pt-1 flex items-center justify-between text-[10px] text-[#684944]/75 shrink-0">
          <span>Handmade with love</span>
          {typeof pageNumber === 'number' && (
            <span className="font-editorial italic text-xs text-[#3A2320]/80">
              — {pageNumber} —
            </span>
          )}
        </div>
      </div>
    );
  }
);

BookPageWrapper.displayName = 'BookPageWrapper';
