import mongoose from 'mongoose';

const farmingExpenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm' },
    cropName: { type: String, required: true, trim: true },
    season: { type: String, enum: ['Kharif', 'Rabi', 'Zaid', 'Perennial'], default: 'Kharif' },
    entryType: { type: String, enum: ['expense', 'revenue'], default: 'expense' },
    category: {
      type: String,
      enum: [
        'Seeds',
        'Fertilizers',
        'Pesticides',
        'Labour',
        'Irrigation',
        'Equipment',
        'Transportation',
        'Crop Sale',
        'Other',
      ],
      required: true,
    },
    amountInr: { type: Number, required: true, min: 0 },
    areaAcres: { type: Number, min: 0.05, default: 1 },
    date: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

farmingExpenseSchema.index({ userId: 1, date: -1 });

export const FarmingExpense = mongoose.model('FarmingExpense', farmingExpenseSchema);
