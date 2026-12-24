import type {
  GeoJsonFeature,
  PilotLayerInput,
  RejectedPilotLayer,
  SupportedGeoJsonGeometry,
  ValidatedPilotLayer,
} from '../types/geo';

function isFinitePosition(value: unknown): value is [number, number, ...number[]] {
  if (!Array.isArray(value) || value.length < 2) return false;
  const [lng, lat] = value;
  if (typeof lng !== 'number' || typeof lat !== 'number') return false;
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return false;
  if (value.length >= 3 && (typeof value[2] !== 'number' || !Number.isFinite(value[2]))) {
    return false;
  }
  return true;
}

function isSupportedGeometry(geometry: unknown): geometry is SupportedGeoJsonGeometry {
  if (!geometry || typeof geometry !== 'object') return false;
  const candidate = geometry as { type?: unknown; coordinates?: unknown };
  const coords = candidate.coordinates;

  switch (candidate.type) {
    case 'Point':
      return isFinitePosition(coords);
    case 'LineString':
      return Array.isArray(coords) && coords.length >= 2 && coords.every(isFinitePosition);
    case 'MultiLineString':
      return (
        Array.isArray(coords) &&
        coords.length > 0 &&
        coords.every(
          (line) => Array.isArray(line) && line.length >= 2 && line.every(isFinitePosition),
        )
      );
    case 'Polygon':
      return (
        Array.isArray(coords) &&
        coords.length > 0 &&
        coords.every(
          (ring) => Array.isArray(ring) && ring.length >= 4 && ring.every(isFinitePosition),
        )
      );
    case 'MultiPolygon':
      return (
        Array.isArray(coords) &&
        coords.length > 0 &&
        coords.every(
          (poly) =>
            Array.isArray(poly) &&
            poly.length > 0 &&
            poly.every(
              (ring) => Array.isArray(ring) && ring.length >= 4 && ring.every(isFinitePosition),
            ),
        )
      );
    default:
      return false;
  }
}

function isValidCoordinateFeature(
  feature: GeoJsonFeature,
): feature is GeoJsonFeature & { geometry: SupportedGeoJsonGeometry } {
  return (
    feature !== null &&
    typeof feature === 'object' &&
    feature.type === 'Feature' &&
    feature.properties !== null &&
    typeof feature.properties === 'object' &&
    isSupportedGeometry(feature.geometry)
  );
}

export interface PilotLayerValidationResult {
  accepted: ValidatedPilotLayer[];
  rejected: RejectedPilotLayer[];
}

/**
 * Strictly gates candidate overlay layers before passing them to deck.gl.
 *
 * Rules:
 * - Must be explicitly reviewed (`reviewed === true`).
 * - Must NOT be `sourceKind === 'synthetic'` (toy graph nodes A-D are never mapped).
 * - Must declare `crs: 'EPSG:4326'` on the FeatureCollection.
 * - Must contain at least one valid coordinate-bearing GeoJSON feature in WGS84 bounds.
 */
export function validatePilotLayers(layers: PilotLayerInput[]): PilotLayerValidationResult {
  const accepted: ValidatedPilotLayer[] = [];
  const rejected: RejectedPilotLayer[] = [];

  for (const layer of layers) {
    if (!layer.reviewed) {
      rejected.push({
        id: layer.id,
        label: layer.label,
        reason: 'Layer is not marked as reviewed.',
      });
      continue;
    }

    if (layer.sourceKind === 'synthetic') {
      rejected.push({
        id: layer.id,
        label: layer.label,
        reason: 'Synthetic fixture layers cannot be plotted on the geographic basemap.',
      });
      continue;
    }

    if (!layer.data || layer.data.type !== 'FeatureCollection') {
      rejected.push({
        id: layer.id,
        label: layer.label,
        reason: 'Payload is not a valid GeoJSON FeatureCollection.',
      });
      continue;
    }

    if (layer.data.crs !== 'EPSG:4326') {
      rejected.push({
        id: layer.id,
        label: layer.label,
        reason: 'FeatureCollection must declare crs: "EPSG:4326".',
      });
      continue;
    }

    const validFeatures = layer.data.features.filter(isValidCoordinateFeature);
    if (validFeatures.length === 0) {
      rejected.push({
        id: layer.id,
        label: layer.label,
        reason: 'Layer contains no valid coordinate-bearing EPSG:4326 features.',
      });
      continue;
    }

    accepted.push({
      id: layer.id,
      label: layer.label,
      reviewed: true,
      sourceKind: layer.sourceKind,
      datasetVersion: layer.datasetVersion,
      crs: 'EPSG:4326',
      data: {
        type: 'FeatureCollection',
        crs: 'EPSG:4326',
        features: validFeatures,
      },
    });
  }

  return { accepted, rejected };
}
