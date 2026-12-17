import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  InfoWindow,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Loader2, MapPin } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BUSINESS_INFO } from '../data/businessInfo';

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface ResolvedPlace {
  location: LatLngLiteral;
  displayName: string;
  formattedAddress: string;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

function KitchenMapInner() {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (
      apiStatus === APILoadingStatus.FAILED ||
      apiStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      setLookupError('Unable to load Google Maps right now.');
    }
  }, [apiStatus]);

  useEffect(() => {
    if (!placesLib) return;
    const queryKey = BUSINESS_INFO.mapSearchQuery;
    if (lastFetchedKeyRef.current === queryKey) return;
    lastFetchedKeyRef.current = queryKey;

    let cancelled = false;

    async function lookupAddress() {
      if (!placesLib) return;
      try {
        let { places } = await placesLib.Place.searchByText({
          textQuery: queryKey,
          fields: ['displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
          region: 'in',
          language: 'en',
        });

        if ((!places || places.length === 0) && !cancelled) {
          const fallbackRes = await placesLib.Place.searchByText({
            textQuery: 'Palanpur, Surat, Gujarat 395009',
            fields: ['displayName', 'formattedAddress', 'location'],
            maxResultCount: 1,
            region: 'in',
            language: 'en',
          });
          places = fallbackRes.places;
        }

        if (cancelled) return;

        const firstPlace = places?.[0];
        if (firstPlace?.location) {
          setResolvedPlace({
            location: {
              lat: firstPlace.location.lat(),
              lng: firstPlace.location.lng(),
            },
            displayName: BUSINESS_INFO.brandName,
            formattedAddress: firstPlace.formattedAddress || BUSINESS_INFO.fullAddress,
          });
        } else {
          setLookupError('Location preview unavailable right now.');
        }
      } catch (err: unknown) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError('Unable to load interactive map.');
      }
    }

    void lookupAddress();

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  if (lookupError) {
    return (
      <div className="flex h-[320px] w-full flex-col items-center justify-center rounded-2xl border-2 border-[#EFEFE3]/40 bg-[#1F7C7E] p-6 text-center text-[#EFEFE3]">
        <MapPin className="h-9 w-9 text-[#FEB914]" aria-hidden="true" />
        <p className="mt-3 font-title text-lg font-black uppercase">
          {BUSINESS_INFO.addressLine1}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#EFEFE3]/90">
          {BUSINESS_INFO.addressLine2}
        </p>
        <a
          href={BUSINESS_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FEB914] px-5 py-2 font-title text-xs font-black uppercase tracking-[0.06em] text-[#60150D] shadow hover:bg-[#EFEFE3]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (!resolvedPlace) {
    return (
      <div
        role="status"
        className="flex h-[320px] w-full flex-col items-center justify-center rounded-2xl border-2 border-[#EFEFE3]/35 bg-[#1F7C7E] p-6 text-center text-[#EFEFE3]"
      >
        <Loader2 className="h-7 w-7 animate-spin text-[#FEB914]" aria-hidden="true" />
        <p className="mt-2.5 text-xs font-bold uppercase tracking-wider text-[#EFEFE3]/90">
          Loading Palanpur, Surat Map...
        </p>
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full overflow-hidden rounded-2xl border-2 border-[#EFEFE3]/50 shadow-[0_14px_32px_rgba(0,0,0,0.22)] sm:h-[360px]">
      <GoogleMap
        defaultCenter={resolvedPlace.location}
        defaultZoom={16}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={resolvedPlace.location}
          title={`${BUSINESS_INFO.brandName} — ${BUSINESS_INFO.fullAddress}`}
          onClick={() => setInfoOpen(true)}
        >
          <Pin background="#B21236" borderColor="#60150D" glyphColor="#FEB914" scale={1.15} />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow anchor={marker} onCloseClick={handleCloseInfo} maxWidth={260}>
            <div className="p-1 text-[#60150D]">
              <p className="font-title text-sm font-black uppercase text-[#B21236]">
                {BUSINESS_INFO.brandName}
              </p>
              <p className="mt-1 text-xs font-semibold leading-snug text-[#60150D]">
                {BUSINESS_INFO.fullAddress}
              </p>
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#B21236] underline"
              >
                <span>Get Directions</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export function KitchenLocationMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="flex h-[320px] w-full flex-col items-center justify-center rounded-2xl border-2 border-[#EFEFE3]/40 bg-[#1F7C7E] p-6 text-center text-[#EFEFE3]">
        <MapPin className="h-9 w-9 text-[#FEB914]" aria-hidden="true" />
        <p className="mt-3 font-title text-lg font-black uppercase">
          {BUSINESS_INFO.addressLine1}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#EFEFE3]/90">
          {BUSINESS_INFO.addressLine2}
        </p>
        <a
          href={BUSINESS_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FEB914] px-5 py-2 font-title text-xs font-black uppercase tracking-[0.06em] text-[#60150D] shadow hover:bg-[#EFEFE3]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places', 'marker']} language="en" region="IN">
      <KitchenMapInner />
    </APIProvider>
  );
}
