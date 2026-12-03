import mongoose from 'mongoose';

const diseaseReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
    selectedCrop: { type: String, required: true, trim: true },
    imageUrl: { type: String },
    imageFileName: { type: String },
    result: {
      identifiedCrop: String,
      possibleDisease: String,
      confidenceScore: Number,
      isUncertain: { type: Boolean, default: false },
      diagnosisStatus: {
        type: String,
        enum: ['SUSPECTED_DISEASE', 'UNCERTAIN_REQUIRES_INSPECTION', 'LIKELY_HEALTHY'],
        default: 'SUSPECTED_DISEASE',
      },
      symptoms: [String],
      possibleCauses: [String],
      severityEstimate: { type: String, enum: ['Low', 'Moderate', 'High', 'Unknown'] },
      preventiveMeasures: [String],
      suggestedTreatments: [String],
      organicTreatments: [String],
      whenToConsultExpert: String,
      safetyInstructions: String,
    },
  },
  { timestamps: true }
);

diseaseReportSchema.index({ userId: 1, createdAt: -1 });

export const DiseaseReport = mongoose.model('DiseaseReport', diseaseReportSchema);
