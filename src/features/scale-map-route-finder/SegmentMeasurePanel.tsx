import { useState } from 'react';
import type { RouteCase } from '../../types/routeCase';
import {
  alternateMapLengthCm,
  mapToRealDistanceM,
  scaleToMetersPerCm,
} from '../../utils/scaleCalculation';
import MapCanvas from './MapCanvas';
import ModelRuler from './ModelRuler';

type SegmentMeasurePanelProps = {
  mission: RouteCase;
  title: string;
  answers: Record<string, number>;
  onAnswerChange: (segmentId: string, value: number) => void;
  useAlternateScale?: boolean;
  highlightRouteId?: string | null;
  nextLabel: string;
  onNext: () => void;
};

export default function SegmentMeasurePanel({
  mission,
  title,
  answers,
  onAnswerChange,
  useAlternateScale = false,
  highlightRouteId,
  nextLabel,
  onNext,
}: SegmentMeasurePanelProps) {
  const scale = useAlternateScale ? mission.alternateScale! : mission.scale;
  const metersPerCm = scaleToMetersPerCm(scale);
  const segIds = [...new Set(mission.segments.map((s) => s.id))];
  const [index, setIndex] = useState(0);

  const expectedFor = (sid: string) => {
    const seg = mission.segments.find((s) => s.id === sid)!;
    if (useAlternateScale) {
      const altCm = alternateMapLengthCm(
        seg.mapLengthCm,
        mission.scale,
        mission.alternateScale!,
        seg.alternateMapLengthCm,
      );
      return { mapCm: altCm, realM: mapToRealDistanceM(altCm, scale), seg };
    }
    return {
      mapCm: seg.mapLengthCm,
      realM: mapToRealDistanceM(seg.mapLengthCm, scale),
      seg,
    };
  };

  const nodeLabel = (id: string) =>
    mission.nodes.find((n) => n.id === id)?.label ?? id;

  const allOk = segIds.every(
    (sid) => Number(answers[sid]) === expectedFor(sid).realM,
  );
  const sid = segIds[index];
  const { mapCm, realM, seg } = expectedFor(sid);
  const input = answers[sid] ?? '';
  const ok = Number(input) === realM;

  return (
    <div className="app panel">
      <h2>{title}</h2>
      <div className="how-to">
        <p>
          <strong>하는 방법</strong>
        </p>
        <ol>
          <li>모형 자의 칸을 세어 지도 길이(cm)를 확인해요.</li>
          <li>
            축척을 곱해요: 지도 cm × {metersPerCm}m = 실제 거리(m)
          </li>
          <li>아래 칸에 실제 거리(m)를 입력해요.</li>
        </ol>
        <p className="scale-chip">{scale.label}</p>
      </div>
      <MapCanvas mission={mission} highlightRouteId={highlightRouteId} />

      <div className="segment-row">
        <p className="segment-label">
          구간 {index + 1}/{segIds.length}: {nodeLabel(seg.from)} →{' '}
          {nodeLabel(seg.to)}
        </p>
        <ModelRuler
          lengthCm={mapCm}
          label={`${nodeLabel(seg.from)}에서 ${nodeLabel(seg.to)}까지, 지도 ${mapCm}센티미터`}
        />
        <p className="calc-hint">
          계산식: {mapCm}cm × {metersPerCm}m = ? m
        </p>
        <label>
          실제 거리(m)
          <input
            type="number"
            value={input}
            onChange={(e) => onAnswerChange(sid, Number(e.target.value))}
            aria-label={`${nodeLabel(seg.from)}에서 ${nodeLabel(seg.to)}, 실제 거리 미터`}
          />
        </label>
        {input !== '' && !ok && (
          <p className="feedback">축척과 단위를 다시 확인해 보세요.</p>
        )}
        {ok && <p className="success">맞아요! 실제 거리는 {realM}m예요.</p>}
      </div>

      <div className="step-nav">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
        >
          이전 구간
        </button>
        {index < segIds.length - 1 ? (
          <button
            type="button"
            disabled={!ok}
            onClick={() => setIndex((i) => i + 1)}
          >
            다음 구간
          </button>
        ) : (
          <button type="button" disabled={!allOk} onClick={onNext}>
            {nextLabel}
          </button>
        )}
      </div>
    </div>
  );
}
