import type { RouteCase } from '../../types/routeCase';
import {
  isRouteBlocked,
  isRouteSafe,
  routeDistanceM,
  routeTimeMinutes,
} from '../../utils/routeEvaluation';
import MapCanvas from './MapCanvas';

type Persona = 'delivery' | 'child';

type RouteCompareTableProps = {
  mission: RouteCase;
  selectedRoute: string | null;
  onSelectRoute: (routeId: string) => void;
  selectedByGoal: Partial<Record<Persona, string>>;
  onSelectByGoal: (goal: Persona, routeId: string) => void;
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  onSubmit: () => void;
};

export default function RouteCompareTable({
  mission,
  selectedRoute,
  onSelectRoute,
  selectedByGoal,
  onSelectByGoal,
  activePersona,
  onPersonaChange,
  onSubmit,
}: RouteCompareTableProps) {
  const candidates = mission.routes.filter((r) => !isRouteBlocked(mission, r.id));

  if (mission.missionType === 'dual-persona') {
    const goal = activePersona;
    return (
      <div className="app panel">
        <h2>경로 비교</h2>
        <div className="tabs">
          <button
            type="button"
            className={activePersona === 'delivery' ? 'tab active' : 'tab'}
            onClick={() => onPersonaChange('delivery')}
          >
            배달원
          </button>
          <button
            type="button"
            className={activePersona === 'child' ? 'tab active' : 'tab'}
            onClick={() => onPersonaChange('child')}
          >
            어린이
          </button>
        </div>
        <MapCanvas mission={mission} highlightRouteId={selectedByGoal[goal]} />
        <table>
          <thead>
            <tr>
              <th>경로</th>
              <th>거리</th>
              <th>시간</th>
              <th>안전</th>
              <th>선택</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((r) => (
              <tr key={r.id}>
                <td>{r.label}</td>
                <td>{routeDistanceM(mission, r.id)}m</td>
                <td>{routeTimeMinutes(mission, r.id)}분</td>
                <td>{isRouteSafe(mission, r.id) ? '안전 조건 OK' : '조건 확인'}</td>
                <td>
                  <button type="button" onClick={() => onSelectByGoal(goal, r.id)}>
                    {selectedByGoal[goal] === r.id ? '선택됨' : '선택'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          disabled={!selectedByGoal.delivery || !selectedByGoal.child}
          onClick={onSubmit}
        >
          결과 보기
        </button>
      </div>
    );
  }

  return (
    <div className="app panel">
      <h2>경로 비교</h2>
      <MapCanvas mission={mission} highlightRouteId={selectedRoute} />
      <table>
        <thead>
          <tr>
            <th>경로</th>
            <th>거리</th>
            <th>시간(분)</th>
            <th>선택</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((r) => (
            <tr key={r.id}>
              <td>{r.label}</td>
              <td>{routeDistanceM(mission, r.id)}m</td>
              <td>{routeTimeMinutes(mission, r.id)}</td>
              <td>
                <button type="button" onClick={() => onSelectRoute(r.id)}>
                  {selectedRoute === r.id ? '선택됨' : '선택'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" disabled={!selectedRoute} onClick={onSubmit}>
        결과 보기
      </button>
    </div>
  );
}
