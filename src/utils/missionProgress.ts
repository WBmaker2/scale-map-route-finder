const STORAGE_KEY = 'starlight-completed-missions';

export function loadCompletedMissions(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markMissionComplete(id: string): string[] {
  const prev = loadCompletedMissions();
  if (prev.includes(id)) return prev;
  const next = [...prev, id];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  return next;
}
