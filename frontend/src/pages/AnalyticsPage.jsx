import { useCallback, useEffect, useState } from 'react';
import { analyticsApi } from '../api/analyticsApi';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';
import { PageLoader } from '../components/ui/Spinner';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import {
  EquityCurveChart,
  PnlBarChart,
  WinLossPieChart,
  HorizontalPerfBarChart,
  FrequencyBarChart,
} from '../components/charts/ChartKit';
import { computeDatePresetRange, getErrorMessage } from '../utils/format';

export function AnalyticsPage() {
  const { currency } = useAuth();
  const [preset, setPreset] = useState('all');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [timeframe, setTimeframe] = useState('daily');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (dateRange.startDate) params.startDate = dateRange.startDate;
      if (dateRange.endDate) params.endDate = dateRange.endDate;
      const res = await analyticsApi.performance(params);
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const activeSeries =
    timeframe === 'daily'
      ? data?.dailyPnl || []
      : timeframe === 'weekly'
      ? data?.weeklyPnl || []
      : data?.monthlyPnl || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Performance Analytics</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Interactive breakdowns generated exclusively from your live MongoDB trade history.
        </p>
      </div>

      <DateRangeFilter
        preset={preset}
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onPresetChange={(k) => {
          setPreset(k);
          setDateRange(computeDatePresetRange(k));
        }}
        onCustomChange={(r) => {
          setPreset('custom');
          setDateRange(r);
        }}
      />

      {error && <ErrorBanner message={error} onRetry={loadAnalytics} />}

      {loading ? (
        <PageLoader label="Aggregating performance charts..." />
      ) : (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Periodic Net P&L"
              subtitle="Switch between daily, weekly, and monthly realized results"
              action={
                <div className="inline-flex rounded-xl border border-line bg-surface-elevated p-1">
                  {[
                    ['daily', 'Daily'],
                    ['weekly', 'Weekly'],
                    ['monthly', 'Monthly'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTimeframe(key)}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                        timeframe === key
                          ? 'bg-brand-600 text-white'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              }
            />
            <PnlBarChart data={activeSeries} currency={currency} height={290} />
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Cumulative Equity Curve"
                subtitle="Running equity progression across closed trades"
              />
              <EquityCurveChart data={data?.equityCurve || []} currency={currency} />
            </Card>
            <Card>
              <CardHeader
                title="Winning vs Losing Trades"
                subtitle="Outcome distribution (closed trades)"
              />
              <WinLossPieChart data={data?.winLoss || []} />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Strategy-wise Performance"
                subtitle="Net P&L and win rate by tagged strategy"
              />
              <HorizontalPerfBarChart data={data?.byStrategy || []} currency={currency} />
            </Card>
            <Card>
              <CardHeader
                title="Instrument-wise Performance"
                subtitle="Net P&L by traded ticker or pair"
              />
              <HorizontalPerfBarChart data={data?.byInstrument || []} currency={currency} />
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Trading Frequency"
              subtitle="Number of closed and open trades logged per month"
            />
            <FrequencyBarChart data={data?.tradingFrequency || []} />
          </Card>
        </div>
      )}
    </div>
  );
}
