const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const tradeRoutes = require('./tradeRoutes');
const journalRoutes = require('./journalRoutes');
const analyticsRoutes = require('./analyticsRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/trades', tradeRoutes);
router.use('/journal', journalRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
