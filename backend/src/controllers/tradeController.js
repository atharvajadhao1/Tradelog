const asyncHandler = require('../utils/asyncHandler');
const tradeService = require('../services/tradeService');
const { tradesToCsv } = require('../utils/csv');

const listTrades = asyncHandler(async (req, res) => {
  const data = await tradeService.listTrades(req.user._id, req.query);
  res.status(200).json({ success: true, data });
});

const getTradeMeta = asyncHandler(async (req, res) => {
  const data = await tradeService.getTradeMeta(req.user._id);
  res.status(200).json({ success: true, data });
});

const getTrade = asyncHandler(async (req, res) => {
  const trade = await tradeService.getTradeById(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { trade } });
});

const createTrade = asyncHandler(async (req, res) => {
  const trade = await tradeService.createTrade(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Trade recorded successfully.',
    data: { trade },
  });
});

const updateTrade = asyncHandler(async (req, res) => {
  const trade = await tradeService.updateTrade(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Trade updated successfully.',
    data: { trade },
  });
});

const deleteTrade = asyncHandler(async (req, res) => {
  const result = await tradeService.deleteTrade(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Trade deleted successfully.',
    data: result,
  });
});

const exportTradesCsv = asyncHandler(async (req, res) => {
  const trades = await tradeService.listTradesForExport(req.user._id, req.query);
  const csv = tradesToCsv(trades);
  const filename = `tradelog-history-${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csv);
});

module.exports = {
  listTrades,
  getTradeMeta,
  getTrade,
  createTrade,
  updateTrade,
  deleteTrade,
  exportTradesCsv,
};
