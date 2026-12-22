import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_INR,
  useCart,
} from '../context/CartContext';
import { BRAND_INFO, formatINR } from '../data/catalog';
import { initiateCheckoutPayment } from '../services/payment';
import type { ShippingDetails } from '../types/shop';
import { InstagramIcon } from './BrandSeal';

interface MobileOrderSheetProps {
  open: boolean;
  initialStep?: 'bag' | 'checkout';
  onClose: () => void;
  onBrowseChapters: () => void;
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
      if (!trimmed) return 'Please enter your house/flat no. & street address.';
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

export const MobileOrderSheet: React.FC<MobileOrderSheetProps> = ({
  open,
  initialStep = 'bag',
  onClose,
  onBrowseChapters,
}) => {
  const {
    items,
    totalCount,
    subtotal,
    shippingFee,
    total,
    lastOrder,
    updateQuantity,
    removeItem,
    clearCart,
    saveOrder,
    clearLastOrder,
  } = useCart();

  const hasLiveBackend = Boolean(import.meta.env.VITE_API_BASE_URL);
  const [step, setStep] = useState<'bag' | 'checkout'>(initialStep);
  const [form, setForm] = useState<ShippingDetails>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod_request'>('cod_request');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const fieldRefs = useRef<Partial<Record<FieldKey, HTMLInputElement | null>>>({});

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setSubmitError(null);
      setDemoNotice(null);
    }
  }, [open, initialStep]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const updateField = (key: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      const nextErr = validateField(key, value);
      setErrors((prev) => {
        const copy = { ...prev };
        if (nextErr) copy[key] = nextErr;
        else delete copy[key];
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

    if (paymentMethod === 'razorpay' && !hasLiveBackend) {
      setDemoNotice(
        'This GitHub Pages site is a static preview without a live payment backend. No payment was processed. Use "DM / COD" below to book your handmade order via @pyaarpatra.'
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

    return [
      `Hi ${BRAND_INFO.handle}! I'd like to book a handmade order:`,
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
    ]
      .filter(Boolean)
      .join('\n');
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

  const inputClass = (key: FieldKey) =>
    `w-full px-3.5 py-3 rounded-xl bg-white border text-[15px] leading-snug focus:outline-none transition ${
      errors[key]
        ? 'border-[#A62639] bg-[#A62639]/5 focus:border-[#A62639]'
        : 'border-[#3A2320]/15 focus:border-[#A62639]'
    }`;

  const showConfirmation = Boolean(lastOrder && items.length === 0 && step === 'checkout');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#2A1613]/65 backdrop-blur-xs flex items-end justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={step === 'bag' ? 'Mobile Shopping Bag' : 'Mobile Order Booking'}
            className="paper-surface w-full max-w-lg h-[92dvh] rounded-t-3xl shadow-2xl border-t border-[#3A2320]/15 flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="w-10 h-1 rounded-full bg-[#3A2320]/20" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="px-4 pb-3 pt-1 border-b border-[#3A2320]/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                {step === 'checkout' && !showConfirmation && (
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    aria-label="Back to Bag"
                    className="p-2 -ml-1 rounded-full hover:bg-[#3A2320]/10 text-[#3A2320] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#A62639] font-semibold">
                    {showConfirmation
                      ? 'Order Request'
                      : step === 'bag'
                        ? 'Your Bag'
                        : 'Book Your Order'}
                  </p>
                  <h2 className="font-editorial text-xl font-semibold text-[#3A2320] leading-tight">
                    {showConfirmation
                      ? 'Ready to Send'
                      : step === 'bag'
                        ? `${totalCount} ${totalCount === 1 ? 'Item' : 'Items'} Selected`
                        : 'Delivery & Payment'}
                  </h2>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close bag and checkout"
                className="p-2.5 rounded-full bg-white/80 hover:bg-white text-[#3A2320] border border-[#3A2320]/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            {showConfirmation && lastOrder ? (
              <div className="flex-1 overflow-y-auto overscroll-contain p-5 flex flex-col justify-between text-center gap-4">
                <div>
                  <div className="w-14 h-14 rounded-full bg-[#2E6F40]/12 text-[#2E6F40] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#2E6F40] font-semibold mt-3">
                    Thank You, {lastOrder.shippingDetails.fullName}
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold text-[#3A2320] mt-1">
                    {lastOrder.paymentMethod === 'cod_request'
                      ? 'Order Request Drafted'
                      : 'Order Confirmed'}
                  </h3>
                  <p className="text-xs text-[#684944] mt-1">
                    Reference: <strong className="text-[#3A2320]">{lastOrder.orderId}</strong>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/85 border border-[#3A2320]/12 text-left space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#684944]">Order Total</span>
                    <span className="font-bold text-[#A62639]">{formatINR(lastOrder.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#684944]">Method</span>
                    <span className="font-medium text-[#3A2320]">
                      {lastOrder.paymentMethod === 'cod_request'
                        ? 'Instagram DM / COD Request'
                        : 'Razorpay (Verified)'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#3A2320]/10">
                    <p className="text-xs uppercase tracking-wider text-[#684944]">Items</p>
                    <ul className="mt-1 space-y-1 text-xs text-[#3A2320]">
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
                  <div className="pt-2 border-t border-[#3A2320]/10">
                    <p className="text-xs uppercase tracking-wider text-[#684944]">Shipping To</p>
                    <p className="text-[#3A2320] mt-0.5 leading-snug text-xs">
                      {lastOrder.shippingDetails.addressLine1}, {lastOrder.shippingDetails.city}{' '}
                      {lastOrder.shippingDetails.state} — {lastOrder.shippingDetails.pincode}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pb-2">
                  {lastOrder.paymentMethod === 'cod_request' && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#3A2320] hover:bg-[#A62639] text-[#FAF5EE] text-sm font-semibold transition cursor-pointer"
                      >
                        {copiedSummary ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>
                          {copiedSummary ? 'Copied Order Summary' : 'Copy Order Summary for DM'}
                        </span>
                      </button>
                      <a
                        href={BRAND_INFO.instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-sm font-semibold transition"
                      >
                        <InstagramIcon className="w-4 h-4" />
                        <span>Send on Instagram {BRAND_INFO.handle}</span>
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      clearLastOrder();
                      setStep('bag');
                    }}
                    className="w-full py-3 px-4 rounded-full border border-[#3A2320]/25 bg-white/80 text-[#3A2320] text-sm font-medium cursor-pointer"
                  >
                    Start a New Order
                  </button>
                </div>
              </div>
            ) : step === 'bag' ? (
              <>
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3">
                  {/* Shipping progress */}
                  <div className="px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#3A2320]/10 text-xs text-[#5C3A35]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Truck className="w-4 h-4 text-[#A62639] shrink-0" />
                        {items.length === 0 ? (
                          <span>
                            Free shipping on orders above {formatINR(FREE_SHIPPING_THRESHOLD)}
                          </span>
                        ) : amountForFreeShipping > 0 ? (
                          <span>
                            Add{' '}
                            <strong className="text-[#A62639]">
                              {formatINR(amountForFreeShipping)}
                            </strong>{' '}
                            for free shipping
                          </span>
                        ) : (
                          <span className="text-[#2E6F40] font-semibold">
                            ✓ Free shipping unlocked!
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-[#684944] shrink-0">
                        Flat {formatINR(STANDARD_SHIPPING_INR)}
                      </span>
                    </div>
                    {items.length > 0 && (
                      <div className="mt-2 w-full h-1.5 rounded-full bg-[#3A2320]/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            amountForFreeShipping === 0 ? 'bg-[#2E6F40]' : 'bg-[#A62639]'
                          }`}
                          style={{ width: `${freeShippingProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {items.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                      <div className="w-14 h-14 rounded-full bg-[#A62639]/10 flex items-center justify-center text-[#A62639] mb-3">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <p className="font-editorial text-xl font-semibold text-[#3A2320]">
                        Your passport bag is empty
                      </p>
                      <p className="text-xs text-[#684944] mt-1 max-w-[250px] leading-relaxed">
                        Explore our handmade cards, memory books, and DIY boxes to start building
                        your gift.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onBrowseChapters();
                        }}
                        className="mt-5 px-6 py-3 rounded-full bg-[#3A2320] text-[#FAF5EE] text-xs font-semibold cursor-pointer"
                      >
                        Explore Chapters
                      </button>
                    </div>
                  ) : (
                    items.map((item) => {
                      const unitPrice = item.product.price + (item.variant.priceDelta ?? 0);
                      return (
                        <div
                          key={item.key}
                          className="flex gap-3 p-3 rounded-2xl bg-white/85 border border-[#3A2320]/10 shadow-2xs"
                        >
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-18 h-18 rounded-xl object-cover shrink-0 border border-[#3A2320]/10"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-editorial text-base font-semibold text-[#3A2320] truncate">
                                {item.product.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                aria-label={`Remove ${item.product.name}`}
                                className="p-1.5 text-[#684944] hover:text-[#A62639] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-[#684944]">
                              {item.variant.label} • {formatINR(unitPrice)} each
                            </p>
                            {item.selectedBoxItems && item.selectedBoxItems.length > 0 && (
                              <p className="text-xs text-[#5C3A35] mt-0.5 leading-snug">
                                <span className="font-medium text-[#3A2320]">Inside box:</span>{' '}
                                {item.selectedBoxItems.join(', ')}
                              </p>
                            )}
                            {item.customNote && (
                              <p className="text-xs italic text-[#A62639] truncate mt-0.5">
                                Note: “{item.customNote}”
                              </p>
                            )}

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-full border border-[#3A2320]/15 bg-[#FAF5EE]">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                  aria-label={`Decrease quantity of ${item.product.name}`}
                                  className="p-2 text-[#3A2320] cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                  aria-label={`Increase quantity of ${item.product.name}`}
                                  className="p-2 text-[#3A2320] cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="text-sm font-bold text-[#3A2320]">
                                {formatINR(unitPrice * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {items.length > 0 && (
                  <div className="p-4 border-t border-[#3A2320]/12 bg-white/80 space-y-2 shrink-0">
                    <div className="flex justify-between text-xs text-[#5C3A35]">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-[#5C3A35]">
                      <span>Shipping (Free above ₹999)</span>
                      <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-[#3A2320] pt-1.5 border-t border-[#3A2320]/10">
                      <span>Order Total</span>
                      <span className="text-[#A62639]">{formatINR(total)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="mt-1 w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] text-[#FAF5EE] text-sm font-semibold shadow-sm transition cursor-pointer"
                    >
                      <span>Proceed to Book Order • {formatINR(total)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3"
              >
                <div>
                  <input
                    ref={(el) => {
                      fieldRefs.current.fullName = el;
                    }}
                    type="text"
                    placeholder="Full Name *"
                    aria-label="Full Name"
                    aria-invalid={Boolean(errors.fullName)}
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    className={inputClass('fullName')}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#A62639] mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <input
                    ref={(el) => {
                      fieldRefs.current.phone = el;
                    }}
                    type="tel"
                    placeholder="Phone / WhatsApp Number *"
                    aria-label="Phone or WhatsApp Number"
                    aria-invalid={Boolean(errors.phone)}
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className={inputClass('phone')}
                  />
                  {errors.phone && (
                    <p className="text-xs text-[#A62639] mt-1">{errors.phone}</p>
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
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={inputClass('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#A62639] mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <input
                    ref={(el) => {
                      fieldRefs.current.addressLine1 = el;
                    }}
                    type="text"
                    placeholder="House / Flat No., Street Address *"
                    aria-label="Street Address"
                    aria-invalid={Boolean(errors.addressLine1)}
                    value={form.addressLine1}
                    onChange={(e) => updateField('addressLine1', e.target.value)}
                    className={inputClass('addressLine1')}
                  />
                  {errors.addressLine1 && (
                    <p className="text-xs text-[#A62639] mt-1">{errors.addressLine1}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <input
                      ref={(el) => {
                        fieldRefs.current.city = el;
                      }}
                      type="text"
                      placeholder="City *"
                      aria-label="City"
                      aria-invalid={Boolean(errors.city)}
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      className={inputClass('city')}
                    />
                    {errors.city && (
                      <p className="text-xs text-[#A62639] mt-1">{errors.city}</p>
                    )}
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
                      value={form.pincode}
                      onChange={(e) => updateField('pincode', e.target.value)}
                      className={inputClass('pincode')}
                    />
                    {errors.pincode && (
                      <p className="text-xs text-[#A62639] mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="State (Optional)"
                  aria-label="State"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className={inputClass('state')}
                />

                <input
                  type="text"
                  placeholder="Optional gift note / customization request"
                  aria-label="Optional gift note"
                  value={form.giftMessage}
                  onChange={(e) => updateField('giftMessage', e.target.value)}
                  className={inputClass('giftMessage')}
                />

                {/* Payment Options */}
                <div className="pt-1 space-y-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#684944]">
                    Booking / Payment Option
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('cod_request');
                        setDemoNotice(null);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        paymentMethod === 'cod_request'
                          ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                          : 'bg-white text-[#3A2320] border-[#3A2320]/15'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>DM / COD</span>
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">Book via @pyaarpatra</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('razorpay');
                        setDemoNotice(null);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        paymentMethod === 'razorpay'
                          ? 'bg-[#3A2320] text-[#FAF5EE] border-[#3A2320]'
                          : 'bg-white text-[#3A2320] border-[#3A2320]/15'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{hasLiveBackend ? 'Razorpay' : 'Razorpay (Demo)'}</span>
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        {hasLiveBackend ? 'UPI, Cards, Netbanking' : 'Requires live backend'}
                      </div>
                    </button>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="text-xs text-[#A62639] font-medium bg-[#A62639]/8 px-3.5 py-2.5 rounded-xl border border-[#A62639]/20"
                  >
                    {submitError}
                  </p>
                )}

                {demoNotice && (
                  <div
                    role="status"
                    className="text-xs text-[#3A2320] bg-[#E9DEC9]/80 px-3.5 py-3 rounded-xl border border-[#C59B5F]/50 space-y-1"
                  >
                    <p className="font-semibold flex items-center gap-1.5 text-[#8C1D2D]">
                      <Info className="w-4 h-4 shrink-0" />
                      <span>Static Preview Mode</span>
                    </p>
                    <p className="leading-snug text-[#5C3A35]">{demoNotice}</p>
                  </div>
                )}

                <div className="pt-2 pb-4 space-y-2">
                  <button
                    type="submit"
                    disabled={submitting || items.length === 0}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#A62639] hover:bg-[#8C1D2D] disabled:opacity-50 text-[#FAF5EE] text-sm font-semibold shadow-sm transition cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Processing...'
                        : paymentMethod === 'cod_request'
                          ? `Draft Order Request • ${formatINR(total)}`
                          : hasLiveBackend
                            ? `Pay ${formatINR(total)}`
                            : `Preview Razorpay (${formatINR(total)})`}
                    </span>
                  </button>

                  <p className="text-[11px] text-center text-[#684944]">
                    {hasLiveBackend
                      ? 'Server-verified Razorpay checkout enabled'
                      : 'Demo preview on GitHub Pages • Use DM / COD to book your order'}
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
