import { describe, expect, it } from 'vitest';
import type { PilotLayerInput } from '../types/geo';
import { validatePilotLayers } from './validatePilotLayers';

const baseValidLayer: PilotLayerInput = {
  id: 'pilot-boundary-1',
  label: 'Reviewed pilot boundary',
  reviewed: true,
  sourceKind: 'observation',
  datasetVersion: 'pilot-v1',
  data: {
    type: 'FeatureCollection',
    crs: 'EPSG:4326',
    features: [
      {
        type: 'Feature',
        id: 'f-1',
        geometry: {
          type: 'Point',
          coordinates: [67.0011, 24.8607],
        },
        properties: { name: 'Reviewed reference point' },
      },
    ],
  },
};

describe('validatePilotLayers', () => {
  it('accepts a reviewed non-synthetic EPSG:4326 layer with valid coordinates', () => {
    const result = validatePilotLayers([baseValidLayer]);
    expect(result.accepted).toHaveLength(1);
    expect(result.rejected).toHaveLength(0);
    expect(result.accepted[0]?.id).toBe('pilot-boundary-1');
  });

  it('rejects unreviewed layers', () => {
    const result = validatePilotLayers([{ ...baseValidLayer, reviewed: false }]);
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0]?.reason).toMatch(/not marked as reviewed/i);
  });

  it('rejects synthetic layers so toy nodes A-D are never mapped', () => {
    const result = validatePilotLayers([{ ...baseValidLayer, sourceKind: 'synthetic' }]);
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0]?.reason).toMatch(/Synthetic fixture layers/i);
  });

  it('rejects layers without EPSG:4326 CRS', () => {
    const result = validatePilotLayers([
      {
        ...baseValidLayer,
        data: { ...baseValidLayer.data, crs: 'EPSG:32642' },
      },
    ]);
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0]?.reason).toMatch(/EPSG:4326/);
  });

  it('rejects layers with null or out-of-range coordinates', () => {
    const result = validatePilotLayers([
      {
        ...baseValidLayer,
        data: {
          type: 'FeatureCollection',
          crs: 'EPSG:4326',
          features: [
            {
              type: 'Feature',
              geometry: null,
              properties: {},
            },
            {
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [250, 24.86] },
              properties: {},
            },
          ],
        },
      },
    ]);
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0]?.reason).toMatch(/no valid coordinate-bearing/i);
  });
});
