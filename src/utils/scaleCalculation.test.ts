import { describe, expect, it } from 'vitest';
import {
  alternateMapLengthCm,
  formatDistanceM,
  formatScaleFormula,
  mapToRealDistanceM,
  scaleToMetersPerCm,
  sumDistancesM,
} from './scaleCalculation';
import type { Scale } from '../types/routeCase';

const scale100m: Scale = {
  mapUnit: 'cm',
  realValue: 100,
  realUnit: 'm',
  label: '1cm = 100m (1:10,000)',
  ratioDenominator: 10000,
};

describe('scaleCalculation', () => {
  it('converts scale realValue to meters per map cm', () => {
    expect(scaleToMetersPerCm(scale100m)).toBe(100);
    expect(
      scaleToMetersPerCm({
        mapUnit: 'cm',
        realValue: 1,
        realUnit: 'km',
        label: '1cm = 1km',
      }),
    ).toBe(1000);
  });

  it('maps map cm to real meters without intermediate rounding', () => {
    expect(mapToRealDistanceM(3, scale100m)).toBe(300);
    expect(mapToRealDistanceM(7, scale100m)).toBe(700);
  });

  it('sums segment distances', () => {
    expect(sumDistancesM([100, 200, 50])).toBe(350);
  });

  it('formats display only at the end', () => {
    expect(formatDistanceM(1500)).toBe('1.5km');
    expect(formatDistanceM(300)).toBe('300m');
  });

  it('formats scale multiplication with units on the conversion factor', () => {
    expect(formatScaleFormula(2, 100)).toBe('2 × 100m = ?m');
    expect(formatScaleFormula(3, 100, 300)).toBe('3 × 100m = 300m');
  });

  it('derives alternate map length from scale ratio', () => {
    const scale200m: Scale = {
      mapUnit: 'cm',
      realValue: 200,
      realUnit: 'm',
      label: '1cm = 200m',
    };
    expect(alternateMapLengthCm(4, scale100m, scale200m)).toBe(2);
  });
});
