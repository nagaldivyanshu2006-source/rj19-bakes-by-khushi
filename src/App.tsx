import { useCallback, useEffect, useState } from 'react';
import { BakerOrderDesk, ChannelsSummary } from './components/BakerOrderDesk';
import { CustomBakeryCursor } from './components/CustomBakeryCursor';
import { CustomerReviewsSection } from './components/CustomerReviewsSection';
import { DefinitionAndCraft } from './components/DefinitionAndCraft';
import { FlavorWallSection } from './components/FlavorWallSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderBagDrawer, OrderDispatchReport } from './components/OrderBagDrawer';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { TopasCurtain } from './components/TopasCurtain';
import { ValuesAndSchedule } from './components/ValuesAndSchedule';
import { BAKERY_PRODUCTS, BakeryProduct, WeightOption } from './data/products';
import {
  BagItem,
  ConfirmedOrder,
  OrderCustomerDetails,
  OrderStatus,
  addItemToBag,
  buildLocalConfirmedOrder,
  updateBagItemQuantity,
} from './utils/orderMath';
import {
  BakerAvailability,
  DEFAULT_BAKER_AVAILABILITY,
  decodeOrderDecisionPayload,
  resolveClientSiteBaseUrl,
  submitDecisionViaWeb3Forms,
  submitOrderViaWeb3Forms,
} from './utils/orderNotification';

const BAG_STORAGE_KEY = 'rj19_bakes_bag_v1';
const LOCAL_ORDERS_STORAGE_KEY = 'rj19_bakes_local_orders_v1';
const LOCAL_AVAILABILITY_STORAGE_KEY = 'rj19_bakes_local_availability_v1';

function readLocalOrders(): ConfirmedOrder[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ConfirmedOrder[]) : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: ConfirmedOrder[]): void {
  try {
    localStorage.setItem(LOCAL_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [dispatchReport, setDispatchReport] = useState<OrderDispatchReport | null>(null);
  const [ordersHistory, setOrdersHistory] = useState<ConfirmedOrder[]>(() => readLocalOrders());
  const [bakerToken, setBakerToken] = useState<string | null>(null);
  const [channels, setChannels] = useState<ChannelsSummary | null>(null);
  const [bakerAvailability, setBakerAvailability] = useState<BakerAvailability>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_AVAILABILITY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BakerAvailability) : DEFAULT_BAKER_AVAILABILITY;
    } catch {
      return DEFAULT_BAKER_AVAILABILITY;
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<BakeryProduct | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isBakerDeskOpen, setIsBakerDeskOpen] = useState(false);
  const [tokenFocusedOrder, setTokenFocusedOrder] = useState<ConfirmedOrder | null>(null);
  const [decisionToken, setDecisionToken] = useState<string | null>(null);
  const [initialSuggestedAction, setInitialSuggestedAction] = useState<'accept' | 'reject' | null>(
    null
  );
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialState() {
      try {
        const res = await fetch('/api/availability');
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json') && !cancelled) {
          const data = (await res.json()) as { availability?: BakerAvailability };
          if (data.availability) {
            setBakerAvailability(data.availability);
          }
        }
      } catch {
        // Fallback to localStorage availability when hosted statically (e.g., GitHub Pages)
      }

      const params = new URLSearchParams(window.location.search);
      const decisionParam = params.get('orderDecision');
      const orderNumberParam = params.get('orderNumber');
      const tokenParam = params.get('token');
      const orderDataParam = params.get('orderData');
      const bakerParam = params.get('baker');

      const suggested =
        decisionParam === 'accept' || decisionParam === 'reject' ? decisionParam : null;
      let loadedFromServer = false;

      if (orderNumberParam && tokenParam) {
        try {
          const previewQuery = new URLSearchParams({
            orderNumber: orderNumberParam,
            token: tokenParam,
          });
          if (orderDataParam) {
            previewQuery.set('orderData', orderDataParam);
          }
          const previewRes = await fetch(`/api/orders/token-preview?${previewQuery.toString()}`);
          if (previewRes.ok && !cancelled) {
            const previewData = (await previewRes.json()) as {
              order?: ConfirmedOrder;
              availability?: BakerAvailability;
              channels?: ChannelsSummary;
            };
            if (previewData.order) {
              loadedFromServer = true;
              setTokenFocusedOrder(previewData.order);
              setDecisionToken(tokenParam);
              setInitialSuggestedAction(suggested);
              if (previewData.availability) setBakerAvailability(previewData.availability);
              if (previewData.channels) setChannels(previewData.channels);
              setIsBakerDeskOpen(true);
            }
          }
        } catch {
          // Fall back to embedded orderData or local history below
        }
      }

      if (!loadedFromServer && !cancelled) {
        const decodedOrder = orderDataParam ? decodeOrderDecisionPayload(orderDataParam) : null;
        const localMatch = orderNumberParam
          ? readLocalOrders().find((o) => o.orderNumber === orderNumberParam) ?? null
          : null;
        const fallbackOrder = localMatch ?? decodedOrder;

        if (fallbackOrder) {
          setTokenFocusedOrder(fallbackOrder);
          if (tokenParam) setDecisionToken(tokenParam);
          setInitialSuggestedAction(suggested);
          setIsBakerDeskOpen(true);
        } else if (bakerParam === '1' || suggested || orderNumberParam) {
          setIsBakerDeskOpen(true);
        }
      }

      if (orderNumberParam || tokenParam || orderDataParam || decisionParam || bakerParam) {
        const cleanUrl = `${window.location.pathname}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
      }
    }

    void loadInitialState();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage errors
    }
  }, [bag]);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleRefreshOrders = useCallback(async (token: string) => {
    if (token === 'static-local') {
      setOrdersHistory(readLocalOrders());
      return;
    }
    try {
      const res = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setBakerToken(null);
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return;
      const data = (await res.json()) as {
        orders?: ConfirmedOrder[];
        channels?: ChannelsSummary;
      };
      if (Array.isArray(data.orders)) {
        setOrdersHistory(data.orders);
      }
      if (data.channels) {
        setChannels(data.channels);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const handleAddToBag = (
    product: BakeryProduct,
    weight: WeightOption,
    inscription: string,
    quantity: number
  ) => {
    setConfirmedOrder(null);
    setDispatchReport(null);
    setBag((prev) => addItemToBag(prev, product, weight, inscription, quantity));
    setIsBagOpen(true);
  };

  const handleQuickAdd = (product: BakeryProduct) => {
    setConfirmedOrder(null);
    setDispatchReport(null);
    setBag((prev) => addItemToBag(prev, product, product.defaultWeight, '', 1));
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1600);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBag((prev) => updateBagItemQuantity(prev, key, delta));
  };

  const handleRemoveItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSelectCakeById = (productId: string) => {
    const found = BAKERY_PRODUCTS.find((p) => p.id === productId);
    if (found) setSelectedProduct(found);
  };

  const handleSubmitOrder = async (
    items: BagItem[],
    customer: OrderCustomerDetails
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
    const siteBaseUrl = resolveClientSiteBaseUrl();

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, customer }),
      });
      const contentType = res.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          order?: ConfirmedOrder;
          dispatch?: OrderDispatchReport;
          channelsConfigured?: ChannelsSummary;
          error?: string;
        };
        if (!res.ok || !data.order) {
          return { ok: false, error: data.error || 'Could not submit order. Please try again.' };
        }

        let finalDispatch: OrderDispatchReport | null = data.dispatch ?? null;
        if (web3FormsKey && finalDispatch?.email.status !== 'sent') {
          const clientRes = await submitOrderViaWeb3Forms(
            data.order,
            web3FormsKey,
            siteBaseUrl
          );
          if (finalDispatch) {
            finalDispatch = {
              ...finalDispatch,
              email: {
                status: clientRes.ok ? 'sent' : 'failed',
                provider: 'web3forms',
                detail: clientRes.detail,
              },
            };
          }
        }

        setConfirmedOrder(data.order);
        setDispatchReport(finalDispatch);
        if (data.channelsConfigured) setChannels(data.channelsConfigured);
        setOrdersHistory((prev) => {
          const next = [
            data.order!,
            ...prev.filter((o) => o.orderNumber !== data.order!.orderNumber),
          ];
          writeLocalOrders(next);
          return next;
        });
        setBag([]);
        return { ok: true };
      }
    } catch {
      // Fall through to client-side Web3Forms confirmation for static hosting
    }

    const localOrder = buildLocalConfirmedOrder(items, customer);
    const emailResult = web3FormsKey
      ? await submitOrderViaWeb3Forms(localOrder, web3FormsKey, siteBaseUrl)
      : { ok: false, detail: 'Web3Forms key not configured' };

    setOrdersHistory((prev) => {
      const next = [localOrder, ...prev.filter((o) => o.orderNumber !== localOrder.orderNumber)];
      writeLocalOrders(next);
      return next;
    });

    setConfirmedOrder(localOrder);
    setDispatchReport({
      whatsapp: {
        status: 'not_configured',
        detail: 'Saved for Baker Desk.',
      },
      email: {
        status: emailResult.ok ? 'sent' : web3FormsKey ? 'failed' : 'not_configured',
        provider: web3FormsKey ? 'web3forms' : undefined,
        detail: emailResult.detail,
      },
    });
    setBag([]);
    return { ok: true };
  };

  const handleUpdateAvailability = async (next: BakerAvailability) => {
    setBakerAvailability(next);
    try {
      localStorage.setItem(LOCAL_AVAILABILITY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    if (!bakerToken || bakerToken === 'static-local') return;
    try {
      const res = await fetch('/api/availability', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bakerToken}`,
        },
        body: JSON.stringify(next),
      });
      if (res.status === 401) {
        setBakerToken(null);
      }
    } catch {
      // Ignore transient network errors
    }
  };

  const handleDecideOrder = async (
    orderNumber: string,
    decision: Extract<OrderStatus, 'Accepted' | 'Rejected'>,
    reason?: string,
    tokenOverride?: string
  ) => {
    const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
    const siteBaseUrl = resolveClientSiteBaseUrl();
    const isStaticMode = bakerToken === 'static-local';
    const baseOrder =
      ordersHistory.find((o) => o.orderNumber === orderNumber) ||
      (tokenFocusedOrder?.orderNumber === orderNumber ? tokenFocusedOrder : null) ||
      (confirmedOrder?.orderNumber === orderNumber ? confirmedOrder : null);
    const hasServerCredentials = Boolean(
      (bakerToken && bakerToken !== 'static-local') || tokenOverride
    );

    if (!isStaticMode && (hasServerCredentials || !baseOrder)) {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (bakerToken && bakerToken !== 'static-local') {
          headers.Authorization = `Bearer ${bakerToken}`;
        }
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/decision`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            decision,
            reason,
            ...(tokenOverride ? { token: tokenOverride } : {}),
            ...(baseOrder ? { orderSnapshot: baseOrder } : {}),
          }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as {
            order?: ConfirmedOrder;
            error?: string;
            customerDispatch?: {
              whatsapp: { status: string; detail: string };
              email: { status: string; detail: string };
            };
          };
          if (!res.ok || !data.order) {
            return { ok: false, error: data.error || 'Unable to update order status.' };
          }

          const updated = data.order;
          setOrdersHistory((prev) => {
            const exists = prev.some((order) => order.orderNumber === orderNumber);
            const next = exists
              ? prev.map((order) => (order.orderNumber === orderNumber ? updated : order))
              : [updated, ...prev];
            writeLocalOrders(next);
            return next;
          });
          setTokenFocusedOrder((prev) =>
            prev && prev.orderNumber === orderNumber ? updated : prev
          );
          setConfirmedOrder((prev) =>
            prev && prev.orderNumber === orderNumber ? updated : prev
          );

          return { ok: true, customerDispatch: data.customerDispatch };
        }
      } catch {
        // Fall through to local browser state update when backend is unavailable
      }
    }

    if (!baseOrder) {
      return { ok: false, error: 'Order not found in local history.' };
    }

    const decidedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const updatedLocal: ConfirmedOrder = {
      ...baseOrder,
      status: decision,
      decisionReason:
        decision === 'Rejected'
          ? reason?.trim() || 'Out of town on the requested occasion date'
          : undefined,
      decidedAt,
    };

    setOrdersHistory((prev) => {
      const exists = prev.some((o) => o.orderNumber === orderNumber);
      const next = exists
        ? prev.map((o) => (o.orderNumber === orderNumber ? updatedLocal : o))
        : [updatedLocal, ...prev];
      writeLocalOrders(next);
      return next;
    });
    setTokenFocusedOrder((prev) =>
      prev && prev.orderNumber === orderNumber ? updatedLocal : prev
    );
    setConfirmedOrder((prev) =>
      prev && prev.orderNumber === orderNumber ? updatedLocal : prev
    );

    const ownerRecordRes = web3FormsKey
      ? await submitDecisionViaWeb3Forms(updatedLocal, decision, web3FormsKey, reason, siteBaseUrl)
      : { ok: false, detail: 'Web3Forms key not configured.' };

    return {
      ok: true,
      customerDispatch: {
        whatsapp: {
          status: 'skipped',
          detail: 'Click WhatsApp Customer below to send the decision message.',
        },
        email: {
          status: ownerRecordRes.ok ? 'sent' : 'skipped',
          detail: ownerRecordRes.ok
            ? `${ownerRecordRes.detail} Click Email Customer below to message customer directly.`
            : ownerRecordRes.detail,
        },
      },
    };
  };

  const handleDeleteOrder = async (orderNumber: string) => {
    if (!bakerToken) return;
    if (bakerToken === 'static-local') {
      setOrdersHistory((prev) => {
        const next = prev.filter((order) => order.orderNumber !== orderNumber);
        writeLocalOrders(next);
        return next;
      });
      setTokenFocusedOrder((prev) =>
        prev && prev.orderNumber === orderNumber ? null : prev
      );
      return;
    }
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${bakerToken}` },
      });
      if (res.ok) {
        setOrdersHistory((prev) => prev.filter((order) => order.orderNumber !== orderNumber));
        setTokenFocusedOrder((prev) =>
          prev && prev.orderNumber === orderNumber ? null : prev
        );
      }
    } catch {
      // Ignore transient network errors
    }
  };

  const pendingOrdersCount = ordersHistory.filter(
    (o) => (o.status ?? 'Pending') === 'Pending'
  ).length;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#EDEAE0] text-[#60150D]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/documentation/javascript/error-messages#over-query-limit-error"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {bakerAvailability.isOutOfTown && (
        <div
          role="status"
          className="border-b-2 border-[#B21236]/25 bg-[#FEB914] px-4 py-2 text-center text-xs font-extrabold text-[#60150D] sm:text-sm"
        >
          <span>
            Out of Town Notice
            {bakerAvailability.returnDate ? ` (Back ${bakerAvailability.returnDate})` : ''}:{' '}
          </span>
          <span className="font-semibold">{bakerAvailability.awayMessage}</span>
        </div>
      )}
      <CustomBakeryCursor />
      <TopasCurtain />

      <Header bagCount={bagCount} onOpenBag={() => setIsBagOpen(true)} />

      <main className="flex-1">
        <HeroSection
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onOrderSignature={() => setSelectedProduct(BAKERY_PRODUCTS[1])}
        />

        <DefinitionAndCraft onSelectCakeById={handleSelectCakeById} />

        <ProductCatalog
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onQuickAdd={handleQuickAdd}
          recentlyAddedId={recentlyAddedId}
        />

        <FlavorWallSection
          products={BAKERY_PRODUCTS}
          onSelectProduct={(product) => setSelectedProduct(product)}
        />

        <CustomerReviewsSection />

        <ValuesAndSchedule onOpenBag={() => setIsBagOpen(true)} />
      </main>

      <Footer
        onOpenBag={() => setIsBagOpen(true)}
        onOpenBakerDesk={() => {
          setTokenFocusedOrder(null);
          setDecisionToken(null);
          setInitialSuggestedAction(null);
          setIsBakerDeskOpen(true);
        }}
        pendingOrdersCount={pendingOrdersCount}
        isOutOfTown={bakerAvailability.isOutOfTown}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <OrderBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        bag={bag}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        confirmedOrder={confirmedOrder}
        dispatchReport={dispatchReport}
        onSubmitOrder={handleSubmitOrder}
        onResetConfirmedOrder={() => {
          setConfirmedOrder(null);
          setDispatchReport(null);
        }}
        bakerAvailability={bakerAvailability}
        onOpenBakerDesk={() => {
          setTokenFocusedOrder(null);
          setDecisionToken(null);
          setInitialSuggestedAction(null);
          setIsBakerDeskOpen(true);
        }}
      />

      <BakerOrderDesk
        isOpen={isBakerDeskOpen}
        onClose={() => setIsBakerDeskOpen(false)}
        bakerToken={bakerToken}
        onSetBakerToken={setBakerToken}
        orders={ordersHistory}
        tokenFocusedOrder={tokenFocusedOrder}
        decisionToken={decisionToken}
        initialSuggestedAction={initialSuggestedAction}
        availability={bakerAvailability}
        channels={channels}
        onUpdateAvailability={handleUpdateAvailability}
        onDecideOrder={handleDecideOrder}
        onDeleteOrder={handleDeleteOrder}
        onRefreshOrders={handleRefreshOrders}
      />
    </div>
  );
}
