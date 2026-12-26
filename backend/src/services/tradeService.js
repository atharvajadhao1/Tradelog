const { Trade } = require('../models/Trade');
const JournalEntry = require('../models/JournalEntry');
const ApiError = require('../utils/ApiError');
const { escapeRegex } = require('../utils/sanitize');

const ALLOWED_TRADE_FIELDS = [
  'instrument',
  'marketType',
  'direction',
  'entryPrice',
  'exitPrice',
  'quantity',
  'entryDate',
  'exitDate',
  'stopLoss',
  'targetPrice',
  'strategy',
  'status',
  'fees',
  'notes',
];

function pickTradePayload(payload) {
  const clean = {};
  for (const field of ALLOWED_TRADE_FIELDS) {
    if (payload[field] !== undefined) {
      if (
        ['exitPrice', 'exitDate', 'stopLoss', 'targetPrice'].includes(field) &&
        payload[field] === ''
      ) {
        clean[field] = null;
      } else if (field === 'fees' && payload[field] === '') {
        clean[field] = 0;
      } else {
        clean[field] = payload[field];
      }
    }
  }
  return clean;
}

function buildTradeFilter(userId, query = {}) {
  const filter = { user: userId };

  if (query.search && String(query.search).trim()) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ instrument: regex }, { strategy: regex }, { notes: regex }];
  }

  if (query.instrument && String(query.instrument).trim()) {
    filter.instrument = String(query.instrument).trim().toUpperCase();
  }

  if (query.strategy && String(query.strategy).trim()) {
    filter.strategy = new RegExp(`^${escapeRegex(String(query.strategy).trim())}$`, 'i');
  }

  if (query.marketType && String(query.marketType).trim()) {
    filter.marketType = String(query.marketType).trim();
  }

  if (query.direction && ['Buy', 'Sell'].includes(query.direction)) {
    filter.direction = query.direction;
  }

  if (query.status && ['Open', 'Closed'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.outcome && ['Win', 'Loss', 'Breakeven', 'Open'].includes(query.outcome)) {
    filter.outcome = query.outcome;
  }

  if (query.startDate || query.endDate) {
    filter.entryDate = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) {
        filter.entryDate.$gte = start;
      }
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        if (String(query.endDate).length === 10) {
          end.setUTCHours(23, 59, 59, 999);
        }
        filter.entryDate.$lte = end;
      }
    }
    if (Object.keys(filter.entryDate).length === 0) {
      delete filter.entryDate;
    }
  }

  return filter;
}

const ALLOWED_SORT_FIELDS = new Set([
  'entryDate',
  'exitDate',
  'netPnl',
  'instrument',
  'quantity',
  'createdAt',
]);

async function listTrades(userId, query = {}) {
  const filter = buildTradeFilter(userId, query);
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const sortBy = ALLOWED_SORT_FIELDS.has(query.sortBy) ? query.sortBy : 'entryDate';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Trade.find(filter)
      .sort({ [sortBy]: sortOrder, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Trade.countDocuments(filter),
  ]);

  return {
    trades: items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function listTradesForExport(userId, query = {}) {
  const filter = buildTradeFilter(userId, query);
  return Trade.find(filter).sort({ entryDate: -1 }).lean();
}

async function getTradeMeta(userId) {
  const [instruments, strategies] = await Promise.all([
    Trade.distinct('instrument', { user: userId }),
    Trade.distinct('strategy', { user: userId, strategy: { $ne: '' } }),
  ]);

  return {
    instruments: instruments.filter(Boolean).sort(),
    strategies: strategies.filter(Boolean).sort(),
  };
}

async function getTradeById(userId, tradeId) {
  const trade = await Trade.findOne({ _id: tradeId, user: userId });
  if (!trade) {
    throw new ApiError(404, 'Trade not found.');
  }
  return trade;
}

async function createTrade(userId, payload) {
  const data = pickTradePayload(payload);
  // If user provides an exitPrice without explicitly sending status, default to Closed
  if (data.status === undefined && data.exitPrice !== null && data.exitPrice !== undefined) {
    data.status = 'Closed';
  }
  const trade = new Trade({ ...data, user: userId });
  await trade.save();
  return trade.toJSON();
}

async function updateTrade(userId, tradeId, payload) {
  const trade = await Trade.findOne({ _id: tradeId, user: userId });
  if (!trade) {
    throw new ApiError(404, 'Trade not found.');
  }

  const updates = pickTradePayload(payload);
  Object.assign(trade, updates);
  await trade.save();
  return trade.toJSON();
}

async function deleteTrade(userId, tradeId) {
  const trade = await Trade.findOneAndDelete({ _id: tradeId, user: userId });
  if (!trade) {
    throw new ApiError(404, 'Trade not found.');
  }

  // Clean up references in user's journal entries
  await JournalEntry.updateMany(
    { user: userId, linkedTrades: trade._id },
    { $pull: { linkedTrades: trade._id } }
  );

  return { deletedId: String(trade._id) };
}

module.exports = {
  buildTradeFilter,
  listTrades,
  listTradesForExport,
  getTradeMeta,
  getTradeById,
  createTrade,
  updateTrade,
  deleteTrade,
};
