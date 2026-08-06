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
    expect(stepwiseWrongFeedback(2, 100, 3, false)).toContain('× 100m');
  });

  it('reveals full example when allowed', () => {
    expect(stepwiseWrongFeedback(3, 100, 3, true)).toBe(
      '힌트: 3cm × 100m = 300m이에요.',
    );
  });
});
