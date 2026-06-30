import type { PlayerBundle } from "@/lib/types";
import { oneDecimal } from "@/lib/format";
import { seasonLabel } from "@/lib/season";

function AvgCell({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-3 py-2.5">
      <span className="eyebrow">{label}</span>
      <span
        className={`tnum font-mono text-xl ${highlight ? "text-orange" : "text-ink"}`}
      >
        {value}
      </span>
    </div>
  );
}

export function PlayerCard({ bundle }: { bundle: PlayerBundle }) {
  const { player, averages, season } = bundle;
  const initials = `${player.firstName[0] ?? ""}${player.lastName[0] ?? ""}`;
  const vitals = [player.height, player.weight ? `${player.weight} lb` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="panel">
      {/* Identity */}
      <div className="flex items-stretch gap-4 border-b border-line p-4">
        {/* Photo placeholder — roster tile */}
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-line-strong bg-surface-2">
          <span className="font-mono text-2xl font-medium text-muted">{initials}</span>
          {player.jerseyNumber && (
            <span className="absolute bottom-1 right-1.5 font-mono text-[11px] text-faint">
              #{player.jerseyNumber}
            </span>
          )}
          <span className="absolute left-0 top-0 h-1 w-full bg-orange/70" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="eyebrow mb-1">
            {player.team?.abbreviation ?? "FA"} · {player.position || "—"}
          </div>
          <h2 className="truncate text-2xl font-semibold leading-tight text-ink">
            {player.firstName} {player.lastName}
          </h2>
          <p className="mt-1 truncate text-sm text-muted">
            {player.team?.fullName ?? "Free agent"}
            {vitals && <span className="text-faint"> · {vitals}</span>}
          </p>
        </div>
      </div>

      {/* Season averages */}
      <div className="flex items-center justify-between px-4 pt-3">
        <span className="eyebrow">Season averages</span>
        <span className="font-mono text-[11px] text-faint">
          {seasonLabel(season)} · {averages?.gamesPlayed ?? 0} GP
        </span>
      </div>

      {averages ? (
        <div className="grid grid-cols-4 divide-x divide-y divide-line border-t border-line sm:grid-cols-7 sm:divide-y-0">
          <AvgCell label="PPG" value={oneDecimal(averages.pts)} highlight />
          <AvgCell label="RPG" value={oneDecimal(averages.reb)} />
          <AvgCell label="APG" value={oneDecimal(averages.ast)} />
          <AvgCell label="3PM" value={oneDecimal(averages.fg3m)} />
          <AvgCell label="SPG" value={oneDecimal(averages.stl)} />
          <AvgCell label="BPG" value={oneDecimal(averages.blk)} />
          <AvgCell label="MIN" value={String(averages.min)} />
        </div>
      ) : (
        <p className="px-4 py-5 text-sm text-muted">No season averages available.</p>
      )}
    </div>
  );
}
