import type React from 'react';

/**
 * Helper to prevent react-pageflip from capturing clicks/touches on
 * interactive buttons, inputs, and links inside a book page.
 */
export const stopFlipProps = {
  onMouseDown: (e: React.MouseEvent) => e.stopPropagation(),
  onTouchStart: (e: React.TouchEvent) => e.stopPropagation(),
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
};
