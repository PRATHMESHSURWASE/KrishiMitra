import express from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';
import {
  GovernmentScheme,
  FarmingActivity,
  FarmingExpense,
  CommunityPost,
  FarmerProfile,
  Farm,
  CropRecommendation,
  DiseaseReport,
  SoilReport,
  Notification,
} from '../models/index.js';
import { getWeatherForecast } from '../services/weatherService.js';
import { getMandiPrices } from '../services/mandiDataService.js';

const router = express.Router();

// Government Schemes
router.get('/schemes', optionalAuth, async (req, res, next) => {
  try {
    const { state, category, search } = req.query;
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (state && state !== 'All') {
      query.$or = [{ state: 'All India' }, { state: new RegExp(state, 'i') }];
    }
    if (search) {
      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            { name: new RegExp(search, 'i') },
            { summary: new RegExp(search, 'i') },
          ],
        },
      ];
    }
    const schemes = await GovernmentScheme.find(query).sort({ level: 1, name: 1 }).lean();
    res.json({ success: true, data: schemes });
  } catch (err) {
    next(err);
  }
});

// Farming Calendar / Activities
router.get('/calendar', requireAuth, async (req, res, next) => {
  try {
    const items = await FarmingActivity.find({ userId: req.user._id })
      .sort({ scheduledDate: 1 })
      .lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/calendar', requireAuth, async (req, res, next) => {
  try {
    const { cropName, activityType, title, scheduledDate, notes, farmId } = req.body || {};
    if (!cropName || !activityType || !title || !scheduledDate) {
      return res.status(400).json({
        success: false,
        error: 'Crop name, activity type, title, and scheduled date are required.',
      });
    }
    const created = await FarmingActivity.create({
      userId: req.user._id,
      farmId: farmId || undefined,
      cropName,
      activityType,
      title,
      scheduledDate: new Date(scheduledDate),
      notes,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.patch('/calendar/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await FarmingActivity.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { status: req.body.status } },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/calendar/:id', requireAuth, async (req, res, next) => {
  try {
    await FarmingActivity.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

// Agricultural Expense & Revenue Tracker
router.get('/expenses', requireAuth, async (req, res, next) => {
  try {
    const entries = await FarmingExpense.find({ userId: req.user._id })
      .sort({ date: -1 })
      .lean();

    const totalExpenses = entries
      .filter((e) => e.entryType === 'expense')
      .reduce((sum, e) => sum + e.amountInr, 0);
    const totalRevenue = entries
      .filter((e) => e.entryType === 'revenue')
      .reduce((sum, e) => sum + e.amountInr, 0);
    const netProfit = totalRevenue - totalExpenses;
    const totalArea = entries[0]?.areaAcres || 2;

    res.json({
      success: true,
      data: {
        entries,
        summary: {
          totalExpenses,
          totalRevenue,
          netProfit,
          profitPerAcre: Number((netProfit / Math.max(1, totalArea)).toFixed(0)),
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/expenses', requireAuth, async (req, res, next) => {
  try {
    const { cropName, season, entryType, category, amountInr, areaAcres, date, notes } = req.body || {};
    if (!cropName || !category || amountInr === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Crop name, category, and amount (INR) are required.',
      });
    }
    const created = await FarmingExpense.create({
      userId: req.user._id,
      cropName,
      season: season || 'Kharif',
      entryType: entryType || 'expense',
      category,
      amountInr: Number(amountInr),
      areaAcres: Number(areaAcres) || 1,
      date: date ? new Date(date) : new Date(),
      notes,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.delete('/expenses/:id', requireAuth, async (req, res, next) => {
  try {
    await FarmingExpense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

// Farmer Community
router.get('/community', optionalAuth, async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = category && category !== 'All' ? { category } : {};
    const posts = await CommunityPost.find(query).sort({ createdAt: -1 }).limit(40).lean();
    res.json({ success: true, data: posts });
  } catch (err) {
    next(err);
  }
});

router.post('/community', requireAuth, imageUpload.single('image'), async (req, res, next) => {
  try {
    const { title, content, category, cropTag } = req.body || {};
    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and post content are required.' });
    }
    const profile = await FarmerProfile.findOne({ userId: req.user._id }).lean();
    const post = await CommunityPost.create({
      userId: req.user._id,
      authorName: profile?.farmerName || req.user.name,
      state: profile?.state || '',
      district: profile?.district || '',
      category: category || 'Question',
      cropTag: cropTag || '',
      title,
      content,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
    });
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

router.post('/community/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const { content } = req.body || {};
    if (!content) {
      return res.status(400).json({ success: false, error: 'Comment text is required.' });
    }
    const profile = await FarmerProfile.findOne({ userId: req.user._id }).lean();
    const updated = await CommunityPost.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            userId: req.user._id,
            authorName: profile?.farmerName || req.user.name,
            content,
          },
        },
      },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/community/:id/like', requireAuth, async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, error: 'Post not found.' });
    const idx = post.likes.findIndex((id) => id.toString() === req.user._id.toString());
    if (idx === -1) post.likes.push(req.user._id);
    else post.likes.splice(idx, 1);
    await post.save();
    res.json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
});

// Verified Agricultural News & Advisories (Official Sources)
router.get('/news', (_req, res) => {
  res.json({
    success: true,
    data: {
      disclaimer:
        'Curated summaries linking to verified Indian government agricultural portals. Check official portals for statutory notifications.',
      items: [
        {
          id: 'news-1',
          title: 'PM-KISAN eKYC & Installment Verification Portal',
          source: 'Department of Agriculture & Farmers Welfare (pmkisan.gov.in)',
          category: 'Government Announcement',
          publishedDate: 'Official Portal',
          summary:
            'Farmers are advised to ensure Aadhaar seeding and bank account NPCI mapping are updated to receive PM-KISAN DBT installments without delay.',
          url: 'https://pmkisan.gov.in/',
        },
        {
          id: 'news-2',
          title: 'AGMARKNET Daily Mandi Arrivals & Modal Price Bulletins',
          source: 'Directorate of Marketing & Inspection (agmarknet.gov.in)',
          category: 'Market Update',
          publishedDate: 'Daily Bulletin',
          summary:
            'Track regulated APMC arrivals, minimum, maximum, and modal prices across Indian states before scheduling harvest transport.',
          url: 'https://agmarknet.gov.in/',
        },
        {
          id: 'news-3',
          title: 'IMD Agromet Advisories & District Weather Bulletins',
          source: 'India Meteorological Department (imdagrimet.gov.in)',
          category: 'Weather Alert',
          publishedDate: 'Bi-Weekly Advisory',
          summary:
            'District-level Agromet Field Units issue crop-specific irrigation, sowing, and plant-protection guidance every Tuesday and Friday.',
          url: 'https://imdagrimet.gov.in/',
        },
        {
          id: 'news-4',
          title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY) Crop Loss Reporting',
          source: 'Ministry of Agriculture (pmfby.gov.in)',
          category: 'Crop Insurance',
          publishedDate: 'Seasonal Advisory',
          summary:
            'Insured farmers facing localized hailstorm, inundation, or post-harvest cyclonic rain damage should report within 72 hours via the PMFBY Crop Insurance App or helpline 14447.',
          url: 'https://pmfby.gov.in/',
        },
      ],
    },
  });
});

// Personalized Farmer Dashboard Summary
router.get('/dashboard/summary', requireAuth, async (req, res, next) => {
  try {
    const [profile, farms, latestCropRec, latestDisease, latestSoil, activities, alerts, expenses] =
      await Promise.all([
        FarmerProfile.findOne({ userId: req.user._id }).lean(),
        Farm.find({ userId: req.user._id }).sort({ isPrimary: -1 }).lean(),
        CropRecommendation.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
        DiseaseReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
        SoilReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
        FarmingActivity.find({ userId: req.user._id, status: 'pending' })
          .sort({ scheduledDate: 1 })
          .limit(5)
          .lean(),
        Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5).lean(),
        FarmingExpense.find({ userId: req.user._id }).lean(),
      ]);

    const primaryFarm = farms[0];
    const state = primaryFarm?.state || profile?.state || 'Maharashtra';
    const district = primaryFarm?.district || profile?.district || 'Pune';
    const lat = primaryFarm?.coordinates?.lat || profile?.coordinates?.lat;
    const lng = primaryFarm?.coordinates?.lng || profile?.coordinates?.lng;

    const [weather, mandiFeed] = await Promise.all([
      getWeatherForecast({ state, district, lat, lng }),
      getMandiPrices({ state, limit: 6 }),
    ]);

    const totalExpenses = expenses
      .filter((e) => e.entryType === 'expense')
      .reduce((s, e) => s + e.amountInr, 0);
    const totalRevenue = expenses
      .filter((e) => e.entryType === 'revenue')
      .reduce((s, e) => s + e.amountInr, 0);

    res.json({
      success: true,
      data: {
        profile,
        primaryFarm,
        farmsCount: farms.length,
        weather,
        mandiHighlights: {
          isLive: mandiFeed.isLive,
          dataSource: mandiFeed.dataSource,
          lastUpdated: mandiFeed.lastUpdated,
          records: mandiFeed.records.slice(0, 5),
        },
        recommendedCrops: latestCropRec?.recommendations?.slice(0, 3) || [],
        latestDisease,
        latestSoil,
        upcomingActivities: activities,
        alerts,
        financialSummary: {
          totalExpenses,
          totalRevenue,
          netProfit: totalRevenue - totalExpenses,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
