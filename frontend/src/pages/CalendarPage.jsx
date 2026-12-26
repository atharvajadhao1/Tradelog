import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { analyticsApi } from '../api/analyticsApi';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { MONTH_NAMES } from '../utils/constants';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/format';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { currency } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getUTCFullYear());
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [data, setData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCalendar = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await analyticsApi.calendar(year, month);
      setData(res);
      setSelectedDate((prev) => (prev && res.days[prev] ? prev : null));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const goPrev = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const cells = useMemo(() => {
    const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const arr = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const key = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      arr.push({ day: d, key, info: data?.days?.[key] || null });
    }
    return arr;
  }, [year, month, data]);

  const selectedDayInfo = selectedDate ? data?.days?.[selectedDate] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Trading Calendar</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review daily P&L performance and inspect all trades recorded on any date.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="rounded-xl border border-line bg-surface p-2 text-ink-secondary hover:text-ink"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="min-w-[160px] rounded-xl border border-line bg-surface px-4 py-2 text-center text-sm font-semibold text-ink">
            {MONTH_NAMES[month - 1]} {year}
          </div>
          <button
            type="button"
            onClick={goNext}
            className="rounded-xl border border-line bg-surface p-2 text-ink-secondary hover:text-ink"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {data && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card padding="p-4">
            <p className="text-xs text-ink-muted">Monthly P&L</p>
            <p
              className={`num mt-1 text-xl font-bold ${
                data.monthPnl > 0 ? 'text-profit' : data.monthPnl < 0 ? 'text-loss' : 'text-ink'
              }`}
            >
              {formatCurrency(data.monthPnl, currency, { signed: true })}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-ink-muted">Trades This Month</p>
            <p className="num mt-1 text-xl font-bold text-ink">{data.monthTrades}</p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-ink-muted">Green Days</p>
            <p className="num mt-1 text-xl font-bold text-profit">{data.greenDays}</p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-ink-muted">Red Days</p>
            <p className="num mt-1 text-xl font-bold text-loss">{data.redDays}</p>
          </Card>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={loadCalendar} />}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2" padding="p-4">
          {loading ? (
            <Spinner label="Loading calendar..." />
          ) : (
            <>
              <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                {WEEKDAYS.map((w) => (
                  <div key={w}>{w}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {cells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} className="h-20 sm:h-24" />;
                  const { day, key, info } = cell;
                  const isSelected = selectedDate === key;
                  const toneClass = !info
                    ? 'bg-surface-elevated/35 border-line/60'
                    : info.pnl > 0
                    ? 'bg-profit/10 border-profit/30 hover:bg-profit/15'
                    : info.pnl < 0
                    ? 'bg-loss/10 border-loss/30 hover:bg-loss/15'
                    : 'bg-brand-500/10 border-brand-500/30';

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDate(key)}
                      className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition sm:h-24 ${toneClass} ${
                        isSelected ? 'ring-2 ring-brand-500' : ''
                      }`}
                    >
                      <span className="text-xs font-semibold text-ink-secondary">{day}</span>
                      {info && (
                        <div className="space-y-0.5">
                          <p
                            className={`num truncate text-[11px] font-bold sm:text-xs ${
                              info.pnl > 0
                                ? 'text-profit'
                                : info.pnl < 0
                                ? 'text-loss'
                                : 'text-ink-secondary'
                            }`}
                          >
                            {info.trades.every((t) => t.status === 'Open')
                              ? `${info.openCount} Open`
                              : formatCurrency(info.pnl, currency, { compact: true, signed: true })}
                          </p>
                          <p className="text-[10px] text-ink-muted">
                            {info.trades.length} trade{info.trades.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        <Card>
          <CardHeader
            title={selectedDate ? formatDate(`${selectedDate}T12:00:00Z`) : 'Select a Date'}
            subtitle={
              selectedDayInfo
                ? `Daily P&L: ${formatCurrency(selectedDayInfo.pnl, currency, { signed: true })}`
                : 'Click any day on the calendar to view its trades'
            }
          />
          {!selectedDayInfo ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-ink-muted">
              <CalendarDays className="mb-2 h-8 w-8 opacity-60" />
              <p className="text-xs">No trades recorded on the selected date.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedDayInfo.trades.map((t) => (
                <div
                  key={t._id}
                  className="rounded-xl border border-line bg-surface-elevated/50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink">{t.instrument}</span>
                      <Badge tone={t.direction === 'Buy' ? 'profit' : 'loss'}>
                        {t.direction}
                      </Badge>
                    </div>
                    <span
                      className={`num text-sm font-semibold ${
                        t.status === 'Open'
                          ? 'text-amber-500'
                          : t.netPnl > 0
                          ? 'text-profit'
                          : t.netPnl < 0
                          ? 'text-loss'
                          : 'text-ink-secondary'
                      }`}
                    >
                      {t.status === 'Open'
                        ? 'Open'
                        : formatCurrency(t.netPnl, currency, { signed: true })}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {t.marketType} · Qty {t.quantity} · {t.strategy || 'Untagged'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
