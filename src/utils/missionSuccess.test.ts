import { describe, expect, it } from 'vitest';
import { getMission } from '../data/mapCases';
import { isMissionSuccess } from './missionSuccess';

describe('isMissionSuccess', () => {
  it('accepts shortest route for mission-1', () => {
    const m = getMission('mission-1')!;
    expect(isMissionSuccess(m, 'route-a', {})).toBe(true);
    expect(isMissionSuccess(m, 'route-b', {})).toBe(false);
  });

  it('requires both personas for mission-5', () => {
    const m = getMission('mission-5')!;
    expect(
      isMissionSuccess(m, null, {
        delivery: 'p-fast',
        child: 'p-safe',
      }),
    ).toBe(true);
    expect(isMissionSuccess(m, null, { delivery: 'p-fast' })).toBe(false);
  });
});
