import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    village: { type: String, trim: true, default: '' },
    coordinates: {
      lat: { type: Number, required: true, min: 6, max: 38 },
      lng: { type: Number, required: true, min: 68, max: 98 },
    },
    area: { type: Number, required: true, min: 0.05 },
    areaUnit: { type: String, enum: ['acre', 'hectare'], default: 'acre' },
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
      enum: ['Full', 'Partial', 'Rainfed'],
      default: 'Partial',
    },
    waterSource: { type: String, trim: true, default: 'Borewell' },
    currentCrops: [{ type: String, trim: true }],
    farmingSeason: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid', 'Perennial'],
      default: 'Kharif',
    },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

farmSchema.index({ userId: 1, isPrimary: -1 });

export const Farm = mongoose.model('Farm', farmSchema);
