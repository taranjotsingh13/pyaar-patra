import React, { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { BookPageWrapper, stopFlipProps } from './BookPageWrapper';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../data/catalog';
import { initiateCheckoutPayment } from '../../services/payment';
import type { ShippingDetails } from '../../types/shop';

interface CheckoutPageProps {
  pageNumber: number;
  side: 'left' | 'right';
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ pageNumber, side }) => {
  const { items, subtotal, shippingFee, total, clearCart, lastOrder, saveOrder, clearLastOrder } =
    useCart();

  const [form, setForm] = useState<ShippingDetails>({
    fullName: '',
    phone: '',
    email: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    giftMessage: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod_request'>('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Please add at least one item to your bag first.');
      return;
    }

    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim() || !form.addressLine1.trim() || !form.pincode.trim()) {
      setError('Please fill in all required shipping fields.');
      return;
    }

    setSubmitting(true);
    const result = await initiateCheckoutPayment({
      items,
      subtotal,
      shippingFee,
      total,
      shippingDetails: form,
      paymentMethod,
    });
    setSubmitting(false);

    if (!result.success || !result.order) {
      setError(result.error || 'Could not complete checkout. Please try again.');
      return;
    }

    saveOrder(result.order);
    clearCart();
  };

  // Order Confirmation View
  if (lastOrder && items.length === 0) {
    return (
      <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel="Order Confirmed">
        <div className="h-full flex flex-col justify-between text-center py-2" {...stopFlipProps}>
          <div>
            <div className="w-12 h-12 rounded-full bg-[#2E6F40]/12 text-[#2E6F40] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#2E6F40] font-semibold mt-2.5">
              Thank You, {lastOrder.shippingDetails.fullName}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1">
              Order Received
            </h2>
            <p className="text-xs text-[#684944] mt-1">
              Order Ref: <strong className="text-[#3A2320]">{lastOrder.orderId}</strong>
            </p>
          </div>

          <div className="my-3 p-3.5 rounded-xl bg-white/80 border border-[#3A2320]/12 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#684944]">Total Paid / Payable</span>
              <span className="font-bold text-[#A62639]">{formatINR(lastOrder.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#684944]">Method</span>
              <span className="font-medium text-[#3A2320]">
                {lastOrder.paymentMethod === 'razorpay' ? 'Razorpay (UPI / Card)' : 'Manual / DM Confirmation'}
              </span>
            </div>
            <div className="pt-1.5 border-t border-[#3A2320]/10">
              <p className="text-[10px] uppercase tracking-wider text-[#684944]">Shipping To</p>
              <p className="text-[#3A2320] mt-0.5 leading-snug">
                {lastOrder.shippingDetails.addressLine1}, {lastOrder.shippingDetails.city}{' '}
                {lastOrder.shippingDetails.state} — {lastOrder.shippingDetails.pincode}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] text-[#684944] leading-relaxed">
              We’ll reach out on WhatsApp/Instagram if we need any customization details for your handmade order.
            </p>
            <button
              type="button"
              onClick={clearLastOrder}
              className="w-full py-2.5 px-4 rounded-full border border-[#3A2320]/25 bg-white/70 hover:bg-white text-[#3A2320] text-xs font-semibold transition cursor-pointer"
            >
              Start a New Order
            </button>
          </div>
        </div>
      </BookPageWrapper>
    );
  }

  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel="Checkout">
      <div className="h-full flex flex-col justify-between" {...stopFlipProps}>
        <div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#3A2320]">
            Delivery Details
          </h2>
          <p className="text-[10.5px] text-[#684944]">
            No account needed • Pan-India handmade delivery
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-hidden my-1.5 space-y-1.5 flex flex-col justify-center"
        >
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
          />

          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="tel"
              required
              placeholder="Phone / WhatsApp *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
            />
          </div>

          <input
            type="text"
            required
            placeholder="Street Address, House / Flat No. *"
            value={form.addressLine1}
            onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
          />

          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="text"
              required
              placeholder="City *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-2 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
            />
            <input
              type="text"
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-2 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
            />
            <input
              type="text"
              required
              placeholder="PIN Code *"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className="w-full px-2 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
            />
          </div>

          <input
            type="text"
            placeholder="Optional gift note / customization request"
            value={form.giftMessage}
            onChange={(e) => setForm({ ...form, giftMessage: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white/80 border border-[#3A2320]/15 text-[11px] focus:outline-none focus:border-[#A62639]"
          />

          {/* Payment Method */}
          <div className="pt-0.5 space-y-1">
            <p className="text-[9.5px] uppercase tracking-[0.18em] text-[#684944]">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-1.5 rounded-lg border text-left text-[10.5px] transition cursor-pointer ${
                  paymentMethod === 'razorpay'
                    ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                    : 'bg-white/70 text-[#3A2320] border-[#3A2320]/15'
                }`}
              >
                <div className="font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Razorpay</span>
                </div>
                <div className="text-[9px] opacity-80">UPI, Cards, Netbanking</div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod_request')}
                className={`p-1.5 rounded-lg border text-left text-[10.5px] transition cursor-pointer ${
                  paymentMethod === 'cod_request'
                    ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                    : 'bg-white/70 text-[#3A2320] border-[#3A2320]/15'
                }`}
              >
                <div className="font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>DM / COD</span>
                </div>
                <div className="text-[9px] opacity-80">Confirm via @pyaarpatra</div>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-[10.5px] text-[#A62639] font-medium bg-[#A62639]/8 px-2.5 py-1 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 sm:py-2 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] disabled:opacity-50 text-[#FAF5EE] text-xs font-semibold transition cursor-pointer shadow-sm"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>
              {submitting
                ? 'Processing...'
                : items.length > 0
                  ? `Place Order • ${formatINR(total)}`
                  : 'Add Items to Checkout'}
            </span>
          </button>
        </form>

        <p className="text-[9px] text-center text-[#684944]/80 flex items-center justify-center gap-1">
          <Lock className="w-2.5 h-2.5" />
          <span>Server-verified Razorpay checkout ready</span>
        </p>
      </div>
    </BookPageWrapper>
  );
};
