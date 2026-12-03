import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User, FarmerProfile } from '../models/index.js';
import { signToken } from '../middleware/auth.js';

export async function registerUser({ name, mobile, email, password, preferredLanguage = 'en' }) {
  const existing = await User.findOne({ mobile });
  if (existing) {
    const err = new Error('An account with this mobile number already exists.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    mobile,
    email: email || undefined,
    passwordHash,
    preferredLanguage,
  });

  await FarmerProfile.create({
    userId: user._id,
    farmerName: name,
    mobile,
    preferredLanguage,
  });

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
}

export async function loginUser({ mobile, password }) {
  const user = await User.findOne({ mobile }).select('+passwordHash');
  if (!user) {
    const err = new Error('Invalid mobile number or password.');
    err.statusCode = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid mobile number or password.');
    err.statusCode = 401;
    throw err;
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  return {
    token,
    user: sanitizeUser(user),
  };
}

export async function requestPasswordReset({ mobile }) {
  const user = await User.findOne({ mobile });
  if (!user) {
    // Do not leak user existence in production
    return {
      message: 'If this mobile number is registered, a password reset code has been generated.',
      demoResetCode: null,
    };
  }

  const resetCode = String(crypto.randomInt(100000, 999999));
  user.resetCode = await bcrypt.hash(resetCode, 10);
  user.resetCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return {
    message:
      'Password reset code generated. Configure an SMS gateway (e.g., MSG91/Twilio) in production to send via SMS.',
    demoResetCode: process.env.NODE_ENV === 'production' ? null : resetCode,
  };
}

export async function resetPassword({ mobile, resetCode, newPassword }) {
  const user = await User.findOne({ mobile }).select('+resetCode +resetCodeExpiresAt');
  if (!user || !user.resetCode || !user.resetCodeExpiresAt) {
    const err = new Error('Invalid or expired password reset request.');
    err.statusCode = 400;
    throw err;
  }

  if (user.resetCodeExpiresAt < new Date()) {
    const err = new Error('Reset code has expired. Please request a new code.');
    err.statusCode = 400;
    throw err;
  }

  const matches = await bcrypt.compare(resetCode, user.resetCode);
  if (!matches) {
    const err = new Error('Incorrect reset code.');
    err.statusCode = 400;
    throw err;
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.resetCode = undefined;
  user.resetCodeExpiresAt = undefined;
  await user.save();

  return { message: 'Password updated successfully. You can now sign in.' };
}

export function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    mobile: user.mobile,
    email: user.email || '',
    preferredLanguage: user.preferredLanguage,
    role: user.role,
    onboardingCompleted: user.onboardingCompleted,
    createdAt: user.createdAt,
  };
}
