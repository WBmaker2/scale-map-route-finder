export type Scale = {
  mapUnit: 'cm';
  realValue: number;
  realUnit: 'm' | 'km';
  label: string;
  ratioDenominator?: number;
};

export type MapNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  type: 'start' | 'destination' | 'crossing' | 'landmark';
};

export type RouteSegment = {
  id: string;
  from: string;
  to: string;
  mapLengthCm: number;
  alternateMapLengthCm?: number;
  surface: 'road' | 'slope' | 'park' | 'crosswalk';
  speedMPerMin: number;
  safetyTags: string[];
  blocked?: boolean;
};

export type Route = {
  id: string;
  label: string;
  segmentIds: string[];
};

export type GoalId =
  | 'shortest'
  | 'fastest'
  | 'safe'
  | 'delivery'
  | 'child'
  | 'scale-match';

export type RouteCase = {
  id: string;
  title: string;
  description: string;
  scale: Scale;
  alternateScale?: Scale;
  nodes: MapNode[];
  segments: RouteSegment[];
  routes: Route[];
  startId: string;
  destinationId: string;
  constraintLabels: string[];
  requiredSafetyTags: string[];
  forbiddenTags?: string[];
  timeLimitMinutes?: number;
  acceptedRouteIdsByGoal: Partial<Record<GoalId, string[]>>;
  goalId: GoalId;
  missionType: 'scale-training' | 'route' | 'dual-scale' | 'dual-persona';
};

export type ScaleLessonItem = {
  id: string;
  mapLengthCm: number;
  expectedRealM: number;
  scale: Scale;
};
