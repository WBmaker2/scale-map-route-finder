import type { RouteCase } from '../../types/routeCase';

type MapCanvasProps = {
  mission: RouteCase;
  highlightRouteId?: string | null;
};

export default function MapCanvas({ mission, highlightRouteId }: MapCanvasProps) {
  const route = highlightRouteId
    ? mission.routes.find((r) => r.id === highlightRouteId)
    : null;
  const highlightSegs = new Set(route?.segmentIds ?? []);

  return (
    <svg className="map-svg" viewBox="0 0 400 220" role="img" aria-label="가상 지도 별빛 마을">
      <text x="8" y="16" fontSize="10">
        가상 지도
      </text>
      {mission.segments.map((seg) => {
        const from = mission.nodes.find((n) => n.id === seg.from)!;
        const to = mission.nodes.find((n) => n.id === seg.to)!;
        const active = highlightSegs.has(seg.id);
        return (
          <line
            key={seg.id}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={active ? '#2563eb' : '#64748b'}
            strokeWidth={active ? 4 : 2}
            strokeDasharray={seg.surface === 'park' ? '6 4' : undefined}
          />
        );
      })}
      {mission.nodes.map((n) => (
        <g key={n.id}>
          <circle
            cx={n.x}
            cy={n.y}
            r={14}
            fill={
              n.type === 'start'
                ? '#fcd34d'
                : n.type === 'destination'
                  ? '#86efac'
                  : '#c4b5fd'
            }
          />
          <text x={n.x} y={n.y + 28} textAnchor="middle" fontSize="11">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
