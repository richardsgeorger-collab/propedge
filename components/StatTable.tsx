import type { GameLog } from "@/lib/types";
import { statOption, statValue, type StatId } from "@/lib/stats";
import { formatGameDate } from "@/lib/format";

const CORE: { key: keyof GameLog; label: string; statId: StatId }[] = [
  { key: "pts", label: "PTS", statId: "pts" },
  { key: "reb", label: "REB", statId: "reb" },
  { key: "ast", label: "AST", statId: "ast" },
  { key: "fg3m", label: "3PM", statId: "fg3m" },
  { key: "stl", label: "STL", statId: "stl" },
  { key: "blk", label: "BLK", statId: "blk" },
];

export function StatTable({
  games,
  statId,
  line,
}: {
  games: GameLog[];
  statId: StatId;
  line: number;
}) {
  const opt = statOption(statId);

  return (
    <div className="panel overflow-hidden">
      <div className="border-b border-line px-4 py-3">
        <span className="eyebrow">Recent game log</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="text-faint">
              <Th className="text-left">Date</Th>
              <Th className="text-left">Matchup</Th>
              <Th>Min</Th>
              {CORE.map((c) => (
                <Th key={c.key} highlight={statId === c.statId}>
                  {c.label}
                </Th>
              ))}
              <Th highlight className="border-l border-line">
                {opt.short} / {line}
              </Th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {games.map((g) => {
              const market = statValue(statId, g);
              const state = market > line ? "over" : market < line ? "under" : "push";
              const chip =
                state === "over"
                  ? "text-over"
                  : state === "under"
                    ? "text-under"
                    : "text-push";
              return (
                <tr key={g.gameId} className="border-t border-line hover:bg-surface-2/60">
                  <Td className="text-left text-muted">{formatGameDate(g.date)}</Td>
                  <Td className="text-left">
                    <span className="text-muted">
                      {g.homeAway === "home" ? "vs" : "@"} {g.opponent}
                    </span>
                    <span className={`ml-1.5 text-[11px] ${g.result === "W" ? "text-over/70" : "text-under/70"}`}>
                      {g.result}
                    </span>
                  </Td>
                  <Td className="tnum text-muted">{g.min}</Td>
                  {CORE.map((c) => (
                    <Td
                      key={c.key}
                      className={`tnum ${statId === c.statId ? "text-orange" : "text-ink"}`}
                    >
                      {g[c.key] as number}
                    </Td>
                  ))}
                  <Td className={`tnum border-l border-line font-medium ${chip}`}>
                    {market}
                    <span className="ml-1.5 text-[10px] uppercase tracking-wide">
                      {state === "push" ? "—" : state === "over" ? "O" : "U"}
                    </span>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({
  children,
  className = "",
  highlight,
}: {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
}) {
  return (
    <th
      className={`whitespace-nowrap px-3 py-2.5 text-right font-mono text-[10px] font-normal uppercase tracking-label ${
        highlight ? "text-orange/80" : ""
      } ${className}`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`whitespace-nowrap px-3 py-2.5 text-right ${className}`}>{children}</td>;
}
