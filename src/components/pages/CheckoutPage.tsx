import React, { useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, Info, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { BookPageWrapper } from './BookPageWrapper';
import { stopFlipProps } from '../../utils/flipUtils';
import { useCart } from '../../context/CartContext';
import { BRAND_INFO, formatINR } from '../../data/catalog';
import { initiateCheckoutPayment } from '../../services/payment';
import type { ShippingDetails } from '../../types/shop';
import { InstagramIcon } from '../BrandSeal';

interface CheckoutPageProps {
  pageNumber: number;
  side: 'left' | 'right';
}

type FieldKey = keyof ShippingDetails;
type FieldErrors = Partial<Record<FieldKey, string>>;

const INITIAL_FORM: ShippingDetails = {
  fullName: '',
  phone: '',
  email: '',
  addressLine1: '',
  city: '',
  state: '',
  pincode: '',
  giftMessage: '',
};

function validateField(key: FieldKey, value: string): string | undefined {
  const trimmed = value.trim();
  switch (key) {
    case 'fullName':
      if (!trimmed) return 'Please enter your full name.';
      if (trimmed.length < 2) return 'Name must be at least 2 characters.';
      return undefined;
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '');
      if (!trimmed) return 'Please enter your phone or WhatsApp number.';
      if (digits.length < 10 || digits.length > 13) {
        return 'Enter a valid 10-digit mobile number.';
      }
      return undefined;
    }
    case 'email':
      if (!trimmed) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Enter a valid email address.';
      }
      return undefined;
    case 'addressLine1':
      if (!trimmed) return 'Please enter your street address or house/flat no.';
      if (trimmed.length < 5) return 'Please enter a complete delivery address.';
      return undefined;
    case 'city':
      if (!trimmed) return 'Please enter your city.';
      return undefined;
    case 'pincode':
      if (!trimmed) return 'Please enter your 6-digit PIN code.';
      if (!/^\d{6}$/.test(trimmed)) return 'PIN code must be exactly 6 digits.';
      return undefined;
    default:
      return undefined;
  }
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ pageNumber, side }) => {
  const { items, subtotal, shippingFee, total, clearCart, lastOrder, saveOrder, clearLastOrder } =
    useCart();

  const hasLiveBackend = Boolean(import.meta.env.VITE_API_BASE_URL);

  const [form, setForm] = useState<ShippingDetails>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod_request'>('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const fieldRefs = useRef<Partial<Record<FieldKey, HTMLInputElement | null>>>({});

  const updateField = (key: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      const nextErr = validateField(key, value);
      setErrors((prev) => {
        const copy = { ...prev };
        if (nextErr) {
          copy[key] = nextErr;
        } else {
          delete copy[key];
        }
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setDemoNotice(null);

    if (items.length === 0) {
      setSubmitError('Your shopping bag is empty. Please add at least one item first.');
      return;
    }

    const requiredFields: FieldKey[] = [
      'fullName',
      'phone',
      'email',
      'addressLine1',
      'city',
      'pincode',
    ];
    const nextErrors: FieldErrors = {};
    for (const key of requiredFields) {
      const err = validateField(key, form[key] ?? '');
      if (err) nextErrors[key] = err;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalid = requiredFields.find((k) => nextErrors[k]);
      if (firstInvalid) {
        const el = fieldRefs.current[firstInvalid];
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Static GitHub Pages hosting without a live backend:
    // Never simulate a successful Razorpay payment or fake order confirmation.
    if (paymentMethod === 'razorpay' && !hasLiveBackend) {
      setDemoNotice(
        'This GitHub Pages site is a static preview without a live payment backend. No payment was processed. To place a real order, choose "DM / COD Request" or message @pyaarpatra on Instagram.'
      );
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
      setSubmitError(result.error || 'Could not complete checkout. Please try again.');
      return;
    }

    saveOrder(result.order);
    clearCart();
  };

  const buildOrderSummaryText = () => {
    const order = lastOrder;
    const list = order ? order.items : items;
    const details = order ? order.shippingDetails : form;
    const orderTotal = order ? order.total : total;

    const lines = [
      `Hi ${BRAND_INFO.handle}! I'd like to request a handmade order:`,
      ...list.map(
        (i) =>
          `• ${i.product.name} (${i.variant.label}) × ${i.quantity}${
            i.selectedBoxItems?.length ? ` [Box: ${i.selectedBoxItems.join(', ')}]` : ''
          }${i.customNote ? ` [Note: ${i.customNote}]` : ''}`
      ),
      `Total (incl. shipping): ${formatINR(orderTotal)}`,
      `Name: ${details.fullName}`,
      `Phone: ${details.phone}`,
      `Address: ${details.addressLine1}, ${details.city}${
        details.state ? `, ${details.state}` : ''
      } - ${details.pincode}`,
      details.giftMessage ? `Gift note: ${details.giftMessage}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Order Confirmation / DM Request Summary View
  if (lastOrder && items.length === 0) {
    const isDmRequest = lastOrder.paymentMethod === 'cod_request';
    return (
      <BookPageWrapper
        pageNumber={pageNumber}
        side={side}
        chapterLabel={isDmRequest ? 'Order Request Drafted' : 'Order Confirmed'}
        scrollable
      >
        <div
          className="min-h-full flex flex-col justify-between text-center py-2"
          data-no-flip="true"
          {...stopFlipProps}
        >
          <div>
            <div className="w-12 h-12 rounded-full bg-[#2E6F40]/12 text-[#2E6F40] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#2E6F40] font-semibold mt-2.5">
              Thank You, {lastOrder.shippingDetails.fullName}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3A2320] mt-1">
              {isDmRequest ? 'Order Request Ready' : 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#684944] mt-1">
              Reference: <strong className="text-[#3A2320]">{lastOrder.orderId}</strong>
            </p>
          </div>

          <div className="my-3 p-3.5 rounded-xl bg-white/85 border border-[#3A2320]/12 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#684944]">Order Total</span>
              <span className="font-bold text-[#A62639]">{formatINR(lastOrder.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#684944]">Method</span>
              <span className="font-medium text-[#3A2320]">
                {isDmRequest ? 'Instagram DM / COD Request' : 'Razorpay (Verified)'}
              </span>
            </div>
            <div className="pt-1.5 border-t border-[#3A2320]/10">
              <p className="text-[11px] uppercase tracking-wider text-[#684944]">Items</p>
              <ul className="mt-1 space-y-1 text-[11px] text-[#3A2320]">
                {lastOrder.items.map((item) => (
                  <li key={item.key}>
                    <span className="font-medium">
                      {item.product.name} ({item.variant.label}) × {item.quantity}
                    </span>
                    {item.selectedBoxItems?.length ? (
                      <span className="block text-[#5C3A35]">
                        Inside box: {item.selectedBoxItems.join(', ')}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-1.5 border-t border-[#3A2320]/10">
              <p className="text-[11px] uppercase tracking-wider text-[#684944]">Shipping To</p>
              <p className="text-[#3A2320] mt-0.5 leading-snug">
                {lastOrder.shippingDetails.addressLine1}, {lastOrder.shippingDetails.city}{' '}
                {lastOrder.shippingDetails.state} — {lastOrder.shippingDetails.pincode}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {isDmRequest && (
              <>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-xs font-semibold transition cursor-pointer"
                >
                  {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSummary ? 'Copied Order Summary' : 'Copy Order Summary for DM'}</span>
                </button>
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-xs font-semibold transition"
                >
                  <InstagramIcon className="w-3.5 h-3.5" />
                  <span>Send on Instagram {BRAND_INFO.handle}</span>
                </a>
              </>
            )}
            <button
              type="button"
              onClick={clearLastOrder}
              className="w-full py-2.5 px-4 rounded-full border border-[#3A2320]/25 bg-white/75 hover:bg-white text-[#3A2320] text-xs font-semibold transition cursor-pointer"
            >
              Start a New Order
            </button>
          </div>
        </div>
      </BookPageWrapper>
    );
  }

  const inputBaseClass =
    'w-full px-3 py-2 rounded-lg bg-white/85 border text-xs focus:outline-none transition';
  const getInputClass = (key: FieldKey) =>
    `${inputBaseClass} ${
      errors[key]
        ? 'border-[#A62639] bg-[#A62639]/5 focus:border-[#A62639]'
        : 'border-[#3A2320]/15 focus:border-[#A62639]'
    }`;

  return (
    <BookPageWrapper pageNumber={pageNumber} side={side} chapterLabel="Checkout" scrollable>
      <div className="min-h-full flex flex-col justify-between gap-2" data-no-flip="true" {...stopFlipProps}>
        <div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#3A2320]">
            Delivery Details
          </h2>
          <p className="text-xs text-[#684944]">
            No account needed • Pan-India handmade delivery
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-2">
          <div>
            <input
              ref={(el) => {
                fieldRefs.current.fullName = el;
              }}
              type="text"
              placeholder="Full Name *"
              aria-label="Full Name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'err-fullName' : undefined}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className={getInputClass('fullName')}
            />
            {errors.fullName && (
              <p id="err-fullName" className="text-[11px] text-[#A62639] mt-0.5">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <input
                ref={(el) => {
                  fieldRefs.current.phone = el;
                }}
                type="tel"
                placeholder="Phone / WhatsApp *"
                aria-label="Phone or WhatsApp number"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'err-phone' : undefined}
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className={getInputClass('phone')}
              />
              {errors.phone && (
                <p id="err-phone" className="text-[11px] text-[#A62639] mt-0.5">
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                type="email"
                placeholder="Email Address *"
                aria-label="Email Address"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'err-email' : undefined}
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={getInputClass('email')}
              />
              {errors.email && (
                <p id="err-email" className="text-[11px] text-[#A62639] mt-0.5">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <input
              ref={(el) => {
                fieldRefs.current.addressLine1 = el;
              }}
              type="text"
              placeholder="Street Address, House / Flat No. *"
              aria-label="Street Address"
              aria-invalid={Boolean(errors.addressLine1)}
              aria-describedby={errors.addressLine1 ? 'err-addressLine1' : undefined}
              value={form.addressLine1}
              onChange={(e) => updateField('addressLine1', e.target.value)}
              className={getInputClass('addressLine1')}
            />
            {errors.addressLine1 && (
              <p id="err-addressLine1" className="text-[11px] text-[#A62639] mt-0.5">
                {errors.addressLine1}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <input
                ref={(el) => {
                  fieldRefs.current.city = el;
                }}
                type="text"
                placeholder="City *"
                aria-label="City"
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'err-city' : undefined}
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className={getInputClass('city')}
              />
              {errors.city && (
                <p id="err-city" className="text-[11px] text-[#A62639] mt-0.5">
                  {errors.city}
                </p>
              )}
            </div>
            <div>
              <input
                type="text"
                placeholder="State"
                aria-label="State"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className={getInputClass('state')}
              />
            </div>
            <div>
              <input
                ref={(el) => {
                  fieldRefs.current.pincode = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="PIN Code *"
                aria-label="PIN Code"
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? 'err-pincode' : undefined}
                value={form.pincode}
                onChange={(e) => updateField('pincode', e.target.value)}
                className={getInputClass('pincode')}
              />
              {errors.pincode && (
                <p id="err-pincode" className="text-[11px] text-[#A62639] mt-0.5">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          <input
            type="text"
            placeholder="Optional gift note / customization request"
            aria-label="Optional gift note"
            value={form.giftMessage}
            onChange={(e) => updateField('giftMessage', e.target.value)}
            className={getInputClass('giftMessage')}
          />

          {/* Payment Method */}
          <div className="pt-0.5 space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#684944]">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('razorpay');
                  setDemoNotice(null);
                }}
                className={`p-2 rounded-lg border text-left text-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A62639] ${
                  paymentMethod === 'razorpay'
                    ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                    : 'bg-white/75 text-[#3A2320] border-[#3A2320]/15'
                }`}
              >
                <div className="font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{hasLiveBackend ? 'Razorpay' : 'Razorpay (Demo)'}</span>
                </div>
                <div className="text-[11px] opacity-80 leading-tight mt-0.5">
                  {hasLiveBackend ? 'UPI, Cards, Netbanking' : 'Requires live backend'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('cod_request');
                  setDemoNotice(null);
                }}
                className={`p-2 rounded-lg border text-left text-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A62639] ${
                  paymentMethod === 'cod_request'
                    ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                    : 'bg-white/75 text-[#3A2320] border-[#3A2320]/15'
                }`}
              >
                <div className="font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>DM / COD</span>
                </div>
                <div className="text-[11px] opacity-80 leading-tight mt-0.5">
                  Request via @pyaarpatra
                </div>
              </button>
            </div>
          </div>

          {submitError && (
            <p
              role="alert"
              className="text-xs text-[#A62639] font-medium bg-[#A62639]/8 px-3 py-2 rounded-lg border border-[#A62639]/20"
            >
              {submitError}
            </p>
          )}

          {demoNotice && (
            <div
              role="status"
              className="text-xs text-[#3A2320] bg-[#E9DEC9]/75 px-3 py-2.5 rounded-lg border border-[#C59B5F]/50 space-y-1.5"
            >
              <p className="font-semibold flex items-center gap-1.5 text-[#8C1D2D]">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Static Preview Mode</span>
              </p>
              <p className="leading-snug text-[#5C3A35]">{demoNotice}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] disabled:opacity-50 text-[#FAF5EE] text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A62639]"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>
              {submitting
                ? 'Processing...'
                : items.length === 0
                  ? 'Add Items to Checkout'
                  : paymentMethod === 'cod_request'
                    ? `Draft DM Order • ${formatINR(total)}`
                    : hasLiveBackend
                      ? `Pay ${formatINR(total)}`
                      : `Preview Razorpay (${formatINR(total)})`}
            </span>
          </button>
        </form>

        <p className="text-[11px] text-center text-[#684944]/85 flex items-center justify-center gap-1 pt-1">
          <Lock className="w-3 h-3 shrink-0" />
          <span>
            {hasLiveBackend
              ? 'Server-verified Razorpay checkout enabled'
              : 'Demo preview on GitHub Pages • Use DM / COD to request orders'}
          </span>
        </p>
      </div>
    </BookPageWrapper>
  );
};
