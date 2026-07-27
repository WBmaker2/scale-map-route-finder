import { describe, expect, it } from 'vitest';
import { getMission } from '../data/mapCases';
import {
  findFastestRouteId,
  findShortestRouteId,
  isAcceptedRoute,
  isRouteBlocked,
  isRouteSafe,
  meetsTimeLimit,
  routeTimeMinutes,
  scaleMatchEqual,
} from './routeEvaluation';

describe('routeEvaluation', () => {
  it('excludes blocked routes from candidates', () => {
    const m3 = getMission('mission-3')!;
    expect(isRouteBlocked(m3, 'safe-b')).toBe(true);
    expect(isRouteBlocked(m3, 'safe-a')).toBe(false);
  });

  it('finds shortest route for mission-1', () => {
    const m1 = getMission('mission-1')!;
    expect(findShortestRouteId(m1)).toBe('route-a');
  });

  it('finds fastest route and lib-b is faster than lib-a for mission-2', () => {
    const m2 = getMission('mission-2')!;
    expect(routeTimeMinutes(m2, 'lib-b')).toBeLessThan(
      routeTimeMinutes(m2, 'lib-a'),
    );
    expect(findFastestRouteId(m2)).toBe('lib-b');
  });

  it('identifies safe route for mission-3', () => {
    const m3 = getMission('mission-3')!;
    expect(isRouteSafe(m3, 'safe-a')).toBe(true);
    expect(isRouteSafe(m3, 'safe-b')).toBe(false);
    expect(isRouteSafe(m3, 'safe-c')).toBe(false);
  });

  it('checks time limit', () => {
    const m1 = getMission('mission-1')!;
    const m2 = getMission('mission-2')!;
    expect(meetsTimeLimit(m1, 'route-a')).toBe(true);
    expect(meetsTimeLimit(m2, 'lib-b')).toBe(true);
    expect(meetsTimeLimit(m2, 'lib-a')).toBe(true);
    expect(routeTimeMinutes(m2, 'lib-a')).toBeGreaterThan(
      routeTimeMinutes(m2, 'lib-b'),
    );
  });

  it('checks accepted routes by goal', () => {
    const m5 = getMission('mission-5')!;
    expect(isAcceptedRoute(m5, 'delivery', 'p-fast')).toBe(true);
    expect(isAcceptedRoute(m5, 'child', 'p-safe')).toBe(true);
    expect(isAcceptedRoute(m5, 'delivery', 'p-safe')).toBe(false);
  });

  it('scaleMatchEqual for mission-4', () => {
    const m4 = getMission('mission-4')!;
    expect(scaleMatchEqual(m4, 'd1')).toBe(true);
  });
});
