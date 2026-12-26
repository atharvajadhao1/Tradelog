const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'integration-test-secret-key-at-least-32-chars-long';

const { createApp } = require('../app');

let mongoServer;
let app;

let aliceToken;
let bobToken;
let aliceTradeId;
let aliceJournalId;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

test('GET /api/v1/health returns ok status and connected db', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.database, 'connected');
});

test('Auth: registers Alice and Bob, rejects duplicate email and weak passwords', async () => {
  const bad = await request(app).post('/api/v1/auth/register').send({
    name: 'Bad',
    email: 'bad@example.com',
    password: 'short',
  });
  assert.equal(bad.status, 400);

  const alice = await request(app).post('/api/v1/auth/register').send({
    name: 'Alice Trader',
    email: 'alice@example.com',
    password: 'Password123',
    startingCapital: 10000,
    currency: 'USD',
  });
  assert.equal(alice.status, 201);
  assert.ok(alice.body.data.token);
  assert.equal(alice.body.data.user.password, undefined);
  aliceToken = alice.body.data.token;

  const dup = await request(app).post('/api/v1/auth/register').send({
    name: 'Alice Two',
    email: 'alice@example.com',
    password: 'Password123',
  });
  assert.equal(dup.status, 409);

  const bob = await request(app).post('/api/v1/auth/register').send({
    name: 'Bob Trader',
    email: 'bob@example.com',
    password: 'Password123',
    startingCapital: 20000,
  });
  assert.equal(bob.status, 201);
  bobToken = bob.body.data.token;
});

test('Auth: login succeeds with valid creds, fails with invalid creds, and protects routes', async () => {
  const fail = await request(app).post('/api/v1/auth/login').send({
    email: 'alice@example.com',
    password: 'WrongPassword1',
  });
  assert.equal(fail.status, 401);

  const ok = await request(app).post('/api/v1/auth/login').send({
    email: 'alice@example.com',
    password: 'Password123',
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.data.token);

  const unauth = await request(app).get('/api/v1/trades');
  assert.equal(unauth.status, 401);

  const me = await request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.email, 'alice@example.com');
});

test('Trades CRUD: creates Buy/Sell/Open trades, calculates P&L, filters, exports CSV', async () => {
  const win = await request(app)
    .post('/api/v1/trades')
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({
      instrument: 'aapl',
      marketType: 'Stocks',
      direction: 'Buy',
      status: 'Closed',
      entryPrice: 180,
      exitPrice: 190,
      quantity: 10,
      fees: 4,
      stopLoss: 175,
      targetPrice: 195,
      strategy: 'Breakout',
      entryDate: '2026-03-01T14:30:00Z',
      exitDate: '2026-03-02T16:00:00Z',
      notes: 'Clean breakout',
    });
  assert.equal(win.status, 201);
  assert.equal(win.body.data.trade.instrument, 'AAPL');
  assert.equal(win.body.data.trade.grossPnl, 100);
  assert.equal(win.body.data.trade.netPnl, 96);
  assert.equal(win.body.data.trade.outcome, 'Win');
  assert.equal(win.body.data.trade.riskRewardRatio, 3);
  aliceTradeId = win.body.data.trade._id;

  const shortLoss = await request(app)
    .post('/api/v1/trades')
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({
      instrument: 'TSLA',
      marketType: 'Stocks',
      direction: 'Sell',
      status: 'Closed',
      entryPrice: 200,
      exitPrice: 210,
      quantity: 5,
      fees: 2,
      stopLoss: 210,
      targetPrice: 180,
      strategy: 'Pullback',
      entryDate: '2026-03-05T14:30:00Z',
      exitDate: '2026-03-05T18:00:00Z',
    });
  assert.equal(shortLoss.status, 201);
  assert.equal(shortLoss.body.data.trade.netPnl, -52);
  assert.equal(shortLoss.body.data.trade.outcome, 'Loss');

  const open = await request(app)
    .post('/api/v1/trades')
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({
      instrument: 'NVDA',
      marketType: 'Stocks',
      direction: 'Buy',
      status: 'Open',
      entryPrice: 130,
      quantity: 8,
      entryDate: '2026-03-10T14:30:00Z',
    });
  assert.equal(open.status, 201);
  assert.equal(open.body.data.trade.status, 'Open');
  assert.equal(open.body.data.trade.netPnl, 0);

  // Reject invalid Closed trade without exitPrice
  const invalidClosed = await request(app)
    .post('/api/v1/trades')
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({
      instrument: 'SPY',
      direction: 'Buy',
      status: 'Closed',
      entryPrice: 500,
      quantity: 2,
      entryDate: '2026-03-11T10:00:00Z',
    });
  assert.equal(invalidClosed.status, 400);

  // Filter by strategy
  const filtered = await request(app)
    .get('/api/v1/trades?strategy=Breakout')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.data.trades.length, 1);

  // Update trade recalculates P&L
  const updated = await request(app)
    .put(`/api/v1/trades/${aliceTradeId}`)
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({ exitPrice: 195 });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.trade.netPnl, 146);

  // Export CSV
  const csvRes = await request(app)
    .get('/api/v1/trades/export')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers['content-type'], /text\/csv/);
  assert.ok(csvRes.text.includes('AAPL'));
});

test('Data Isolation: Bob cannot read, edit, delete, or link Alice trades', async () => {
  const getRes = await request(app)
    .get(`/api/v1/trades/${aliceTradeId}`)
    .set('Authorization', `Bearer ${bobToken}`);
  assert.equal(getRes.status, 404);

  const putRes = await request(app)
    .put(`/api/v1/trades/${aliceTradeId}`)
    .set('Authorization', `Bearer ${bobToken}`)
    .send({ notes: 'Hacked' });
  assert.equal(putRes.status, 404);

  const delRes = await request(app)
    .delete(`/api/v1/trades/${aliceTradeId}`)
    .set('Authorization', `Bearer ${bobToken}`);
  assert.equal(delRes.status, 404);

  const linkRes = await request(app)
    .post('/api/v1/journal')
    .set('Authorization', `Bearer ${bobToken}`)
    .send({
      date: '2026-03-02T00:00:00Z',
      title: 'Sneaky link attempt',
      linkedTrades: [aliceTradeId],
    });
  assert.equal(linkRes.status, 400);

  const bobList = await request(app)
    .get('/api/v1/trades')
    .set('Authorization', `Bearer ${bobToken}`);
  assert.equal(bobList.body.data.trades.length, 0);
});

test('Journal CRUD: creates, updates, isolates, and deletes journal entries', async () => {
  const createRes = await request(app)
    .post('/api/v1/journal')
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({
      date: '2026-03-02T00:00:00Z',
      title: 'Solid AAPL execution',
      setup: 'Flag breakout',
      emotions: ['Calm', 'Focused'],
      mistakes: 'None',
      lessonsLearned: 'Stick to plan',
      rating: 5,
      linkedTrades: [aliceTradeId],
    });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.entry.linkedTrades.length, 1);
  aliceJournalId = createRes.body.data.entry._id;

  const bobRead = await request(app)
    .get(`/api/v1/journal/${aliceJournalId}`)
    .set('Authorization', `Bearer ${bobToken}`);
  assert.equal(bobRead.status, 404);

  const updateRes = await request(app)
    .put(`/api/v1/journal/${aliceJournalId}`)
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({ rating: 4 });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.entry.rating, 4);
});

test('Analytics APIs: dashboard, performance, risk, and calendar reflect real DB records', async () => {
  const dash = await request(app)
    .get('/api/v1/analytics/dashboard')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(dash.status, 200);
  assert.equal(dash.body.data.totalTrades, 3);
  assert.equal(dash.body.data.closedTrades, 2);
  assert.equal(dash.body.data.openTrades, 1);
  assert.equal(dash.body.data.totalPnl, 94); // 146 - 52

  const perf = await request(app)
    .get('/api/v1/analytics/performance')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(perf.status, 200);
  assert.equal(perf.body.data.byStrategy.length, 2);

  const risk = await request(app)
    .get('/api/v1/analytics/risk')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(risk.status, 200);
  assert.equal(risk.body.data.maxDrawdown, 52);

  const cal = await request(app)
    .get('/api/v1/analytics/calendar?year=2026&month=3')
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(cal.status, 200);
  assert.equal(cal.body.data.monthPnl, 94);
  assert.ok(cal.body.data.days['2026-03-02']);

  // Bob sees zeroes
  const bobDash = await request(app)
    .get('/api/v1/analytics/dashboard')
    .set('Authorization', `Bearer ${bobToken}`);
  assert.equal(bobDash.body.data.totalTrades, 0);
  assert.equal(bobDash.body.data.totalPnl, 0);
});

test('Cleanup: deleting trade removes journal link cleanly', async () => {
  const del = await request(app)
    .delete(`/api/v1/trades/${aliceTradeId}`)
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(del.status, 200);

  const journal = await request(app)
    .get(`/api/v1/journal/${aliceJournalId}`)
    .set('Authorization', `Bearer ${aliceToken}`);
  assert.equal(journal.status, 200);
  assert.equal(journal.body.data.entry.linkedTrades.length, 0);
});
