import mongoose from 'mongoose';

const farmingActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
    cropName: { type: String, required: true, trim: true },
    activityType: {
      type: String,
      enum: ['Planting', 'Irrigation', 'Fertilizer', 'Spraying', 'Weeding', 'Harvesting', 'Other'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    scheduledDate: { type: Date, required: true, index: true },
    status: { type: String, enum: ['pending', 'completed', 'skipped'], default: 'pending' },
    notes: { type: String, trim: true },
    reminderEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

farmingActivitySchema.index({ userId: 1, scheduledDate: 1 });

export const FarmingActivity = mongoose.model('FarmingActivity', farmingActivitySchema);
