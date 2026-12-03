import mongoose from 'mongoose';

const cropRecommendationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
    inputs: {
      state: String,
      district: String,
      village: String,
      coordinates: { lat: Number, lng: Number },
      soilType: String,
      soilMeasurementsProvided: { type: Boolean, default: false },
      ph: Number,
      nitrogen: Number,
      phosphorus: Number,
      potassium: Number,
      temperature: Number,
      rainfall: Number,
      humidity: Number,
      waterAvailability: String,
      season: String,
    },
    recommendations: [
      {
        cropName: String,
        suitabilityScore: Number,
        requiredSoilConditions: String,
        waterRequirements: String,
        idealTemperature: String,
        growingDuration: String,
        suitablePlantingSeason: String,
        estimatedCultivationCost: Number,
        expectedYieldPerAcre: Number,
        expectedRevenue: Number,
        estimatedProfit: Number,
        commonDiseases: [String],
        marketDemand: String,
        riskLevel: String,
        predictionType: { type: String, default: 'ESTIMATED_PREDICTION' },
      },
    ],
    modelInfo: {
      engine: String,
      soilDisclaimer: String,
    },
  },
  { timestamps: true }
);

cropRecommendationSchema.index({ userId: 1, createdAt: -1 });

export const CropRecommendation = mongoose.model('CropRecommendation', cropRecommendationSchema);
