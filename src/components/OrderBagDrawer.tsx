import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Minus,
  Plus,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS_INFO } from '../data/businessInfo';
import {
  BagItem,
  ConfirmedOrder,
  OrderCustomerDetails,
  calculateBagTotals,
  formatInr,
  validateOrderCustomer,
} from '../utils/orderMath';
import {
  BakerAvailability,
  buildOwnerMailtoUrl,
  buildOrderSummaryText,
  resolveClientSiteBaseUrl,
} from '../utils/orderNotification';

export interface OrderDispatchReport {
  whatsapp: {
    status: 'sent' | 'not_configured' | 'failed' | 'skipped';
    provider?: string;
    detail: string;
  };
  email: {
    status: 'sent' | 'not_configured' | 'failed' | 'skipped';
    provider?: string;
    detail: string;
  };
}

interface OrderBagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bag: BagItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  confirmedOrder: ConfirmedOrder | null;
  dispatchReport: OrderDispatchReport | null;
  onSubmitOrder: (
    items: BagItem[],
    customer: OrderCustomerDetails
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  onResetConfirmedOrder: () => void;
  bakerAvailability: BakerAvailability;
  onOpenBakerDesk: () => void;
}

const INITIAL_CUSTOMER: OrderCustomerDetails = {
  customerName: '',
  phone: '',
  email: '',
  occasionDate: '',
  fulfillment: 'Home Pickup',
  address: '',
  notes: '',
};

export function OrderBagDrawer({
  isOpen,
  onClose,
  bag,
  onUpdateQuantity,
  onRemoveItem,
  confirmedOrder,
  dispatchReport,
  onSubmitOrder,
  onResetConfirmedOrder,
  bakerAvailability,
  onOpenBakerDesk,
}: OrderBagDrawerProps) {
  const [customer, setCustomer] = useState<OrderCustomerDetails>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderCustomerDetails, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedOrderText, setCopiedOrderText] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totals = calculateBagTotals(bag, customer.fulfillment);
  const siteBaseUrl = resolveClientSiteBaseUrl();

  const handleCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateOrderCustomer(customer);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const result = await onSubmitOrder(bag, {
        ...customer,
        email: customer.email?.trim() || '',
      });
      if (result.ok) {
        setCustomer(INITIAL_CUSTOMER);
      } else {
        setSubmitError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyOrder = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText(confirmedOrder, siteBaseUrl));
      setCopiedOrderText(true);
      window.setTimeout(() => setCopiedOrderText(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const status = confirmedOrder?.status ?? 'Pending';
  const waAutoSent = dispatchReport?.whatsapp.status === 'sent';
  const emailAutoSent = dispatchReport?.email.status === 'sent';
  const emailFailed = dispatchReport?.email.status === 'failed';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Order Bag and Custom Request"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l-4 border-[#FEB914] bg-[#EDEAE0] text-[#60150D]"
      >
        <div className="flex items-center justify-between border-b-2 border-[#B21236]/15 bg-[#EFEFE3] px-6 py-4">
          <div>
            <h2 className="font-title text-xl font-black uppercase tracking-tight text-[#B21236]">
              {confirmedOrder ? 'Order Placed Successfully!' : 'Your Order Bag'}
            </h2>
            <p className="text-xs font-bold text-[#60150D]/75">
              {confirmedOrder
                ? `Reference #${confirmedOrder.orderNumber}`
                : `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'} selected`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order bag"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-2 border-[#B21236]/25 bg-white text-[#B21236] hover:border-[#B21236] hover:bg-[#FEB914] hover:text-[#60150D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {bakerAvailability.isOutOfTown && (
            <div className="mb-4 rounded-2xl border-2 border-[#F03812]/40 bg-[#FEB914]/25 p-4 text-[#60150D]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B21236]" aria-hidden="true" />
                <div>
                  <p className="font-title text-xs font-black uppercase tracking-wide text-[#B21236]">
                    Out of Town Notice
                    {bakerAvailability.returnDate ? ` · Back ${bakerAvailability.returnDate}` : ''}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-snug text-[#60150D]">
                    {bakerAvailability.awayMessage}
                  </p>
                </div>
              </div>
            </div>
          )}

          {confirmedOrder ? (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[#B21236]/25 bg-[#EFEFE3] p-6 shadow-sm">
                <div className="flex items-start gap-3">
                  {status === 'Rejected' ? (
                    <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#B21236]" aria-hidden="true" />
                  ) : (
                    <CheckCircle2
                      className={`mt-0.5 h-6 w-6 shrink-0 ${
                        status === 'Accepted' ? 'text-emerald-700' : 'text-[#B21236]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-title text-lg font-black uppercase text-[#B21236]">
                      Thank you, {confirmedOrder.customer.customerName}!
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#60150D]">
                      Order{' '}
                      <span className="font-extrabold text-[#B21236]">
                        #{confirmedOrder.orderNumber}
                      </span>{' '}
                      for{' '}
                      <span className="font-extrabold text-[#B21236]">
                        {confirmedOrder.customer.occasionDate}
                      </span>{' '}
                      ({confirmedOrder.customer.fulfillment}).
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 font-title text-[11px] font-black uppercase tracking-wide ${
                      status === 'Accepted'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : status === 'Rejected'
                        ? 'bg-rose-100 text-[#B21236] border border-[#B21236]/30'
                        : 'bg-[#FEB914]/35 text-[#60150D] border border-[#FEB914]'
                    }`}
                  >
                    Status:{' '}
                    {status === 'Accepted'
                      ? 'Accepted by Khushi'
                      : status === 'Rejected'
                      ? 'Declined by Khushi'
                      : 'Pending Baker Confirmation'}
                  </span>
                  {confirmedOrder.decisionReason && (
                    <p className="w-full text-xs font-bold text-[#B21236]">
                      Note from Khushi: {confirmedOrder.decisionReason}
                    </p>
                  )}
                </div>

                {/* Clean Customer Confirmation Notice */}
                <div className="mt-5 rounded-xl border-2 border-[#B21236]/20 bg-white p-4">
                  <p className="font-title text-xs font-black uppercase tracking-[0.06em] text-[#B21236]">
                    Order Submitted to Khushi
                  </p>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#60150D]">
                    Your order details have been recorded for{' '}
                    <span className="font-bold">{BUSINESS_INFO.brandName}</span> (
                    {BUSINESS_INFO.email} · {BUSINESS_INFO.phone}). Khushi will confirm baking
                    availability shortly.
                  </p>

                  {(emailAutoSent || emailFailed || waAutoSent) && (
                    <div className="mt-3 space-y-2 text-xs">
                      {emailAutoSent && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold">Email Notification</span>
                            <span className="font-semibold">Sent Automatically</span>
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-emerald-800/90">
                            Delivered to {BUSINESS_INFO.email} (also check Spam / Promotions if not in
                            Primary).
                          </p>
                        </div>
                      )}
                      {emailFailed && dispatchReport && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[#60150D]">
                          <div className="flex items-center justify-between gap-2 text-[#B21236]">
                            <span className="font-bold">Automatic Email Alert Failed</span>
                            <a
                              href={buildOwnerMailtoUrl(
                                confirmedOrder,
                                BUSINESS_INFO.email,
                                siteBaseUrl
                              )}
                              className="font-extrabold underline underline-offset-2 hover:text-[#7C1820]"
                            >
                              Send via Email App →
                            </a>
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-[#60150D]/80">
                            {dispatchReport.email.detail}
                          </p>
                        </div>
                      )}
                      {waAutoSent && (
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">
                          <span className="font-bold">WhatsApp Notification</span>
                          <span className="font-semibold">Sent Automatically</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleCopyOrder}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#60150D] hover:text-[#B21236]"
                    >
                      {copiedOrderText ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Order message copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy order summary</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBakerDesk();
                      }}
                      className="text-xs font-extrabold uppercase tracking-wide text-[#B21236] underline underline-offset-4 hover:text-[#F03812]"
                    >
                      Baker Order Desk →
                    </button>
                  </div>
                </div>

                <div className="mt-5 border-t-2 border-[#B21236]/15 pt-4">
                  <p className="font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#F03812]">
                    Itemized Summary
                  </p>
                  <ul className="mt-3 divide-y divide-[#B21236]/10">
                    {confirmedOrder.items.map((item) => (
                      <li key={item.key} className="flex justify-between gap-3 py-2.5 text-sm">
                        <div>
                          <p className="font-bold text-[#60150D]">
                            {item.name} × {item.quantity}
                          </p>
                          <p className="text-xs font-medium text-[#60150D]/75">
                            {item.weight}
                            {item.inscription ? ` · "${item.inscription}"` : ''}
                          </p>
                        </div>
                        <span className="font-bold text-[#B21236] tabular-nums">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-1.5 border-t-2 border-[#B21236]/15 pt-3 text-sm">
                    <div className="flex justify-between font-medium text-[#60150D]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatInr(confirmedOrder.subtotalInr)}</span>
                    </div>
                    <div className="flex justify-between font-medium text-[#60150D]">
                      <span>Delivery Fee</span>
                      <span className="tabular-nums">
                        {confirmedOrder.deliveryFeeInr === 0
                          ? 'Free'
                          : formatInr(confirmedOrder.deliveryFeeInr)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 font-title text-base font-black text-[#B21236]">
                      <span>Total Payable on Confirmation</span>
                      <span className="tabular-nums">{formatInr(confirmedOrder.totalInr)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onResetConfirmedOrder}
                  className="mt-6 min-h-[44px] w-full rounded-full border-2 border-[#B21236]/25 bg-white px-5 py-2.5 font-title text-xs font-black uppercase tracking-[0.06em] text-[#B21236] hover:border-[#B21236] hover:bg-[#FEB914] hover:text-[#60150D]"
                >
                  Place Another Order
                </button>
              </div>
            </div>
          ) : bag.length === 0 ? (
            <div className="rounded-2xl border-2 border-[#B21236]/20 bg-[#EFEFE3] p-8 text-center">
              <p className="font-title text-xl font-black uppercase text-[#B21236]">
                Your order bag is empty
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#60150D]">
                Browse Khushi’s 100% Pure Veg &amp; Eggless signature cakes, Bento boxes, and fresh
                artisan cookies to build your celebration order.
              </p>
              <a
                href="#menu"
                onClick={onClose}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-[#B21236] px-6 py-2 font-title text-xs font-extrabold uppercase tracking-[0.06em] text-[#EFEFE3] hover:bg-[#7C1820]"
              >
                Browse Cake Menu
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#B21236]/15 rounded-2xl border-2 border-[#B21236]/15 bg-[#EFEFE3] px-4">
                {bag.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#B21236]/15 bg-white shadow-sm">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-title text-sm font-extrabold text-[#60150D]">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="p-1 text-[#60150D]/60 hover:text-[#B21236]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#60150D]/75">
                        {item.weight}
                      </p>
                      {item.inscription && (
                        <p className="mt-0.5 truncate text-xs font-bold text-[#F03812]">
                          Note: “{item.inscription}”
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border-2 border-[#B21236]/20 bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#B21236]"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-extrabold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-[#B21236]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-cond text-xl font-extrabold text-[#B21236] tabular-nums">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                noValidate
                className="space-y-4 rounded-2xl border-2 border-[#B21236]/15 bg-[#EFEFE3] p-5"
              >
                <h3 className="font-title text-base font-black uppercase text-[#B21236]">
                  Celebration &amp; Contact Details
                </h3>

                {submitError && (
                  <p className="rounded-xl border border-[#B21236]/30 bg-rose-50 px-3 py-2 text-xs font-bold text-[#B21236]">
                    {submitError}
                  </p>
                )}

                <div>
                  <span className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]">
                    Fulfillment Option
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['Home Pickup', 'Local Delivery'] as const).map((option) => {
                      const active = customer.fulfillment === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setCustomer((prev) => ({ ...prev, fulfillment: option }))
                          }
                          className={`min-h-[40px] rounded-full border-2 px-3 py-2 font-title text-xs font-extrabold uppercase transition-colors ${
                            active
                              ? 'border-[#B21236] bg-[#B21236] text-[#EFEFE3]'
                              : 'border-[#B21236]/20 bg-white text-[#60150D] hover:border-[#B21236]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-[#60150D]/75">
                    {customer.fulfillment === 'Home Pickup'
                      ? `Pickup address: ${BUSINESS_INFO.fullAddress}`
                      : 'Free local delivery on orders ₹1,200 and above (₹80 below ₹1,200).'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="order-name"
                    className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                  >
                    Full Name
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    value={customer.customerName}
                    onChange={(e) =>
                      setCustomer((prev) => ({ ...prev, customerName: e.target.value }))
                    }
                    placeholder="e.g., Rohan Verma"
                    className="mt-1 min-h-[40px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs font-bold text-[#B21236]">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                    >
                      Phone Number
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => setCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="10-digit mobile"
                      className="mt-1 min-h-[40px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs font-bold text-[#B21236]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-date"
                      className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                    >
                      Occasion Date
                    </label>
                    <input
                      id="order-date"
                      type="date"
                      value={customer.occasionDate}
                      onChange={(e) =>
                        setCustomer((prev) => ({ ...prev, occasionDate: e.target.value }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    />
                    {errors.occasionDate && (
                      <p className="mt-1 text-xs font-bold text-[#B21236]">
                        {errors.occasionDate}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-email"
                    className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                  >
                    Email Address (Optional — for auto confirmation updates)
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    value={customer.email ?? ''}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="e.g., rohan@example.com"
                    className="mt-1 min-h-[40px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-bold text-[#B21236]">{errors.email}</p>
                  )}
                </div>

                {customer.fulfillment === 'Local Delivery' && (
                  <div>
                    <label
                      htmlFor="order-address"
                      className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                    >
                      Delivery Address
                    </label>
                    <textarea
                      id="order-address"
                      rows={2}
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer((prev) => ({ ...prev, address: e.target.value }))
                      }
                      placeholder="House no., street, landmark"
                      className="mt-1 w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs font-bold text-[#B21236]">{errors.address}</p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                  >
                    Special Requests (Optional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    value={customer.notes}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Allergies, preferred pickup time, candle request..."
                    className="mt-1 min-h-[40px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {!confirmedOrder && bag.length > 0 && (
          <div className="border-t-2 border-[#B21236]/15 bg-[#EFEFE3] px-6 py-4">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between font-medium text-[#60150D]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(totals.subtotalInr)}</span>
              </div>
              <div className="flex justify-between font-medium text-[#60150D]">
                <span>{customer.fulfillment}</span>
                <span className="tabular-nums">
                  {totals.deliveryFeeInr === 0 ? 'Free' : formatInr(totals.deliveryFeeInr)}
                </span>
              </div>
              <div className="flex justify-between pt-1 font-title text-base font-black text-[#B21236]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatInr(totals.totalInr)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#B21236] px-6 py-2.5 font-title text-xs font-black uppercase tracking-[0.06em] text-[#EFEFE3] transition-colors duration-150 hover:bg-[#7C1820] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>
                {isSubmitting
                  ? 'Placing Order...'
                  : `Place Order · ${formatInr(totals.totalInr)}`}
              </span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
