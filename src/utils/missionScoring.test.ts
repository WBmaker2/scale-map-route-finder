import { describe, expect, it } from 'vitest';
import { missions } from '../data/mapCases';
import { measurableSegmentIds } from './studentAnswers';
import { mapToRealDistanceM } from './scaleCalculation';
import { scoreMission } from './missionScoring';

function correctAnswers(missionId: string, alternate = false) {
  const mission = missions.find((item) => item.id === missionId)!;
  return Object.fromEntries(
    measurableSegmentIds(mission).map((segmentId) => {
      const segment = mission.segments.find((item) => item.id === segmentId)!;
      const mapLength = alternate
        ? segment.alternateMapLengthCm ??
          segment.mapLengthCm *
            (mission.scale.realValue / mission.alternateScale!.realValue)
        : segment.mapLengthCm;
      const scale = alternate ? mission.alternateScale! : mission.scale;
      return [segmentId, mapToRealDistanceM(mapLength, scale)];
    }),
  );
}

describe('scoreMission', () => {
  it('keeps a time-valid but slower mission 2 choice visibly incomplete', () => {
    const mission = missions.find((item) => item.id === 'mission-2')!;
    const score = scoreMission(
      mission,
      correctAnswers('mission-2'),
      {},
      'lib-a',
      {},
      true,
    );

    expect(score.calculation).toBe(true);
    expect(score.conditions).toBe(true);
    expect(score.routeChoice).toBe(false);
    expect(score.reason).toBe(true);
    expect(score.earned).toBe(3);
    expect(score.total).toBe(4);
  });

  it('awards all four criteria for the fastest valid mission 2 route', () => {
    const mission = missions.find((item) => item.id === 'mission-2')!;
    const score = scoreMission(
      mission,
      correctAnswers('mission-2'),
      {},
      'lib-b',
      {},
      true,
    );

    expect(score).toEqual({
      calculation: true,
      conditions: true,
      routeChoice: true,
      reason: true,
      earned: 4,
      total: 4,
    });
  });

  it('separates an unsafe route from the correct route choice', () => {
    const mission = missions.find((item) => item.id === 'mission-3')!;
    const score = scoreMission(
      mission,
      correctAnswers('mission-3'),
      {},
      'safe-c',
      {},
      true,
    );

    expect(score.calculation).toBe(true);
    expect(score.conditions).toBe(false);
    expect(score.routeChoice).toBe(false);
  });

  it('requires both persona decisions and both reasons in mission 5', () => {
    const mission = missions.find((item) => item.id === 'mission-5')!;
    const score = scoreMission(
      mission,
      correctAnswers('mission-5'),
      {},
      null,
      { delivery: 'p-fast', child: 'p-safe' },
      true,
    );

    expect(score).toEqual({
      calculation: true,
      conditions: true,
      routeChoice: true,
      reason: true,
      earned: 4,
      total: 4,
    });
  });

  it('scores both scale answers in the two-map mission', () => {
    const mission = missions.find((item) => item.id === 'mission-4')!;
    const score = scoreMission(
      mission,
      correctAnswers('mission-4'),
      correctAnswers('mission-4', true),
      null,
      {},
      false,
    );

    expect(score.calculation).toBe(true);
    expect(score.conditions).toBe(true);
    expect(score.routeChoice).toBe(true);
    expect(score.reason).toBe(false);
    expect(score.earned).toBe(3);
  });
});
