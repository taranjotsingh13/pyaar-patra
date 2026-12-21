import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { CoverScreen } from './components/CoverScreen';
import { PassportBook } from './components/PassportBook';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AccessibleCatalogDrawer } from './components/AccessibleCatalogDrawer';
import type { Product, ProductVariant } from './types/shop';
import { soundEngine } from './utils/sound';

export function App() {
  const [bookOpened, setBookOpened] = useState(false);
  const [inspected, setInspected] = useState<{
    product: Product;
    variant: ProductVariant;
  } | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);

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

  const handleBuyNowFromModal = useCallback(() => {
    jumpToPageFnRef.current(bookNavInfo.bagPageIndex);
  }, [bookNavInfo.bagPageIndex]);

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
        productPageMap={bookNavInfo.productPageMap}
        bagPageIndex={bookNavInfo.bagPageIndex}
      />
    </CartProvider>
  );
}

export default App;
