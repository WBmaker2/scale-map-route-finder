import type { ScaleLessonItem } from '../types/routeCase';
import { SCALE_100M } from './feedbackRules';

export const scaleLessons: ScaleLessonItem[] = [
  { id: 'l2', mapLengthCm: 2, expectedRealM: 200, scale: SCALE_100M },
  { id: 'l4', mapLengthCm: 4, expectedRealM: 400, scale: SCALE_100M },
  { id: 'l7', mapLengthCm: 7, expectedRealM: 700, scale: SCALE_100M },
];
