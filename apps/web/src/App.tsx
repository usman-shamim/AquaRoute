import { useMemo, useState } from 'react';
import {
  ALTERNATIVE_FIXTURE,
  DEMO_FIXTURE,
  createAquaRouteClient,
} from './api/client';
import { Badge } from './components/Badge';
import { AdvisorPanel } from './components/AdvisorPanel';
import { ComparisonPanel } from './components/ComparisonPanel';
import { GraphMapPanel } from './components/GraphMapPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { ScenarioForm } from './components/ScenarioForm';
import { SourcesPanel } from './components/SourcesPanel';
import type { RunRequest, RunResultEnvelope } from './types/contracts';

type ActiveTab = 'overview' | 'compare' | 'sources';

export default function App() {
  const client = useMemo(() => createAquaRouteClient(), []);
  const fixtures = useMemo(() => client.listFixtures(), [client]);
  const graph = useMemo(() => client.getGraph(), [client]);
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const googleMapsMapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;
  const hasGoogleMapsKey = Boolean(googleMapsApiKey?.trim());

  const [activeFixtureId, setActiveFixtureId] = useState<string>(DEMO_FIXTURE.id);
  const [draft, setDraft] = useState<RunRequest>(() => structuredClone(DEMO_FIXTURE.request));
  const [loadedRequest, setLoadedRequest] = useState<RunRequest>(() =>
    structuredClone(DEMO_FIXTURE.request),
  );
  const [loadedResult, setLoadedResult] = useState<RunResultEnvelope>(DEMO_FIXTURE.result);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isStale = JSON.stringify(draft) !== JSON.stringify(loadedRequest);

  const handleSelectFixture = (fixtureId: string) => {
    const found = fixtures.find((f) => f.id === fixtureId);
    if (!found) return;
    setActiveFixtureId(found.id);
    setDraft(structuredClone(found.request));
    setLoadedRequest(structuredClone(found.request));
    setLoadedResult(found.result);
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const idempotencyKey = `ui-${Date.now()}`;
      const nextResult = await client.submitRun(draft, idempotencyKey);
      setLoadedRequest(structuredClone(draft));
      setLoadedResult(nextResult);
      setActiveFixtureId(nextResult.run_id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load scenario.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="brand text-lg font-bold tracking-tight text-slate-900"><span aria-hidden="true">◈</span> AquaRoute</h1>
              <Badge tone="synthetic">Synthetic-first</Badge>
              <Badge tone="neutral">
                {client.mode === 'fixture' ? 'Offline fixture mode' : 'API mode'}
              </Badge>
            </div>
            <p className="text-xs text-slate-600">
              Drainage &amp; mobility stress-test workbench (no browser-side model math)
            </p>
          </div>

          <nav aria-label="Workspace sections" className="flex items-center gap-1 text-xs">
            {(
              [
                ['overview', 'Map & Results'],
                ['compare', 'Compare Interventions'],
                ['sources', 'Sources & Limitations'],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                aria-current={activeTab === tabId ? 'page' : undefined}
                onClick={() => setActiveTab(tabId)}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  activeTab === tabId
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {activeTab === 'overview' && (
          <div className="dashboard-intro">
            <p className="eyebrow">SCENARIO WORKSPACE / SYNTHETIC DEMO</p>
            <h2>Explore the impact of <em>rainfall.</em></h2>
            <p>Configure a scenario, explore the network, and review the results together.</p>
          </div>
        )}
        {activeTab === 'overview' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ScenarioForm
                fixtures={fixtures}
                activeFixtureId={activeFixtureId}
                draft={draft}
                graph={graph}
                isStale={isStale}
                isLoading={isLoading}
                errorMessage={errorMessage}
                onSelectFixture={handleSelectFixture}
                onChangeDraft={setDraft}
                onSubmit={() => {
                  void handleSubmit();
                }}
              />
            </div>

            <div className="space-y-5 lg:col-span-8">
              <GraphMapPanel
                graph={graph}
                closedEdgeIds={loadedRequest.mobility.closed_edge_ids}
                hasGoogleMapsKey={hasGoogleMapsKey}
                googleMapsApiKey={googleMapsApiKey}
                googleMapsMapId={googleMapsMapId}
              />
              <ResultsPanel request={loadedRequest} result={loadedResult} />
              <AdvisorPanel key={loadedResult.run_id} client={client} runId={loadedResult.run_id} />
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <div className="space-y-5">
            <ComparisonPanel baseline={DEMO_FIXTURE} intervention={ALTERNATIVE_FIXTURE} />
          </div>
        )}

        {activeTab === 'sources' && (
          <div className="space-y-5">
            <SourcesPanel
              request={loadedRequest}
              result={loadedResult}
              apiMode={client.mode}
            />
          </div>
        )}
      </main>
    </div>
  );
}
