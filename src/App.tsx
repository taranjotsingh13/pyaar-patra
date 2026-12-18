import { useCallback, useRef, useState } from 'react';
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

  const bookHelpersRef = useRef<{
    jumpToPage: (pageIdx: number) => void;
    bagPageIndex: number;
    productPageMap: Record<string, number>;
  }>({
    jumpToPage: () => {},
    bagPageIndex: 0,
    productPageMap: {},
  });

  const registerJumpHelpers = useCallback(
    (helpers: {
      jumpToPage: (pageIdx: number) => void;
      bagPageIndex: number;
      productPageMap: Record<string, number>;
    }) => {
      bookHelpersRef.current = helpers;
    },
    []
  );

  const handleReturnToCover = useCallback(() => {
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
    bookHelpersRef.current.jumpToPage(bookHelpersRef.current.bagPageIndex);
  }, []);

  return (
    <CartProvider>
      {!bookOpened ? (
        <CoverScreen onOpenBook={handleOpenBook} />
      ) : (
        <PassportBook
          onReturnToCover={handleReturnToCover}
          onInspectProduct={handleInspectProduct}
          onOpenCatalogIndex={() => setCatalogOpen(true)}
          registerJumpHelpers={registerJumpHelpers}
        />
      )}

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
        onJumpToPage={(idx) => bookHelpersRef.current.jumpToPage(idx)}
        productPageMap={bookHelpersRef.current.productPageMap}
        bagPageIndex={bookHelpersRef.current.bagPageIndex}
      />
    </CartProvider>
  );
}

export default App;
