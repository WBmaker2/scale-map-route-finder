import type { RouteCase } from '../../types/routeCase';
import {
  isRouteBlocked,
  isRouteSafe,
  routeTimeMinutes,
} from '../../utils/routeEvaluation';

type ConstraintChecklistProps = {
  mission: RouteCase;
  selectedRouteId: string | null;
};

export default function ConstraintChecklist({
  mission,
  selectedRouteId,
}: ConstraintChecklistProps) {
  const items = mission.constraintLabels;
  if (items.length === 0) return null;

  const routeOk = selectedRouteId
    ? !isRouteBlocked(mission, selectedRouteId)
    : null;
  const safeOk = selectedRouteId
    ? isRouteSafe(mission, selectedRouteId)
    : null;
  const timeOk =
    selectedRouteId && mission.timeLimitMinutes != null
      ? (routeTimeMinutes(mission, selectedRouteId) ?? Infinity) <=
        mission.timeLimitMinutes
      : null;

  return (
    <div className="constraint-box" aria-label="미션 조건">
      <p>
        <strong>확인할 조건</strong>
      </p>
      <ul>
        {items.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      {selectedRouteId && (
        <ul className="constraint-status">
          {routeOk != null && (
            <li className={routeOk ? 'ok' : 'bad'}>
              {routeOk ? '통과 가능한 경로' : '차단·금지 구간 포함'}
            </li>
          )}
          {mission.requiredSafetyTags.length > 0 && safeOk != null && (
            <li className={safeOk ? 'ok' : 'bad'}>
              {safeOk ? '안전 조건 충족' : '안전 조건 미충족'}
            </li>
          )}
          {timeOk != null && (
            <li className={timeOk ? 'ok' : 'bad'}>
              {timeOk
                ? `시간 제한 ${mission.timeLimitMinutes}분 안`
                : `시간 제한 ${mission.timeLimitMinutes}분 초과`}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
