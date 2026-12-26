import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { formatCurrency } from '../../utils/format';

const TOOLTIP_STYLE = {
  backgroundColor: 'rgb(var(--bg-surface))',
  border: '1px solid rgb(var(--border-line))',
  borderRadius: '12px',
  fontSize: '12px',
  color: 'rgb(var(--text-primary))',
  boxShadow: '0 10px 25px -10px rgba(0,0,0,0.4)',
};

function EmptyChart({ message = 'No closed trades recorded in this range.' }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-line text-xs text-ink-muted">
      {message}
    </div>
  );
}

export function EquityCurveChart({ data = [], currency = 'USD', height = 270 }) {
  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" strokeOpacity={0.5} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            width={64}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val, name) => [
              formatCurrency(val, currency, { signed: name === 'tradePnl' }),
              name === 'equity' ? 'Account Equity' : 'Trade P&L',
            ]}
          />
          <Area
            type="monotone"
            dataKey="equity"
            stroke="#6366f1"
            strokeWidth={2.2}
            fill="url(#equityGrad)"
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DrawdownChart({ data = [], currency = 'USD', height = 240 }) {
  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" strokeOpacity={0.5} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            width={64}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val) => [formatCurrency(val, currency), 'Drawdown']}
          />
          <ReferenceLine y={0} stroke="rgb(var(--text-muted))" strokeOpacity={0.4} />
          <Area
            type="monotone"
            dataKey="drawdown"
            stroke="#f43f5e"
            strokeWidth={2}
            fill="url(#ddGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PnlBarChart({ data = [], currency = 'USD', xKey = 'period', height = 270 }) {
  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" strokeOpacity={0.5} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            width={64}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val) => [formatCurrency(val, currency, { signed: true }), 'Net P&L']}
          />
          <ReferenceLine y={0} stroke="rgb(var(--text-muted))" strokeOpacity={0.4} />
          <Bar dataKey="pnl" radius={[6, 6, 0, 0]} maxBarSize={42}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HorizontalPerfBarChart({ data = [], currency = 'USD', height = 260 }) {
  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" strokeOpacity={0.4} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={95}
            tick={{ fontSize: 11, fill: 'rgb(var(--text-secondary))' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val, _name, item) => [
              `${formatCurrency(val, currency, { signed: true })} (${item.payload.winRate}% WR · ${item.payload.trades} trades)`,
              'Net P&L',
            ]}
          />
          <ReferenceLine x={0} stroke="rgb(var(--text-muted))" strokeOpacity={0.4} />
          <Bar dataKey="pnl" radius={[0, 6, 6, 0]} maxBarSize={24}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WinLossPieChart({ data = [], height = 260 }) {
  const nonZero = data.filter((d) => d.value > 0);
  if (!nonZero.length) return <EmptyChart />;

  return (
    <div style={{ height }} className="flex flex-col">
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={4}
              stroke="none"
            >
              {nonZero.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4 pb-1 text-xs">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-ink-secondary">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
            <span>{d.name}:</span>
            <span className="num font-semibold text-ink">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FrequencyBarChart({ data = [], height = 250 }) {
  if (!data.length) return <EmptyChart message="No trades recorded yet." />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" strokeOpacity={0.5} />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="closed" name="Closed" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} maxBarSize={36} />
          <Bar dataKey="open" name="Open" stackId="a" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
