/**
 * The NBA labels a season by its starting year (2025 -> 2025-26 season).
 * New seasons tip off in October, so anything before October belongs to the
 * prior starting year.
 */
export function currentSeason(now = new Date()): number {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed: October === 9
  return month >= 9 ? year : year - 1;
}

export function seasonLabel(startYear: number): string {
  const end = (startYear + 1) % 100;
  return `${startYear}-${end.toString().padStart(2, "0")}`;
}
