import mongoose from 'mongoose';

const profitCalculationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    inputs: {
      originLat: Number,
      originLng: Number,
      originLabel: String,
      commodity: String,
      quantityQuintals: Number,
      harvestDate: String,
      vehicleType: String,
      vehicleCapacityQuintals: Number,
      transportPreference: String,
      loadingExpensePerQuintal: Number,
      dieselPricePerLitre: Number,
    },
    topRecommendations: {
      highestNetProfit: mongoose.Schema.Types.Mixed,
      lowestTransportCost: mongoose.Schema.Types.Mixed,
      bestRiskAdjusted: mongoose.Schema.Types.Mixed,
    },
    comparisons: [mongoose.Schema.Types.Mixed],
    dataMode: String,
  },
  { timestamps: true }
);

profitCalculationSchema.index({ userId: 1, createdAt: -1 });

export const ProfitCalculation = mongoose.model('ProfitCalculation', profitCalculationSchema);
