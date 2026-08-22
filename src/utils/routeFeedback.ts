import type { RouteCase } from '../types/routeCase';
import {
  findFastestRouteId,
  findShortestRouteId,
  isRouteSafe,
  meetsTimeLimit,
} from './routeEvaluation';
import { isMissionSuccess } from './missionSuccess';

type Persona = 'delivery' | 'child';

export function routeChoiceFeedback(
  mission: RouteCase,
  selectedRoute: string | null,
  selectedByGoal: Partial<Record<Persona, string>>,
): string | null {
  if (isMissionSuccess(mission, selectedRoute, selectedByGoal)) return null;

  if (mission.missionType === 'dual-persona') {
    if (!selectedByGoal.delivery || !selectedByGoal.child) {
      return '배달원과 어린이의 경로를 모두 선택해 보세요.';
    }
    if (!isRouteSafe(mission, selectedByGoal.child)) {
      return '어린이 경로에는 횡단보도 조건이 필요해요.';
    }
    return '두 사람의 목적을 각각 비교해 보세요.';
  }

  if (!selectedRoute) return '먼저 경로를 선택해 보세요.';

  if (mission.goalId === 'fastest' && meetsTimeLimit(mission, selectedRoute)) {
    if (selectedRoute !== findFastestRouteId(mission)) {
      return '시간 제한은 지켰지만 더 빠른 경로가 있어요.';
    }
  }

  if (mission.goalId === 'safe' && !isRouteSafe(mission, selectedRoute)) {
    const safetyWord = mission.requiredSafetyTags.includes('crosswalk')
      ? '횡단보도'
      : '안전';
    const timePrefix = meetsTimeLimit(mission, selectedRoute)
      ? '시간은 맞지만 '
      : '';
    return `이 경로는 ${timePrefix}${safetyWord} 조건을 만족하지 않아요.`;
  }

  if (mission.goalId === 'shortest' && selectedRoute !== findShortestRouteId(mission)) {
    return '이 경로보다 실제 거리가 짧은 경로가 있어요.';
  }

  return '다시 거리와 조건을 비교해 보세요.';
}
