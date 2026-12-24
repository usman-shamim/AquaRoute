import demoRequestJson from '../fixtures/demo-request.json';
import demoResultJson from '../fixtures/demo-result.json';
import alternativeRequestJson from '../fixtures/alternative-request.json';
import alternativeResultJson from '../fixtures/alternative-result.json';
import toyGraphJson from '../fixtures/toy-graph.json';
import type {
  RunRequest,
  RunResultEnvelope,
  ScenarioFixtureBundle,
  ToyGraph,
} from '../types/contracts';

export type ApiMode = 'fixture' | 'api';

export interface AquaRouteClientConfig {
  mode: ApiMode;
  baseUrl?: string;
}

export const DEMO_FIXTURE: ScenarioFixtureBundle = {
  id: 'demo-001',
  label: 'Baseline (demo-001)',
  description: 'Synthetic 50 mm / 60 min uniform storm with 0.05 m³/s drainage capacity and independent closure of edge bd.',
  request: demoRequestJson as RunRequest,
  result: demoResultJson as RunResultEnvelope,
};

export const ALTERNATIVE_FIXTURE: ScenarioFixtureBundle = {
  id: 'demo-002',
  label: 'Capacity intervention (demo-002)',
  description: 'Matched synthetic scenario raising drainage capacity from 0.05 to 0.09 m³/s while keeping storm, OD set, and edge bd closure identical.',
  request: alternativeRequestJson as RunRequest,
  result: alternativeResultJson as RunResultEnvelope,
};

export const FIXTURE_BUNDLES: ScenarioFixtureBundle[] = [
  DEMO_FIXTURE,
  ALTERNATIVE_FIXTURE,
];

export const TOY_GRAPH: ToyGraph = toyGraphJson as ToyGraph;

/**
 * Documented contract comparison summary for the canonical fixtures (from docs/IMPLEMENTATION_PLAN.md).
 * No numerical deltas are computed in the browser.
 */
export const CONTRACT_COMPARISON_NOTES = {
  waterSummary: 'Fixture capacity-only intervention (demo-001 -> demo-002) reports peak/end ponding moving from 220 m³ to 76 m³ (documented −144 m³ delta in IMPLEMENTATION_PLAN.md).',
  mobilitySummary: 'Conditional detour for OD pair ad remains 300 s in both fixtures (documented 0 s detour delta in IMPLEMENTATION_PLAN.md) because road closure is an independent assumption.',
};

export function resolveClientConfig(): AquaRouteClientConfig {
  const mode = import.meta.env.VITE_API_MODE === 'api' ? 'api' : 'fixture';
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  return { mode, baseUrl };
}

export interface AquaRouteClient {
  readonly mode: ApiMode;
  listFixtures(): ScenarioFixtureBundle[];
  getGraph(): ToyGraph;
  getRunResult(runId: string): Promise<RunResultEnvelope>;
  submitRun(request: RunRequest, idempotencyKey: string): Promise<RunResultEnvelope>;
  askAdvisor(runId: string, question: string): Promise<{ answer: string; evidence: string[]; mode: string }>;
}

/**
 * Creates a typed v1 client supporting offline fixture mode and future HTTP API mode.
 * In fixture mode, it returns checked-in canonical JSON only and never runs model math.
 */
export function createAquaRouteClient(
  config: AquaRouteClientConfig = resolveClientConfig(),
): AquaRouteClient {
  const baseUrl = (config.baseUrl ?? '').replace(/\/$/, '');

  return {
    mode: config.mode,

    listFixtures() {
      return FIXTURE_BUNDLES;
    },

    getGraph() {
      return TOY_GRAPH;
    },

    async askAdvisor(runId, question) {
      if (config.mode !== 'api') throw new Error('Advisor is unavailable in fixture mode.');
      if (!baseUrl) throw new Error('VITE_API_BASE_URL is required when VITE_API_MODE=api.');
      const response = await fetch(`${baseUrl}/v1/advisor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run_id: runId, question }),
      });
      if (!response.ok) throw new Error(`POST /v1/advisor failed with HTTP ${response.status}`);
      return response.json();
    },

    async getRunResult(runId: string): Promise<RunResultEnvelope> {
      if (config.mode === 'fixture') {
        const found = FIXTURE_BUNDLES.find((b) => b.result.run_id === runId);
        if (!found) {
          throw new Error(`Run '${runId}' is not present in offline synthetic fixtures.`);
        }
        return found.result;
      }

      if (!baseUrl) {
        throw new Error('VITE_API_BASE_URL is required when VITE_API_MODE=api.');
      }

      const response = await fetch(`${baseUrl}/v1/runs/${encodeURIComponent(runId)}`);
      if (!response.ok) {
        throw new Error(`GET /v1/runs/${runId} failed with HTTP ${response.status}`);
      }
      return (await response.json()) as RunResultEnvelope;
    },

    async submitRun(
      request: RunRequest,
      idempotencyKey: string,
    ): Promise<RunResultEnvelope> {
      if (config.mode === 'fixture') {
        const match = FIXTURE_BUNDLES.find(
          (bundle) => JSON.stringify(bundle.request) === JSON.stringify(request),
        );
        if (match) {
          return match.result;
        }
        throw new Error(
          'Offline fixture mode only serves canonical checked-in scenarios (demo-001 and demo-002). Browser-side simulation is disabled by contract; connect a Python /v1 API to execute custom scenarios.',
        );
      }

      if (!baseUrl) {
        throw new Error('VITE_API_BASE_URL is required when VITE_API_MODE=api.');
      }

      const response = await fetch(`${baseUrl}/v1/runs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(request),
      });
      if (!response.ok) {
        let message = `POST /v1/runs failed with HTTP ${response.status}`;
        try {
          const payload = (await response.json()) as {
            detail?: { message?: string; code?: string };
          };
          if (payload.detail?.message) {
            message = payload.detail.code
              ? `${payload.detail.code}: ${payload.detail.message}`
              : payload.detail.message;
          }
        } catch {
          // Keep HTTP status fallback message.
        }
        throw new Error(message);
      }

      const accepted = (await response.json()) as {
        run_id: string;
        status: string;
        poll_url?: string;
      };
      const pollPath = accepted.poll_url ?? `/v1/runs/${encodeURIComponent(accepted.run_id)}`;
      const pollResponse = await fetch(`${baseUrl}${pollPath}`);
      if (!pollResponse.ok) {
        throw new Error(`GET ${pollPath} failed with HTTP ${pollResponse.status}`);
      }
      return (await pollResponse.json()) as RunResultEnvelope;
    },
  };
}

export function formatNullableMetric(value: number | null, unit: string): string {
  if (value === null) {
    return 'Unavailable (null)';
  }
  return `${value} ${unit}`;
}
