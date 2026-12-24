export type SourceKind =
  | 'synthetic'
  | 'observation'
  | 'forecast'
  | 'reanalysis'
  | 'scenario';

export interface UniformStorm {
  kind: 'uniform';
  total_mm: number;
  duration_min: number;
}

export interface SeriesStorm {
  kind: 'series';
  rain_series_id: string;
}

export type StormInput = UniformStorm | SeriesStorm;

export interface WaterInput {
  runoff_coefficient: number;
  /** Null explicitly means unknown capacity (runoff-only output, never zero). */
  capacity_m3s: number | null;
  capture_m3: number;
}

export interface MobilityInput {
  od_set_id: string;
  /** Opaque, dataset-scoped directed edge IDs. */
  closed_edge_ids: string[];
}

export interface RunRequest {
  area_id: string;
  dataset_version: string;
  storm: StormInput;
  water: WaterInput;
  mobility: MobilityInput;
  inspection_limit: number;
}

export interface WaterResult {
  runoff_m3: number;
  drained_m3: number | null;
  captured_m3: number;
  peak_ponding_m3: number | null;
  end_ponding_m3: number | null;
  spill_m3: number | null;
  balance_error_m3: number | null;
}

export interface MobilityPair {
  id: string;
  base_s: number | null;
  scenario_s: number | null;
  extra_s: number | null;
}

export interface MobilityResult {
  pairs: MobilityPair[];
  lost_pairs: number;
  vehicle_hours: number | null;
}

export interface InspectionItem {
  site_id: string;
  rank: number;
  edge_ids: string[];
  reason: string;
  check: string;
  evidence: string;
}

export interface ResultManifest {
  crs?: string;
  acquired_at?: string;
  assumptions: string[];
  uncertainty: Record<string, unknown>;
}

export interface RunResultEnvelope {
  run_id: string;
  status: 'succeeded';
  model_version: string;
  dataset_version: string;
  source_kind: SourceKind;
  area_id: string;
  manifest?: ResultManifest;
  result: {
    water: WaterResult;
    mobility: MobilityResult;
    inspections: InspectionItem[];
  };
  warnings: string[];
}

export type ToyGraphEdgeTuple = [
  edgeId: string,
  fromNode: string,
  toNode: string,
  travelTimeS: number,
];

export interface ToyGraph {
  area_m2: number;
  storage_m3: number;
  edges: ToyGraphEdgeTuple[];
  od: [origin: string, destination: string];
}

export interface ScenarioFixtureBundle {
  id: string;
  label: string;
  description: string;
  request: RunRequest;
  result: RunResultEnvelope;
}

export interface LayerVisibility {
  graphEdges: boolean;
  closedAssumption: boolean;
  detourPath: boolean;
  odMarkers: boolean;
  hostedBasemap: boolean;
}
