import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PilotLayerInput } from '../types/geo';
import { PilotGoogleMap } from './PilotGoogleMap';

const mockSetMap = vi.fn();
const mockSetProps = vi.fn();
const mockFinalize = vi.fn();
const mockGoogleMapsOverlay = vi.fn().mockImplementation(() => ({
  setMap: mockSetMap,
  setProps: mockSetProps,
  finalize: mockFinalize,
}));

const mockGeoJsonLayer = vi.fn().mockImplementation((props: unknown) => props);

vi.mock('@deck.gl/google-maps', () => ({
  GoogleMapsOverlay: function GoogleMapsOverlay(...args: unknown[]) {
    return mockGoogleMapsOverlay(...args);
  },
}));

vi.mock('@deck.gl/layers', () => ({
  GeoJsonLayer: function GeoJsonLayer(...args: unknown[]) {
    return mockGeoJsonLayer(...args);
  },
}));

const mockLoadGoogleMapsLibrary = vi.fn();
vi.mock('../map/googleMapsLoader', () => ({
  loadGoogleMapsLibrary: (...args: unknown[]) => mockLoadGoogleMapsLibrary(...args),
}));

const validPilotLayer: PilotLayerInput = {
  id: 'reviewed-pilot-1',
  label: 'Reviewed pilot road corridor',
  reviewed: true,
  sourceKind: 'observation',
  datasetVersion: 'pilot-v1',
  data: {
    type: 'FeatureCollection',
    crs: 'EPSG:4326',
    features: [
      {
        type: 'Feature',
        id: 'corridor-1',
        geometry: {
          type: 'LineString',
          coordinates: [
            [67.0011, 24.8607],
            [67.0211, 24.8707],
          ],
        },
        properties: { name: 'Sample reviewed corridor' },
      },
    ],
  },
};

const syntheticLayer: PilotLayerInput = {
  ...validPilotLayer,
  id: 'toy-ab',
  label: 'Toy graph A-B',
  sourceKind: 'synthetic',
};

describe('PilotGoogleMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLoadGoogleMapsLibrary.mockResolvedValue({
      Map: vi.fn(),
    });
  });

  it('renders no-key notice and does not load Google Maps when key is missing', () => {
    render(<PilotGoogleMap apiKey={undefined} enabled={true} />);
    expect(screen.getByTestId('map-key-missing')).toBeInTheDocument();
    expect(mockLoadGoogleMapsLibrary).not.toHaveBeenCalled();
  });

  it('renders nothing (unloaded state) when key exists but basemap is not enabled', () => {
    const { container } = render(<PilotGoogleMap apiKey="test-key" enabled={false} />);
    expect(container).toBeEmptyDOMElement();
    expect(mockLoadGoogleMapsLibrary).not.toHaveBeenCalled();
  });

  it('renders ready-empty state with general Karachi camera when no reviewed layers exist', async () => {
    render(<PilotGoogleMap apiKey="test-key" enabled={true} pilotLayers={[syntheticLayer]} />);

    await waitFor(() => {
      expect(screen.getByTestId('map-empty')).toBeInTheDocument();
    });

    expect(screen.getByTestId('pilot-google-map')).toHaveAttribute('data-map-status', 'ready-empty');
    expect(screen.getAllByText(/General Karachi camera/i).length).toBeGreaterThan(0);
    expect(screen.getByTestId('map-rejected-layers')).toBeInTheDocument();
    expect(mockGeoJsonLayer).not.toHaveBeenCalled();
    expect(mockGoogleMapsOverlay).toHaveBeenCalledWith({ layers: [] });
  });

  it('passes only validated reviewed layers to deck.gl overlay', async () => {
    render(
      <PilotGoogleMap
        apiKey="test-key"
        enabled={true}
        pilotLayers={[validPilotLayer, syntheticLayer]}
      />,
    );

    await waitFor(() => {
      expect(screen.getByTestId('pilot-google-map')).toHaveAttribute(
        'data-map-status',
        'ready-layers',
      );
    });

    expect(mockGeoJsonLayer).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'pilot-reviewed-pilot-1' }),
    );
    expect(mockGeoJsonLayer).not.toHaveBeenCalledWith(
      expect.objectContaining({ id: 'pilot-toy-ab' }),
    );
    expect(screen.getByTestId('map-rejected-layers')).toHaveTextContent(/Toy graph A-B/);
  });

  it('renders accessible error alert when Google Maps loader fails', async () => {
    mockLoadGoogleMapsLibrary.mockRejectedValueOnce(new Error('Network blocked'));
    render(<PilotGoogleMap apiKey="test-key" enabled={true} />);

    await waitFor(() => {
      expect(screen.getByTestId('map-error')).toBeInTheDocument();
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/Network blocked/);
    expect(screen.getByTestId('pilot-google-map')).toHaveAttribute('data-map-status', 'error');
  });
});
