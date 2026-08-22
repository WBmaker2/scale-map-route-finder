import { describe, expect, it } from 'vitest';
import { getMission } from '../data/mapCases';
import {
  measurableSegmentIds,
  nextMissionId,
  studentRouteDistanceM,
  studentRouteTimeMinutes,
} from './studentAnswers';

describe('studentAnswers', () => {
  it('measurableSegmentIds skips blocked routes', () => {
    const m3 = getMission('mission-3')!;
    const ids = measurableSegmentIds(m3);
    expect(ids).toContain('m3s1');
    expect(ids).toContain('m3s2');
    expect(ids).toContain('m3s4');
    expect(ids).not.toContain('m3s3');
  });

  it('mission-1 includes every segment from its three candidate routes', () => {
    const m1 = getMission('mission-1')!;
    expect(measurableSegmentIds(m1).sort()).toEqual(['s1', 's2', 's3', 's4', 's5']);
  });

  it('sums student distances for a route', () => {
    const m1 = getMission('mission-1')!;
    expect(
      studentRouteDistanceM(m1, 'route-a', { s1: 300, s2: 200 }),
    ).toBe(500);
    expect(studentRouteDistanceM(m1, 'route-a', { s1: 300 })).toBeNull();
  });

  it('computes time from student distance and segment speed', () => {
    const m1 = getMission('mission-1')!;
    // 500m / 100 = 5
    expect(
      studentRouteTimeMinutes(m1, 'route-a', { s1: 300, s2: 200 }),
    ).toBe(5);
  });

  it('nextMissionId walks the sequence', () => {
    expect(nextMissionId('mission-0')).toBe('mission-1');
    expect(nextMissionId('mission-5')).toBeNull();
  });
});
