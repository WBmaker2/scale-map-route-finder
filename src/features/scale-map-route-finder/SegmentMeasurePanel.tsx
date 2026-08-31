import { useEffect, useRef, useState } from 'react';
import type { RouteCase } from '../../types/routeCase';
import {
  alternateMapLengthCm,
  formatScaleFormula,
  mapToRealDistanceM,
  scaleToMetersPerCm,
} from '../../utils/scaleCalculation';
import { measurableSegmentIds } from '../../utils/studentAnswers';
import { stepwiseWrongFeedback } from '../../utils/wrongFeedback';
import DistanceInput from './DistanceInput';
import MapCanvas from './MapCanvas';
import ModelRuler from './ModelRuler';
import MissionStepProgress from './MissionStepProgress';
import useFocusOnMount from './useFocusOnMount';

export type HintMode = 'guide' | 'challenge';

type SegmentMeasurePanelProps = {
  mission: RouteCase;
  title: string;
  answers: Record<string, number>;
  onAnswerChange: (segmentId: string, value: number | null) => void;
  useAlternateScale?: boolean;
  highlightRouteId?: string | null;
  nextLabel: string;
  onNext: () => void;
  onHome: () => void;
  goalReminder?: string;
  hintMode: HintMode;
  onHintModeChange: (mode: HintMode) => void;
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
  onHome,
  goalReminder,
  hintMode,
  onHintModeChange,
}: SegmentMeasurePanelProps) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const inputRef = useRef<HTMLInputElement>(null);
  const scale = useAlternateScale ? mission.alternateScale! : mission.scale;
  const metersPerCm = scaleToMetersPerCm(scale);
  const segIds = measurableSegmentIds(mission);
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const safeIndex = Math.min(index, Math.max(0, segIds.length - 1));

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
  const sid = segIds[safeIndex];
  const { mapCm, realM, seg } = expectedFor(sid);
  const hasAnswer = Object.prototype.hasOwnProperty.call(answers, sid);
  const input = hasAnswer ? answers[sid] : '';
  const ok = hasAnswer && Number(input) === realM;
  const guide = hintMode === 'guide';
  const wrongCount = attempts[sid] ?? 0;

  useEffect(() => {
    if (safeIndex > 0 || useAlternateScale) inputRef.current?.focus();
  }, [safeIndex, useAlternateScale]);

  const handleDistance = (v: number | null) => {
    onAnswerChange(sid, v);
    if (v != null && !Number.isNaN(v) && v !== realM) {
      setAttempts((a) => ({ ...a, [sid]: (a[sid] ?? 0) + 1 }));
    }
  };

  return (
    <div className="app panel">
      <div className="panel-top">
        <div>
          <p className="mission-chip">
            미션 {mission.id.replace('mission-', '')} · 측정 {safeIndex + 1}/
            {segIds.length}
          </p>
          <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
            {title}
          </h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="measure" />
      {goalReminder && <p className="goal-banner">{goalReminder}</p>}
      <div className="hint-toggle" role="group" aria-label="힌트 모드">
        <button
          type="button"
          className={guide ? 'tab active' : 'tab'}
          onClick={() => onHintModeChange('guide')}
        >
          안내 모드
        </button>
        <button
          type="button"
          className={!guide ? 'tab active' : 'tab'}
          onClick={() => onHintModeChange('challenge')}
        >
          도전 모드
        </button>
      </div>
      <div className="split-layout">
        <div className="split-map">
          <MapCanvas
            mission={mission}
            highlightRouteId={highlightRouteId}
            activeSegmentId={sid}
          />
        </div>
        <div className="split-controls">
          <div className="how-to">
            <p>
              <strong>하는 방법</strong>
            </p>
            <ol>
              <li>파란 길의 칸 수를 세요.</li>
              <li>칸 수에 {metersPerCm}m를 곱해요.</li>
              <li>답을 m 단위로 입력해요.</li>
            </ol>
            <p className="scale-chip">{scale.label}</p>
            {!guide && (
              <p className="notice">도전: 계산식 힌트 없이 스스로 곱해 보세요.</p>
            )}
          </div>

          <div className="segment-row">
            <p className="segment-label">
              {nodeLabel(seg.from)} → {nodeLabel(seg.to)}
            </p>
            <ModelRuler
              lengthCm={mapCm}
              revealLength={guide}
              label={`${nodeLabel(seg.from)}에서 ${nodeLabel(seg.to)}까지 모형 자`}
            />
            {guide && (
              <p className="calc-hint">
                계산식: {formatScaleFormula(mapCm, metersPerCm)}
              </p>
            )}
            {!guide && (
              <p className="calc-hint muted-hint">
                힌트: 칸 수 × {metersPerCm}m = 실제 거리(m)
              </p>
            )}
            <DistanceInput
              id={`seg-${sid}`}
              label="실제 거리(m)"
              inputRef={inputRef}
              value={input === '' || Number.isNaN(Number(input)) ? '' : Number(input)}
              onChange={(v) => handleDistance(Number.isNaN(v) ? null : v)}
              aria-label={`${nodeLabel(seg.from)}에서 ${nodeLabel(seg.to)}, 실제 거리 미터`}
            />
            {hasAnswer && !ok && (
              <p className="feedback" role="status" aria-live="polite">
                {stepwiseWrongFeedback(
                  wrongCount,
                  metersPerCm,
                  mapCm,
                  guide || wrongCount >= 3,
                )}
              </p>
            )}
            {ok && (
              <p className="success" role="status" aria-live="polite">
                맞아요! 실제 거리는 {realM}m예요.
              </p>
            )}
          </div>

          <div className="step-nav">
            <button
              type="button"
              className="btn-secondary"
              disabled={safeIndex === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              이전 구간
            </button>
            {safeIndex < segIds.length - 1 ? (
                <button
                  type="button"
                  className={ok ? 'gi-pulse' : undefined}
                  disabled={!ok}
                onClick={() => setIndex((i) => i + 1)}
              >
                다음 구간
              </button>
            ) : (
              <button
                type="button"
                className={allOk ? 'gi-pulse' : undefined}
                disabled={!allOk}
                onClick={onNext}
              >
                {nextLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
