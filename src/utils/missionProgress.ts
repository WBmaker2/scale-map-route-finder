import { missions } from '../data/mapCases';

const STORAGE_KEY = 'starlight-completed-missions';
const VALID_IDS = new Set(['mission-0', ...missions.map((mission) => mission.id)]);

export function loadCompletedMissions(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((item): item is string => {
      if (
        typeof item !== 'string' ||
        !VALID_IDS.has(item) ||
        seen.has(item)
      ) {
        return false;
      }
      seen.add(item);
      return true;
    });
  } catch {
    return [];
  }
}

export function markMissionComplete(id: string): string[] {
  const prev = loadCompletedMissions();
  if (!VALID_IDS.has(id) || prev.includes(id)) return prev;
  const next = [...prev, id];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  return next;
}

export function clearCompletedMissions(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore storage access errors */
  }
}
