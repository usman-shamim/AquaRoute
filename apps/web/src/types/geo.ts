import type { SourceKind } from './contracts';

export type GeoJsonPosition = [longitude: number, latitude: number] | [longitude: number, latitude: number, elevation: number];

export interface GeoJsonPoint {
  type: 'Point';
  coordinates: GeoJsonPosition;
}

export interface GeoJsonLineString {
  type: 'LineString';
  coordinates: GeoJsonPosition[];
}

export interface GeoJsonMultiLineString {
  type: 'MultiLineString';
  coordinates: GeoJsonPosition[][];
}

export interface GeoJsonPolygon {
  type: 'Polygon';
  coordinates: GeoJsonPosition[][];
}

export interface GeoJsonMultiPolygon {
  type: 'MultiPolygon';
  coordinates: GeoJsonPosition[][][];
}

export type SupportedGeoJsonGeometry =
  | GeoJsonPoint
  | GeoJsonLineString
  | GeoJsonMultiLineString
  | GeoJsonPolygon
  | GeoJsonMultiPolygon;

export interface GeoJsonFeature {
  type: 'Feature';
  id?: string | number;
  geometry: SupportedGeoJsonGeometry | Record<string, unknown> | null;
  properties: Record<string, unknown>;
}

/**
 * Matches schemas/geo-feature-collection.schema.json.
 */
export interface GeoFeatureCollection {
  type: 'FeatureCollection';
  crs?: string;
  features: GeoJsonFeature[];
}

export interface PilotLayerInput {
  id: string;
  label: string;
  /** Must be explicitly true before a layer may render on the hosted basemap. */
  reviewed: boolean;
  /** Synthetic toy graph fixtures are never eligible for geographic rendering. */
  sourceKind: SourceKind;
  datasetVersion: string;
  data: GeoFeatureCollection;
}

export interface ValidatedPilotLayer {
  id: string;
  label: string;
  reviewed: true;
  sourceKind: Exclude<SourceKind, 'synthetic'>;
  datasetVersion: string;
  crs: 'EPSG:4326';
  data: {
    type: 'FeatureCollection';
    crs: 'EPSG:4326';
    features: Array<{
      type: 'Feature';
      id?: string | number;
      geometry: SupportedGeoJsonGeometry;
      properties: Record<string, unknown>;
    }>;
  };
}

export interface RejectedPilotLayer {
  id: string;
  label: string;
  reason: string;
}

export interface PilotCamera {
  lat: number;
  lng: number;
  zoom: number;
  label: string;
  isAuthoritativeExtent: boolean;
}

/**
 * Clearly labeled general Karachi camera used only when no reviewed
 * authoritative pilot extent is available.
 */
export const KARACHI_GENERAL_CAMERA: PilotCamera = {
  lat: 24.8607,
  lng: 67.0011,
  zoom: 11,
  label: 'General Karachi camera (no reviewed pilot extent available)',
  isAuthoritativeExtent: false,
};
