import express from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { Notification, ProfitCalculation } from '../models/index.js';
import { getMandiPrices, getMarketLocations } from '../services/mandiDataService.js';
import { calculateMandiProfitOptimization } from '../services/profitOptimizationService.js';

const router = express.Router();

router.get('/mandi/prices', optionalAuth, async (req, res, next) => {
  try {
    const { commodity, state, district, mandiName, limit } = req.query;
    const data = await getMandiPrices({ commodity, state, district, mandiName, limit });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/mandi/locations', optionalAuth, async (req, res, next) => {
  try {
    const { state, commodity } = req.query;
    const data = await getMarketLocations({ state, commodity });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/profit-optimizer/calculate', requireAuth, async (req, res, next) => {
  try {
    const data = await calculateMandiProfitOptimization(req.user._id, req.body || {});
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/profit-optimizer/history', requireAuth, async (req, res, next) => {
  try {
    const history = await ProfitCalculation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Price Alerts & Notifications
router.get('/alerts', requireAuth, async (req, res, next) => {
  try {
    const items = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/alerts/price', requireAuth, async (req, res, next) => {
  try {
    const { commodity, mandiName, targetPrice } = req.body || {};
    if (!commodity || !targetPrice) {
      return res.status(400).json({
        success: false,
        error: 'Commodity and target price (INR/quintal) are required.',
      });
    }
    const priceFeed = await getMandiPrices({ commodity, mandiName, limit: 10 });
    const latestPrice = priceFeed.records?.[0]?.modalPrice || null;
    const triggered = latestPrice !== null && latestPrice >= Number(targetPrice);

    const alert = await Notification.create({
      userId: req.user._id,
      type: 'PRICE_ALERT',
      title: triggered
        ? `Target Reached: ${commodity} at ₹${latestPrice}/q`
        : `Price Alert Set: ${commodity} ≥ ₹${targetPrice}/q`,
      message: triggered
        ? `${priceFeed.records[0].mandiName} is currently quoting ₹${latestPrice}/quintal (above your ₹${targetPrice} target).`
        : `We will notify you when ${commodity} in ${mandiName || 'tracked mandis'} reaches ₹${targetPrice}/quintal.`,
      isRead: false,
      meta: {
        commodity,
        mandiName: mandiName || 'All Tracked Mandis',
        targetPrice: Number(targetPrice),
        currentPrice: latestPrice,
        active: true,
      },
    });
    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    next(err);
  }
});

router.patch('/alerts/:id/read', requireAuth, async (req, res, next) => {
  try {
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
