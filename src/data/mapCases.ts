import type { RouteCase } from '../types/routeCase';
import { SCALE_100M, SCALE_200M } from './feedbackRules';

export const missions: RouteCase[] = [
  {
    id: 'mission-1',
    title: '학교까지 가장 짧은 길',
    description: '구간을 재고 가장 짧은 경로를 고르세요.',
    scale: SCALE_100M,
    nodes: [
      { id: 'home', label: '집', x: 40, y: 180, type: 'start' },
      { id: 'school', label: '학교', x: 360, y: 40, type: 'destination' },
      { id: 'park', label: '공원', x: 200, y: 120, type: 'landmark' },
    ],
    segments: [
      { id: 's1', from: 'home', to: 'park', mapLengthCm: 3, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk'] },
      { id: 's2', from: 'park', to: 'school', mapLengthCm: 2, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk'] },
      { id: 's3', from: 'home', to: 'school', mapLengthCm: 6, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk'] },
    ],
    routes: [
      { id: 'route-a', label: '경로 A (공원)', segmentIds: ['s1', 's2'] },
      { id: 'route-b', label: '경로 B (큰길)', segmentIds: ['s3'] },
    ],
    startId: 'home',
    destinationId: 'school',
    constraintLabels: ['가장 짧은 실제 거리를 찾으세요.'],
    requiredSafetyTags: [],
    acceptedRouteIdsByGoal: { shortest: ['route-a'] },
    goalId: 'shortest',
    missionType: 'route',
  },
  {
    id: 'mission-2',
    title: '제한 시간 안에 도서관',
    description: '15분 안에 도착하는 경로를 고르세요. 거리와 시간을 비교해요.',
    scale: SCALE_100M,
    nodes: [
      { id: 'home', label: '집', x: 40, y: 160, type: 'start' },
      { id: 'library', label: '도서관', x: 340, y: 60, type: 'destination' },
      { id: 'hill', label: '언덕', x: 180, y: 100, type: 'landmark' },
    ],
    segments: [
      { id: 'l1', from: 'home', to: 'hill', mapLengthCm: 2, surface: 'slope', speedMPerMin: 40, safetyTags: ['sidewalk'] },
      { id: 'l2', from: 'hill', to: 'library', mapLengthCm: 2, surface: 'road', speedMPerMin: 100, safetyTags: ['sidewalk'] },
      { id: 'l3', from: 'home', to: 'library', mapLengthCm: 6, surface: 'road', speedMPerMin: 120, safetyTags: ['sidewalk'] },
    ],
    routes: [
      { id: 'lib-a', label: '경로 A (언덕)', segmentIds: ['l1', 'l2'] },
      { id: 'lib-b', label: '경로 B (큰길)', segmentIds: ['l3'] },
    ],
    startId: 'home',
    destinationId: 'library',
    constraintLabels: ['15분 안에 도착해야 해요.'],
    requiredSafetyTags: [],
    timeLimitMinutes: 15,
    acceptedRouteIdsByGoal: { fastest: ['lib-b'] },
    goalId: 'fastest',
    missionType: 'route',
  },
  {
    id: 'mission-3',
    title: '안전한 등굣길',
    description: '공사 구간을 피하고 횡단보도를 이용해 20분 안에 학교에 가요.',
    scale: SCALE_100M,
    nodes: [
      { id: 'home', label: '집', x: 40, y: 170, type: 'start' },
      { id: 'school', label: '학교', x: 360, y: 50, type: 'destination' },
      { id: 'cross', label: '횡단보도', x: 200, y: 120, type: 'crossing' },
    ],
    segments: [
      { id: 'm3s3', from: 'home', to: 'school', mapLengthCm: 4, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk', 'construction'], blocked: true },
      { id: 'm3s1', from: 'home', to: 'cross', mapLengthCm: 2, surface: 'crosswalk', speedMPerMin: 50, safetyTags: ['crosswalk', 'sidewalk'] },
      { id: 'm3s2', from: 'cross', to: 'school', mapLengthCm: 3, surface: 'road', speedMPerMin: 60, safetyTags: ['sidewalk'] },
      { id: 'm3s4', from: 'home', to: 'school', mapLengthCm: 5, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk'] },
    ],
    routes: [
      { id: 'safe-a', label: '경로 A (횡단보도)', segmentIds: ['m3s1', 'm3s2'] },
      { id: 'safe-b', label: '경로 B (공사 구간)', segmentIds: ['m3s3'] },
      { id: 'safe-c', label: '경로 C (큰길)', segmentIds: ['m3s4'] },
    ],
    startId: 'home',
    destinationId: 'school',
    constraintLabels: ['공사 구간 통과 금지', '횡단보도 이용', '20분 안에 도착'],
    requiredSafetyTags: ['crosswalk'],
    forbiddenTags: ['construction'],
    timeLimitMinutes: 20,
    acceptedRouteIdsByGoal: { safe: ['safe-a'] },
    goalId: 'safe',
    missionType: 'route',
  },
  {
    id: 'mission-4',
    title: '축척이 다른 두 지도',
    description: '같은 길이, 다른 축척 — 실제 거리가 같은지 확인해요.',
    scale: SCALE_100M,
    alternateScale: SCALE_200M,
    nodes: [
      { id: 'a', label: '출발', x: 60, y: 120, type: 'start' },
      { id: 'b', label: '도착', x: 300, y: 120, type: 'destination' },
    ],
    segments: [
      { id: 'd1', from: 'a', to: 'b', mapLengthCm: 4, alternateMapLengthCm: 2, surface: 'road', speedMPerMin: 80, safetyTags: ['sidewalk'] },
    ],
    routes: [{ id: 'd-route', label: '한 구간', segmentIds: ['d1'] }],
    startId: 'a',
    destinationId: 'b',
    constraintLabels: ['두 지도에서 실제 거리가 같아야 해요.'],
    requiredSafetyTags: [],
    acceptedRouteIdsByGoal: { 'scale-match': ['d-route'] },
    goalId: 'scale-match',
    missionType: 'dual-scale',
  },
  {
    id: 'mission-5',
    title: '목적이 다른 두 사람',
    description: '배달원과 어린이에게 알맞은 경로를 각각 고르세요.',
    scale: SCALE_100M,
    nodes: [
      { id: 'home', label: '집', x: 40, y: 150, type: 'start' },
      { id: 'shop', label: '가게', x: 340, y: 80, type: 'destination' },
      { id: 'cw', label: '횡단보도', x: 180, y: 110, type: 'crossing' },
    ],
    segments: [
      { id: 'p1', from: 'home', to: 'cw', mapLengthCm: 2, surface: 'crosswalk', speedMPerMin: 50, safetyTags: ['crosswalk', 'sidewalk'] },
      { id: 'p2', from: 'cw', to: 'shop', mapLengthCm: 2, surface: 'road', speedMPerMin: 100, safetyTags: ['sidewalk'] },
      { id: 'p3', from: 'home', to: 'shop', mapLengthCm: 4, surface: 'road', speedMPerMin: 120, safetyTags: ['sidewalk'] },
    ],
    routes: [
      { id: 'p-safe', label: '경로 A (안전)', segmentIds: ['p1', 'p2'] },
      { id: 'p-fast', label: '경로 B (빠름)', segmentIds: ['p3'] },
    ],
    startId: 'home',
    destinationId: 'shop',
    constraintLabels: ['배달원: 빠르게', '어린이: 횡단보도 이용'],
    requiredSafetyTags: ['crosswalk'],
    acceptedRouteIdsByGoal: { delivery: ['p-fast'], child: ['p-safe'] },
    goalId: 'delivery',
    missionType: 'dual-persona',
  },
];

export function getMission(id: string): RouteCase | undefined {
  return missions.find((m) => m.id === id);
}
