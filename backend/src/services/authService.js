const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function registerUser({ name, email, password, currency, startingCapital }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    currency: currency || 'USD',
    startingCapital: startingCapital !== undefined ? Number(startingCapital) : 10000,
  });

  const token = signToken(user._id);
  return { user: user.toJSON(), token };
}

async function loginUser({ email, password }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);
  return { user: user.toJSON(), token };
}

async function updateProfile(userId, payload) {
  const allowedFields = [
    'name',
    'currency',
    'startingCapital',
    'defaultRiskPercent',
    'themePreference',
    'timezone',
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      updates[field] = payload[field];
    }
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user.toJSON();
}

async function updatePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user._id);
  return { token };
}

module.exports = {
  signToken,
  registerUser,
  loginUser,
  updateProfile,
  updatePassword,
};
