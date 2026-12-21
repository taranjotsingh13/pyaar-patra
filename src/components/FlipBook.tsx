import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PageFlip } from 'page-flip';

export interface FlipBookApi {
  flipNext: (corner?: 'top' | 'bottom') => void;
  flipPrev: (corner?: 'top' | 'bottom') => void;
  flip: (page: number, corner?: 'top' | 'bottom') => void;
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
}

interface FlipBookProps {
  width: number;
  height: number;
  usePortrait: boolean;
  flippingTime?: number;
  maxShadowOpacity?: number;
  swipeDistance?: number;
  onFlip?: (pageIndex: number) => void;
  className?: string;
  children: React.ReactNode[];
}

/**
 * React 19 & StrictMode-safe wrapper around `page-flip` (`PageFlip`).
 * Renders each page via `createPortal` into an isolated DOM node managed by
 * `PageFlip`, preventing React reconciliation errors when `PageFlip` moves
 * page elements into `.stf__block`.
 */
export const FlipBook = React.forwardRef<FlipBookApi, FlipBookProps>(
  (
    {
      width,
      height,
      usePortrait,
      flippingTime = 680,
      maxShadowOpacity = 0.44,
      swipeDistance = 24,
      onFlip,
      className = '',
      children,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const flipInstanceRef = useRef<PageFlip | null>(null);
    const onFlipRef = useRef(onFlip);

    useEffect(() => {
      onFlipRef.current = onFlip;
    }, [onFlip]);

    const childArray = React.Children.toArray(children);
    const pageCount = childArray.length;
    const bookWidth = usePortrait ? width : width * 2;

    // Create stable portal target DOM elements for each page
    const pageElements = useMemo(() => {
      if (typeof document === 'undefined') return [];
      return Array.from({ length: pageCount }, () => document.createElement('div'));
    }, [pageCount]);

    useImperativeHandle(
      ref,
      () => ({
        flipNext: (corner = 'top') => {
          const flip = flipInstanceRef.current;
          if (!flip) return;
          flip.flipNext(corner);
        },
        flipPrev: (corner = 'top') => {
          const flip = flipInstanceRef.current;
          if (!flip) return;
          flip.flipPrev(corner);
        },
        flip: (page, corner = 'top') => {
          const flip = flipInstanceRef.current;
          if (!flip) return;
          const clamped = Math.max(0, Math.min(pageCount - 1, page));
          const current = flip.getCurrentPageIndex();
          if (current === clamped) {
            onFlipRef.current?.(current);
            return;
          }
          flip.flip(clamped, corner);
          // Ensure React state syncs even if PageFlip settles without emitting a second flip
          requestAnimationFrame(() => {
            const settled = flipInstanceRef.current?.getCurrentPageIndex();
            if (typeof settled === 'number') {
              onFlipRef.current?.(settled);
            }
          });
        },
        getCurrentPageIndex: () => flipInstanceRef.current?.getCurrentPageIndex() ?? 0,
        getPageCount: () => flipInstanceRef.current?.getPageCount() ?? pageCount,
      }),
      [pageCount]
    );

    useEffect(() => {
      const container = containerRef.current;
      if (!container || pageElements.length === 0) return;

      // Preserve current page across responsive re-inits
      const prevPage = flipInstanceRef.current?.getCurrentPageIndex() ?? 0;

      // Create an isolated host element owned entirely by PageFlip
      const host = document.createElement('div');
      host.style.width = `${bookWidth}px`;
      host.style.height = `${height}px`;
      container.innerHTML = '';
      container.appendChild(host);

      const elements = pageElements.map((el) => {
        el.removeAttribute('style');
        el.className = '';
        host.appendChild(el);
        return el;
      });

      const flip = new PageFlip(host, {
        width,
        height,
        size: 'fixed',
        minWidth: width,
        maxWidth: width,
        minHeight: height,
        maxHeight: height,
        drawShadow: true,
        flippingTime,
        usePortrait,
        startZIndex: 10,
        autoSize: false,
        maxShadowOpacity,
        showCover: false,
        mobileScrollSupport: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance,
        showPageCorners: true,
        disableFlipByClick: false,
        startPage: Math.min(prevPage, elements.length - 1),
      });

      flip.loadFromHTML(elements);

      // Prevent PageFlip from hijacking clicks/touches on interactive controls
      // or scrollable regions inside a book page.
      const stopIfInteractive = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'button, a, input, textarea, select, label, [role="button"], [data-no-flip="true"]'
          )
        ) {
          e.stopPropagation();
        }
      };

      elements.forEach((el) => {
        el.addEventListener('mousedown', stopIfInteractive);
        el.addEventListener('mousemove', stopIfInteractive);
        el.addEventListener('touchstart', stopIfInteractive, { passive: true });
        el.addEventListener('pointerdown', stopIfInteractive);
      });

      const syncCurrentPage = (explicitIdx?: number) => {
        const idx =
          typeof explicitIdx === 'number' ? explicitIdx : flip.getCurrentPageIndex();
        if (typeof idx === 'number') {
          onFlipRef.current?.(idx);
        }
      };

      flip.on('flip', (e: { data: unknown }) => {
        if (typeof e.data === 'number') {
          syncCurrentPage(e.data);
        } else {
          syncCurrentPage();
        }
      });

      flip.on('changeState', (e: { data: unknown }) => {
        if (e.data === 'read') {
          syncCurrentPage();
        }
      });

      flipInstanceRef.current = flip;
      syncCurrentPage(flip.getCurrentPageIndex());

      return () => {
        elements.forEach((el) => {
          el.removeEventListener('mousedown', stopIfInteractive);
          el.removeEventListener('mousemove', stopIfInteractive);
          el.removeEventListener('touchstart', stopIfInteractive);
          el.removeEventListener('pointerdown', stopIfInteractive);
        });
        flip.off('flip');
        flip.off('changeState');
        try {
          flip.destroy();
        } catch {
          // ignore cleanup errors
        }
        flipInstanceRef.current = null;
        if (container) {
          container.innerHTML = '';
        }
      };
    }, [width, height, bookWidth, usePortrait, flippingTime, maxShadowOpacity, swipeDistance, pageElements]);

    return (
      <>
        <div
          ref={containerRef}
          className={className}
          style={{ width: `${bookWidth}px`, height: `${height}px` }}
        />
        {pageElements.map((el, index) => createPortal(childArray[index], el, `page-${index}`))}
      </>
    );
  }
);

FlipBook.displayName = 'FlipBook';
