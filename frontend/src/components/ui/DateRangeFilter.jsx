import { DATE_PRESETS } from '../../utils/constants';

export function DateRangeFilter({ preset, startDate, endDate, onPresetChange, onCustomChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-xl border border-line bg-surface p-1">
        {DATE_PRESETS.map((p) => {
          const active = preset === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onPresetChange(p.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={startDate}
          onChange={(e) => onCustomChange({ startDate: e.target.value, endDate })}
          className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
          aria-label="Start date"
        />
        <span className="text-xs text-ink-muted">to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => onCustomChange({ startDate, endDate: e.target.value })}
          className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand-500 focus:outline-none"
          aria-label="End date"
        />
      </div>
    </div>
  );
}
