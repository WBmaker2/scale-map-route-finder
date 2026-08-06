import type { RouteCase } from '../types/routeCase';
import { scaleMatchEqual } from './routeEvaluation';

type Persona = 'delivery' | 'child';

/** 결과 화면에서 미션 성공 여부 */
export function isMissionSuccess(
  mission: RouteCase,
  selectedRoute: string | null,
  selectedByGoal: Partial<Record<Persona, string>>,
): boolean {
  if (mission.missionType === 'dual-persona') {
    return Boolean(
      mission.acceptedRouteIdsByGoal.delivery?.includes(
        selectedByGoal.delivery ?? '',
      ) &&
        mission.acceptedRouteIdsByGoal.child?.includes(
          selectedByGoal.child ?? '',
        ),
    );
  }
  if (mission.missionType === 'dual-scale') {
    return mission.segments.every((s) => scaleMatchEqual(mission, s.id));
  }
  return (
    mission.acceptedRouteIdsByGoal[mission.goalId]?.includes(
      selectedRoute ?? '',
    ) ?? false
  );
}
