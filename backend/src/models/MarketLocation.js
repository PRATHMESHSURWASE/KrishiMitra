import mongoose from 'mongoose';

const marketLocationSchema = new mongoose.Schema(
  {
    mandiName: { type: String, required: true, unique: true, trim: true },
    state: { type: String, required: true, trim: true, index: true },
    district: { type: String, required: true, trim: true, index: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    isEnamIntegrated: { type: Boolean, default: false },
    mandiFeePercent: { type: Number, default: 1.0 },
    commissionPercent: { type: Number, default: 2.0 },
    avgDailyArrivalsQuintals: { type: Number, default: 1500 },
    commoditiesHandled: [{ type: String }],
    facilities: [{ type: String }],
  },
  { timestamps: true }
);

marketLocationSchema.index({ state: 1, district: 1 });

export const MarketLocation = mongoose.model('MarketLocation', marketLocationSchema);
