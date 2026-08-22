import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearCompletedMissions,
  loadCompletedMissions,
  markMissionComplete,
} from './missionProgress';

describe('mission progress storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters unknown ids and duplicate records when loading', () => {
    localStorage.setItem(
      'starlight-completed-missions',
      JSON.stringify(['mission-1', 'mission-1', 'unknown', 3]),
    );

    expect(loadCompletedMissions()).toEqual(['mission-1']);
  });

  it('marks a mission once and can clear the local record', () => {
    expect(markMissionComplete('mission-2')).toEqual(['mission-2']);
    expect(markMissionComplete('mission-2')).toEqual(['mission-2']);
    expect(localStorage.getItem('starlight-completed-missions')).toBe(
      JSON.stringify(['mission-2']),
    );

    clearCompletedMissions();
    expect(loadCompletedMissions()).toEqual([]);
    expect(localStorage.getItem('starlight-completed-missions')).toBeNull();
  });
});
