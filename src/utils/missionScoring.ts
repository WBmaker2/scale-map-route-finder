import type { RouteCase } from '../types/routeCase';
import { alternateMapLengthCm, mapToRealDistanceM } from './scaleCalculation';
import {
  isRouteBlocked,
  isRouteSafe,
  meetsTimeLimit,
  scaleMatchEqual,
} from './routeEvaluation';
import { isMissionSuccess } from './missionSuccess';
import { measurableSegmentIds } from './studentAnswers';

export type MissionScore = {
  calculation: boolean;
  conditions: boolean;
  routeChoice: boolean;
  reason: boolean;
  earned: number;
  total: number;
};

type Persona = 'delivery' | 'child';

function answersMatchScale(
  mission: RouteCase,
  answers: Record<string, number>,
  useAlternateScale = false,
): boolean {
  const scale = useAlternateScale ? mission.alternateScale : mission.scale;
  if (!scale) return false;

  return measurableSegmentIds(mission).every((segmentId) => {
    const segment = mission.segments.find((item) => item.id === segmentId);
    if (!segment) return false;
    const mapLength = useAlternateScale
      ? alternateMapLengthCm(
          segment.mapLengthCm,
          mission.scale,
          scale,
          segment.alternateMapLengthCm,
        )
      : segment.mapLengthCm;
    return answers[segmentId] === mapToRealDistanceM(mapLength, scale);
  });
}

function routeMeetsTimeAndAvailability(
  mission: RouteCase,
  routeId: string | null | undefined,
): boolean {
  if (!routeId || isRouteBlocked(mission, routeId)) return false;
  return meetsTimeLimit(mission, routeId);
}

function selectedConditions(
  mission: RouteCase,
  selectedRoute: string | null,
  selectedByGoal: Partial<Record<Persona, string>>,
): boolean {
  if (mission.missionType === 'dual-scale') {
    return mission.segments.every((segment) => scaleMatchEqual(mission, segment.id));
  }

  if (mission.missionType === 'dual-persona') {
    const deliveryOk = routeMeetsTimeAndAvailability(
      mission,
      selectedByGoal.delivery,
    );
    const childOk =
      routeMeetsTimeAndAvailability(mission, selectedByGoal.child) &&
      isRouteSafe(mission, selectedByGoal.child ?? '');
    return deliveryOk && childOk;
  }

  const available = routeMeetsTimeAndAvailability(mission, selectedRoute);
  if (!available) return false;
  if (mission.requiredSafetyTags.length > 0 || mission.forbiddenTags?.length) {
    return isRouteSafe(mission, selectedRoute ?? '');
  }
  return true;
}

export function scoreMission(
  mission: RouteCase,
  answers: Record<string, number>,
  answersB: Record<string, number>,
  selectedRoute: string | null,
  selectedByGoal: Partial<Record<Persona, string>>,
  reasonReady: boolean,
): MissionScore {
  const calculation =
    answersMatchScale(mission, answers) &&
    (mission.missionType !== 'dual-scale' ||
      answersMatchScale(mission, answersB, true));
  const conditions = selectedConditions(mission, selectedRoute, selectedByGoal);
  const routeChoice = isMissionSuccess(
    mission,
    selectedRoute,
    selectedByGoal,
  );
  const scoreValues = [calculation, conditions, routeChoice, reasonReady];

  return {
    calculation,
    conditions,
    routeChoice,
    reason: reasonReady,
    earned: scoreValues.filter(Boolean).length,
    total: scoreValues.length,
  };
}
