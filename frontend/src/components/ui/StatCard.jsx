export function StatCard({ label, value, subtext, icon: Icon, tone = 'neutral' }) {
  const valueColor =
    tone === 'profit'
      ? 'text-profit'
      : tone === 'loss'
      ? 'text-loss'
      : tone === 'brand'
      ? 'text-brand-400'
      : 'text-ink';

  const iconBg =
    tone === 'profit'
      ? 'bg-profit/10 text-profit'
      : tone === 'loss'
      ? 'bg-loss/10 text-loss'
      : tone === 'brand'
      ? 'bg-brand-500/10 text-brand-400'
      : 'bg-surface-elevated text-ink-secondary';

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-brand-500/30">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-secondary">{label}</span>
        {Icon && (
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg}`}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className={`num mt-3 text-2xl font-semibold tracking-tight ${valueColor}`}>{value}</div>
      {subtext && <p className="mt-1 text-xs text-ink-muted">{subtext}</p>}
    </div>
  );
}
