import { feedbackMessages } from '../data/feedbackRules';

/** 오답 횟수에 따라 힌트를 단계적으로 강화 */
export function stepwiseWrongFeedback(
  attempts: number,
  metersPerCm: number,
  mapCm: number,
  revealMapCm: boolean,
): string {
  if (attempts <= 1) {
    return feedbackMessages.mapVsReal;
  }
  if (attempts === 2) {
    return `다시: 지도 길이(cm) × ${metersPerCm}m = 실제 거리(m)예요.`;
  }
  if (revealMapCm) {
    return `힌트: ${mapCm}cm × ${metersPerCm}m = ${mapCm * metersPerCm}m이에요.`;
  }
  return `힌트: 모형 자 칸 수를 세고, 그 수에 ${metersPerCm}을 곱해 보세요.`;
}
