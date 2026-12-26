/**
 * OPTIONAL DEMO SEED SCRIPT
 * -------------------------
 * Creates a clearly labeled demo trader account with realistic sample trades
 * and journal entries for local exploration or portfolio screenshots.
 *
 * Usage (requires MONGODB_URI in backend/.env):
 *   npm --prefix backend run seed:demo
 *
 * NOTE: The live application NEVER loads fake data automatically.
 * This script is intentionally isolated and only runs when invoked manually.
 */
const mongoose = require('mongoose');
const { env } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const { Trade } = require('../models/Trade');
const JournalEntry = require('../models/JournalEntry');

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL || 'demo@tradelog.app';
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'DemoPass123';

function daysAgo(days, hour = 10, minute = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
}

async function seedDemo() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is required in backend/.env to run the demo seed script.');
  }

  await connectDB(env.mongoUri);
  console.log('[Seed] Connected to MongoDB');

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      name: 'Alex Carter (Demo)',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      currency: 'USD',
      startingCapital: 25000,
      defaultRiskPercent: 1,
      themePreference: 'dark',
    });
    console.log(`[Seed] Created demo user: ${DEMO_EMAIL}`);
  } else {
    console.log(`[Seed] Existing demo user found: ${DEMO_EMAIL}. Resetting demo records...`);
    await Trade.deleteMany({ user: user._id });
    await JournalEntry.deleteMany({ user: user._id });
  }

  const rawTrades = [
    {
      instrument: 'AAPL',
      marketType: 'Stocks',
      direction: 'Buy',
      entryPrice: 182.5,
      exitPrice: 191.2,
      quantity: 40,
      entryDate: daysAgo(58, 14, 30),
      exitDate: daysAgo(55, 19, 15),
      stopLoss: 179.0,
      targetPrice: 192.0,
      strategy: 'Breakout',
      status: 'Closed',
      fees: 4.2,
      notes: 'Clean cup-and-handle breakout above weekly resistance with strong volume.',
    },
    {
      instrument: 'NVDA',
      marketType: 'Stocks',
      direction: 'Buy',
      entryPrice: 121.0,
      exitPrice: 117.6,
      quantity: 60,
      entryDate: daysAgo(52, 14, 45),
      exitDate: daysAgo(51, 15, 20),
      stopLoss: 117.5,
      targetPrice: 130.0,
      strategy: 'Momentum Pullback',
      status: 'Closed',
      fees: 3.5,
      notes: 'Stopped out after broader semiconductor sell-off. Followed stop loss rule.',
    },
    {
      instrument: 'BTCUSDT',
      marketType: 'Crypto',
      direction: 'Buy',
      entryPrice: 61200,
      exitPrice: 64500,
      quantity: 0.15,
      entryDate: daysAgo(47, 8, 10),
      exitDate: daysAgo(44, 16, 40),
      stopLoss: 59800,
      targetPrice: 65000,
      strategy: 'Support Bounce',
      status: 'Closed',
      fees: 12.0,
      notes: 'Bounced sharply off 4H demand zone with bullish divergence.',
    },
    {
      instrument: 'MSFT',
      marketType: 'Stocks',
      direction: 'Buy',
      entryPrice: 418.0,
      exitPrice: 429.5,
      quantity: 20,
      entryDate: daysAgo(41, 15, 0),
      exitDate: daysAgo(37, 18, 30),
      stopLoss: 412.5,
      targetPrice: 432.0,
      strategy: 'Trend Continuation',
      status: 'Closed',
      fees: 2.8,
      notes: 'Held 20-EMA cleanly for four sessions.',
    },
    {
      instrument: 'EURUSD',
      marketType: 'Forex',
      direction: 'Sell',
      entryPrice: 1.092,
      exitPrice: 1.0845,
      quantity: 50000,
      entryDate: daysAgo(35, 9, 0),
      exitDate: daysAgo(34, 14, 0),
      stopLoss: 1.0955,
      targetPrice: 1.083,
      strategy: 'Liquidity Sweep',
      status: 'Closed',
      fees: 7.0,
      notes: 'Short after London session sweep of prior day high.',
    },
    {
      instrument: 'TSLA',
      marketType: 'Stocks',
      direction: 'Sell',
      entryPrice: 248.0,
      exitPrice: 254.5,
      quantity: 25,
      entryDate: daysAgo(30, 14, 35),
      exitDate: daysAgo(30, 17, 10),
      stopLoss: 254.0,
      targetPrice: 235.0,
      strategy: 'VWAP Rejection',
      status: 'Closed',
      fees: 3.0,
      notes: 'Short squeeze invalidated setup. Cut promptly at stop.',
    },
    {
      instrument: 'ETHUSDT',
      marketType: 'Crypto',
      direction: 'Buy',
      entryPrice: 3180,
      exitPrice: 3420,
      quantity: 1.5,
      entryDate: daysAgo(25, 11, 20),
      exitDate: daysAgo(22, 20, 0),
      stopLoss: 3080,
      targetPrice: 3450,
      strategy: 'Breakout',
      status: 'Closed',
      fees: 9.5,
      notes: 'Strong relative strength compared to BTC after range break.',
    },
    {
      instrument: 'NIFTY',
      marketType: 'Futures',
      direction: 'Buy',
      entryPrice: 24100,
      exitPrice: 24260,
      quantity: 2,
      entryDate: daysAgo(19, 4, 15),
      exitDate: daysAgo(19, 9, 30),
      stopLoss: 24020,
      targetPrice: 24300,
      strategy: 'Opening Range Breakout',
      status: 'Closed',
      fees: 5.0,
      notes: 'Intraday trend day; trailed stop beneath VWAP.',
    },
    {
      instrument: 'AMD',
      marketType: 'Stocks',
      direction: 'Buy',
      entryPrice: 156.4,
      exitPrice: 153.9,
      quantity: 50,
      entryDate: daysAgo(14, 14, 40),
      exitDate: daysAgo(13, 15, 0),
      stopLoss: 153.8,
      targetPrice: 164.0,
      strategy: 'Momentum Pullback',
      status: 'Closed',
      fees: 3.2,
      notes: 'Entered slightly early before confirmation candle closed.',
    },
    {
      instrument: 'GOLD',
      marketType: 'Commodities',
      direction: 'Buy',
      entryPrice: 2340,
      exitPrice: 2382,
      quantity: 10,
      entryDate: daysAgo(9, 12, 0),
      exitDate: daysAgo(6, 16, 15),
      stopLoss: 2324,
      targetPrice: 2390,
      strategy: 'Trend Continuation',
      status: 'Closed',
      fees: 8.0,
      notes: 'Dollar weakness propelled steady breakout higher.',
    },
    {
      instrument: 'SPY',
      marketType: 'Options',
      direction: 'Buy',
      entryPrice: 4.8,
      exitPrice: 6.45,
      quantity: 150,
      entryDate: daysAgo(4, 14, 50),
      exitDate: daysAgo(3, 18, 10),
      stopLoss: 3.9,
      targetPrice: 7.0,
      strategy: 'Breakout',
      status: 'Closed',
      fees: 6.5,
      notes: 'Scaled out into strength ahead of macro release.',
    },
    {
      instrument: 'NVDA',
      marketType: 'Stocks',
      direction: 'Buy',
      entryPrice: 132.5,
      quantity: 40,
      entryDate: daysAgo(1, 14, 35),
      stopLoss: 128.0,
      targetPrice: 144.0,
      strategy: 'Breakout',
      status: 'Open',
      fees: 2.0,
      notes: 'Currently open swing position watching volume follow-through.',
    },
  ];

  const createdTrades = [];
  for (const t of rawTrades) {
    const trade = new Trade({ ...t, user: user._id });
    await trade.save();
    createdTrades.push(trade);
  }

  const journalEntries = [
    {
      user: user._id,
      date: daysAgo(44, 21, 0),
      title: 'Patience paid off on BTC demand bounce',
      setup: '4H support retest combined with RSI bullish divergence and declining sell volume.',
      notes: 'Waited for a confirmed candle close above the trigger level instead of guessing the bottom.',
      emotions: ['Calm', 'Disciplined', 'Focused'],
      mistakes: 'Could have left a 25% runner for higher timeframe target.',
      lessonsLearned: 'Respecting higher timeframe levels drastically improves R:R consistency.',
      rating: 5,
      linkedTrades: [createdTrades[2]._id],
    },
    {
      user: user._id,
      date: daysAgo(30, 20, 0),
      title: 'Avoid fading strong intraday momentum',
      setup: 'Attempted VWAP rejection short on TSLA after initial morning spike.',
      notes: 'Price absorbed sellers quickly; exited immediately when stop hit without moving it.',
      emotions: ['Cautious', 'Objective'],
      mistakes: 'Shorted into a strong relative-strength ticker against the market tape.',
      lessonsLearned: 'Never fight sector leaders during broad risk-on sessions.',
      rating: 3,
      linkedTrades: [createdTrades[5]._id],
    },
    {
      user: user._id,
      date: daysAgo(3, 21, 30),
      title: 'Clean execution week and solid risk sizing',
      setup: 'Focused strictly on A+ Breakout and Trend Continuation setups.',
      notes: 'All losses were capped near 1R while winners ran past 2R. Emotional control remained steady.',
      emotions: ['Confident', 'Disciplined'],
      mistakes: 'Minor FOMO temptation on AMD pullback entry.',
      lessonsLearned: 'Reviewing the checklist before placing orders prevents early entries.',
      rating: 5,
      linkedTrades: [createdTrades[9]._id, createdTrades[10]._id],
    },
  ];

  await JournalEntry.insertMany(journalEntries);

  console.log(`[Seed] Inserted ${createdTrades.length} trades and ${journalEntries.length} journal entries.`);
  console.log('[Seed] Demo credentials:');
  console.log(`       Email:    ${DEMO_EMAIL}`);
  console.log(`       Password: ${DEMO_PASSWORD}`);

  await disconnectDB();
}

seedDemo().catch(async (err) => {
  console.error('[Seed Error]', err.message);
  await disconnectDB();
  process.exit(1);
});
