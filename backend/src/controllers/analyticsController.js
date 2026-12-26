const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.getDashboardAnalytics(req.user, req.query);
  res.status(200).json({ success: true, data });
});

const getPerformance = asyncHandler(async (req, res) => {
  const data = await analyticsService.getPerformanceAnalytics(req.user, req.query);
  res.status(200).json({ success: true, data });
});

const getRisk = asyncHandler(async (req, res) => {
  const data = await analyticsService.getRiskAnalytics(req.user, req.query);
  res.status(200).json({ success: true, data });
});

const getCalendar = asyncHandler(async (req, res) => {
  const { year, month } = req.query;
  const data = await analyticsService.getCalendarAnalytics(req.user, year, month);
  res.status(200).json({ success: true, data });
});

module.exports = { getDashboard, getPerformance, getRisk, getCalendar };
