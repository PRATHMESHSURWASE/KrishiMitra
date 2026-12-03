import mongoose from 'mongoose';

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    farmerName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'mr', 'gu', 'pa', 'bn', 'ta', 'te', 'kn', 'ml'],
      default: 'en',
    },
    state: { type: String, trim: true, default: '' },
    district: { type: String, trim: true, default: '' },
    village: { type: String, trim: true, default: '' },
    coordinates: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    totalLandArea: { type: Number, min: 0, default: 0 },
    landAreaUnit: { type: String, enum: ['acre', 'hectare'], default: 'acre' },
    soilType: {
      type: String,
      enum: [
        'Alluvial',
        'Black Cotton (Regur)',
        'Red & Yellow',
        'Laterite',
        'Sandy / Arid',
        'Loamy',
        'Clayey',
        'Unknown',
      ],
      default: 'Unknown',
    },
    irrigationAvailability: {
      type: String,
      enum: ['Full', 'Partial', 'Rainfed', 'Unknown'],
      default: 'Unknown',
    },
    waterSource: {
      type: String,
      enum: ['Borewell', 'Canal', 'Well', 'River/Pond', 'Drip/Sprinkler', 'Rainwater', 'None', 'Unknown'],
      default: 'Unknown',
    },
    currentCrops: [{ type: String, trim: true }],
    farmingSeason: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid', 'Perennial', 'Unknown'],
      default: 'Kharif',
    },
    favoriteCommodities: [{ type: String, trim: true }],
    favoriteMarkets: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

farmerProfileSchema.index({ state: 1, district: 1 });

export const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);
