import type { KeyboardEvent } from 'react';
import type { RouteCase } from '../../types/routeCase';
import {
  findFastestRouteId,
  findShortestRouteId,
  isRouteBlocked,
  isRouteSafe,
  meetsTimeLimit,
} from '../../utils/routeEvaluation';
import {
  studentRouteDistanceM,
  studentRouteTimeMinutes,
} from '../../utils/studentAnswers';
import ConstraintChecklist from './ConstraintChecklist';
import MapCanvas from './MapCanvas';
import MissionStepProgress from './MissionStepProgress';
import useFocusOnMount from './useFocusOnMount';

type Persona = 'delivery' | 'child';

const personaTableLabels: Record<Persona, string> = {
  delivery: '배달원이',
  child: '어린이가',
};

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

function formatDist(value: number | null) {
  return value == null ? '입력 필요' : `${value}m`;
}

function formatTime(value: number | null) {
  return value == null ? '—' : `${Math.round(value * 10) / 10}분`;
}

function conditionLabel(mission: RouteCase, routeId: string) {
  const labels: string[] = [];
  if (isRouteBlocked(mission, routeId)) labels.push('차단 구간 포함');
  if (mission.timeLimitMinutes != null) {
    labels.push(
      meetsTimeLimit(mission, routeId) ? '시간 제한 충족' : '시간 초과',
    );
  }
  if (mission.requiredSafetyTags.length > 0) {
    labels.push(isRouteSafe(mission, routeId) ? '안전 조건 충족' : '안전 조건 미충족');
  }
  return labels.length > 0 ? labels.join(' · ') : '조건 없음';
}

function goalLabel(mission: RouteCase, routeId: string) {
  if (mission.goalId === 'shortest') {
    return routeId === findShortestRouteId(mission) ? '가장 짧음' : '더 짧은 경로 있음';
  }
  if (mission.goalId === 'fastest') {
    return routeId === findFastestRouteId(mission) ? '가장 빠름' : '더 빠른 경로 있음';
  }
  if (mission.goalId === 'safe') {
    return isRouteSafe(mission, routeId)
      ? '목적 조건 충족'
      : '목적 조건 미충족';
  }
  return '목적을 읽고 비교';
}

function personaStatus(mission: RouteCase, routeId: string, persona: Persona) {
  if (persona === 'child') {
    return isRouteSafe(mission, routeId)
      ? '안전 조건 충족'
      : '안전 조건 미충족';
  }
  const fastest = findFastestRouteId(mission);
  return [
    meetsTimeLimit(mission, routeId) ? '시간 제한 충족' : '시간 초과',
    routeId === fastest ? '가장 빠름' : '더 빠른 경로 있음',
  ].join(' · ');
}

function ExcludedRoutes({ mission }: { mission: RouteCase }) {
  const excluded = mission.routes.filter((route) => isRouteBlocked(mission, route.id));
  if (excluded.length === 0) return null;
  return (
    <p className="excluded-routes" role="note">
      비교에서 제외된 경로: {excluded.map((route) => route.label).join(', ')} — 공사·금지 구간이
      포함되어 있어요.
    </p>
  );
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
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const candidates = mission.routes.filter((route) => !isRouteBlocked(mission, route.id));

  const row = (routeId: string) => ({
    dist: studentRouteDistanceM(mission, routeId, answers),
    time: studentRouteTimeMinutes(mission, routeId, answers),
  });

  if (mission.missionType === 'dual-persona') {
    const goal = activePersona;
    const selected = selectedByGoal[goal];
    const personaLabel = personaTableLabels[goal];
    const tableId = `route-comparison-${goal}`;

    const handlePersonaKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const nextPersona: Persona =
        event.key === 'ArrowRight'
          ? goal === 'delivery'
            ? 'child'
            : 'delivery'
          : goal === 'child'
            ? 'delivery'
            : 'child';
      onPersonaChange(nextPersona);
      document.getElementById(`persona-tab-${nextPersona}`)?.focus();
    };

    return (
      <div className="app panel">
        <div className="panel-top">
          <div>
            <p className="mission-chip">미션 5 · 경로 비교</p>
            <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
              경로 비교
            </h2>
          </div>
          <button type="button" className="btn-secondary" onClick={onHome}>
            처음으로
          </button>
        </div>
        <MissionStepProgress current="compare" />
        <p className="goal-banner">
          {goal === 'delivery'
            ? '배달원: 시간 제한을 확인하고 가장 빠른 길을 고르세요.'
            : '어린이: 횡단보도가 있는 안전한 길을 고르세요.'}
        </p>
        <p className="notice">거리는 여러분이 입력한 구간 합계예요. 조건·목적 열도 함께 읽어 보세요.</p>
        <div className="tabs" role="tablist" aria-label="경로를 고를 사람">
          <button
            type="button"
            role="tab"
            id="persona-tab-delivery"
            aria-selected={activePersona === 'delivery'}
            aria-controls="route-comparison-delivery"
            tabIndex={activePersona === 'delivery' ? 0 : -1}
            className={activePersona === 'delivery' ? 'tab active' : 'tab'}
            onClick={() => onPersonaChange('delivery')}
            onKeyDown={handlePersonaKeyDown}
          >
            배달원
          </button>
          <button
            type="button"
            role="tab"
            id="persona-tab-child"
            aria-selected={activePersona === 'child'}
            aria-controls="route-comparison-child"
            tabIndex={activePersona === 'child' ? 0 : -1}
            className={activePersona === 'child' ? 'tab active' : 'tab'}
            onClick={() => onPersonaChange('child')}
            onKeyDown={handlePersonaKeyDown}
          >
            어린이
          </button>
        </div>
        <div className="split-layout">
          <div className="split-map">
            <MapCanvas mission={mission} highlightRouteId={selected} />
          </div>
          <div className="split-controls">
            <div id={tableId} role="tabpanel" aria-labelledby={`persona-tab-${goal}`}>
              <ConstraintChecklist mission={mission} selectedRouteId={selected ?? null} />
              <table>
                <caption className="sr-only">
                  {personaLabel} 고를 경로 비교표
                </caption>
                <thead>
                  <tr>
                    <th>경로</th>
                    <th>내 거리</th>
                    <th>예상 시간</th>
                    <th>조건·목적</th>
                    <th>선택</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((route) => {
                    const values = row(route.id);
                    return (
                      <tr key={route.id} className={selected === route.id ? 'row-selected' : undefined}>
                        <td data-label="경로">{route.label}</td>
                        <td data-label="내 거리">{formatDist(values.dist)}</td>
                        <td data-label="예상 시간">{formatTime(values.time)}</td>
                        <td data-label="조건·목적">{personaStatus(mission, route.id, goal)}</td>
                        <td data-label="선택">
                          <button
                            type="button"
                            aria-pressed={selected === route.id}
                            onClick={() => onSelectByGoal(goal, route.id)}
                          >
                            {selected === route.id ? '선택됨' : '선택'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <ExcludedRoutes mission={mission} />
            </div>
            <button
              type="button"
              className={selectedByGoal.delivery && selectedByGoal.child ? 'gi-pulse' : undefined}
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
          <p className="mission-chip">미션 {mission.id.replace('mission-', '')} · 경로 비교</p>
        <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
          경로 비교
        </h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="compare" />
      <p className="goal-banner">{mission.constraintLabels.join(' · ')}</p>
      <p className="notice">거리는 여러분이 입력한 구간 합계예요. 조건·목적 열도 함께 읽어 보세요.</p>
      <div className="split-layout">
        <div className="split-map">
          <MapCanvas mission={mission} highlightRouteId={selectedRoute} />
        </div>
        <div className="split-controls">
          <ConstraintChecklist mission={mission} selectedRouteId={selectedRoute} />
          <table>
            <caption className="sr-only">미션 경로 비교표</caption>
            <thead>
              <tr>
                <th>경로</th>
                <th>내 거리</th>
                <th>예상 시간</th>
                <th>조건·목적</th>
                <th>선택</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((route) => {
                const values = row(route.id);
                return (
                  <tr key={route.id} className={selectedRoute === route.id ? 'row-selected' : undefined}>
                    <td data-label="경로">{route.label}</td>
                    <td data-label="내 거리">{formatDist(values.dist)}</td>
                    <td data-label="예상 시간">{formatTime(values.time)}</td>
                    <td data-label="조건·목적">
                      {conditionLabel(mission, route.id)} · {goalLabel(mission, route.id)}
                    </td>
                    <td data-label="선택">
                      <button
                        type="button"
                        aria-pressed={selectedRoute === route.id}
                        onClick={() => onSelectRoute(route.id)}
                      >
                        {selectedRoute === route.id ? '선택됨' : '선택'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <ExcludedRoutes mission={mission} />
          <button
            type="button"
            className={selectedRoute ? 'gi-pulse' : undefined}
            disabled={!selectedRoute}
            onClick={onSubmit}
          >
            결과 보기
          </button>
        </div>
      </div>
    </div>
  );
}
