import type { RunRequest, RunResultEnvelope } from '../types/contracts';
import { Badge } from './Badge';

interface SourcesPanelProps {
  request: RunRequest;
  result: RunResultEnvelope;
  apiMode: 'fixture' | 'api';
}

export function SourcesPanel({ request, result, apiMode }: SourcesPanelProps) {
  const handleExport = () => {
    const payload = {
      exported_from: 'aquaroute-web-ui',
      api_mode: apiMode,
      source_kind: result.source_kind,
      dataset_version: result.dataset_version,
      model_version: result.model_version,
      warnings: result.warnings,
      request,
      result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aquaroute-${result.run_id}-bundle.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="sources-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 id="sources-heading" className="text-base font-semibold text-slate-900">
            Sources, Provenance &amp; Limitations
          </h2>
          <p className="text-xs text-slate-600">
            Read-only synthetic fixtures — not observations, safety assessments, or construction
            approvals.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-xs transition hover:bg-slate-50"
        >
          Export replayable JSON
        </button>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2 text-xs">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900">Provenance</h3>
            <Badge tone="synthetic">{result.source_kind}</Badge>
          </div>
          <dl className="mt-2 space-y-1 text-slate-700">
            <div>
              <dt className="inline font-medium">Run ID: </dt>
              <dd className="inline font-mono">{result.run_id}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Dataset version: </dt>
              <dd className="inline font-mono">{result.dataset_version}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Model version: </dt>
              <dd className="inline font-mono">{result.model_version}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Client mode: </dt>
              <dd className="inline font-mono">{apiMode}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Geographic CRS: </dt>
              <dd className="inline">{result.manifest?.crs ?? 'None (abstract toy graph)'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
          <h3 className="font-semibold text-amber-950">Active warnings &amp; boundaries</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-amber-900">
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
            <li>Null values indicate unavailable data and are never substituted with zero.</li>
            <li>No browser-side water, geospatial, mobility, or ranking calculations are performed.</li>
            <li>All engineering interventions require authorized human review.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
