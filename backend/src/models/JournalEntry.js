const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Journal date is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    setup: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Setup cannot exceed 1000 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [4000, 'Notes cannot exceed 4000 characters'],
    },
    emotions: {
      type: [String],
      default: [],
      validate: {
        validator(arr) {
          return arr.length <= 10;
        },
        message: 'A maximum of 10 emotion tags can be attached',
      },
    },
    mistakes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Mistakes cannot exceed 2000 characters'],
    },
    lessonsLearned: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Lessons learned cannot exceed 2000 characters'],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    linkedTrades: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trade',
      },
    ],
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

journalEntrySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
