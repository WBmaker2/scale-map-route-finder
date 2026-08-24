import { feedbackMessages } from '../data/feedbackRules';
import { formatScaleFormula } from './scaleCalculation';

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
    return `다시: 지도 칸 수 × ${metersPerCm}m = 실제 거리(m)예요.`;
  }
  if (revealMapCm) {
    return `힌트: ${formatScaleFormula(
      mapCm,
      metersPerCm,
      mapCm * metersPerCm,
    )}이에요.`;
  }
  return `힌트: 모형 자 칸 수를 세고, 그 수에 ${metersPerCm}m를 곱해 보세요.`;
}
