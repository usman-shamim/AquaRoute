import { importLibrary, setOptions } from '@googlemaps/js-api-loader';

let configuredKey: string | null = null;

export async function loadGoogleMapsLibrary(
  apiKey: string,
  mapId?: string,
): Promise<google.maps.MapsLibrary> {
  if (!apiKey.trim()) {
    throw new Error('VITE_GOOGLE_MAPS_API_KEY is empty.');
  }

  if (configuredKey !== apiKey) {
    setOptions({
      key: apiKey,
      v: 'weekly',
      ...(mapId ? { mapIds: [mapId] } : {}),
    });
    configuredKey = apiKey;
  }

  return importLibrary('maps');
}

export function resetGoogleMapsLoaderForTests(): void {
  configuredKey = null;
}
