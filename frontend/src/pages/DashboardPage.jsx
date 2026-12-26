import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Target,
  Wallet,
  Scale,
  BarChart2,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { analyticsApi } from '../api/analyticsApi';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';
import { PageLoader } from '../components/ui/Spinner';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { EquityCurveChart, PnlBarChart } from '../components/charts/ChartKit';
import {
  computeDatePresetRange,
  formatCurrency,
  formatDate,
  formatPercent,
  formatRatio,
  getErrorMessage,
} from '../utils/format';

export function DashboardPage() {
  const { user, currency } = useAuth();
  const [preset, setPreset] = useState('all');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (dateRange.startDate) params.startDate = dateRange.startDate;
      if (dateRange.endDate) params.endDate = dateRange.endDate;
      const res = await analyticsApi.dashboard(params);
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handlePresetChange = (key) => {
    setPreset(key);
    setDateRange(computeDatePresetRange(key));
  };

  const handleCustomChange = (range) => {
    setPreset('custom');
    setDateRange(range);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Welcome back, {user?.name?.split(' ')[0] || 'Trader'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Real-time overview calculated directly from your recorded trades.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/trades">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Log Trade
            </Button>
          </Link>
        </div>
      </div>

      <DateRangeFilter
        preset={preset}
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onPresetChange={handlePresetChange}
        onCustomChange={handleCustomChange}
      />

      {error && <ErrorBanner message={error} onRetry={fetchDashboard} />}

      {loading ? (
        <PageLoader label="Computing dashboard metrics..." />
      ) : !data || data.totalTrades === 0 ? (
        <EmptyState
          icon={Activity}
          title="No trades recorded yet"
          description="Your dashboard metrics, equity curve, and monthly charts will populate automatically once you record your first trade."
          action={
            <Link to="/trades">
              <Button>
                <Plus className="h-4 w-4" />
                Record Your First Trade
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* KPI Row 1 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Net P&L"
              value={formatCurrency(data.totalPnl, currency, { signed: true })}
              subtext={`Equity: ${formatCurrency(data.currentEquity, currency)}`}
              icon={Wallet}
              tone={data.totalPnl > 0 ? 'profit' : data.totalPnl < 0 ? 'loss' : 'neutral'}
            />
            <StatCard
              label="Win Rate"
              value={formatPercent(data.winRate)}
              subtext={`${data.winningTrades}W · ${data.losingTrades}L · ${data.breakevenTrades}BE`}
              icon={Target}
              tone="brand"
            />
            <StatCard
              label="Profit Factor"
              value={data.profitFactor === null ? '∞' : formatRatio(data.profitFactor)}
              subtext={`Gross P/L: ${formatCurrency(data.grossProfit, currency)} / ${formatCurrency(data.grossLoss, currency)}`}
              icon={Scale}
              tone={data.profitFactor >= 1.5 ? 'profit' : data.profitFactor !== null && data.profitFactor < 1 ? 'loss' : 'neutral'}
            />
            <StatCard
              label="Recorded Trades"
              value={data.totalTrades}
              subtext={`${data.closedTrades} closed · ${data.openTrades} open`}
              icon={Activity}
            />
          </div>

          {/* KPI Row 2 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Winning Trades"
              value={data.winningTrades}
              subtext={`Fees paid: ${formatCurrency(data.totalFees, currency)}`}
              icon={TrendingUp}
              tone="profit"
            />
            <StatCard
              label="Losing Trades"
              value={data.losingTrades}
              subtext={`Max drawdown: ${formatCurrency(data.maxDrawdown, currency)}`}
              icon={TrendingDown}
              tone="loss"
            />
            <StatCard
              label="Average Profit"
              value={formatCurrency(data.averageProfit, currency)}
              subtext="Mean net gain per winning trade"
              icon={BarChart2}
              tone="profit"
            />
            <StatCard
              label="Average Loss"
              value={formatCurrency(data.averageLoss, currency)}
              subtext="Mean net loss per losing trade"
              icon={BarChart2}
              tone="loss"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Equity Curve"
                subtitle={`Cumulative account balance from ${formatCurrency(data.startingCapital, currency)} starting capital`}
              />
              <EquityCurveChart data={data.equityCurve} currency={currency} />
            </Card>

            <Card>
              <CardHeader
                title="Monthly Performance"
                subtitle="Net P&L grouped by closing month"
              />
              <PnlBarChart data={data.monthlyPerformance} currency={currency} />
            </Card>
          </div>

          {/* Recent Trades */}
          <Card>
            <CardHeader
              title="Recent Trades"
              subtitle="Latest recorded executions"
              action={
                <Link
                  to="/trades"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-400 hover:underline"
                >
                  View all <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="pb-3 font-medium">Instrument</th>
                    <th className="pb-3 font-medium">Side</th>
                    <th className="pb-3 font-medium">Strategy</th>
                    <th className="pb-3 font-medium">Entry Date</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Net P&L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.recentTrades.map((t) => (
                    <tr key={t._id} className="transition hover:bg-surface-elevated/40">
                      <td className="py-3 font-semibold text-ink">
                        {t.instrument}
                        <span className="ml-2 text-[11px] font-normal text-ink-muted">
                          {t.marketType}
                        </span>
                      </td>
                      <td className="py-3">
                        <Badge tone={t.direction === 'Buy' ? 'profit' : 'loss'}>
                          {t.direction}
                        </Badge>
                      </td>
                      <td className="py-3 text-xs text-ink-secondary">{t.strategy || '—'}</td>
                      <td className="py-3 text-xs text-ink-secondary">{formatDate(t.entryDate)}</td>
                      <td className="py-3">
                        <Badge tone={t.status === 'Open' ? 'amber' : 'brand'}>{t.status}</Badge>
                      </td>
                      <td
                        className={`num py-3 text-right font-semibold ${
                          t.status === 'Open'
                            ? 'text-ink-muted'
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
