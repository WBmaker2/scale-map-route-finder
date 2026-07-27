import { describe, expect, it } from 'vitest';
import { getMission, missions } from '../data/mapCases';
import { scaleLessons } from '../data/scaleLessons';
import {
  findFastestRouteId,
  findShortestRouteId,
  isAcceptedRoute,
  isRouteSafe,
  mapToRealDistanceM,
  scaleMatchEqual,
} from '../utils/routeEvaluation';

describe('missionMath', () => {
  it('mapToRealDistanceM matches segment expectations', () => {
    for (const mission of missions) {
      for (const seg of mission.segments) {
        expect(mapToRealDistanceM(seg.mapLengthCm, mission.scale)).toBe(
          seg.mapLengthCm *
            (mission.scale.realUnit === 'km'
              ? mission.scale.realValue * 1000
              : mission.scale.realValue),
        );
      }
    }
  });

  it('mission-1 shortest is route-a', () => {
    expect(findShortestRouteId(getMission('mission-1')!)).toBe('route-a');
  });

  it('mission-2 fastest is lib-b', () => {
    expect(findFastestRouteId(getMission('mission-2')!)).toBe('lib-b');
  });

  it('mission-3 safe-a is safe', () => {
    expect(isRouteSafe(getMission('mission-3')!, 'safe-a')).toBe(true);
  });

  it('mission-4 scaleMatchEqual on d1', () => {
    expect(scaleMatchEqual(getMission('mission-4')!, 'd1')).toBe(true);
  });

  it('mission-5 delivery/child accepted routes', () => {
    const m5 = getMission('mission-5')!;
    expect(isAcceptedRoute(m5, 'delivery', 'p-fast')).toBe(true);
    expect(isAcceptedRoute(m5, 'child', 'p-safe')).toBe(true);
  });

  it('scaleLessons expectedRealM matches mapToRealDistanceM', () => {
    for (const lesson of scaleLessons) {
      expect(lesson.expectedRealM).toBe(
        mapToRealDistanceM(lesson.mapLengthCm, lesson.scale),
      );
    }
  });
});
