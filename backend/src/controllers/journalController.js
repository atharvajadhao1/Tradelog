const asyncHandler = require('../utils/asyncHandler');
const journalService = require('../services/journalService');

const listEntries = asyncHandler(async (req, res) => {
  const entries = await journalService.listEntries(req.user._id, req.query);
  res.status(200).json({ success: true, data: { entries } });
});

const getEntry = asyncHandler(async (req, res) => {
  const entry = await journalService.getEntryById(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { entry } });
});

const createEntry = asyncHandler(async (req, res) => {
  const entry = await journalService.createEntry(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Journal entry created successfully.',
    data: { entry },
  });
});

const updateEntry = asyncHandler(async (req, res) => {
  const entry = await journalService.updateEntry(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Journal entry updated successfully.',
    data: { entry },
  });
});

const deleteEntry = asyncHandler(async (req, res) => {
  const result = await journalService.deleteEntry(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Journal entry deleted successfully.',
    data: result,
  });
});

module.exports = { listEntries, getEntry, createEntry, updateEntry, deleteEntry };
