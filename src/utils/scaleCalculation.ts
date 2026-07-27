import type { Scale } from '../types/routeCase';

export function scaleToMetersPerCm(scale: Scale): number {
  return scale.realUnit === 'km' ? scale.realValue * 1000 : scale.realValue;
}

export function mapToRealDistanceM(mapLengthCm: number, scale: Scale): number {
  return mapLengthCm * scaleToMetersPerCm(scale);
}

export function sumDistancesM(distances: number[]): number {
  return distances.reduce((total, distance) => total + distance, 0);
}

export function formatDistanceM(meters: number): string {
  if (meters >= 1000 && meters % 1000 === 0) return `${meters / 1000}km`;
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`;
  return `${meters}m`;
}

export function alternateMapLengthCm(
  mapLengthCm: number,
  scale: Scale,
  alternateScale: Scale,
  explicit?: number,
): number {
  if (explicit != null) return explicit;
  return mapLengthCm * (scaleToMetersPerCm(scale) / scaleToMetersPerCm(alternateScale));
}
