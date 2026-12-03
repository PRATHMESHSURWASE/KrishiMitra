import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  getFarmerProfile,
  updateOnboardingAndProfile,
  addFarm,
  deleteFarm,
} from '../services/farmerProfileService.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const data = await getFarmerProfile(req.user._id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req, res, next) => {
  try {
    const data = await updateOnboardingAndProfile(req.user._id, req.body || {});
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/farms', async (req, res, next) => {
  try {
    const { name, state, district, area } = req.body || {};
    if (!name || !state || !district || !area) {
      return res.status(400).json({
        success: false,
        error: 'Farm name, state, district, and area are required.',
      });
    }
    const farm = await addFarm(req.user._id, req.body);
    res.status(201).json({ success: true, data: farm });
  } catch (err) {
    next(err);
  }
});

router.delete('/farms/:id', async (req, res, next) => {
  try {
    await deleteFarm(req.user._id, req.params.id);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

export default router;
