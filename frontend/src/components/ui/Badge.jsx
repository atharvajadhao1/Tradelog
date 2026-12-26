export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-surface-elevated text-ink-secondary border-line',
    profit: 'bg-profit/10 text-profit border-profit/25',
    loss: 'bg-loss/10 text-loss border-loss/25',
    brand: 'bg-brand-500/10 text-brand-400 border-brand-500/25',
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
