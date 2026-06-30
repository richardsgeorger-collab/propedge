export function oneDecimal(n: number): string {
  return n.toFixed(1);
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** "2026-04-12" -> "Apr 12" (parsed as UTC to avoid TZ drift on date-only strings). */
export function formatGameDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : `${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
