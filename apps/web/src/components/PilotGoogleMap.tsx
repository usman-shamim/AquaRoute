import { GoogleMapsOverlay } from '@deck.gl/google-maps';
import { GeoJsonLayer } from '@deck.gl/layers';
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadGoogleMapsLibrary } from '../map/googleMapsLoader';
import { validatePilotLayers } from '../map/validatePilotLayers';
import {
  KARACHI_GENERAL_CAMERA,
  type PilotCamera,
  type PilotLayerInput,
  type ValidatedPilotLayer,
} from '../types/geo';
import { Badge } from './Badge';

export type PilotMapStatus =
  | 'no-key'
  | 'unloaded'
  | 'loading'
  | 'ready-empty'
  | 'ready-layers'
  | 'error';

export interface PilotGoogleMapProps {
  apiKey: string | undefined;
  mapId?: string;
  /** Whether the user has opted to mount the hosted Google Maps basemap. */
  enabled: boolean;
  /** Authoritative reviewed pilot extent, if available. Defaults to general Karachi camera. */
  camera?: PilotCamera;
  /** Candidate pilot geometry layers; strictly gated before passing to deck.gl. */
  pilotLayers?: PilotLayerInput[];
}

function buildDeckLayers(layers: ValidatedPilotLayer[]) {
  return layers.map(
    (layer) =>
      new GeoJsonLayer({
        id: `pilot-${layer.id}`,
        data: layer.data as unknown as GeoJSON.FeatureCollection,
        pickable: true,
        stroked: true,
        filled: true,
        pointRadiusMinPixels: 5,
        lineWidthMinPixels: 2,
        getFillColor: [14, 116, 144, 90],
        getLineColor: [14, 116, 144, 220],
      }),
  );
}

export function PilotGoogleMap({
  apiKey,
  mapId,
  enabled,
  camera = KARACHI_GENERAL_CAMERA,
  pilotLayers = [],
}: PilotGoogleMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlayRef = useRef<GoogleMapsOverlay | null>(null);

  const trimmedKey = apiKey?.trim() ?? '';
  const hasKey = trimmedKey.length > 0;

  const { accepted, rejected } = useMemo(
    () => validatePilotLayers(pilotLayers),
    [pilotLayers],
  );

  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const status: PilotMapStatus = !hasKey
    ? 'no-key'
    : !enabled
      ? 'unloaded'
      : loadState === 'loading'
        ? 'loading'
        : loadState === 'error'
          ? 'error'
          : accepted.length > 0
            ? 'ready-layers'
            : 'ready-empty';

  useEffect(() => {
    if (!hasKey || !enabled) {
      setLoadState('idle');
      setErrorMessage(null);
      return;
    }

    let cancelled = false;
    setLoadState('loading');
    setErrorMessage(null);

    loadGoogleMapsLibrary(trimmedKey, mapId)
      .then((mapsLib) => {
        if (cancelled || !containerRef.current) return;

        const map = new mapsLib.Map(containerRef.current, {
          center: { lat: camera.lat, lng: camera.lng },
          zoom: camera.zoom,
          ...(mapId ? { mapId } : {}),
          streetViewControl: false,
          fullscreenControl: true,
          mapTypeControl: true,
        });

        const overlay = new GoogleMapsOverlay({
          layers: buildDeckLayers(accepted),
        });
        overlay.setMap(map);

        mapRef.current = map;
        overlayRef.current = overlay;
        setLoadState('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : 'Unable to load Google Maps JavaScript API.';
        setErrorMessage(message);
        setLoadState('error');
      });

    return () => {
      cancelled = true;
      if (overlayRef.current) {
        overlayRef.current.setMap(null);
        overlayRef.current.finalize();
        overlayRef.current = null;
      }
      mapRef.current = null;
    };
    // Re-initialize only when key, mapId, enabled state, or camera changes.
    // Layer updates are handled by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasKey, enabled, trimmedKey, mapId, camera.lat, camera.lng, camera.zoom]);

  useEffect(() => {
    if (overlayRef.current && loadState === 'ready') {
      overlayRef.current.setProps({ layers: buildDeckLayers(accepted) });
    }
  }, [accepted, loadState]);

  if (status === 'no-key') {
    return (
      <div
        role="note"
        data-testid="map-key-missing"
        className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
      >
        <span className="font-semibold">Optional hosted map key missing:</span>{' '}
        <code>VITE_GOOGLE_MAPS_API_KEY</code> is not configured. Google Maps / deck.gl hosted
        tiles are disabled; showing the offline-capable synthetic schematic instead.
      </div>
    );
  }

  if (status === 'unloaded') {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Hosted Google Maps and deck.gl pilot map"
      data-testid="pilot-google-map"
      data-map-status={status}
      className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={camera.isAuthoritativeExtent ? 'neutral' : 'synthetic'}>
            {camera.isAuthoritativeExtent ? 'Authoritative pilot extent' : 'General Karachi camera'}
          </Badge>
          <span className="text-slate-600">{camera.label}</span>
        </div>
        <span className="text-slate-500">
          deck.gl layers: <strong>{accepted.length}</strong>
        </span>
      </div>

      {status === 'loading' && (
        <div
          role="status"
          data-testid="map-loading"
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          Loading Google Maps JavaScript API…
        </div>
      )}

      {status === 'error' && (
        <div
          role="alert"
          data-testid="map-error"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          <span className="font-semibold">Hosted map failed to load:</span>{' '}
          {errorMessage ?? 'Unknown error.'} Use the offline schematic below as fallback.
        </div>
      )}

      {status === 'ready-empty' && (
        <div
          role="status"
          data-testid="map-empty"
          className="rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900"
        >
          Google Maps basemap is ready at the {camera.label.toLowerCase()}. No reviewed EPSG:4326
          pilot geometry is loaded, so no overlays are displayed. Synthetic graph nodes (A, B, C,
          D) are intentionally excluded from this map.
        </div>
      )}

      {rejected.length > 0 && (
        <div
          role="note"
          data-testid="map-rejected-layers"
          className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
        >
          <span className="font-semibold">
            {rejected.length} candidate layer{rejected.length === 1 ? '' : 's'} gated out:
          </span>{' '}
          {rejected.map((r) => `${r.label} (${r.reason})`).join('; ')}
        </div>
      )}

      <div
        ref={containerRef}
        className="h-72 w-full rounded-md border border-slate-200 bg-slate-200"
        aria-hidden={status === 'error'}
      />
    </div>
  );
}
