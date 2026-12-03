import express from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { imageUpload, soilCardUpload } from '../middleware/upload.js';
import { CropRecommendation, SoilReport, DiseaseReport } from '../models/index.js';
import { getAICropRecommendations, analyzeCropDiseaseImage } from '../services/aiProxyService.js';
import { analyzeSoilAndRecommend } from '../services/soilService.js';
import { getWeatherForecast } from '../services/weatherService.js';
import { getLandIntelligence, getNearbyAgriServices } from '../services/geospatialService.js';

const router = express.Router();

// Crop Recommendation
router.post('/crops/recommend', requireAuth, async (req, res, next) => {
  try {
    const record = await getAICropRecommendations(req.user._id, req.body || {});
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
});

router.get('/crops/history', requireAuth, async (req, res, next) => {
  try {
    const history = await CropRecommendation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();
    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Soil & Fertilizer Intelligence
router.post('/soil/analyze', requireAuth, soilCardUpload.single('soilCard'), async (req, res, next) => {
  try {
    let measurements = req.body.measurements;
    if (typeof measurements === 'string') {
      measurements = JSON.parse(measurements);
    }
    if (!measurements) {
      measurements = {
        ph: req.body.ph,
        nitrogen: req.body.nitrogen,
        phosphorus: req.body.phosphorus,
        potassium: req.body.potassium,
        organicCarbon: req.body.organicCarbon,
        zinc: req.body.zinc,
        boron: req.body.boron,
      };
    }

    if (
      measurements.ph === undefined ||
      measurements.nitrogen === undefined ||
      measurements.phosphorus === undefined ||
      measurements.potassium === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Please enter valid soil pH, Nitrogen (N), Phosphorus (P), and Potassium (K) values from your soil test.',
      });
    }

    const report = await analyzeSoilAndRecommend(req.user._id, {
      ...req.body,
      measurements,
      cardFileName: req.file?.originalname,
    });
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

router.get('/soil/history', requireAuth, async (req, res, next) => {
  try {
    const history = await SoilReport.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Crop Disease Detection
router.post('/disease/detect', requireAuth, imageUpload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload or capture a clear photograph of the affected plant leaf/crop.',
      });
    }
    const selectedCrop = req.body.selectedCrop || 'Tomato';
    const report = await analyzeCropDiseaseImage(req.user._id, {
      selectedCrop,
      file: req.file,
      farmId: req.body.farmId,
    });
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

router.get('/disease/history', requireAuth, async (req, res, next) => {
  try {
    const history = await DiseaseReport.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();
    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Weather Intelligence
router.get('/weather', optionalAuth, async (req, res, next) => {
  try {
    const { state, district, lat, lng } = req.query;
    const data = await getWeatherForecast({ state, district, lat, lng });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// ISRO Bhuvan & Land Intelligence
router.get('/land-intelligence', optionalAuth, async (req, res, next) => {
  try {
    const { state, district, lat, lng } = req.query;
    const data = await getLandIntelligence({ state, district, lat, lng });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// Nearby Agricultural Services
router.get('/services/nearby', optionalAuth, async (req, res, next) => {
  try {
    const { state, district, lat, lng } = req.query;
    const data = await getNearbyAgriServices({ state, district, lat, lng });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
