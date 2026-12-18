import type { CartItem, OrderRecord, ShippingDetails } from '../types/shop';

/**
 * Razorpay Frontend Integration Service
 *
 * SECURITY ARCHITECTURE:
 * - Never store RAZORPAY_KEY_SECRET in frontend code or VITE_* env vars.
 * - Only the public Razorpay Key ID (e.g. `rzp_live_...` or `rzp_test_...`)
 *   is safe to use on the client, and ideally it is returned by `/api/orders/create`.
 * - Order creation and HMAC-SHA256 payment signature verification MUST happen
 *   on the backend (see `server/razorpay-example.ts`).
 */

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, cb: (res: unknown) => void) => void;
  };
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as RazorpayWindow).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface PaymentResult {
  success: boolean;
  order?: OrderRecord;
  error?: string;
  mode: 'live_backend' | 'sandbox_preview';
}

export async function initiateCheckoutPayment(params: {
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  shippingDetails: ShippingDetails;
  paymentMethod: 'razorpay' | 'cod_request';
}): Promise<PaymentResult> {
  const { items, subtotal, shippingFee, total, shippingDetails, paymentMethod } = params;
  const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;

  // If user chose Cash on Delivery / Instagram DM Confirmation Request
  if (paymentMethod === 'cod_request') {
    const order: OrderRecord = {
      orderId: `PP-${Date.now().toString().slice(-6)}`,
      items,
      subtotal,
      shipping: shippingFee,
      total,
      shippingDetails,
      createdAt: new Date().toISOString(),
      paymentMethod: 'cod_request',
    };
    return { success: true, order, mode: 'sandbox_preview' };
  }

  // If a secure backend API is configured, use the full Razorpay server-verified flow
  if (apiBase) {
    try {
      const createRes = await fetch(`${apiBase}/api/orders/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            variantId: i.variant.id,
            quantity: i.quantity,
            customNote: i.customNote,
          })),
          shippingDetails,
        }),
      });

      if (!createRes.ok) {
        throw new Error('Could not initialize payment order on server.');
      }

      const { razorpayOrderId, amountPaise, currency, publicKeyId } = await createRes.json();

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !(window as RazorpayWindow).Razorpay) {
        throw new Error('Unable to load Razorpay Checkout.');
      }

      return await new Promise<PaymentResult>((resolve) => {
        const RazorpayCtor = (window as RazorpayWindow).Razorpay!;
        const rzp = new RazorpayCtor({
          key: publicKeyId,
          amount: amountPaise,
          currency,
          name: 'Pyaarpatra',
          description: 'Handmade Gifts & Creations',
          order_id: razorpayOrderId,
          prefill: {
            name: shippingDetails.fullName,
            email: shippingDetails.email,
            contact: shippingDetails.phone,
          },
          theme: {
            color: '#A62639',
          },
          handler: async (response: RazorpayCheckoutResponse) => {
            try {
              const verifyRes = await fetch(`${apiBase}/api/orders/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...response,
                  shippingDetails,
                }),
              });

              if (!verifyRes.ok) {
                resolve({
                  success: false,
                  error: 'Payment signature verification failed.',
                  mode: 'live_backend',
                });
                return;
              }

              const verified = await verifyRes.json();
              resolve({
                success: true,
                mode: 'live_backend',
                order: {
                  orderId: verified.orderId || razorpayOrderId,
                  paymentId: response.razorpay_payment_id,
                  items,
                  subtotal,
                  shipping: shippingFee,
                  total,
                  shippingDetails,
                  createdAt: new Date().toISOString(),
                  paymentMethod: 'razorpay',
                },
              });
            } catch {
              resolve({
                success: false,
                error: 'Error verifying payment with server.',
                mode: 'live_backend',
              });
            }
          },
        });

        rzp.on('payment.failed', () => {
          resolve({
            success: false,
            error: 'Payment was cancelled or declined.',
            mode: 'live_backend',
          });
        });

        rzp.open();
      });
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Payment initialization failed.',
        mode: 'live_backend',
      };
    }
  }

  // Sandbox preview fallback when no backend server is connected yet
  await new Promise((r) => setTimeout(r, 700));
  const order: OrderRecord = {
    orderId: `PP-DEMO-${Date.now().toString().slice(-6)}`,
    paymentId: `pay_demo_${Math.random().toString(36).slice(2, 10)}`,
    items,
    subtotal,
    shipping: shippingFee,
    total,
    shippingDetails,
    createdAt: new Date().toISOString(),
    paymentMethod: 'razorpay',
  };

  return { success: true, order, mode: 'sandbox_preview' };
}
