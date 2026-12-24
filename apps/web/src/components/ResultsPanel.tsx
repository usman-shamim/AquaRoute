import { formatNullableMetric } from '../api/client';
import type { RunRequest, RunResultEnvelope } from '../types/contracts';
import { Badge } from './Badge';

interface ResultsPanelProps {
  request: RunRequest;
  result: RunResultEnvelope;
}

export function ResultsPanel({ request, result }: ResultsPanelProps) {
  const { water, mobility, inspections } = result.result;

  return (
    <section
      aria-labelledby="results-heading"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 id="results-heading" className="text-base font-semibold text-slate-900">
            Scenario Results — <span className="font-mono">{result.run_id}</span>
          </h2>
          <p className="text-xs text-slate-600">
            Dataset <code className="font-mono">{result.dataset_version}</code> · Model{' '}
            <code className="font-mono">{result.model_version}</code>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="synthetic">{result.source_kind}</Badge>
          <Badge tone="neutral">{result.status}</Badge>
        </div>
      </div>

      {/* Water balance */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Water balance (from deterministic fixture)
        </h3>
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
            <dt className="text-[11px] text-slate-600">Runoff</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
              {formatNullableMetric(water.runoff_m3, 'm³')}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
            <dt className="text-[11px] text-slate-600">Drained</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
              {formatNullableMetric(water.drained_m3, 'm³')}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
            <dt className="text-[11px] text-slate-600">Peak ponding</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
              {formatNullableMetric(water.peak_ponding_m3, 'm³')}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
            <dt className="text-[11px] text-slate-600">End ponding</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
              {formatNullableMetric(water.end_ponding_m3, 'm³')}
            </dd>
          </div>
        </dl>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Captured: {formatNullableMetric(water.captured_m3, 'm³')} · Spill:{' '}
          {formatNullableMetric(water.spill_m3, 'm³')} · Balance error:{' '}
          {formatNullableMetric(water.balance_error_m3, 'm³')}
        </p>
      </div>

      {/* Explicitly separate Road Exposure vs Independent Closure */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-sky-950">Road Exposure (Observed / Modeled)</h3>
            <Badge tone="info">Not populated</Badge>
          </div>
          <p className="mt-1.5 text-xs text-sky-900">
            No observed flood-depth-to-road-exposure mapping is included in this synthetic fixture.
            Water ponding ({formatNullableMetric(water.peak_ponding_m3, 'm³')}) does{' '}
            <strong>not</strong> automatically close any road edge.
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-amber-950">Road Closure (Independent Assumption)</h3>
            <Badge tone="warning">Manual stress-test</Badge>
          </div>
          <p className="mt-1.5 text-xs text-amber-900">
            Closed edge IDs:{' '}
            {request.mobility.closed_edge_ids.length > 0 ? (
              request.mobility.closed_edge_ids.map((id) => (
                <code
                  key={id}
                  className="mr-1 rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[11px]"
                >
                  {id}
                </code>
              ))
            ) : (
              <span>None</span>
            )}
          </p>
          <p className="mt-1 text-[11px] text-amber-800">
            Lost OD pairs: {mobility.lost_pairs} · Vehicle hours:{' '}
            <span className="font-medium">
              {formatNullableMetric(mobility.vehicle_hours, 'h')}
            </span>
          </p>
        </div>
      </div>

      {/* Mobility OD pairs */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Route / OD pair impact
        </h3>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">OD Pair</th>
                <th scope="col" className="px-3 py-2 font-semibold">Base</th>
                <th scope="col" className="px-3 py-2 font-semibold">Scenario</th>
                <th scope="col" className="px-3 py-2 font-semibold">Extra (detour)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mobility.pairs.map((pair) => (
                <tr key={pair.id}>
                  <td className="px-3 py-2 font-mono font-medium text-slate-900">{pair.id}</td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatNullableMetric(pair.base_s, 's')}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatNullableMetric(pair.scenario_s, 's')}
                  </td>
                  <td className="px-3 py-2 font-semibold tabular-nums text-slate-900">
                    {formatNullableMetric(pair.extra_s, 's')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ranked inspections */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
          Ranked inspection candidates (requires human review)
        </h3>
        {inspections.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No inspection items in this result.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Rank</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Site</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Edges</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Reason &amp; check</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspections.map((item) => (
                  <tr key={item.site_id}>
                    <td className="px-3 py-2 font-semibold tabular-nums">{item.rank}</td>
                    <td className="px-3 py-2 font-mono">{item.site_id}</td>
                    <td className="px-3 py-2 font-mono">{item.edge_ids.join(', ')}</td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-900">{item.reason}</div>
                      <div className="text-slate-600">{item.check}</div>
                    </td>
                    <td className="px-3 py-2">
                      <Badge tone="synthetic">{item.evidence}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
