import { CONTRACT_COMPARISON_NOTES, formatNullableMetric } from '../api/client';
import type { ScenarioFixtureBundle } from '../types/contracts';
import { Badge } from './Badge';

interface ComparisonPanelProps {
  baseline: ScenarioFixtureBundle;
  intervention: ScenarioFixtureBundle;
}

export function ComparisonPanel({ baseline, intervention }: ComparisonPanelProps) {
  const bWater = baseline.result.result.water;
  const iWater = intervention.result.result.water;
  const bPair = baseline.result.result.mobility.pairs[0];
  const iPair = intervention.result.result.mobility.pairs[0];

  const rows: Array<{ label: string; baseVal: string; intVal: string; changed?: boolean }> = [
    {
      label: 'Dataset version',
      baseVal: baseline.request.dataset_version,
      intVal: intervention.request.dataset_version,
    },
    {
      label: 'Storm input',
      baseVal:
        baseline.request.storm.kind === 'uniform'
          ? `${baseline.request.storm.total_mm} mm / ${baseline.request.storm.duration_min} min`
          : baseline.request.storm.rain_series_id,
      intVal:
        intervention.request.storm.kind === 'uniform'
          ? `${intervention.request.storm.total_mm} mm / ${intervention.request.storm.duration_min} min`
          : intervention.request.storm.rain_series_id,
    },
    {
      label: 'Drainage capacity (input)',
      baseVal: formatNullableMetric(baseline.request.water.capacity_m3s, 'm³/s'),
      intVal: formatNullableMetric(intervention.request.water.capacity_m3s, 'm³/s'),
      changed: baseline.request.water.capacity_m3s !== intervention.request.water.capacity_m3s,
    },
    {
      label: 'Closed edges (assumption)',
      baseVal: baseline.request.mobility.closed_edge_ids.join(', ') || 'none',
      intVal: intervention.request.mobility.closed_edge_ids.join(', ') || 'none',
    },
    {
      label: 'Runoff',
      baseVal: formatNullableMetric(bWater.runoff_m3, 'm³'),
      intVal: formatNullableMetric(iWater.runoff_m3, 'm³'),
    },
    {
      label: 'Drained',
      baseVal: formatNullableMetric(bWater.drained_m3, 'm³'),
      intVal: formatNullableMetric(iWater.drained_m3, 'm³'),
      changed: bWater.drained_m3 !== iWater.drained_m3,
    },
    {
      label: 'Peak / end ponding',
      baseVal: formatNullableMetric(bWater.peak_ponding_m3, 'm³'),
      intVal: formatNullableMetric(iWater.peak_ponding_m3, 'm³'),
      changed: bWater.peak_ponding_m3 !== iWater.peak_ponding_m3,
    },
    {
      label: 'Conditional detour (ad)',
      baseVal: bPair ? formatNullableMetric(bPair.extra_s, 's') : 'Unavailable (null)',
      intVal: iPair ? formatNullableMetric(iPair.extra_s, 's') : 'Unavailable (null)',
    },
  ];

  return (
    <section
      aria-labelledby="comparison-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 id="comparison-heading" className="text-base font-semibold text-slate-900">
            Matched Intervention Comparison
          </h2>
          <p className="text-xs text-slate-600">
            Identical area, dataset, storm, OD set, and model version; only declared intervention
            capacity differs.
          </p>
        </div>
        <Badge tone="synthetic">Fixture comparison</Badge>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">Metric / Dimension</th>
              <th scope="col" className="px-3 py-2 font-semibold">{baseline.label}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{intervention.label}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.label} className={row.changed ? 'bg-amber-50/50' : undefined}>
                <th scope="row" className="px-3 py-2 font-medium text-slate-800">
                  {row.label}
                </th>
                <td className="px-3 py-2 tabular-nums text-slate-700">{row.baseVal}</td>
                <td className="px-3 py-2 tabular-nums font-semibold text-slate-900">
                  {row.intVal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
        <p>{CONTRACT_COMPARISON_NOTES.waterSummary}</p>
        <p>{CONTRACT_COMPARISON_NOTES.mobilitySummary}</p>
      </div>
    </section>
  );
}
