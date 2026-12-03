import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ChatHistory, FarmerProfile, Farm } from '../models/index.js';
import { askKrishiMitraAssistant } from '../services/aiProxyService.js';

const router = express.Router();

router.use(requireAuth);

router.get('/history', async (req, res, next) => {
  try {
    const history = await ChatHistory.findOne({ userId: req.user._id }).lean();
    res.json({ success: true, data: history?.messages || [] });
  } catch (err) {
    next(err);
  }
});

router.post('/chat', async (req, res, next) => {
  try {
    const { message, language } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, error: 'Please enter or speak a question.' });
    }

    const [profile, primaryFarm] = await Promise.all([
      FarmerProfile.findOne({ userId: req.user._id }).lean(),
      Farm.findOne({ userId: req.user._id }).sort({ isPrimary: -1 }).lean(),
    ]);

    const farmerContext = {
      farmerName: profile?.farmerName || req.user.name,
      state: primaryFarm?.state || profile?.state || '',
      district: primaryFarm?.district || profile?.district || '',
      soilType: primaryFarm?.soilType || profile?.soilType || 'Unknown',
      currentCrops: primaryFarm?.currentCrops || profile?.currentCrops || [],
      season: primaryFarm?.farmingSeason || profile?.farmingSeason || 'Kharif',
    };

    const result = await askKrishiMitraAssistant(req.user._id, {
      message: String(message).trim(),
      language: language || profile?.preferredLanguage || 'en',
      farmerContext,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.delete('/history', async (req, res, next) => {
  try {
    await ChatHistory.findOneAndUpdate({ userId: req.user._id }, { $set: { messages: [] } });
    res.json({ success: true, data: { cleared: true } });
  } catch (err) {
    next(err);
  }
});

export default router;
