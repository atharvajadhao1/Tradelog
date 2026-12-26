/**
 * Pure financial & statistical calculation utilities for TradeLog.
 * Every formula is transparent, deterministic, and unit-tested.
 */

function round2(value) {
  if (value === null || value === undefined || Number.isNaN(value) || !Number.isFinite(value)) {
    return 0;
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function toIsoDateKey(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function getIsoWeekKey(dateValue) {
  const d = new Date(dateValue);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getMonthKey(dateValue) {
  const d = new Date(dateValue);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function getEffectiveDate(trade) {
  return trade.exitDate || trade.entryDate;
}

/**
 * Computes derived trade metrics for a single trade record.
 * - Long (Buy):  Gross P&L = (exitPrice - entryPrice) * quantity
 * - Short (Sell): Gross P&L = (entryPrice - exitPrice) * quantity
 * - Net P&L = Gross P&L - fees
 * - Risk Amount = |entryPrice - stopLoss| * quantity
 * - Planned R:R = |targetPrice - entryPrice| / |entryPrice - stopLoss|
 */
function computeTradeMetrics(data) {
  const entryPrice = Number(data.entryPrice);
  const quantity = Number(data.quantity);
  const fees = Number(data.fees || 0);
  const exitPrice =
    data.exitPrice !== null && data.exitPrice !== undefined && data.exitPrice !== ''
      ? Number(data.exitPrice)
      : null;
  const stopLoss =
    data.stopLoss !== null && data.stopLoss !== undefined && data.stopLoss !== ''
      ? Number(data.stopLoss)
      : null;
  const targetPrice =
    data.targetPrice !== null && data.targetPrice !== undefined && data.targetPrice !== ''
      ? Number(data.targetPrice)
      : null;

  let riskAmount = null;
  let riskRewardRatio = null;

  if (stopLoss !== null && Number.isFinite(stopLoss)) {
    const riskPerUnit = Math.abs(entryPrice - stopLoss);
    if (riskPerUnit > 0) {
      riskAmount = round2(riskPerUnit * quantity);
      if (targetPrice !== null && Number.isFinite(targetPrice)) {
        const rewardPerUnit = Math.abs(targetPrice - entryPrice);
        riskRewardRatio = round2(rewardPerUnit / riskPerUnit);
      }
    }
  }

  const isClosed = data.status === 'Closed' && exitPrice !== null && Number.isFinite(exitPrice);

  if (!isClosed) {
    return {
      grossPnl: 0,
      netPnl: 0,
      riskAmount,
      riskRewardRatio,
      realizedR: null,
      outcome: 'Open',
    };
  }

  const rawGross =
    data.direction === 'Sell'
      ? (entryPrice - exitPrice) * quantity
      : (exitPrice - entryPrice) * quantity;

  const grossPnl = round2(rawGross);
  const netPnl = round2(grossPnl - fees);

  let outcome = 'Breakeven';
  if (netPnl > 0) outcome = 'Win';
  else if (netPnl < 0) outcome = 'Loss';

  const realizedR = riskAmount && riskAmount > 0 ? round2(netPnl / riskAmount) : null;

  return {
    grossPnl,
    netPnl,
    riskAmount,
    riskRewardRatio,
    realizedR,
    outcome,
  };
}

function sortClosedChronologically(trades) {
  return trades
    .filter((t) => t.status === 'Closed')
    .slice()
    .sort((a, b) => new Date(getEffectiveDate(a)) - new Date(getEffectiveDate(b)));
}

function buildEquityCurve(closedTrades, startingCapital = 0) {
  const startCap = Number(startingCapital) || 0;
  let cumulativePnl = 0;
  let peakEquity = startCap;
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;

  const curve = [];

  for (const trade of closedTrades) {
    cumulativePnl = round2(cumulativePnl + Number(trade.netPnl || 0));
    const equity = round2(startCap + cumulativePnl);
    if (equity > peakEquity) {
      peakEquity = equity;
    }
    const drawdown = round2(peakEquity - equity);
    const drawdownPercent = peakEquity > 0 ? round2((drawdown / peakEquity) * 100) : 0;

    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
    if (drawdownPercent > maxDrawdownPercent) {
      maxDrawdownPercent = drawdownPercent;
    }

    curve.push({
      tradeId: trade._id ? String(trade._id) : undefined,
      date: toIsoDateKey(getEffectiveDate(trade)),
      instrument: trade.instrument,
      tradePnl: round2(Number(trade.netPnl || 0)),
      cumulativePnl,
      equity,
      drawdown: round2(-drawdown),
    });
  }

  return {
    curve,
    maxDrawdown: round2(maxDrawdown),
    maxDrawdownPercent: round2(maxDrawdownPercent),
  };
}

function computeSummaryStats(trades, startingCapital = 0) {
  const totalTrades = trades.length;
  const openTrades = trades.filter((t) => t.status === 'Open');
  const closedTrades = sortClosedChronologically(trades);

  const winners = closedTrades.filter((t) => Number(t.netPnl) > 0);
  const losers = closedTrades.filter((t) => Number(t.netPnl) < 0);
  const breakevens = closedTrades.filter((t) => Number(t.netPnl) === 0);

  const grossProfit = round2(winners.reduce((sum, t) => sum + Number(t.netPnl), 0));
  const grossLossAbs = round2(Math.abs(losers.reduce((sum, t) => sum + Number(t.netPnl), 0)));
  const totalPnl = round2(closedTrades.reduce((sum, t) => sum + Number(t.netPnl), 0));
  const totalFees = round2(trades.reduce((sum, t) => sum + Number(t.fees || 0), 0));

  const winRate = closedTrades.length > 0 ? round2((winners.length / closedTrades.length) * 100) : 0;
  const averageProfit = winners.length > 0 ? round2(grossProfit / winners.length) : 0;
  const averageLoss = losers.length > 0 ? round2(grossLossAbs / losers.length) : 0;

  // Avoid Infinity in JSON responses; null signals "no losses recorded yet"
  const profitFactor = grossLossAbs > 0 ? round2(grossProfit / grossLossAbs) : null;

  const { curve, maxDrawdown, maxDrawdownPercent } = buildEquityCurve(closedTrades, startingCapital);

  const monthlyMap = new Map();
  for (const t of closedTrades) {
    const key = getMonthKey(getEffectiveDate(t));
    const current = monthlyMap.get(key) || { period: key, pnl: 0, trades: 0, wins: 0, losses: 0 };
    current.pnl = round2(current.pnl + Number(t.netPnl || 0));
    current.trades += 1;
    if (Number(t.netPnl) > 0) current.wins += 1;
    else if (Number(t.netPnl) < 0) current.losses += 1;
    monthlyMap.set(key, current);
  }

  const monthlyPerformance = Array.from(monthlyMap.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );

  return {
    totalTrades,
    closedTrades: closedTrades.length,
    openTrades: openTrades.length,
    winningTrades: winners.length,
    losingTrades: losers.length,
    breakevenTrades: breakevens.length,
    winRate,
    totalPnl,
    grossProfit,
    grossLoss: round2(-grossLossAbs),
    totalFees,
    averageProfit,
    averageLoss,
    profitFactor,
    maxDrawdown,
    maxDrawdownPercent,
    startingCapital: round2(Number(startingCapital) || 0),
    currentEquity: round2((Number(startingCapital) || 0) + totalPnl),
    equityCurve: curve,
    monthlyPerformance,
  };
}

function computeRiskStats(trades, startingCapital = 0) {
  const closedTrades = sortClosedChronologically(trades);
  const winners = closedTrades.filter((t) => Number(t.netPnl) > 0);
  const losers = closedTrades.filter((t) => Number(t.netPnl) < 0);

  const avgWin = winners.length
    ? round2(winners.reduce((s, t) => s + Number(t.netPnl), 0) / winners.length)
    : 0;
  const avgLoss = losers.length
    ? round2(Math.abs(losers.reduce((s, t) => s + Number(t.netPnl), 0)) / losers.length)
    : 0;

  const winRateFraction = closedTrades.length ? winners.length / closedTrades.length : 0;
  const lossRateFraction = closedTrades.length ? losers.length / closedTrades.length : 0;
  const expectancy = round2(winRateFraction * avgWin - lossRateFraction * avgLoss);

  const plannedRRs = trades
    .map((t) => t.riskRewardRatio)
    .filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
  const avgPlannedRR = plannedRRs.length
    ? round2(plannedRRs.reduce((s, v) => s + Number(v), 0) / plannedRRs.length)
    : null;

  const realizedRRs = closedTrades
    .map((t) => t.realizedR)
    .filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
  const avgRealizedR = realizedRRs.length
    ? round2(realizedRRs.reduce((s, v) => s + Number(v), 0) / realizedRRs.length)
    : null;

  const realizedPayoffRatio = avgLoss > 0 ? round2(avgWin / avgLoss) : null;

  // Consecutive win/loss streaks
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  let runningWin = 0;
  let runningLoss = 0;
  let currentStreakType = 'None';
  let currentStreakCount = 0;

  for (const t of closedTrades) {
    const pnl = Number(t.netPnl);
    if (pnl > 0) {
      runningWin += 1;
      runningLoss = 0;
      if (runningWin > maxWinStreak) maxWinStreak = runningWin;
      currentStreakType = 'Win';
      currentStreakCount = runningWin;
    } else if (pnl < 0) {
      runningLoss += 1;
      runningWin = 0;
      if (runningLoss > maxLossStreak) maxLossStreak = runningLoss;
      currentStreakType = 'Loss';
      currentStreakCount = runningLoss;
    } else {
      runningWin = 0;
      runningLoss = 0;
      currentStreakType = 'Breakeven';
      currentStreakCount = 0;
    }
  }

  const { maxDrawdown, maxDrawdownPercent, curve } = buildEquityCurve(closedTrades, startingCapital);

  const riskPerTrade = trades
    .filter((t) => t.riskAmount !== null && t.riskAmount !== undefined && Number(t.riskAmount) > 0)
    .slice()
    .sort((a, b) => new Date(a.entryDate) - new Date(b.entryDate))
    .map((t) => {
      const riskAmount = round2(Number(t.riskAmount));
      const riskPercent =
        Number(startingCapital) > 0 ? round2((riskAmount / Number(startingCapital)) * 100) : null;
      return {
        tradeId: t._id ? String(t._id) : undefined,
        date: toIsoDateKey(t.entryDate),
        instrument: t.instrument,
        direction: t.direction,
        status: t.status,
        riskAmount,
        riskPercent,
        riskRewardRatio: t.riskRewardRatio ?? null,
        realizedR: t.realizedR ?? null,
        netPnl: t.status === 'Closed' ? round2(Number(t.netPnl)) : null,
      };
    });

  const avgRiskPerTrade = riskPerTrade.length
    ? round2(riskPerTrade.reduce((s, r) => s + r.riskAmount, 0) / riskPerTrade.length)
    : 0;

  const avgRiskPercent =
    Number(startingCapital) > 0 && avgRiskPerTrade > 0
      ? round2((avgRiskPerTrade / Number(startingCapital)) * 100)
      : null;

  const largestWin = winners.length
    ? round2(Math.max(...winners.map((t) => Number(t.netPnl))))
    : 0;
  const largestLoss = losers.length
    ? round2(Math.min(...losers.map((t) => Number(t.netPnl))))
    : 0;

  return {
    averagePlannedRR: avgPlannedRR,
    averageRealizedR: avgRealizedR,
    realizedPayoffRatio,
    averageWinningTrade: avgWin,
    averageLosingTrade: avgLoss,
    largestWin,
    largestLoss,
    expectancy,
    maxDrawdown,
    maxDrawdownPercent,
    maxConsecutiveWins: maxWinStreak,
    maxConsecutiveLosses: maxLossStreak,
    currentStreak: { type: currentStreakType, count: currentStreakCount },
    averageRiskPerTrade: avgRiskPerTrade,
    averageRiskPercent: avgRiskPercent,
    tradesWithStopLoss: riskPerTrade.length,
    totalTrades: trades.length,
    riskPerTrade: riskPerTrade.slice(-25),
    drawdownCurve: curve.map((p) => ({
      date: p.date,
      instrument: p.instrument,
      drawdown: p.drawdown,
      equity: p.equity,
    })),
    formulas: [
      {
        metric: 'Average Risk-to-Reward (Planned R:R)',
        formula: '|Target Price − Entry Price| ÷ |Entry Price − Stop Loss|',
        description: 'Averaged across all recorded trades that include both a stop loss and target price.',
      },
      {
        metric: 'Average Winning / Losing Trade',
        formula: 'Sum of Winning (or |Losing|) Net P&L ÷ Count of Winning (or Losing) Trades',
        description: 'Computed exclusively from closed trades after subtracting fees.',
      },
      {
        metric: 'Expectancy per Trade',
        formula: '(Win Rate × Average Win) − (Loss Rate × Average Loss)',
        description: 'Estimated average net dollar outcome expected per closed trade.',
      },
      {
        metric: 'Maximum Historical Drawdown',
        formula: 'max(Peak Cumulative Equity − Current Equity)',
        description: 'Largest peak-to-trough drop along your chronologically sorted equity curve.',
      },
      {
        metric: 'Risk per Recorded Trade',
        formula: '|Entry Price − Stop Loss| × Quantity',
        description: 'Capital exposed if the trade hits its planned stop loss (before fees).',
      },
      {
        metric: 'Consecutive Win / Loss Streaks',
        formula: 'Longest uninterrupted sequence of positive (or negative) Net P&L trades',
        description: 'Evaluated chronologically by exit date; breakeven trades reset active streaks.',
      },
    ],
  };
}

function groupByKey(closedTrades, keyFn, labelName) {
  const map = new Map();
  for (const t of closedTrades) {
    const key = keyFn(t);
    const current = map.get(key) || {
      [labelName]: key,
      pnl: 0,
      trades: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
    };
    const pnl = Number(t.netPnl || 0);
    current.pnl = round2(current.pnl + pnl);
    current.trades += 1;
    if (pnl > 0) current.wins += 1;
    else if (pnl < 0) current.losses += 1;
    current.winRate = round2((current.wins / current.trades) * 100);
    map.set(key, current);
  }
  return Array.from(map.values());
}

function computePerformanceBreakdowns(trades, startingCapital = 0) {
  const closedTrades = sortClosedChronologically(trades);
  const dailyPnl = groupByKey(closedTrades, (t) => toIsoDateKey(getEffectiveDate(t)), 'period').sort(
    (a, b) => a.period.localeCompare(b.period)
  );
  const weeklyPnl = groupByKey(closedTrades, (t) => getIsoWeekKey(getEffectiveDate(t)), 'period').sort(
    (a, b) => a.period.localeCompare(b.period)
  );
  const monthlyPnl = groupByKey(closedTrades, (t) => getMonthKey(getEffectiveDate(t)), 'period').sort(
    (a, b) => a.period.localeCompare(b.period)
  );

  const byStrategy = groupByKey(
    closedTrades,
    (t) => (t.strategy && t.strategy.trim() ? t.strategy.trim() : 'Untagged'),
    'name'
  ).sort((a, b) => b.pnl - a.pnl);

  const byInstrument = groupByKey(
    closedTrades,
    (t) => (t.instrument ? t.instrument.toUpperCase() : 'UNKNOWN'),
    'name'
  ).sort((a, b) => b.pnl - a.pnl);

  const byMarketType = groupByKey(
    closedTrades,
    (t) => t.marketType || 'Other',
    'name'
  ).sort((a, b) => b.pnl - a.pnl);

  // Trading frequency includes both open and closed trades by entry date month
  const freqMap = new Map();
  for (const t of trades) {
    const key = getMonthKey(t.entryDate);
    const current = freqMap.get(key) || { period: key, trades: 0, closed: 0, open: 0 };
    current.trades += 1;
    if (t.status === 'Closed') current.closed += 1;
    else current.open += 1;
    freqMap.set(key, current);
  }
  const tradingFrequency = Array.from(freqMap.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );

  const wins = closedTrades.filter((t) => Number(t.netPnl) > 0).length;
  const losses = closedTrades.filter((t) => Number(t.netPnl) < 0).length;
  const breakeven = closedTrades.filter((t) => Number(t.netPnl) === 0).length;

  const { curve } = buildEquityCurve(closedTrades, startingCapital);

  return {
    dailyPnl,
    weeklyPnl,
    monthlyPnl,
    winLoss: [
      { name: 'Winning', value: wins, color: '#10b981' },
      { name: 'Losing', value: losses, color: '#f43f5e' },
      { name: 'Breakeven', value: breakeven, color: '#64748b' },
    ],
    byStrategy,
    byInstrument,
    byMarketType,
    tradingFrequency,
    equityCurve: curve,
  };
}

function computeCalendarMonth(trades, year, month) {
  const days = {};
  let monthPnl = 0;
  let monthTrades = 0;
  let greenDays = 0;
  let redDays = 0;

  for (const trade of trades) {
    const effective = new Date(getEffectiveDate(trade));
    if (effective.getUTCFullYear() !== year || effective.getUTCMonth() + 1 !== month) {
      continue;
    }
    const key = toIsoDateKey(effective);
    if (!days[key]) {
      days[key] = { date: key, pnl: 0, trades: [], wins: 0, losses: 0, openCount: 0 };
    }
    days[key].trades.push(trade);
    monthTrades += 1;
    if (trade.status === 'Closed') {
      const pnl = Number(trade.netPnl || 0);
      days[key].pnl = round2(days[key].pnl + pnl);
      monthPnl = round2(monthPnl + pnl);
      if (pnl > 0) days[key].wins += 1;
      else if (pnl < 0) days[key].losses += 1;
    } else {
      days[key].openCount += 1;
    }
  }

  for (const day of Object.values(days)) {
    if (day.pnl > 0) greenDays += 1;
    else if (day.pnl < 0) redDays += 1;
  }

  return {
    year,
    month,
    monthPnl,
    monthTrades,
    tradingDays: Object.keys(days).length,
    greenDays,
    redDays,
    days,
  };
}

module.exports = {
  round2,
  toIsoDateKey,
  computeTradeMetrics,
  computeSummaryStats,
  computeRiskStats,
  computePerformanceBreakdowns,
  computeCalendarMonth,
};
