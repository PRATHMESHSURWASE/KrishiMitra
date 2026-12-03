import mongoose from 'mongoose';

const communityPostSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorName: { type: String, required: true },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    category: {
      type: String,
      enum: ['Crop Problem', 'Market Prices', 'Soil & Fertilizer', 'Success Story', 'Question'],
      default: 'Question',
    },
    cropTag: { type: String, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    imageUrl: { type: String },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        authorName: String,
        content: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

communityPostSchema.index({ createdAt: -1 });

export const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
