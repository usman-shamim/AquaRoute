import type { RunRequest, ScenarioFixtureBundle, ToyGraph } from '../types/contracts';
import { Badge } from './Badge';

interface ScenarioFormProps {
  fixtures: ScenarioFixtureBundle[];
  activeFixtureId: string;
  draft: RunRequest;
  graph: ToyGraph;
  isStale: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  onSelectFixture: (fixtureId: string) => void;
  onChangeDraft: (next: RunRequest) => void;
  onSubmit: () => void;
}

export function ScenarioForm({
  fixtures,
  activeFixtureId,
  draft,
  graph,
  isStale,
  isLoading,
  errorMessage,
  onSelectFixture,
  onChangeDraft,
  onSubmit,
}: ScenarioFormProps) {
  const toggleClosedEdge = (edgeId: string) => {
    const exists = draft.mobility.closed_edge_ids.includes(edgeId);
    const nextEdges = exists
      ? draft.mobility.closed_edge_ids.filter((id) => id !== edgeId)
      : [...draft.mobility.closed_edge_ids, edgeId];
    onChangeDraft({
      ...draft,
      mobility: {
        ...draft.mobility,
        closed_edge_ids: nextEdges,
      },
    });
  };

  const handleCapacityUnknownToggle = (unknown: boolean) => {
    onChangeDraft({
      ...draft,
      water: {
        ...draft.water,
        capacity_m3s: unknown ? null : 0.05,
      },
    });
  };

  return (
    <section
      aria-labelledby="scenario-form-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 id="scenario-form-heading" className="text-base font-semibold text-slate-900">
          Scenario Configuration
        </h2>
        {isStale ? (
          <Badge tone="warning">Stale vs loaded result</Badge>
        ) : (
          <Badge tone="success">Synced with fixture</Badge>
        )}
      </div>

      {/* Preset fixture selector */}
      <div className="mt-3">
        <label htmlFor="preset-select" className="block text-xs font-medium text-slate-700">
          Canonical fixture preset
        </label>
        <select
          id="preset-select"
          value={activeFixtureId}
          onChange={(e) => onSelectFixture(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
        >
          {fixtures.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <form
        className="mt-4 space-y-4 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        {/* Identity */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="area-id" className="block font-medium text-slate-700">
              Area ID
            </label>
            <input
              id="area-id"
              type="text"
              value={draft.area_id}
              onChange={(e) => onChangeDraft({ ...draft, area_id: e.target.value })}
              className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="dataset-version" className="block font-medium text-slate-700">
              Dataset version
            </label>
            <input
              id="dataset-version"
              type="text"
              value={draft.dataset_version}
              onChange={(e) => onChangeDraft({ ...draft, dataset_version: e.target.value })}
              className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono text-xs"
            />
          </div>
        </div>

        {/* Storm */}
        <fieldset className="rounded-lg border border-slate-200 p-3">
          <legend className="px-1 font-semibold text-slate-800">Storm input</legend>
          {draft.storm.kind === 'uniform' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="storm-mm" className="block font-medium text-slate-700">
                  Total depth (mm)
                </label>
                <input
                  id="storm-mm"
                  type="number"
                  min={0}
                  step="any"
                  value={draft.storm.total_mm}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      storm: {
                        kind: 'uniform',
                        total_mm: Number(e.target.value),
                        duration_min: draft.storm.kind === 'uniform' ? draft.storm.duration_min : 60,
                      },
                    })
                  }
                  className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="storm-duration" className="block font-medium text-slate-700">
                  Duration (min)
                </label>
                <input
                  id="storm-duration"
                  type="number"
                  min={1}
                  step={1}
                  value={draft.storm.duration_min}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      storm: {
                        kind: 'uniform',
                        total_mm: draft.storm.kind === 'uniform' ? draft.storm.total_mm : 50,
                        duration_min: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 tabular-nums"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="rain-series-id" className="block font-medium text-slate-700">
                Rain series ID
              </label>
              <input
                id="rain-series-id"
                type="text"
                value={draft.storm.rain_series_id}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    storm: { kind: 'series', rain_series_id: e.target.value },
                  })
                }
                className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono"
              />
            </div>
          )}
        </fieldset>

        {/* Water parameters */}
        <fieldset className="rounded-lg border border-slate-200 p-3">
          <legend className="px-1 font-semibold text-slate-800">Water parameters</legend>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="runoff-coeff" className="block font-medium text-slate-700">
                Runoff coeff [0,1]
              </label>
              <input
                id="runoff-coeff"
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={draft.water.runoff_coefficient}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    water: { ...draft.water, runoff_coefficient: Number(e.target.value) },
                  })
                }
                className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="capture-m3" className="block font-medium text-slate-700">
                Capture (m³)
              </label>
              <input
                id="capture-m3"
                type="number"
                min={0}
                step="any"
                value={draft.water.capture_m3}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    water: { ...draft.water, capture_m3: Number(e.target.value) },
                  })
                }
                className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 tabular-nums"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700">
              <input
                type="checkbox"
                checked={draft.water.capacity_m3s === null}
                onChange={(e) => handleCapacityUnknownToggle(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Unknown drainage capacity (<code>null</code> — runoff-only, never zero)
            </label>
            {draft.water.capacity_m3s !== null && (
              <div className="mt-2">
                <label htmlFor="capacity-m3s" className="block font-medium text-slate-700">
                  Drainage capacity (m³/s)
                </label>
                <input
                  id="capacity-m3s"
                  type="number"
                  min={0.001}
                  step={0.01}
                  value={draft.water.capacity_m3s}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      water: { ...draft.water, capacity_m3s: Number(e.target.value) },
                    })
                  }
                  className="mt-1 block w-full rounded-md border border-slate-300 px-2 py-1.5 tabular-nums"
                />
              </div>
            )}
          </div>
        </fieldset>

        {/* Mobility closure assumptions */}
        <fieldset className="rounded-lg border border-slate-200 p-3">
          <legend className="px-1 font-semibold text-slate-800">
            Independent road closure assumptions
          </legend>
          <p className="mb-2 text-[11px] text-slate-500">
            Closures are selected independently of water depth; no automatic road closure occurs.
          </p>
          <div className="flex flex-wrap gap-3">
            {graph.edges.map(([edgeId, from, to]) => (
              <label
                key={edgeId}
                className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={draft.mobility.closed_edge_ids.includes(edgeId)}
                  onChange={() => toggleClosedEdge(edgeId)}
                  className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                />
                <span className="font-mono">{edgeId}</span> ({from}→{to})
              </label>
            ))}
          </div>
        </fieldset>

        <div aria-live="polite" className="space-y-2">
          {isStale && (
            <p className="rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] text-orange-900">
              Form inputs differ from the displayed result. Submit to query matching fixture or
              connected Python <code>/v1</code> API.
            </p>
          )}
          {errorMessage && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-900"
            >
              {errorMessage}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Requesting scenario…' : 'Load / Submit Scenario'}
        </button>
      </form>
    </section>
  );
}
