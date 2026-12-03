import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[0-9]{10}$/,
    },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    passwordHash: { type: String, required: true, select: false },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'mr', 'gu', 'pa', 'bn', 'ta', 'te', 'kn', 'ml'],
      default: 'en',
    },
    role: { type: String, enum: ['farmer', 'advisor', 'admin'], default: 'farmer' },
    onboardingCompleted: { type: Boolean, default: false },
    resetCode: { type: String, select: false },
    resetCodeExpiresAt: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
