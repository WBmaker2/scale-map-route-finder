import type { GoalId, RouteCase, RouteSegment } from '../types/routeCase';
import {
  alternateMapLengthCm,
  mapToRealDistanceM,
  scaleToMetersPerCm,
} from './scaleCalculation';

export function getRouteSegments(
  routeCase: RouteCase,
  routeId: string,
): RouteSegment[] {
  const route = routeCase.routes.find((r) => r.id === routeId);
  if (!route) return [];
  return route.segmentIds
    .map((sid) => routeCase.segments.find((s) => s.id === sid))
    .filter((s): s is RouteSegment => s != null);
}

export function routeDistanceM(routeCase: RouteCase, routeId: string): number {
  return getRouteSegments(routeCase, routeId).reduce(
    (sum, seg) => sum + mapToRealDistanceM(seg.mapLengthCm, routeCase.scale),
    0,
  );
}

export function routeTimeMinutes(routeCase: RouteCase, routeId: string): number {
  return getRouteSegments(routeCase, routeId).reduce((sum, seg) => {
    const distance = mapToRealDistanceM(seg.mapLengthCm, routeCase.scale);
    return sum + distance / seg.speedMPerMin;
  }, 0);
}

export function isRouteBlocked(routeCase: RouteCase, routeId: string): boolean {
  return getRouteSegments(routeCase, routeId).some((seg) => seg.blocked);
}

export function isRouteSafe(routeCase: RouteCase, routeId: string): boolean {
  if (isRouteBlocked(routeCase, routeId)) return false;
  const tags = new Set<string>();
  getRouteSegments(routeCase, routeId).forEach((seg) => {
    seg.safetyTags.forEach((t) => tags.add(t));
  });
  if (!routeCase.requiredSafetyTags.every((t) => tags.has(t))) return false;
  if (routeCase.forbiddenTags?.some((t) => tags.has(t))) return false;
  return true;
}

export function meetsTimeLimit(routeCase: RouteCase, routeId: string): boolean {
  if (routeCase.timeLimitMinutes == null) return true;
  return routeTimeMinutes(routeCase, routeId) <= routeCase.timeLimitMinutes;
}

export function candidateRouteIds(routeCase: RouteCase): string[] {
  return routeCase.routes
    .filter((r) => !isRouteBlocked(routeCase, r.id))
    .map((r) => r.id);
}

export function findShortestRouteId(routeCase: RouteCase): string | null {
  const ids = candidateRouteIds(routeCase);
  if (ids.length === 0) return null;
  return ids.reduce((best, id) =>
    routeDistanceM(routeCase, id) < routeDistanceM(routeCase, best) ? id : best,
  );
}

export function findFastestRouteId(routeCase: RouteCase): string | null {
  const ids = candidateRouteIds(routeCase).filter((id) =>
    meetsTimeLimit(routeCase, id),
  );
  if (ids.length === 0) return null;
  return ids.reduce((best, id) =>
    routeTimeMinutes(routeCase, id) < routeTimeMinutes(routeCase, best)
      ? id
      : best,
  );
}

export function isAcceptedRoute(
  routeCase: RouteCase,
  goalId: GoalId,
  routeId: string,
): boolean {
  return routeCase.acceptedRouteIdsByGoal[goalId]?.includes(routeId) ?? false;
}

export function scaleMatchEqual(
  routeCase: RouteCase,
  segmentId: string,
): boolean {
  if (!routeCase.alternateScale) return false;
  const seg = routeCase.segments.find((s) => s.id === segmentId);
  if (!seg) return false;
  const a = mapToRealDistanceM(seg.mapLengthCm, routeCase.scale);
  const altCm = alternateMapLengthCm(
    seg.mapLengthCm,
    routeCase.scale,
    routeCase.alternateScale,
    seg.alternateMapLengthCm,
  );
  const b = mapToRealDistanceM(altCm, routeCase.alternateScale);
  return a === b;
}

export { scaleToMetersPerCm, mapToRealDistanceM, alternateMapLengthCm };
