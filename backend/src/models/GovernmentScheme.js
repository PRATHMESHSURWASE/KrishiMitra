import mongoose from 'mongoose';

const governmentSchemeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    level: { type: String, enum: ['Central', 'State'], default: 'Central' },
    state: { type: String, default: 'All India' },
    category: {
      type: String,
      enum: ['Income Support', 'Crop Insurance', 'Soil Health', 'Irrigation', 'Credit', 'Market & Storage'],
    },
    summary: { type: String, required: true },
    benefits: [String],
    eligibilityCriteria: [String],
    requiredDocuments: [String],
    officialApplyUrl: { type: String, required: true },
    officialSourceName: { type: String, required: true },
    eligibilityNote: {
      type: String,
      default: 'Verify actual eligibility with your state agriculture office or official portal before applying.',
    },
  },
  { timestamps: true }
);

export const GovernmentScheme = mongoose.model('GovernmentScheme', governmentSchemeSchema);
