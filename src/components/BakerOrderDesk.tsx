import {
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Plane,
  Store,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ConfirmedOrder, OrderStatus, formatInr } from '../utils/orderMath';
import {
  BakerAvailability,
  REJECTION_REASONS,
  buildCustomerReplyMailtoUrl,
  buildCustomerReplyWhatsAppUrl,
} from '../utils/orderNotification';

export interface ChannelsSummary {
  emailConfigured: boolean;
  emailProvider?: 'smtp' | 'web3forms' | null;
  whatsappConfigured: boolean;
  whatsappProvider: string | null;
}

interface BakerOrderDeskProps {
  isOpen: boolean;
  onClose: () => void;
  bakerToken: string | null;
  onSetBakerToken: (token: string | null) => void;
  orders: ConfirmedOrder[];
  tokenFocusedOrder: ConfirmedOrder | null;
  decisionToken: string | null;
  initialSuggestedAction: 'accept' | 'reject' | null;
  availability: BakerAvailability;
  channels: ChannelsSummary | null;
  onUpdateAvailability: (next: BakerAvailability) => Promise<void>;
  onDecideOrder: (
    orderNumber: string,
    decision: Extract<OrderStatus, 'Accepted' | 'Rejected'>,
    reason?: string,
    tokenOverride?: string
  ) => Promise<{
    ok: boolean;
    error?: string;
    customerDispatch?: {
      whatsapp: { status: string; detail: string };
      email: { status: string; detail: string };
    };
  }>;
  onDeleteOrder: (orderNumber: string) => Promise<void>;
  onRefreshOrders: (token: string) => Promise<void>;
}

export function BakerOrderDesk({
  isOpen,
  onClose,
  bakerToken,
  onSetBakerToken,
  orders,
  tokenFocusedOrder,
  decisionToken,
  initialSuggestedAction,
  availability,
  channels,
  onUpdateAvailability,
  onDecideOrder,
  onDeleteOrder,
  onRefreshOrders,
}: BakerOrderDeskProps) {
  const [hasPasscodeConfigured, setHasPasscodeConfigured] = useState<boolean | null>(null);
  const [isStaticHost, setIsStaticHost] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [rejectingOrderNumber, setRejectingOrderNumber] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>(REJECTION_REASONS[0]);
  const [actionBusyOrder, setActionBusyOrder] = useState<string | null>(null);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});
  const [lastDispatchInfo, setLastDispatchInfo] = useState<
    Record<string, { whatsappDetail: string; emailDetail: string }>
  >({});
  const autoOpenedOrderRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      autoOpenedOrderRef.current = null;
      return;
    }
    if (
      initialSuggestedAction === 'reject' &&
      tokenFocusedOrder &&
      autoOpenedOrderRef.current !== tokenFocusedOrder.orderNumber
    ) {
      autoOpenedOrderRef.current = tokenFocusedOrder.orderNumber;
      setRejectingOrderNumber(tokenFocusedOrder.orderNumber);
      setRejectReason(REJECTION_REASONS[0]);
    } else if (!initialSuggestedAction) {
      setRejectingOrderNumber(null);
    }
  }, [isOpen, initialSuggestedAction, tokenFocusedOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    async function checkStatus() {
      try {
        const res = await fetch('/api/baker/status', {
          headers:
            bakerToken && bakerToken !== 'static-local'
              ? { Authorization: `Bearer ${bakerToken}` }
              : {},
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          if (!cancelled) {
            setIsStaticHost(true);
            setHasPasscodeConfigured(false);
            if (!bakerToken) {
              onSetBakerToken('static-local');
            }
          }
          return;
        }
        if (cancelled) return;
        const data = (await res.json()) as {
          hasPasscodeConfigured: boolean;
          authenticated: boolean;
        };
        if (cancelled) return;
        setIsStaticHost(false);
        setHasPasscodeConfigured(data.hasPasscodeConfigured);
        if (bakerToken && data.authenticated) {
          void onRefreshOrders(bakerToken);
        } else if (bakerToken && !data.authenticated) {
          onSetBakerToken(null);
        }
      } catch {
        if (!cancelled) {
          setIsStaticHost(true);
          setHasPasscodeConfigured(false);
          if (!bakerToken) {
            onSetBakerToken('static-local');
          }
        }
      }
    }
    void checkStatus();
    return () => {
      cancelled = true;
    };
  }, [isOpen, bakerToken, onRefreshOrders, onSetBakerToken]);

  if (!isOpen) return null;

  const displayedOrders: ConfirmedOrder[] = bakerToken
    ? tokenFocusedOrder &&
      !orders.some((o) => o.orderNumber === tokenFocusedOrder.orderNumber)
      ? [tokenFocusedOrder, ...orders]
      : orders
    : tokenFocusedOrder
    ? [tokenFocusedOrder]
    : [];

  const pendingCount = displayedOrders.filter(
    (o) => (o.status ?? 'Pending') === 'Pending'
  ).length;

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const endpoint = hasPasscodeConfigured ? '/api/baker/login' : '/api/baker/claim';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      onSetBakerToken(data.token);
      setHasPasscodeConfigured(true);
      await onRefreshOrders(data.token);
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDecisionClick = async (
    orderNumber: string,
    decision: Extract<OrderStatus, 'Accepted' | 'Rejected'>,
    reason?: string
  ): Promise<boolean> => {
    setActionBusyOrder(orderNumber);
    setActionErrors((prev) => {
      if (!prev[orderNumber]) return prev;
      const next = { ...prev };
      delete next[orderNumber];
      return next;
    });
    try {
      const result = await onDecideOrder(
        orderNumber,
        decision,
        reason,
        (!bakerToken || bakerToken === 'static-local') &&
          tokenFocusedOrder?.orderNumber === orderNumber &&
          decisionToken
          ? decisionToken
          : undefined
      );
      if (!result.ok) {
        setActionErrors((prev) => ({
          ...prev,
          [orderNumber]: result.error || 'Unable to update order status. Please try again.',
        }));
        return false;
      }
      if (result.customerDispatch) {
        setLastDispatchInfo((prev) => ({
          ...prev,
          [orderNumber]: {
            whatsappDetail: result.customerDispatch!.whatsapp.detail,
            emailDetail: result.customerDispatch!.email.detail,
          },
        }));
      }
      return true;
    } catch {
      setActionErrors((prev) => ({
        ...prev,
        [orderNumber]: 'Unable to reach server to save your decision. Please try again.',
      }));
      return false;
    } finally {
      setActionBusyOrder(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Baker Order Desk and Availability"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col border-l-4 border-[#FEB914] bg-[#EDEAE0] text-[#60150D]"
      >
        <div className="flex items-center justify-between border-b-2 border-[#B21236]/15 bg-[#EFEFE3] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-6 w-6 text-[#B21236]" aria-hidden="true" />
            <div>
              <h2 className="font-title text-xl font-black uppercase tracking-tight text-[#B21236]">
                Baker Order Desk
              </h2>
              <p className="text-xs font-bold text-[#60150D]/75">
                {bakerToken
                  ? `${pendingCount} pending · ${displayedOrders.length} total order${
                      displayedOrders.length === 1 ? '' : 's'
                    }`
                  : tokenFocusedOrder
                  ? `Direct Link · Order #${tokenFocusedOrder.orderNumber}`
                  : 'Owner sign-in required'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {bakerToken && !isStaticHost && (
              <button
                type="button"
                onClick={() => onSetBakerToken(null)}
                aria-label="Sign out of Baker Desk"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#B21236]/25 bg-white px-3 py-1 text-[11px] font-bold text-[#B21236] hover:bg-[#FEB914] hover:text-[#60150D]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close baker order desk"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-2 border-[#B21236]/25 bg-white text-[#B21236] hover:border-[#B21236] hover:bg-[#FEB914] hover:text-[#60150D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {isStaticHost && (
            <div className="rounded-2xl border-2 border-[#B21236]/15 bg-[#EFEFE3] p-4 text-xs">
              <p className="font-title text-[11px] font-black uppercase tracking-wider text-[#B21236]">
                Browser Order Desk Mode
              </p>
              <p className="mt-1 font-medium text-[#60150D]/80">
                Automatic new-order emails run via Web3Forms. Orders saved on this device and
                customer WhatsApp/Email replies work directly from your browser.
              </p>
            </div>
          )}

          {/* Channels Status Banner when signed in */}
          {bakerToken && !isStaticHost && channels && (
            <div className="rounded-2xl border-2 border-[#B21236]/15 bg-[#EFEFE3] p-4 text-xs">
              <p className="font-title text-[11px] font-black uppercase tracking-wider text-[#B21236]">
                Order Notification Channels
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-white px-3 py-2 font-semibold">
                  WhatsApp:{' '}
                  <span
                    className={
                      channels.whatsappConfigured ? 'text-emerald-700' : 'text-[#60150D]/80'
                    }
                  >
                    {channels.whatsappConfigured
                      ? `Active (${channels.whatsappProvider})`
                      : 'Direct WhatsApp Link Ready'}
                  </span>
                </div>
                <div className="rounded-lg bg-white px-3 py-2 font-semibold">
                  Email:{' '}
                  <span
                    className={channels.emailConfigured ? 'text-emerald-700' : 'text-[#60150D]/80'}
                  >
                    {channels.emailConfigured
                      ? `Active (${channels.emailProvider === 'web3forms' ? 'Web3Forms' : 'SMTP'})`
                      : 'Direct Email Link Ready'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Kitchen Availability / Out-of-Town Control (Authenticated Baker Only) */}
          {bakerToken && (
            <section
              aria-label="Kitchen Availability"
              className="rounded-2xl border-2 border-[#B21236]/20 bg-[#EFEFE3] p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-title text-xs font-extrabold uppercase tracking-[0.1em] text-[#F03812]">
                    Kitchen Status
                  </p>
                  <h3 className="font-title text-base font-black uppercase text-[#B21236]">
                    {availability.isOutOfTown
                      ? 'Out of Town / Paused'
                      : 'Open & Accepting Orders'}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateAvailability({ ...availability, isOutOfTown: false })
                    }
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 font-title text-xs font-extrabold uppercase transition-colors ${
                      !availability.isOutOfTown
                        ? 'border-[#1F7C7E] bg-[#1F7C7E] text-[#EFEFE3]'
                        : 'border-[#B21236]/20 bg-white text-[#60150D]'
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Available</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateAvailability({ ...availability, isOutOfTown: true })
                    }
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 font-title text-xs font-extrabold uppercase transition-colors ${
                      availability.isOutOfTown
                        ? 'border-[#B21236] bg-[#B21236] text-[#EFEFE3]'
                        : 'border-[#B21236]/20 bg-white text-[#60150D]'
                    }`}
                  >
                    <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Out of Town</span>
                  </button>
                </div>
              </div>

              {availability.isOutOfTown && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#B21236]/15 pt-4">
                  <div>
                    <label
                      htmlFor="baker-return-date"
                      className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                    >
                      Expected Return Date (Optional)
                    </label>
                    <input
                      id="baker-return-date"
                      type="text"
                      value={availability.returnDate}
                      onChange={(e) =>
                        void onUpdateAvailability({
                          ...availability,
                          returnDate: e.target.value,
                        })
                      }
                      placeholder="e.g., 24 Dec 2026"
                      className="mt-1 min-h-[38px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-1.5 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="baker-away-message"
                      className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                    >
                      Customer Notice Banner Message
                    </label>
                    <textarea
                      id="baker-away-message"
                      rows={2}
                      value={availability.awayMessage}
                      onChange={(e) =>
                        void onUpdateAvailability({
                          ...availability,
                          awayMessage: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-1.5 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </section>
          )}

          {/* First-run setup or Sign-In form when unauthenticated (shown above/below direct-token card) */}
          {!bakerToken && (
            <section
              aria-label="Baker Sign In"
              className="rounded-2xl border-2 border-[#B21236]/20 bg-[#EFEFE3] p-5 shadow-sm"
            >
              <div className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[#B21236]" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-base font-black uppercase text-[#B21236]">
                    {hasPasscodeConfigured === false
                      ? 'Set Your Baker Desk Passcode'
                      : 'Sign In to Manage All Orders & Out-of-Town Mode'}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#60150D]/80">
                    {hasPasscodeConfigured === false
                      ? 'Create a private passcode (at least 6 characters) to protect your customer orders and Out-of-Town status.'
                      : 'Enter your baker passcode to view all incoming orders and switch Out-of-Town mode.'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleAuthSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="password"
                  aria-label="Baker passcode"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={
                    hasPasscodeConfigured === false
                      ? 'Create passcode (min 6 chars)'
                      : 'Enter baker passcode'
                  }
                  className="min-h-[40px] flex-1 rounded-xl border-2 border-[#B21236]/20 bg-white px-3 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#B21236] px-5 py-2 font-title text-xs font-black uppercase text-[#EFEFE3] hover:bg-[#7C1820] disabled:opacity-60"
                >
                  {authLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>{hasPasscodeConfigured === false ? 'Save & Open' : 'Unlock Desk'}</span>
                </button>
              </form>

              {authError && (
                <p className="mt-2 text-xs font-bold text-[#B21236]">{authError}</p>
              )}
            </section>
          )}

          {/* Received Orders & Accept / Reject Actions */}
          {(bakerToken || tokenFocusedOrder) && (
            <section aria-label="Incoming Orders">
              <h3 className="font-title text-sm font-black uppercase tracking-[0.08em] text-[#B21236]">
                {bakerToken
                  ? `Order Requests (${displayedOrders.length})`
                  : `Order Action Required (#${tokenFocusedOrder?.orderNumber})`}
              </h3>

              {displayedOrders.length === 0 ? (
                <div className="mt-3 rounded-2xl border-2 border-[#B21236]/15 bg-[#EFEFE3] p-6 text-center">
                  <p className="font-title text-base font-black uppercase text-[#B21236]">
                    No orders recorded yet
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#60150D]/80">
                    Orders placed by customers appear here automatically and notify your WhatsApp
                    and Email.
                  </p>
                </div>
              ) : (
                <ul className="mt-3 space-y-4">
                  {displayedOrders.map((order) => {
                    const status: OrderStatus = order.status ?? 'Pending';
                    const isFocused = tokenFocusedOrder?.orderNumber === order.orderNumber;
                    const isRejectOpen = rejectingOrderNumber === order.orderNumber;
                    const isBusy = actionBusyOrder === order.orderNumber;
                    const actionError = actionErrors[order.orderNumber];
                    const dispatchNote = lastDispatchInfo[order.orderNumber];

                    return (
                      <li
                        key={order.orderNumber}
                        className={`rounded-2xl border-2 bg-[#EFEFE3] p-5 shadow-sm transition-colors ${
                          isFocused
                            ? 'border-[#FEB914] ring-2 ring-[#FEB914]'
                            : 'border-[#B21236]/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-title text-base font-black text-[#B21236]">
                                #{order.orderNumber}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-title text-[10px] font-black uppercase ${
                                  status === 'Accepted'
                                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                    : status === 'Rejected'
                                    ? 'bg-rose-100 text-[#B21236] border border-[#B21236]/30'
                                    : 'bg-[#FEB914]/35 text-[#60150D] border border-[#FEB914]'
                                }`}
                              >
                                {status}
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm font-extrabold text-[#60150D]">
                              {order.customer.customerName} · {order.customer.phone}
                            </p>
                            <p className="text-xs font-semibold text-[#60150D]/75">
                              Occasion: {order.customer.occasionDate} · {order.customer.fulfillment}
                              {order.customer.email ? ` · ${order.customer.email}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-cond text-xl font-black text-[#B21236] tabular-nums">
                              {formatInr(order.totalInr)}
                            </span>
                            {bakerToken && (
                              <button
                                type="button"
                                onClick={() => void onDeleteOrder(order.orderNumber)}
                                aria-label={`Delete order ${order.orderNumber}`}
                                className="rounded-full p-1.5 text-[#60150D]/55 hover:bg-white hover:text-[#B21236]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs font-medium text-[#60150D]">
                          {order.items.map((item) => (
                            <p key={item.key}>
                              • {item.name} ({item.weight}) × {item.quantity}
                              {item.inscription ? ` — "${item.inscription}"` : ''}
                            </p>
                          ))}
                          {order.customer.address && (
                            <p className="mt-1 font-semibold">Address: {order.customer.address}</p>
                          )}
                          {order.customer.notes && (
                            <p className="mt-1 font-semibold text-[#F03812]">
                              Notes: {order.customer.notes}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectingOrderNumber(null);
                              void handleDecisionClick(order.orderNumber, 'Accepted');
                            }}
                            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 font-title text-xs font-black uppercase transition-colors disabled:opacity-60 ${
                              status === 'Accepted'
                                ? 'bg-emerald-700 text-white'
                                : 'bg-[#1F7C7E] text-[#EFEFE3] hover:bg-[#175e60]'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{status === 'Accepted' ? 'Accepted' : 'Accept Order'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectingOrderNumber(isRejectOpen ? null : order.orderNumber);
                              setRejectReason(order.decisionReason || REJECTION_REASONS[0]);
                            }}
                            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 px-4 py-1.5 font-title text-xs font-black uppercase transition-colors disabled:opacity-60 ${
                              status === 'Rejected'
                                ? 'border-[#B21236] bg-[#B21236] text-[#EFEFE3]'
                                : 'border-[#B21236] bg-white text-[#B21236] hover:bg-[#B21236] hover:text-[#EFEFE3]'
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {status === 'Rejected' ? 'Rejected (Edit)' : 'Reject (Out of Town)'}
                            </span>
                          </button>
                        </div>

                        {actionError && (
                          <div
                            role="alert"
                            className="mt-3 rounded-xl border border-[#B21236]/30 bg-rose-50 px-3 py-2 text-xs font-bold text-[#B21236]"
                          >
                            {actionError}
                          </div>
                        )}

                        {isRejectOpen && (
                          <div className="mt-3 space-y-2.5 rounded-xl border-2 border-[#B21236]/25 bg-white p-3.5">
                            <p className="font-title text-[11px] font-black uppercase text-[#B21236]">
                              Select Rejection Reason
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {REJECTION_REASONS.map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setRejectReason(preset)}
                                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                    rejectReason === preset
                                      ? 'border-[#B21236] bg-[#B21236] text-white'
                                      : 'border-[#B21236]/25 bg-[#EFEFE3] text-[#60150D]'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              aria-label={`Rejection reason for order ${order.orderNumber}`}
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Write custom reason (e.g., Out of town till Sunday)"
                              className="min-h-[36px] w-full rounded-lg border border-[#B21236]/25 px-3 py-1.5 text-xs font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setRejectingOrderNumber(null)}
                                className="rounded-full px-3 py-1 text-xs font-bold text-[#60150D]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  const ok = await handleDecisionClick(
                                    order.orderNumber,
                                    'Rejected',
                                    rejectReason
                                  );
                                  if (ok) {
                                    setRejectingOrderNumber(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#B21236] px-4 py-1.5 font-title text-xs font-black uppercase text-white hover:bg-[#7C1820] disabled:opacity-60"
                              >
                                {isBusy && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                )}
                                <span>Confirm Reject</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {status !== 'Pending' && (
                          <div className="mt-3 rounded-xl border border-[#B21236]/15 bg-white p-3">
                            <p className="text-[11px] font-bold text-[#60150D]">
                              {status === 'Accepted'
                                ? 'Customer decision update:'
                                : `Declined (${order.decisionReason || 'Out of town'}) — customer update:`}
                            </p>
                            {dispatchNote && (
                              <div className="mt-1.5 space-y-0.5 text-[11px] font-medium text-[#60150D]/80">
                                <p>WhatsApp: {dispatchNote.whatsappDetail}</p>
                                <p>Email: {dispatchNote.emailDetail}</p>
                              </div>
                            )}
                            <div className="mt-2 flex flex-wrap gap-2">
                              {order.customer.phone && (
                                <a
                                  href={buildCustomerReplyWhatsAppUrl(
                                    order,
                                    status,
                                    order.decisionReason
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#1F7C7E] px-3 py-1 font-title text-[11px] font-black uppercase text-[#EFEFE3] hover:bg-[#175e60]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>WhatsApp {order.customer.customerName}</span>
                                </a>
                              )}
                              {order.customer.email && (
                                <a
                                  href={buildCustomerReplyMailtoUrl(
                                    order,
                                    status,
                                    order.decisionReason
                                  )}
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#B21236] px-3 py-1 font-title text-[11px] font-black uppercase text-[#EFEFE3] hover:bg-[#7C1820]"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Email {order.customer.customerName}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
