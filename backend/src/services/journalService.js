const JournalEntry = require('../models/JournalEntry');
const { Trade } = require('../models/Trade');
const ApiError = require('../utils/ApiError');
const { escapeRegex } = require('../utils/sanitize');

const ALLOWED_FIELDS = [
  'date',
  'title',
  'setup',
  'notes',
  'emotions',
  'mistakes',
  'lessonsLearned',
  'rating',
  'linkedTrades',
];

function pickJournalPayload(payload) {
  const clean = {};
  for (const field of ALLOWED_FIELDS) {
    if (payload[field] !== undefined) {
      clean[field] = payload[field];
    }
  }
  return clean;
}

async function verifyTradeOwnership(userId, tradeIds) {
  if (!Array.isArray(tradeIds) || tradeIds.length === 0) return [];
  const uniqueIds = [...new Set(tradeIds.map(String))];
  const ownedCount = await Trade.countDocuments({
    _id: { $in: uniqueIds },
    user: userId,
  });
  if (ownedCount !== uniqueIds.length) {
    throw new ApiError(400, 'One or more linked trades were not found in your account.');
  }
  return uniqueIds;
}

async function listEntries(userId, query = {}) {
  const filter = { user: userId };

  if (query.search && String(query.search).trim()) {
    const regex = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [
      { title: regex },
      { setup: regex },
      { notes: regex },
      { mistakes: regex },
      { lessonsLearned: regex },
    ];
  }

  if (query.emotion && String(query.emotion).trim()) {
    filter.emotions = String(query.emotion).trim();
  }

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) filter.date.$gte = start;
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        if (String(query.endDate).length === 10) end.setUTCHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }
    if (Object.keys(filter.date).length === 0) delete filter.date;
  }

  return JournalEntry.find(filter)
    .populate({
      path: 'linkedTrades',
      select: 'instrument direction status netPnl entryDate exitDate outcome strategy',
      match: { user: userId },
    })
    .sort({ date: -1, createdAt: -1 })
    .lean();
}

async function getEntryById(userId, entryId) {
  const entry = await JournalEntry.findOne({ _id: entryId, user: userId }).populate({
    path: 'linkedTrades',
    select: 'instrument direction status netPnl entryDate exitDate outcome strategy',
    match: { user: userId },
  });
  if (!entry) {
    throw new ApiError(404, 'Journal entry not found.');
  }
  return entry;
}

async function createEntry(userId, payload) {
  const data = pickJournalPayload(payload);
  if (data.linkedTrades) {
    data.linkedTrades = await verifyTradeOwnership(userId, data.linkedTrades);
  }
  const entry = await JournalEntry.create({ ...data, user: userId });
  return getEntryById(userId, entry._id);
}

async function updateEntry(userId, entryId, payload) {
  const entry = await JournalEntry.findOne({ _id: entryId, user: userId });
  if (!entry) {
    throw new ApiError(404, 'Journal entry not found.');
  }

  const updates = pickJournalPayload(payload);
  if (updates.linkedTrades !== undefined) {
    updates.linkedTrades = await verifyTradeOwnership(userId, updates.linkedTrades);
  }
  Object.assign(entry, updates);
  await entry.save();
  return getEntryById(userId, entry._id);
}

async function deleteEntry(userId, entryId) {
  const entry = await JournalEntry.findOneAndDelete({ _id: entryId, user: userId });
  if (!entry) {
    throw new ApiError(404, 'Journal entry not found.');
  }
  return { deletedId: String(entry._id) };
}

module.exports = {
  listEntries,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry,
};
