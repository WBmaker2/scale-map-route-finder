import { describe, expect, it } from 'vitest';
import { missions } from '../data/mapCases';
import { routeChoiceFeedback } from './routeFeedback';

describe('routeChoiceFeedback', () => {
  it('explains the difference between time-valid and fastest in mission 2', () => {
    const mission = missions.find((item) => item.id === 'mission-2')!;
    expect(routeChoiceFeedback(mission, 'lib-a', {})).toBe(
      '시간 제한은 지켰지만 더 빠른 경로가 있어요.',
    );
  });

  it('points out the missing safety condition', () => {
    const mission = missions.find((item) => item.id === 'mission-3')!;
    expect(routeChoiceFeedback(mission, 'safe-c', {})).toBe(
      '이 경로는 시간은 맞지만 횡단보도 조건을 만족하지 않아요.',
    );
  });
});
