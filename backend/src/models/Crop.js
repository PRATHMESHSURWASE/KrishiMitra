import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    hindiName: { type: String, trim: true },
    category: {
      type: String,
      enum: ['Cereal', 'Pulse', 'Oilseed', 'Vegetable', 'Fruit', 'Cash Crop', 'Spice'],
      required: true,
    },
    seasons: [{ type: String, enum: ['Kharif', 'Rabi', 'Zaid', 'Perennial'] }],
    suitableSoils: [{ type: String }],
    phRange: { min: Number, max: Number },
    idealTempC: { min: Number, max: Number },
    rainfallMm: { min: Number, max: Number },
    waterRequirement: { type: String, enum: ['Low', 'Medium', 'High'] },
    growingDurationDays: { min: Number, max: Number },
    avgCostPerAcreInr: Number,
    avgYieldQuintalPerAcre: Number,
    shelfLifeDays: Number,
    commonDiseases: [{ type: String }],
    marketDemand: { type: String, enum: ['High', 'Medium', 'Low'] },
    majorStates: [{ type: String }],
  },
  { timestamps: true }
);

export const Crop = mongoose.model('Crop', cropSchema);
