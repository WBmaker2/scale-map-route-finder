import type { Scale } from '../types/routeCase';

export const SCALE_100M: Scale = {
  mapUnit: 'cm',
  realValue: 100,
  realUnit: 'm',
  label: '1cm = 100m (1:10,000)',
  ratioDenominator: 10000,
};

export const SCALE_200M: Scale = {
  mapUnit: 'cm',
  realValue: 200,
  realUnit: 'm',
  label: '1cm = 200m (1:20,000)',
  ratioDenominator: 20000,
};

export const feedbackMessages = {
  scaleUnchecked: '지도의 1cm가 실제로 얼마인지 먼저 확인해 보세요.',
  mapVsReal:
    '지도 칸 수에 1cm당 실제 거리(m)를 곱해 보세요. 다시 계산해 보세요.',
  missingUnit: '계산 결과가 몇 m인지 몇 km인지 단위를 붙여 보세요.',
  missingSegment: '출발점에서 목적지까지 지나간 모든 구간을 더했나요?',
  shortestVsFastest: '이 미션은 거리와 도착 시간 중 무엇을 먼저 보라고 했나요?',
  safetyMissed: '짧아도 금지 구간을 지나면 조건을 만족하지 않아요.',
  success: '축척, 계산, 조건을 모두 이용해 경로를 선택했어요.',
} as const;

export const reasonTemplates = [
  '지도에서 ___cm이므로 실제 거리는 ___m입니다.',
  '전체 거리는 ___ + ___ + ___ = ___m입니다.',
  '이 경로는 ___분 안에 도착하고 ___ 조건을 만족합니다.',
  '가장 짧은 길은 ___이지만, ___ 목적에는 ___ 경로가 더 알맞습니다.',
  '___에게는 ___ 경로가 알맞습니다. 왜냐하면 ___ 조건을 만족하기 때문입니다.',
] as const;
