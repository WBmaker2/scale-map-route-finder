import type { RouteCase } from '../types/routeCase';
import { isRouteBlocked } from './routeEvaluation';

/** 후보(비차단) 경로에 쓰이는 구간만 — 측정 대상 */
export function measurableSegmentIds(mission: RouteCase): string[] {
  const ids = new Set<string>();
  for (const route of mission.routes) {
    if (isRouteBlocked(mission, route.id)) continue;
    route.segmentIds.forEach((sid) => ids.add(sid));
  }
  return [...ids];
}

/** 학생 입력으로 경로 실제 거리(m) 합산. 미입력 구간 있으면 null */
export function studentRouteDistanceM(
  mission: RouteCase,
  routeId: string,
  answers: Record<string, number>,
): number | null {
  const route = mission.routes.find((r) => r.id === routeId);
  if (!route) return null;
  let total = 0;
  for (const sid of route.segmentIds) {
    const v = answers[sid];
    if (v == null || Number.isNaN(v)) return null;
    total += v;
  }
  return total;
}

/** 학생 입력 거리 ÷ 구간 속도로 예상 시간(분) */
export function studentRouteTimeMinutes(
  mission: RouteCase,
  routeId: string,
  answers: Record<string, number>,
): number | null {
  const route = mission.routes.find((r) => r.id === routeId);
  if (!route) return null;
  let total = 0;
  for (const sid of route.segmentIds) {
    const v = answers[sid];
    const seg = mission.segments.find((s) => s.id === sid);
    if (v == null || Number.isNaN(v) || !seg) return null;
    total += v / seg.speedMPerMin;
  }
  return total;
}

export function nextMissionId(currentId: string | null): string | null {
  const order = [
    'mission-0',
    'mission-1',
    'mission-2',
    'mission-3',
    'mission-4',
    'mission-5',
  ];
  if (!currentId) return 'mission-1';
  const i = order.indexOf(currentId);
  if (i < 0 || i >= order.length - 1) return null;
  return order[i + 1];
}
