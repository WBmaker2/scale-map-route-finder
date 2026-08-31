import type { RouteCase } from '../../types/routeCase';

type MapCanvasProps = {
  mission: RouteCase;
  highlightRouteId?: string | null;
  /** 측정 중인 단일 구간 id */
  activeSegmentId?: string | null;
  showLegend?: boolean;
};

export default function MapCanvas({
  mission,
  highlightRouteId,
  activeSegmentId,
  showLegend = true,
}: MapCanvasProps) {
  const startLabel =
    mission.nodes.find((node) => node.id === mission.startId)?.label ?? '출발점';
  const destinationLabel =
    mission.nodes.find((node) => node.id === mission.destinationId)?.label ?? '목적지';
  const route = highlightRouteId
    ? mission.routes.find((r) => r.id === highlightRouteId)
    : null;
  const highlightSegs = new Set(route?.segmentIds ?? []);
  if (highlightRouteId && !route) {
    const seg = mission.segments.find((s) => s.id === highlightRouteId);
    if (seg) highlightSegs.add(seg.id);
  }
  if (activeSegmentId) highlightSegs.add(activeSegmentId);

  const hasConstruction = mission.segments.some(
    (s) => s.blocked || s.safetyTags.includes('construction'),
  );
  const hasCrosswalk = mission.segments.some((s) =>
    s.safetyTags.includes('crosswalk'),
  );

  return (
    <div className="map-wrap">
      <svg
        className="map-svg"
        viewBox="0 0 400 220"
        role="img"
        aria-label={`가상 지도 별빛 마을, ${startLabel}에서 ${destinationLabel}까지`}
        aria-describedby="map-description"
      >
        <defs>
          <pattern id="grass" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#d4e8c8" />
            <circle cx="4" cy="4" r="1.2" fill="#b8d4a8" />
            <circle cx="12" cy="10" r="1" fill="#b8d4a8" />
          </pattern>
        </defs>
        <rect width="400" height="220" fill="url(#grass)" rx="8" />
        <text x="10" y="18" fontSize="11" fontWeight="700" fill="#1e2a3a">
          별빛 마을
        </text>
        {mission.segments.map((seg) => {
          const from = mission.nodes.find((n) => n.id === seg.from)!;
          const to = mission.nodes.find((n) => n.id === seg.to)!;
          const active = highlightSegs.has(seg.id);
          const blocked = Boolean(seg.blocked);
          const cross = seg.safetyTags.includes('crosswalk');
          return (
            <g key={seg.id}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={
                  blocked
                    ? '#b45309'
                    : active
                      ? '#1d4ed8'
                      : cross
                        ? '#0f766e'
                        : '#475569'
                }
                strokeWidth={active ? 8 : blocked ? 5 : 5}
                strokeDasharray={
                  blocked ? '8 5' : seg.surface === 'park' ? '6 4' : undefined
                }
                strokeLinecap="round"
              />
              {active && (
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="#93c5fd"
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={0.9}
                />
              )}
            </g>
          );
        })}
        {mission.nodes.map((n) => {
          const isActiveEnd =
            activeSegmentId &&
            mission.segments.some(
              (s) =>
                s.id === activeSegmentId &&
                (s.from === n.id || s.to === n.id),
            );
          return (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y}
                r={isActiveEnd ? 16 : 14}
                fill={
                  n.type === 'start'
                    ? '#fcd34d'
                    : n.type === 'destination'
                      ? '#86efac'
                      : n.type === 'crossing'
                        ? '#5eead4'
                        : '#c4b5fd'
                }
                stroke={isActiveEnd ? '#1d4ed8' : '#1e2a3a'}
                strokeWidth={isActiveEnd ? 3 : 1.5}
              />
              {n.type === 'crossing' && (
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                >
                  十
                </text>
              )}
              <text
                x={n.x}
                y={n.y + 30}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1e2a3a"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="sr-only" id="map-description">
        {startLabel}에서 {destinationLabel}까지 이어지는 {mission.segments.length}개 구간의
        가상 지도입니다.
        파란색으로 강조된 선은 지금 살펴보는 경로 또는 구간입니다.
      </p>
      {showLegend && (
        <ul className="map-legend" aria-label="지도 범례">
          {hasCrosswalk && <li className="leg-cross">횡단보도 길</li>}
          {hasConstruction && <li className="leg-block">공사·금지 구간</li>}
          {!hasCrosswalk && !hasConstruction && <li className="leg-road">일반 길</li>}
          <li className="leg-active">지금 재는 길</li>
        </ul>
      )}
    </div>
  );
}
