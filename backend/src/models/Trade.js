const mongoose = require('mongoose');
const { computeTradeMetrics } = require('../utils/calculations');

const MARKET_TYPES = ['Stocks', 'Options', 'Futures', 'Forex', 'Crypto', 'Commodities'];
const DIRECTIONS = ['Buy', 'Sell'];
const STATUSES = ['Open', 'Closed'];
const OUTCOMES = ['Win', 'Loss', 'Breakeven', 'Open'];

const tradeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    instrument: {
      type: String,
      required: [true, 'Instrument name is required'],
      trim: true,
      uppercase: true,
      maxlength: [30, 'Instrument cannot exceed 30 characters'],
    },
    marketType: {
      type: String,
      enum: MARKET_TYPES,
      default: 'Stocks',
    },
    direction: {
      type: String,
      enum: DIRECTIONS,
      required: [true, 'Trade direction is required'],
    },
    entryPrice: {
      type: Number,
      required: [true, 'Entry price is required'],
      min: [0.000001, 'Entry price must be greater than zero'],
    },
    exitPrice: {
      type: Number,
      default: null,
      validate: {
        validator(val) {
          return val === null || val > 0;
        },
        message: 'Exit price must be greater than zero',
      },
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.000001, 'Quantity must be greater than zero'],
    },
    entryDate: {
      type: Date,
      required: [true, 'Entry date and time is required'],
    },
    exitDate: {
      type: Date,
      default: null,
    },
    stopLoss: {
      type: Number,
      default: null,
      validate: {
        validator(val) {
          return val === null || val >= 0;
        },
        message: 'Stop loss cannot be negative',
      },
    },
    targetPrice: {
      type: Number,
      default: null,
      validate: {
        validator(val) {
          return val === null || val >= 0;
        },
        message: 'Target price cannot be negative',
      },
    },
    strategy: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Strategy name cannot exceed 60 characters'],
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Open',
    },
    fees: {
      type: Number,
      default: 0,
      min: [0, 'Fees cannot be negative'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    // Derived financial metrics computed deterministically on save
    grossPnl: { type: Number, default: 0 },
    netPnl: { type: Number, default: 0 },
    riskAmount: { type: Number, default: null },
    riskRewardRatio: { type: Number, default: null },
    realizedR: { type: Number, default: null },
    outcome: { type: String, enum: OUTCOMES, default: 'Open' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

tradeSchema.index({ user: 1, entryDate: -1 });
tradeSchema.index({ user: 1, exitDate: -1 });
tradeSchema.index({ user: 1, status: 1 });
tradeSchema.index({ user: 1, instrument: 1 });
tradeSchema.index({ user: 1, strategy: 1 });

tradeSchema.pre('validate', function deriveMetrics(next) {
  if (this.status === 'Closed' && (this.exitPrice === null || this.exitPrice === undefined)) {
    this.invalidate('exitPrice', 'Exit price is required when closing a trade');
  }
  if (this.status === 'Closed' && !this.exitDate) {
    this.exitDate = this.entryDate;
  }
  if (this.status === 'Open') {
    this.exitPrice = null;
    this.exitDate = null;
  }
  if (this.exitDate && this.entryDate && this.exitDate < this.entryDate) {
    this.invalidate('exitDate', 'Exit date cannot be earlier than entry date');
  }

  const metrics = computeTradeMetrics(this);
  this.grossPnl = metrics.grossPnl;
  this.netPnl = metrics.netPnl;
  this.riskAmount = metrics.riskAmount;
  this.riskRewardRatio = metrics.riskRewardRatio;
  this.realizedR = metrics.realizedR;
  this.outcome = metrics.outcome;

  next();
});

const Trade = mongoose.model('Trade', tradeSchema);

module.exports = { Trade, MARKET_TYPES, DIRECTIONS, STATUSES, OUTCOMES };
