import type { RouteCase } from '../../types/routeCase';
import {
  formatScaleFormula,
  scaleToMetersPerCm,
} from '../../utils/scaleCalculation';
import MapCanvas from './MapCanvas';
import ModelRuler from './ModelRuler';
import MissionStepProgress from './MissionStepProgress';
import useFocusOnMount from './useFocusOnMount';

export default function ScaleGuide({
  mission,
  onConfirm,
  onHome,
}: {
  mission: RouteCase;
  onConfirm: () => void;
  onHome: () => void;
}) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const metersPerCm = scaleToMetersPerCm(mission.scale);

  return (
    <div className="app panel">
      <div className="panel-top">
        <div>
          <p className="mission-chip">
            미션 {mission.id.replace('mission-', '')} · {mission.title}
          </p>
          <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
            축척 확인
          </h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="scale" />
      <MapCanvas mission={mission} />
      <div className="how-to">
        <p>
          <strong>축척 약속</strong>
        </p>
        <p className="scale-chip">{mission.scale.label}</p>
        <p>
          숫자 축척: 1 :{' '}
          {mission.scale.ratioDenominator?.toLocaleString() ?? '—'}
        </p>
        <p>
          지도에서 1cm는 실제로 <strong>{metersPerCm}m</strong>예요.
        </p>
        <p>예시 모형 자(3cm):</p>
        <ModelRuler lengthCm={3} />
        <p className="calc-hint">
          예: {formatScaleFormula(3, metersPerCm, 3 * metersPerCm)}
        </p>
      </div>
      <button type="button" className="gi-pulse" onClick={onConfirm}>
        확인했어요
      </button>
    </div>
  );
}
