import { describe, expect, it } from 'vitest';
import { missions } from './mapCases';
import { routeTimeMinutes } from '../utils/routeEvaluation';

describe('mission data contract', () => {
  it('uses unique ids and references only existing route segments', () => {
    expect(new Set(missions.map((mission) => mission.id)).size).toBe(
      missions.length,
    );

    for (const mission of missions) {
      const segmentIds = new Set(mission.segments.map((segment) => segment.id));
      for (const route of mission.routes) {
        expect(new Set(route.segmentIds).size).toBe(route.segmentIds.length);
        expect(route.segmentIds.every((id) => segmentIds.has(id))).toBe(true);
      }
    }
  });

  it('makes the learning contract explicit in the route mission copy', () => {
    const mission1 = missions.find((mission) => mission.id === 'mission-1')!;
    const mission2 = missions.find((mission) => mission.id === 'mission-2')!;

    expect(mission1.routes).toHaveLength(3);
    expect(mission2.description).toContain('가장 빠른');
    expect(mission2.constraintLabels.join(' ')).toContain('가장 빠른');
  });

  it('keeps route times as whole minutes for child-facing comparison', () => {
    for (const mission of missions) {
      for (const route of mission.routes) {
        const time = routeTimeMinutes(mission, route.id);
        expect(time).toBe(Math.round(time));
      }
    }
  });
});
