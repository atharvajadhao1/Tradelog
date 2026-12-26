import { useCallback, useEffect, useState } from 'react';
import {
  ShieldAlert,
  Flame,
  Snowflake,
  Scale,
  TrendingUp,
  TrendingDown,
  Calculator,
} from 'lucide-react';
import { analyticsApi } from '../api/analyticsApi';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { DrawdownChart } from '../components/charts/ChartKit';
import { formatCurrency, formatPercent, getErrorMessage } from '../utils/format';

export function RiskPage() {
  const { currency } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRisk = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await analyticsApi.risk();
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRisk();
  }, [loadRisk]);

  if (loading) return <PageLoader label="Calculating risk exposure..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Risk Management</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Transparent drawdown, expectancy, streak, and per-trade risk analytics.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadRisk} />}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Avg Planned R:R"
              value={data.averagePlannedRR !== null ? `1 : ${data.averagePlannedRR.toFixed(2)}` : '—'}
              subtext={
                data.averageRealizedR !== null
                  ? `Avg realized: ${data.averageRealizedR.toFixed(2)}R`
                  : 'Add stop loss & target to compute'
              }
              icon={Scale}
              tone="brand"
            />
            <StatCard
              label="Max Historical Drawdown"
              value={formatCurrency(data.maxDrawdown, currency)}
              subtext={`${formatPercent(data.maxDrawdownPercent)} peak-to-trough`}
              icon={ShieldAlert}
              tone="loss"
            />
            <StatCard
              label="Average Winning Trade"
              value={formatCurrency(data.averageWinningTrade, currency)}
              subtext={`Largest win: ${formatCurrency(data.largestWin, currency)}`}
              icon={TrendingUp}
              tone="profit"
            />
            <StatCard
              label="Average Losing Trade"
              value={formatCurrency(data.averageLosingTrade, currency)}
              subtext={`Largest loss: ${formatCurrency(data.largestLoss, currency)}`}
              icon={TrendingDown}
              tone="loss"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Expectancy per Trade"
              value={formatCurrency(data.expectancy, currency, { signed: true })}
              subtext="Expected average net outcome"
              icon={Calculator}
              tone={data.expectancy > 0 ? 'profit' : data.expectancy < 0 ? 'loss' : 'neutral'}
            />
            <StatCard
              label="Avg Risk per Trade"
              value={formatCurrency(data.averageRiskPerTrade, currency)}
              subtext={
                data.averageRiskPercent !== null
                  ? `${formatPercent(data.averageRiskPercent, 2)} of starting capital`
                  : `${data.tradesWithStopLoss}/${data.totalTrades} trades with stop loss`
              }
              icon={ShieldAlert}
            />
            <StatCard
              label="Max Win Streak"
              value={`${data.maxConsecutiveWins} trades`}
              subtext={
                data.currentStreak.type === 'Win'
                  ? `Active streak: ${data.currentStreak.count} wins`
                  : 'Longest consecutive winning run'
              }
              icon={Flame}
              tone="profit"
            />
            <StatCard
              label="Max Loss Streak"
              value={`${data.maxConsecutiveLosses} trades`}
              subtext={
                data.currentStreak.type === 'Loss'
                  ? `Active streak: ${data.currentStreak.count} losses`
                  : 'Longest consecutive losing run'
              }
              icon={Snowflake}
              tone="loss"
            />
          </div>

          <Card>
            <CardHeader
              title="Historical Drawdown Curve"
              subtitle="Peak-to-trough decline across your cumulative equity curve"
            />
            <DrawdownChart data={data.drawdownCurve} currency={currency} />
          </Card>

          {/* Risk per trade table */}
          <Card>
            <CardHeader
              title="Risk per Recorded Trade"
              subtitle={`Showing ${data.riskPerTrade.length} recent trades that include a stop loss`}
            />
            {data.riskPerTrade.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-muted">
                Record trades with a stop loss price to inspect per-trade risk exposure.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs text-ink-muted">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Instrument</th>
                      <th className="pb-3 font-medium">Side</th>
                      <th className="pb-3 text-right font-medium">Risk Amount</th>
                      <th className="pb-3 text-right font-medium">% Capital</th>
                      <th className="pb-3 text-right font-medium">Planned R:R</th>
                      <th className="pb-3 text-right font-medium">Realized R</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.riskPerTrade.map((r, idx) => (
                      <tr key={r.tradeId || idx} className="hover:bg-surface-elevated/40">
                        <td className="py-2.5 text-xs text-ink-secondary">{r.date}</td>
                        <td className="py-2.5 font-semibold text-ink">{r.instrument}</td>
                        <td className="py-2.5">
                          <Badge tone={r.direction === 'Buy' ? 'profit' : 'loss'}>
                            {r.direction}
                          </Badge>
                        </td>
                        <td className="num py-2.5 text-right text-ink">
                          {formatCurrency(r.riskAmount, currency)}
                        </td>
                        <td className="num py-2.5 text-right text-ink-secondary">
                          {r.riskPercent !== null ? formatPercent(r.riskPercent, 2) : '—'}
                        </td>
                        <td className="num py-2.5 text-right text-brand-400">
                          {r.riskRewardRatio !== null ? `1 : ${r.riskRewardRatio.toFixed(2)}` : '—'}
                        </td>
                        <td
                          className={`num py-2.5 text-right font-semibold ${
                            r.realizedR === null
                              ? 'text-ink-muted'
                              : r.realizedR >= 0
                              ? 'text-profit'
                              : 'text-loss'
                          }`}
                        >
                          {r.realizedR !== null ? `${r.realizedR.toFixed(2)}R` : 'Open'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Transparent Formulas */}
          <Card>
            <CardHeader
              title="Calculation Formulas"
              subtitle="Every risk metric on this page is computed transparently using these formulas"
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.formulas.map((f) => (
                <div
                  key={f.metric}
                  className="rounded-xl border border-line bg-surface-elevated/50 p-4"
                >
                  <p className="text-sm font-semibold text-ink">{f.metric}</p>
                  <code className="mt-1.5 block rounded-lg bg-surface-canvas px-2.5 py-1.5 font-mono text-[11px] text-brand-400">
                    {f.formula}
                  </code>
                  <p className="mt-1.5 text-xs text-ink-muted">{f.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
