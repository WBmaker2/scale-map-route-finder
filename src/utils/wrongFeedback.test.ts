import { describe, expect, it } from 'vitest';
import { feedbackMessages } from '../data/feedbackRules';
import { stepwiseWrongFeedback } from './wrongFeedback';

describe('stepwiseWrongFeedback', () => {
  it('starts with mapVsReal message', () => {
    expect(stepwiseWrongFeedback(1, 100, 3, false)).toBe(
      feedbackMessages.mapVsReal,
    );
  });

  it('adds formula reminder on second try', () => {
    expect(stepwiseWrongFeedback(2, 100, 3, false)).toBe(
      '다시: 지도 칸 수 × 100m = 실제 거리(m)예요.',
    );
  });

  it('reveals full example when allowed', () => {
    expect(stepwiseWrongFeedback(3, 100, 3, true)).toBe(
      '힌트: 3 × 100m = 300m이에요.',
    );
  });

  it('keeps the conversion unit in the intermediate hint', () => {
    expect(stepwiseWrongFeedback(3, 100, 3, false)).toBe(
      '힌트: 모형 자 칸 수를 세고, 그 수에 100m를 곱해 보세요.',
    );
  });
});
