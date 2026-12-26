const { Trade } = require('../models/Trade');
const {
  computeSummaryStats,
  computePerformanceBreakdowns,
  computeRiskStats,
  computeCalendarMonth,
} = require('../utils/calculations');

function buildDateFilter(userId, query = {}) {
  const filter = { user: userId };

  if (query.startDate || query.endDate) {
    filter.entryDate = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) filter.entryDate.$gte = start;
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        if (String(query.endDate).length === 10) end.setUTCHours(23, 59, 59, 999);
        filter.entryDate.$lte = end;
      }
    }
    if (Object.keys(filter.entryDate).length === 0) delete filter.entryDate;
  }

  return filter;
}

async function getDashboardAnalytics(user, query = {}) {
  const filter = buildDateFilter(user._id, query);
  const trades = await Trade.find(filter).sort({ entryDate: -1 }).lean();
  const summary = computeSummaryStats(trades, user.startingCapital);
  const recentTrades = trades.slice(0, 6);

  return {
    ...summary,
    recentTrades,
  };
}

async function getPerformanceAnalytics(user, query = {}) {
  const filter = buildDateFilter(user._id, query);
  const trades = await Trade.find(filter).lean();
  return computePerformanceBreakdowns(trades, user.startingCapital);
}

async function getRiskAnalytics(user, query = {}) {
  const filter = buildDateFilter(user._id, query);
  const trades = await Trade.find(filter).lean();
  return computeRiskStats(trades, user.startingCapital);
}

async function getCalendarAnalytics(user, year, month) {
  const now = new Date();
  const targetYear = Number(year) || now.getUTCFullYear();
  const targetMonth = Number(month) || now.getUTCMonth() + 1;

  // Query slightly wider window to account for trades entered late in previous month & closed in target month
  const startWindow = new Date(Date.UTC(targetYear, targetMonth - 2, 1));
  const endWindow = new Date(Date.UTC(targetYear, targetMonth + 1, 1));

  const trades = await Trade.find({
    user: user._id,
    $or: [
      { entryDate: { $gte: startWindow, $lte: endWindow } },
      { exitDate: { $gte: startWindow, $lte: endWindow } },
    ],
  })
    .sort({ entryDate: -1 })
    .lean();

  return computeCalendarMonth(trades, targetYear, targetMonth);
}

module.exports = {
  getDashboardAnalytics,
  getPerformanceAnalytics,
  getRiskAnalytics,
  getCalendarAnalytics,
};
