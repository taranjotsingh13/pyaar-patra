import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { CoverScreen } from './components/CoverScreen';
import { PassportBook } from './components/PassportBook';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AccessibleCatalogDrawer } from './components/AccessibleCatalogDrawer';
import { MobileOrderSheet } from './components/MobileOrderSheet';
import type { Product, ProductVariant } from './types/shop';
import { soundEngine } from './utils/sound';

export function App() {
  const [bookOpened, setBookOpened] = useState(false);
  const [inspected, setInspected] = useState<{
    product: Product;
    variant: ProductVariant;
  } | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [mobileOrderSheet, setMobileOrderSheet] = useState<{
    open: boolean;
    step: 'bag' | 'checkout';
  }>({ open: false, step: 'bag' });

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const jumpToPageFnRef = useRef<(pageIdx: number) => void>(() => {});
  const [bookNavInfo, setBookNavInfo] = useState<{
    bagPageIndex: number;
    productPageMap: Record<string, number>;
  }>({
    bagPageIndex: 0,
    productPageMap: {},
  });

  const registerJumpHelpers = useCallback(
    (helpers: {
      jumpToPage: (pageIdx: number) => void;
      bagPageIndex: number;
      productPageMap: Record<string, number>;
    }) => {
      jumpToPageFnRef.current = helpers.jumpToPage;
      setBookNavInfo({
        bagPageIndex: helpers.bagPageIndex,
        productPageMap: helpers.productPageMap,
      });
    },
    []
  );

  const handleReturnToCover = useCallback(() => {
    soundEngine.playPageFlip();
    setBookOpened(false);
  }, []);

  const handleOpenBook = useCallback(() => {
    soundEngine.playPageFlip();
    setBookOpened(true);
  }, []);

  const handleInspectProduct = useCallback((product: Product, variant: ProductVariant) => {
    setInspected({ product, variant });
  }, []);

  const handleOpenOrderFlow = useCallback(
    (preferredStep: 'bag' | 'checkout' = 'bag') => {
      if (isMobile) {
        setMobileOrderSheet({ open: true, step: preferredStep });
      } else {
        jumpToPageFnRef.current(
          preferredStep === 'checkout'
            ? bookNavInfo.bagPageIndex + 1
            : bookNavInfo.bagPageIndex
        );
      }
    },
    [isMobile, bookNavInfo.bagPageIndex]
  );

  const handleBuyNowFromModal = useCallback(() => {
    handleOpenOrderFlow('checkout');
  }, [handleOpenOrderFlow]);

  const handleJumpToPage = useCallback((idx: number) => {
    jumpToPageFnRef.current(idx);
  }, []);

  return (
    <CartProvider>
      <AnimatePresence mode="wait">
        {!bookOpened ? (
          <motion.div
            key="cover-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <CoverScreen onOpenBook={handleOpenBook} />
          </motion.div>
        ) : (
          <motion.div
            key="passport-book"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, rotateY: 10 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1400, transformOrigin: 'left center' }}
          >
            <PassportBook
              onReturnToCover={handleReturnToCover}
              onInspectProduct={handleInspectProduct}
              onOpenCatalogIndex={() => setCatalogOpen(true)}
              onOpenMobileOrder={handleOpenOrderFlow}
              registerJumpHelpers={registerJumpHelpers}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ProductDetailModal
        product={inspected?.product ?? null}
        initialVariant={inspected?.variant ?? null}
        onClose={() => setInspected(null)}
        onBuyNow={handleBuyNowFromModal}
      />

      <AccessibleCatalogDrawer
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        onInspectProduct={handleInspectProduct}
        onJumpToPage={handleJumpToPage}
        onOpenBag={() => handleOpenOrderFlow('bag')}
        productPageMap={bookNavInfo.productPageMap}
        bagPageIndex={bookNavInfo.bagPageIndex}
      />

      <MobileOrderSheet
        open={mobileOrderSheet.open}
        initialStep={mobileOrderSheet.step}
        onClose={() => setMobileOrderSheet((s) => ({ ...s, open: false }))}
        onBrowseChapters={() => jumpToPageFnRef.current(2)}
      />
    </CartProvider>
  );
}

export default App;
