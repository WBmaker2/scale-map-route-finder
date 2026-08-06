import type { RouteCase } from '../../types/routeCase';
import { isRouteBlocked, isRouteSafe } from '../../utils/routeEvaluation';
import {
  studentRouteDistanceM,
  studentRouteTimeMinutes,
} from '../../utils/studentAnswers';
import ConstraintChecklist from './ConstraintChecklist';
import MapCanvas from './MapCanvas';

type Persona = 'delivery' | 'child';

type RouteCompareTableProps = {
  mission: RouteCase;
  answers: Record<string, number>;
  selectedRoute: string | null;
  onSelectRoute: (routeId: string) => void;
  selectedByGoal: Partial<Record<Persona, string>>;
  onSelectByGoal: (goal: Persona, routeId: string) => void;
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  onSubmit: () => void;
  onHome: () => void;
};

function formatDist(v: number | null) {
  return v == null ? '입력 필요' : `${v}m`;
}

function formatTime(v: number | null) {
  return v == null ? '—' : `${Math.round(v * 10) / 10}분`;
}

export default function RouteCompareTable({
  mission,
  answers,
  selectedRoute,
  onSelectRoute,
  selectedByGoal,
  onSelectByGoal,
  activePersona,
  onPersonaChange,
  onSubmit,
  onHome,
}: RouteCompareTableProps) {
  const candidates = mission.routes.filter((r) => !isRouteBlocked(mission, r.id));

  const row = (routeId: string) => ({
    dist: studentRouteDistanceM(mission, routeId, answers),
    time: studentRouteTimeMinutes(mission, routeId, answers),
  });

  if (mission.missionType === 'dual-persona') {
    const goal = activePersona;
    return (
      <div className="app panel">
        <div className="panel-top">
          <div>
            <p className="mission-chip">미션 5 · 경로 비교</p>
            <h2>경로 비교</h2>
          </div>
          <button type="button" className="btn-secondary" onClick={onHome}>
            처음으로
          </button>
        </div>
        <p className="goal-banner">
          {goal === 'delivery'
            ? '배달원: 빨리 도착하는 길을 고르세요.'
            : '어린이: 횡단보도가 있는 안전한 길을 고르세요.'}
        </p>
        <p className="notice">거리는 여러분이 입력한 구간 합계예요.</p>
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
        <div className="split-layout">
          <div className="split-map">
            <MapCanvas
              mission={mission}
              highlightRouteId={selectedByGoal[goal]}
            />
          </div>
          <div className="split-controls">
            <ConstraintChecklist
              mission={mission}
              selectedRouteId={selectedByGoal[goal] ?? null}
            />
            <table>
              <thead>
                <tr>
                  <th>경로</th>
                  <th>내 거리</th>
                  <th>예상 시간</th>
                  <th>안전</th>
                  <th>선택</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((r) => {
                  const { dist, time } = row(r.id);
                  return (
                    <tr
                      key={r.id}
                      className={
                        selectedByGoal[goal] === r.id ? 'row-selected' : undefined
                      }
                    >
                      <td>{r.label}</td>
                      <td>{formatDist(dist)}</td>
                      <td>{formatTime(time)}</td>
                      <td>
                        {isRouteSafe(mission, r.id)
                          ? '안전 조건 OK'
                          : '조건 확인'}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => onSelectByGoal(goal, r.id)}
                        >
                          {selectedByGoal[goal] === r.id ? '선택됨' : '선택'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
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
        </div>
      </div>
    );
  }

  return (
    <div className="app panel">
      <div className="panel-top">
        <div>
          <p className="mission-chip">
            미션 {mission.id.replace('mission-', '')} · 경로 비교
          </p>
          <h2>경로 비교</h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <p className="goal-banner">
        {mission.constraintLabels[0] ?? '목적에 맞는 경로를 고르세요.'}
      </p>
      <p className="notice">거리는 여러분이 입력한 구간 합계예요.</p>
      <div className="split-layout">
        <div className="split-map">
          <MapCanvas mission={mission} highlightRouteId={selectedRoute} />
        </div>
        <div className="split-controls">
          <ConstraintChecklist
            mission={mission}
            selectedRouteId={selectedRoute}
          />
          <table>
            <thead>
              <tr>
                <th>경로</th>
                <th>내 거리</th>
                <th>예상 시간</th>
                <th>선택</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((r) => {
                const { dist, time } = row(r.id);
                return (
                  <tr
                    key={r.id}
                    className={selectedRoute === r.id ? 'row-selected' : undefined}
                  >
                    <td>{r.label}</td>
                    <td>{formatDist(dist)}</td>
                    <td>{formatTime(time)}</td>
                    <td>
                      <button type="button" onClick={() => onSelectRoute(r.id)}>
                        {selectedRoute === r.id ? '선택됨' : '선택'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button type="button" disabled={!selectedRoute} onClick={onSubmit}>
            결과 보기
          </button>
        </div>
      </div>
    </div>
  );
}
