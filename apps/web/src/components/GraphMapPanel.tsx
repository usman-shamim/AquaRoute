import { useState } from 'react';
import type { LayerVisibility, ToyGraph } from '../types/contracts';
import { Badge } from './Badge';

interface GraphMapPanelProps {
  graph: ToyGraph;
  closedEdgeIds: string[];
  hasGoogleMapsKey: boolean;
}

// Abstract schematic layout positions ONLY (NOT geographic coordinates / NOT EPSG:4326)
const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  A: { x: 90, y: 150 },
  B: { x: 260, y: 75 },
  C: { x: 260, y: 225 },
  D: { x: 430, y: 150 },
};

const DETOUR_EDGE_IDS = new Set(['ac', 'cd']);

export function GraphMapPanel({
  graph,
  closedEdgeIds,
  hasGoogleMapsKey,
}: GraphMapPanelProps) {
  const [layers, setLayers] = useState<LayerVisibility>({
    graphEdges: true,
    closedAssumption: true,
    detourPath: true,
    odMarkers: true,
    hostedBasemap: false,
  });
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(
    closedEdgeIds[0] ?? graph.edges[0]?.[0] ?? null,
  );
  const [viewMode, setViewMode] = useState<'diagram' | 'table'>('diagram');

  const closedSet = new Set(closedEdgeIds);
  const [origin, destination] = graph.od;
  const selectedEdge = graph.edges.find(([id]) => id === selectedEdgeId) ?? null;

  const toggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      aria-labelledby="map-panel-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="map-panel-heading" className="text-base font-semibold text-slate-900">
              Abstract Network Map &amp; Layers
            </h2>
            <Badge tone="synthetic">Offline schematic</Badge>
            <Badge tone="neutral">No CRS</Badge>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Abstract graph node labels (A, B, C, D) are <strong>not</strong> geographic coordinates.
            Road closures are independent stress-test assumptions.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode('diagram')}
            aria-pressed={viewMode === 'diagram'}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === 'diagram'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Schematic
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-pressed={viewMode === 'table'}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Edge table
          </button>
        </div>
      </div>

      {/* Layer controls */}
      <fieldset className="mt-3">
        <legend className="text-xs font-medium text-slate-700">Visible layers</legend>
        <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-700">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={layers.graphEdges}
              onChange={() => toggleLayer('graphEdges')}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            Directed edges
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={layers.closedAssumption}
              onChange={() => toggleLayer('closedAssumption')}
              className="rounded border-slate-300 text-red-600 focus:ring-red-500"
            />
            Closed assumption
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={layers.detourPath}
              onChange={() => toggleLayer('detourPath')}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            Alternative route
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={layers.odMarkers}
              onChange={() => toggleLayer('odMarkers')}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            OD markers
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={layers.hostedBasemap}
              onChange={() => toggleLayer('hostedBasemap')}
              className="rounded border-slate-300 text-slate-600 focus:ring-slate-500"
            />
            Hosted basemap (Google Maps / deck.gl)
          </label>
        </div>
      </fieldset>

      {/* Explicit missing map key state for optional hosted map */}
      {!hasGoogleMapsKey && (
        <div
          role="note"
          data-testid="map-key-missing"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
        >
          <span className="font-semibold">Optional hosted map key missing:</span>{' '}
          <code>VITE_GOOGLE_MAPS_API_KEY</code> is not configured. Google Maps / deck.gl hosted
          tiles are disabled; showing the offline-capable synthetic schematic instead.
        </div>
      )}

      {layers.hostedBasemap && hasGoogleMapsKey && (
        <div
          role="note"
          className="mt-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900"
        >
          Hosted map key detected, but this synthetic fixture has no geographic CRS (EPSG:4326)
          coordinates. Geographic rendering requires a reviewed GeoJSON snapshot from the geo
          pipeline.
        </div>
      )}

      {/* Diagram or keyboard-accessible table */}
      {viewMode === 'diagram' ? (
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
          <svg
            viewBox="0 0 520 300"
            role="img"
            aria-label={`Abstract directed graph with nodes ${origin} to ${destination}. Closed assumption edges: ${
              closedEdgeIds.length > 0 ? closedEdgeIds.join(', ') : 'none'
            }.`}
            className="mx-auto h-64 w-full max-w-xl"
          >
            <defs>
              <marker
                id="arrow-default"
                markerWidth="8"
                markerHeight="8"
                refX="22"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
              </marker>
              <marker
                id="arrow-closed"
                markerWidth="8"
                markerHeight="8"
                refX="22"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
              </marker>
              <marker
                id="arrow-detour"
                markerWidth="8"
                markerHeight="8"
                refX="22"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#059669" />
              </marker>
            </defs>

            {layers.graphEdges &&
              graph.edges.map(([edgeId, from, to, travelTimeS]) => {
                const start = NODE_POSITIONS[from];
                const end = NODE_POSITIONS[to];
                if (!start || !end) return null;

                const isClosed = closedSet.has(edgeId) && layers.closedAssumption;
                const isDetour = DETOUR_EDGE_IDS.has(edgeId) && layers.detourPath;
                const isSelected = selectedEdgeId === edgeId;

                const stroke = isClosed ? '#dc2626' : isDetour ? '#059669' : '#64748b';
                const marker = isClosed
                  ? 'url(#arrow-closed)'
                  : isDetour
                    ? 'url(#arrow-detour)'
                    : 'url(#arrow-default)';

                const midX = (start.x + end.x) / 2;
                const midY = (start.y + end.y) / 2;
                const labelOffsetY = from === 'A' && to === 'B' ? -12 : from === 'B' ? -12 : 18;

                return (
                  <g
                    key={edgeId}
                    tabIndex={0}
                    role="button"
                    aria-label={`Edge ${edgeId} from ${from} to ${to}, ${travelTimeS} seconds, ${
                      isClosed ? 'closed assumption' : isDetour ? 'alternative route' : 'open'
                    }`}
                    onClick={() => setSelectedEdgeId(edgeId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedEdgeId(edgeId);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <line
                      x1={start.x}
                      y1={start.y}
                      x2={end.x}
                      y2={end.y}
                      stroke={stroke}
                      strokeWidth={isSelected ? 5 : 3}
                      strokeDasharray={isClosed ? '8 5' : undefined}
                      markerEnd={marker}
                    />
                    <rect
                      x={midX - 38}
                      y={midY + labelOffsetY - 12}
                      width="76"
                      height="20"
                      rx="4"
                      fill={isSelected ? '#0f172a' : '#ffffff'}
                      stroke={stroke}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY + labelOffsetY + 2}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={isSelected ? '#ffffff' : '#0f172a'}
                    >
                      {edgeId} ({travelTimeS}s)
                    </text>
                  </g>
                );
              })}

            {Object.entries(NODE_POSITIONS).map(([label, pos]) => {
              const isOrigin = label === origin && layers.odMarkers;
              const isDest = label === destination && layers.odMarkers;
              const fill = isOrigin ? '#4f46e5' : isDest ? '#0f766e' : '#ffffff';
              const textColor = isOrigin || isDest ? '#ffffff' : '#0f172a';
              const stroke = isOrigin ? '#312e81' : isDest ? '#115e59' : '#475569';

              return (
                <g key={label}>
                  <circle cx={pos.x} cy={pos.y} r="20" fill={fill} stroke={stroke} strokeWidth="2.5" />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={textColor}
                  >
                    {label}
                  </text>
                  {isOrigin && (
                    <text
                      x={pos.x}
                      y={pos.y + 36}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#312e81"
                    >
                      Origin
                    </text>
                  )}
                  {isDest && (
                    <text
                      x={pos.x}
                      y={pos.y + 36}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#115e59"
                    >
                      Destination
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {selectedEdge && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs">
              <div>
                <span className="font-semibold text-slate-900">Selected edge: {selectedEdge[0]}</span>{' '}
                <span className="text-slate-600">
                  ({selectedEdge[1]} → {selectedEdge[2]}, base travel time {selectedEdge[3]} s)
                </span>
              </div>
              <Badge tone={closedSet.has(selectedEdge[0]) ? 'danger' : 'success'}>
                {closedSet.has(selectedEdge[0]) ? 'Closed assumption' : 'Open'}
              </Badge>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <caption className="sr-only">
              Keyboard-accessible table of directed edges in the synthetic toy graph
            </caption>
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Edge ID</th>
                <th scope="col" className="px-3 py-2 font-semibold">From</th>
                <th scope="col" className="px-3 py-2 font-semibold">To</th>
                <th scope="col" className="px-3 py-2 font-semibold">Base travel time</th>
                <th scope="col" className="px-3 py-2 font-semibold">Assumption</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {graph.edges.map(([edgeId, from, to, travelTimeS]) => {
                const isClosed = closedSet.has(edgeId);
                return (
                  <tr
                    key={edgeId}
                    className={selectedEdgeId === edgeId ? 'bg-sky-50' : undefined}
                  >
                    <td className="px-3 py-2 font-mono font-medium text-slate-900">
                      <button
                        type="button"
                        onClick={() => setSelectedEdgeId(edgeId)}
                        className="underline decoration-dotted hover:text-sky-700"
                      >
                        {edgeId}
                      </button>
                    </td>
                    <td className="px-3 py-2">{from}</td>
                    <td className="px-3 py-2">{to}</td>
                    <td className="px-3 py-2 tabular-nums">{travelTimeS} s</td>
                    <td className="px-3 py-2">
                      <Badge tone={isClosed ? 'danger' : 'success'}>
                        {isClosed ? 'Closed assumption' : 'Open'}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-slate-500">
        <span>Area: {graph.area_m2.toLocaleString()} m²</span>
        <span>Storage to spill: {graph.storage_m3.toLocaleString()} m³</span>
        <span>OD pair: {origin} → {destination}</span>
      </div>
    </section>
  );
}
