export function Disclaimer({ variant = "full" }: { variant?: "full" | "compact" }) {
  if (variant === "compact") {
    return (
      <span className="font-mono text-[10px] uppercase tracking-label text-faint">
        Entertainment only · Not betting advice
      </span>
    );
  }

  return (
    <div className="flex items-start gap-3 border border-line bg-surface px-4 py-3">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line-strong font-mono text-[10px] text-muted">
        i
      </span>
      <p className="text-xs leading-relaxed text-muted">
        PropEdge is for <span className="text-ink">entertainment and informational purposes only</span>.
        Outputs are model-generated reads of historical box-score data, not predictions, financial
        advice, or a recommendation to place any wager. Stats may be incomplete or delayed. Bet
        responsibly, and only where legal.
      </p>
    </div>
  );
}
