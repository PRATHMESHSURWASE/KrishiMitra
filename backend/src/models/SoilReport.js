import mongoose from 'mongoose';

const soilReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
    source: { type: String, enum: ['manual', 'soil_health_card'], default: 'manual' },
    soilHealthCardNumber: { type: String, trim: true },
    cardFileName: { type: String },
    crop: { type: String, required: true, trim: true },
    growthStage: { type: String, required: true, trim: true },
    measurements: {
      ph: { type: Number, required: true, min: 3, max: 10 },
      nitrogen: { type: Number, required: true, min: 0 }, // kg/ha
      phosphorus: { type: Number, required: true, min: 0 }, // kg/ha
      potassium: { type: Number, required: true, min: 0 }, // kg/ha
      organicCarbon: { type: Number, min: 0 }, // %
      zinc: { type: Number, min: 0 }, // ppm
      boron: { type: Number, min: 0 }, // ppm
      iron: { type: Number, min: 0 }, // ppm
      sulphur: { type: Number, min: 0 }, // ppm
    },
    analysis: {
      deficiencies: [
        {
          nutrient: String,
          status: String,
          measuredValue: String,
          optimalRange: String,
        },
      ],
      fertilizerRecommendations: [
        {
          nutrient: String,
          fertilizerOptions: [String],
          dosageGuidance: String,
          applicationTiming: String,
          approximateCostInr: Number,
          environmentalNote: String,
        },
      ],
      organicManure: [String],
      compostAndBiofertilizers: [String],
      soilImprovement: [String],
      irrigationScheduling: String,
      safetyDisclaimer: String,
    },
  },
  { timestamps: true }
);

soilReportSchema.index({ userId: 1, createdAt: -1 });

export const SoilReport = mongoose.model('SoilReport', soilReportSchema);
