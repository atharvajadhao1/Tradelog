const test = require('node:test');
const assert = require('node:assert/strict');
const {
  computeTradeMetrics,
  computeSummaryStats,
  computeRiskStats,
  computePerformanceBreakdowns,
  computeCalendarMonth,
} = require('../utils/calculations');
const { escapeCsvCell, tradesToCsv } = require('../utils/csv');
const { sanitizeValue } = require('../utils/sanitize');

test('computeTradeMetrics calculates Buy (Long) P&L accurately including fees', () => {
  const m = computeTradeMetrics({
    direction: 'Buy',
    status: 'Closed',
    entryPrice: 100,
    exitPrice: 115,
    quantity: 10,
    fees: 5,
    stopLoss: 95,
    targetPrice: 115,
  });

  assert.equal(m.grossPnl, 150);
  assert.equal(m.netPnl, 145);
  assert.equal(m.riskAmount, 50);
  assert.equal(m.riskRewardRatio, 3);
  assert.equal(m.realizedR, 2.9);
  assert.equal(m.outcome, 'Win');
});

test('computeTradeMetrics calculates Sell (Short) P&L accurately including fees', () => {
  const m = computeTradeMetrics({
    direction: 'Sell',
    status: 'Closed',
    entryPrice: 200,
    exitPrice: 185,
    quantity: 4,
    fees: 4,
    stopLoss: 205,
    targetPrice: 185,
  });

  assert.equal(m.grossPnl, 60);
  assert.equal(m.netPnl, 56);
  assert.equal(m.riskAmount, 20);
  assert.equal(m.riskRewardRatio, 3);
  assert.equal(m.outcome, 'Win');
});

test('computeTradeMetrics handles losing Short trade and Open trade correctly', () => {
  const loss = computeTradeMetrics({
    direction: 'Sell',
    status: 'Closed',
    entryPrice: 100,
    exitPrice: 108,
    quantity: 10,
    fees: 2,
  });
  assert.equal(loss.grossPnl, -80);
  assert.equal(loss.netPnl, -82);
  assert.equal(loss.outcome, 'Loss');

  const open = computeTradeMetrics({
    direction: 'Buy',
    status: 'Open',
    entryPrice: 50,
    exitPrice: null,
    quantity: 20,
    stopLoss: 45,
    targetPrice: 65,
  });
  assert.equal(open.grossPnl, 0);
  assert.equal(open.netPnl, 0);
  assert.equal(open.outcome, 'Open');
  assert.equal(open.riskAmount, 100);
  assert.equal(open.riskRewardRatio, 3);
});

test('computeSummaryStats and computeRiskStats calculate drawdown, profit factor, and streaks', () => {
  const sample = [
    {
      _id: '1',
      instrument: 'AAPL',
      strategy: 'Breakout',
      marketType: 'Stocks',
      status: 'Closed',
      entryDate: '2026-01-02T10:00:00Z',
      exitDate: '2026-01-02T15:00:00Z',
      netPnl: 300,
      fees: 5,
      riskAmount: 100,
      riskRewardRatio: 3,
      realizedR: 3,
    },
    {
      _id: '2',
      instrument: 'MSFT',
      strategy: 'Breakout',
      marketType: 'Stocks',
      status: 'Closed',
      entryDate: '2026-01-03T10:00:00Z',
      exitDate: '2026-01-03T15:00:00Z',
      netPnl: 200,
      fees: 4,
      riskAmount: 100,
      riskRewardRatio: 2,
      realizedR: 2,
    },
    {
      _id: '3',
      instrument: 'NVDA',
      strategy: 'Pullback',
      marketType: 'Stocks',
      status: 'Closed',
      entryDate: '2026-01-04T10:00:00Z',
      exitDate: '2026-01-04T15:00:00Z',
      netPnl: -150,
      fees: 3,
      riskAmount: 150,
      riskRewardRatio: 2,
      realizedR: -1,
    },
    {
      _id: '4',
      instrument: 'TSLA',
      strategy: 'Pullback',
      marketType: 'Stocks',
      status: 'Closed',
      entryDate: '2026-01-05T10:00:00Z',
      exitDate: '2026-01-05T15:00:00Z',
      netPnl: -100,
      fees: 2,
      riskAmount: 100,
      riskRewardRatio: 2,
      realizedR: -1,
    },
    {
      _id: '5',
      instrument: 'SPY',
      strategy: 'Breakout',
      marketType: 'Options',
      status: 'Open',
      entryDate: '2026-01-06T10:00:00Z',
      exitDate: null,
      netPnl: 0,
      fees: 1,
      riskAmount: 80,
      riskRewardRatio: 2.5,
      realizedR: null,
    },
  ];

  const summary = computeSummaryStats(sample, 10000);
  assert.equal(summary.totalTrades, 5);
  assert.equal(summary.closedTrades, 4);
  assert.equal(summary.openTrades, 1);
  assert.equal(summary.winningTrades, 2);
  assert.equal(summary.losingTrades, 2);
  assert.equal(summary.winRate, 50);
  assert.equal(summary.totalPnl, 250);
  assert.equal(summary.averageProfit, 250);
  assert.equal(summary.averageLoss, 125);
  assert.equal(summary.profitFactor, 2);
  assert.equal(summary.maxDrawdown, 250);
  assert.equal(summary.currentEquity, 10250);

  const risk = computeRiskStats(sample, 10000);
  assert.equal(risk.maxConsecutiveWins, 2);
  assert.equal(risk.maxConsecutiveLosses, 2);
  assert.equal(risk.currentStreak.type, 'Loss');
  assert.equal(risk.currentStreak.count, 2);
  assert.equal(risk.averagePlannedRR, 2.3);
  assert.equal(risk.expectancy, 62.5);
  assert.ok(risk.formulas.length >= 6);

  const perf = computePerformanceBreakdowns(sample, 10000);
  assert.equal(perf.byStrategy.length, 2);
  assert.equal(perf.byStrategy[0].name, 'Breakout');
  assert.equal(perf.byStrategy[0].pnl, 500);
  assert.equal(perf.tradingFrequency[0].trades, 5);

  const cal = computeCalendarMonth(sample, 2026, 1);
  assert.equal(cal.monthPnl, 250);
  assert.equal(cal.greenDays, 2);
  assert.equal(cal.redDays, 2);
});

test('CSV export escapes quotes and neutralizes formula injection', () => {
  assert.equal(escapeCsvCell('=CMD|"/C calc"!A0'), `"'=CMD|""/C calc""!A0"`);
  assert.equal(escapeCsvCell('hello, world'), '"hello, world"');

  const csv = tradesToCsv([
    {
      _id: 'abc',
      instrument: 'AAPL',
      marketType: 'Stocks',
      direction: 'Buy',
      status: 'Closed',
      entryPrice: 100,
      exitPrice: 110,
      quantity: 5,
      fees: 1,
      grossPnl: 50,
      netPnl: 49,
      outcome: 'Win',
      entryDate: new Date('2026-01-01T00:00:00Z'),
      notes: 'Good trade, calm',
    },
  ]);
  assert.ok(csv.startsWith('ID,Instrument,Market Type'));
  assert.ok(csv.includes('"Good trade, calm"'));
});

test('sanitizeValue strips Mongo operator keys recursively', () => {
  const dirty = {
    email: 'a@b.com',
    $gt: '',
    nested: { 'user.role': 'admin', ok: true, $where: '1==1' },
  };
  const clean = sanitizeValue(dirty);
  assert.deepEqual(clean, {
    email: 'a@b.com',
    nested: { ok: true },
  });
});
