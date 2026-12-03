import mongoose from 'mongoose';

const mandiPriceSchema = new mongoose.Schema(
  {
    commodity: { type: String, required: true, trim: true, index: true },
    variety: { type: String, trim: true, default: 'FAQ' },
    state: { type: String, required: true, trim: true, index: true },
    district: { type: String, required: true, trim: true, index: true },
    mandiName: { type: String, required: true, trim: true, index: true },
    minPrice: { type: Number, required: true, min: 0 },
    maxPrice: { type: Number, required: true, min: 0 },
    modalPrice: { type: Number, required: true, min: 0 },
    previousModalPrice: { type: Number, min: 0 },
    arrivalQuintals: { type: Number, min: 0 },
    marketDate: { type: Date, required: true, index: true },
    dataSource: {
      type: String,
      enum: ['AGMARKNET_LIVE', 'ENAM_LIVE', 'DEMO_REFERENCE'],
      default: 'DEMO_REFERENCE',
    },
    historicalPrices: [
      {
        date: String,
        modalPrice: Number,
        arrivalQuintals: Number,
      },
    ],
  },
  { timestamps: true }
);

mandiPriceSchema.index({ commodity: 1, state: 1, district: 1, marketDate: -1 });

export const MandiPrice = mongoose.model('MandiPrice', mandiPriceSchema);
