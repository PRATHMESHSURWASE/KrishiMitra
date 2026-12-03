import bcrypt from 'bcryptjs';
import {
  User,
  FarmerProfile,
  Farm,
  Crop,
  MarketLocation,
  MandiPrice,
  GovernmentScheme,
  CommunityPost,
  FarmingActivity,
  FarmingExpense,
  Notification,
} from '../models/index.js';
import { connectDatabase } from '../config/db.js';

const MARKET_LOCATIONS = [
  {
    mandiName: 'Pune APMC (Gultekdi)',
    state: 'Maharashtra',
    district: 'Pune',
    coordinates: { lat: 18.4932, lng: 73.8712 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 4200,
    commoditiesHandled: ['Onion', 'Potato', 'Tomato', 'Grapes', 'Wheat', 'Soybean'],
    facilities: ['Electronic Auction', 'Cold Storage Nearby', 'Weighbridge', 'Grading Unit'],
  },
  {
    mandiName: 'Lasalgaon APMC (Nashik)',
    state: 'Maharashtra',
    district: 'Nashik',
    coordinates: { lat: 20.1419, lng: 74.2397 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 1.8,
    avgDailyArrivalsQuintals: 14500,
    commoditiesHandled: ['Onion', 'Tomato', 'Grapes', 'Soybean', 'Wheat', 'Maize'],
    facilities: ['Asia Largest Onion Hub', 'eNAM', 'Electronic Weighbridge', 'Cold Storage'],
  },
  {
    mandiName: 'Ahmednagar APMC',
    state: 'Maharashtra',
    district: 'Ahmednagar',
    coordinates: { lat: 19.0948, lng: 74.748 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 5100,
    commoditiesHandled: ['Onion', 'Soybean', 'Cotton', 'Wheat', 'Tomato', 'Maize'],
    facilities: ['eNAM', 'Drying Yard', 'Weighbridge'],
  },
  {
    mandiName: 'Vashi APMC (Navi Mumbai)',
    state: 'Maharashtra',
    district: 'Mumbai',
    coordinates: { lat: 19.076, lng: 73.0091 },
    isEnamIntegrated: false,
    mandiFeePercent: 1.05,
    commissionPercent: 2.5,
    avgDailyArrivalsQuintals: 9800,
    commoditiesHandled: ['Onion', 'Potato', 'Tomato', 'Grapes', 'Chilli', 'Rice'],
    facilities: ['Metro Export Access', 'Cold Storage', 'Bulk Sheds'],
  },
  {
    mandiName: 'Nagpur Kalamna APMC',
    state: 'Maharashtra',
    district: 'Nagpur',
    coordinates: { lat: 21.1636, lng: 79.1462 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 6400,
    commoditiesHandled: ['Onion', 'Soybean', 'Cotton', 'Wheat', 'Rice', 'Chilli'],
    facilities: ['eNAM', 'Grain Godowns', 'Weighbridge'],
  },
  {
    mandiName: 'Solapur APMC',
    state: 'Maharashtra',
    district: 'Solapur',
    coordinates: { lat: 17.6599, lng: 75.9064 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 3800,
    commoditiesHandled: ['Onion', 'Tur', 'Soybean', 'Cotton', 'Maize'],
    facilities: ['eNAM', 'Auction Yard'],
  },
  {
    mandiName: 'Indore Choithram Mandi',
    state: 'Madhya Pradesh',
    district: 'Indore',
    coordinates: { lat: 22.6889, lng: 75.8548 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.5,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 8200,
    commoditiesHandled: ['Onion', 'Potato', 'Soybean', 'Wheat', 'Tomato'],
    facilities: ['eNAM', 'Cold Storage', 'Electronic Auction'],
  },
  {
    mandiName: 'Azadpur Mandi (Delhi)',
    state: 'Delhi',
    district: 'New Delhi',
    coordinates: { lat: 28.7077, lng: 77.1773 },
    isEnamIntegrated: false,
    mandiFeePercent: 1.0,
    commissionPercent: 3.0,
    avgDailyArrivalsQuintals: 22000,
    commoditiesHandled: ['Onion', 'Tomato', 'Potato', 'Grapes', 'Chilli'],
    facilities: ['National Terminal Market', 'Cold Chain', 'Rail Connectivity'],
  },
  {
    mandiName: 'Yeshwanthpur APMC (Bengaluru)',
    state: 'Karnataka',
    district: 'Bengaluru',
    coordinates: { lat: 13.0285, lng: 77.5409 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.5,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 7600,
    commoditiesHandled: ['Onion', 'Tomato', 'Potato', 'Maize', 'Rice', 'Chilli'],
    facilities: ['eNAM', 'ReMS Unified Market', 'Warehouse'],
  },
  {
    mandiName: 'Guntur Mirchi Yard',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    coordinates: { lat: 16.3067, lng: 80.4365 },
    isEnamIntegrated: true,
    mandiFeePercent: 1.0,
    commissionPercent: 2.0,
    avgDailyArrivalsQuintals: 5400,
    commoditiesHandled: ['Chilli', 'Cotton', 'Rice', 'Maize'],
    facilities: ['Asia Chilli Hub', 'eNAM', 'Cold Storage'],
  },
  {
    mandiName: 'Ludhiana Grain Market',
    state: 'Punjab',
    district: 'Ludhiana',
    coordinates: { lat: 30.901, lng: 75.8573 },
    isEnamIntegrated: false,
    mandiFeePercent: 2.0,
    commissionPercent: 2.5,
    avgDailyArrivalsQuintals: 11000,
    commoditiesHandled: ['Wheat', 'Rice', 'Potato', 'Maize', 'Cotton'],
    facilities: ['Procurement Yard', 'Weighbridge', 'Silos'],
  },
  {
    mandiName: 'Rajkot APMC',
    state: 'Gujarat',
    district: 'Rajkot',
    coordinates: { lat: 22.3039, lng: 70.8022 },
    isEnamIntegrated: true,
    mandiFeePercent: 0.8,
    commissionPercent: 1.5,
    avgDailyArrivalsQuintals: 4900,
    commoditiesHandled: ['Cotton', 'Onion', 'Wheat', 'Soybean'],
    facilities: ['eNAM', 'Grading Shed'],
  },
];

function buildHistoricalSeries(baseModal, baseArrivals) {
  const series = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today.getTime() - i * 86400000);
    const wave = Math.round(Math.sin(i * 1.1) * (baseModal * 0.045));
    series.push({
      date: dt.toISOString().slice(0, 10),
      modalPrice: Math.max(400, baseModal + wave),
      arrivalQuintals: Math.max(100, Math.round(baseArrivals * (0.9 + (i % 3) * 0.08))),
    });
  }
  return series;
}

const REFERENCE_MANDI_QUOTES = [
  // Onion quotes illustrating real regional spread
  { commodity: 'Onion', variety: 'Red Nashik', mandiName: 'Pune APMC (Gultekdi)', state: 'Maharashtra', district: 'Pune', min: 1750, max: 2250, modal: 2000, prev: 1940, arr: 4100 },
  { commodity: 'Onion', variety: 'Garwa Red', mandiName: 'Lasalgaon APMC (Nashik)', state: 'Maharashtra', district: 'Nashik', min: 2150, max: 2680, modal: 2450, prev: 2380, arr: 13800 },
  { commodity: 'Onion', variety: 'Red', mandiName: 'Ahmednagar APMC', state: 'Maharashtra', district: 'Ahmednagar', min: 1900, max: 2400, modal: 2180, prev: 2100, arr: 4900 },
  { commodity: 'Onion', variety: 'Grade A', mandiName: 'Vashi APMC (Navi Mumbai)', state: 'Maharashtra', district: 'Mumbai', min: 2250, max: 2800, modal: 2560, prev: 2500, arr: 7200 },
  { commodity: 'Onion', variety: 'Red', mandiName: 'Nagpur Kalamna APMC', state: 'Maharashtra', district: 'Nagpur', min: 2300, max: 2850, modal: 2650, prev: 2590, arr: 3600 },
  { commodity: 'Onion', variety: 'Local', mandiName: 'Solapur APMC', state: 'Maharashtra', district: 'Solapur', min: 1700, max: 2200, modal: 1980, prev: 1950, arr: 3400 },
  { commodity: 'Onion', variety: 'Malwa Red', mandiName: 'Indore Choithram Mandi', state: 'Madhya Pradesh', district: 'Indore', min: 1850, max: 2350, modal: 2120, prev: 2080, arr: 6200 },
  { commodity: 'Onion', variety: 'Nasik Red', mandiName: 'Azadpur Mandi (Delhi)', state: 'Delhi', district: 'New Delhi', min: 2450, max: 3100, modal: 2820, prev: 2740, arr: 12500 },
  { commodity: 'Onion', variety: 'Pune Red', mandiName: 'Yeshwanthpur APMC (Bengaluru)', state: 'Karnataka', district: 'Bengaluru', min: 2200, max: 2750, modal: 2480, prev: 2410, arr: 5300 },
  // Tomato
  { commodity: 'Tomato', variety: 'Hybrid', mandiName: 'Pune APMC (Gultekdi)', state: 'Maharashtra', district: 'Pune', min: 1400, max: 2100, modal: 1780, prev: 1650, arr: 2600 },
  { commodity: 'Tomato', variety: 'Vaishali', mandiName: 'Lasalgaon APMC (Nashik)', state: 'Maharashtra', district: 'Nashik', min: 1600, max: 2300, modal: 1950, prev: 1840, arr: 3200 },
  { commodity: 'Tomato', variety: 'Desi', mandiName: 'Vashi APMC (Navi Mumbai)', state: 'Maharashtra', district: 'Mumbai', min: 1800, max: 2500, modal: 2180, prev: 2050, arr: 4100 },
  { commodity: 'Tomato', variety: 'Hybrid', mandiName: 'Yeshwanthpur APMC (Bengaluru)', state: 'Karnataka', district: 'Bengaluru', min: 1350, max: 1950, modal: 1680, prev: 1700, arr: 4900 },
  // Potato
  { commodity: 'Potato', variety: 'Jyoti', mandiName: 'Pune APMC (Gultekdi)', state: 'Maharashtra', district: 'Pune', min: 1650, max: 2150, modal: 1900, prev: 1880, arr: 3500 },
  { commodity: 'Potato', variety: 'Jyoti', mandiName: 'Indore Choithram Mandi', state: 'Madhya Pradesh', district: 'Indore', min: 1400, max: 1850, modal: 1620, prev: 1600, arr: 7800 },
  { commodity: 'Potato', variety: 'Chipsona', mandiName: 'Azadpur Mandi (Delhi)', state: 'Delhi', district: 'New Delhi', min: 1700, max: 2250, modal: 1980, prev: 1920, arr: 11200 },
  // Wheat
  { commodity: 'Wheat', variety: 'Lokwan', mandiName: 'Pune APMC (Gultekdi)', state: 'Maharashtra', district: 'Pune', min: 2550, max: 2950, modal: 2740, prev: 2710, arr: 1800 },
  { commodity: 'Wheat', variety: 'Sharbati', mandiName: 'Indore Choithram Mandi', state: 'Madhya Pradesh', district: 'Indore', min: 2650, max: 3250, modal: 2920, prev: 2880, arr: 6400 },
  { commodity: 'Wheat', variety: 'HD-2967', mandiName: 'Ludhiana Grain Market', state: 'Punjab', district: 'Ludhiana', min: 2350, max: 2550, modal: 2450, prev: 2425, arr: 9200 },
  // Soybean
  { commodity: 'Soybean', variety: 'Yellow JS-335', mandiName: 'Ahmednagar APMC', state: 'Maharashtra', district: 'Ahmednagar', min: 4350, max: 4780, modal: 4580, prev: 4510, arr: 2900 },
  { commodity: 'Soybean', variety: 'Yellow', mandiName: 'Nagpur Kalamna APMC', state: 'Maharashtra', district: 'Nagpur', min: 4400, max: 4850, modal: 4650, prev: 4600, arr: 4700 },
  { commodity: 'Soybean', variety: 'Yellow', mandiName: 'Indore Choithram Mandi', state: 'Madhya Pradesh', district: 'Indore', min: 4450, max: 4900, modal: 4710, prev: 4660, arr: 8100 },
  // Cotton
  { commodity: 'Cotton', variety: 'Long Staple', mandiName: 'Nagpur Kalamna APMC', state: 'Maharashtra', district: 'Nagpur', min: 6850, max: 7450, modal: 7180, prev: 7100, arr: 3200 },
  { commodity: 'Cotton', variety: 'Shankar-6', mandiName: 'Rajkot APMC', state: 'Gujarat', district: 'Rajkot', min: 7000, max: 7650, modal: 7340, prev: 7260, arr: 4600 },
  // Rice
  { commodity: 'Rice', variety: 'Sona Masoori', mandiName: 'Yeshwanthpur APMC (Bengaluru)', state: 'Karnataka', district: 'Bengaluru', min: 3900, max: 4600, modal: 4280, prev: 4220, arr: 3800 },
  { commodity: 'Rice', variety: 'Basmati 1121', mandiName: 'Ludhiana Grain Market', state: 'Punjab', district: 'Ludhiana', min: 4100, max: 4850, modal: 4480, prev: 4400, arr: 5100 },
  // Grapes
  { commodity: 'Grapes', variety: 'Thompson Seedless', mandiName: 'Lasalgaon APMC (Nashik)', state: 'Maharashtra', district: 'Nashik', min: 4500, max: 6800, modal: 5600, prev: 5400, arr: 1400 },
  { commodity: 'Grapes', variety: 'Sonaka', mandiName: 'Vashi APMC (Navi Mumbai)', state: 'Maharashtra', district: 'Mumbai', min: 5200, max: 7400, modal: 6250, prev: 6100, arr: 1900 },
  // Chilli
  { commodity: 'Chilli', variety: 'Teja', mandiName: 'Guntur Mirchi Yard', state: 'Andhra Pradesh', district: 'Guntur', min: 14500, max: 18200, modal: 16400, prev: 16100, arr: 4300 },
  { commodity: 'Chilli', variety: 'Byadgi', mandiName: 'Nagpur Kalamna APMC', state: 'Maharashtra', district: 'Nagpur', min: 12800, max: 16200, modal: 14500, prev: 14200, arr: 1100 },
  // Maize
  { commodity: 'Maize', variety: 'Yellow', mandiName: 'Ahmednagar APMC', state: 'Maharashtra', district: 'Ahmednagar', min: 2050, max: 2380, modal: 2220, prev: 2190, arr: 2400 },
  { commodity: 'Maize', variety: 'Hybrid', mandiName: 'Yeshwanthpur APMC (Bengaluru)', state: 'Karnataka', district: 'Bengaluru', min: 2120, max: 2460, modal: 2290, prev: 2260, arr: 3100 },
];

const SCHEMES = [
  {
    code: 'PM_KISAN',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    level: 'Central',
    state: 'All India',
    category: 'Income Support',
    summary: 'Direct income support of ₹6,000 per year in three equal four-monthly installments of ₹2,000 to eligible landholding farmer families.',
    benefits: ['₹6,000 annual financial assistance directly via DBT', 'Transferred in 3 installments of ₹2,000 each'],
    eligibilityCriteria: [
      'Cultivable landholding farmer families as per state land records',
      'Mandatory Aadhaar linking & eKYC completion',
      'Subject to exclusion criteria (institutional landholders, income tax payers, etc.)',
    ],
    requiredDocuments: ['Aadhaar Card', 'Landholding Papers (7/12, Khatauni)', 'Bank Passbook with IFSC', 'Mobile Number'],
    officialApplyUrl: 'https://pmkisan.gov.in/',
    officialSourceName: 'Department of Agriculture & Farmers Welfare (pmkisan.gov.in)',
    eligibilityNote: 'Check actual beneficiary status and exclusion rules on pmkisan.gov.in before applying.',
  },
  {
    code: 'PMFBY',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    level: 'Central',
    state: 'All India',
    category: 'Crop Insurance',
    summary: 'Comprehensive crop insurance covering yield losses from non-preventable natural risks from pre-sowing to post-harvest.',
    benefits: ['Low farmer premium cap: 2% for Kharif, 1.5% for Rabi, 5% for commercial/horticultural crops', 'Covers drought, flood, hailstorm, pests & post-harvest cyclonic rain'],
    eligibilityCriteria: [
      'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas',
      'Must enroll within seasonal cut-off dates via bank, CSC, or PMFBY portal',
    ],
    requiredDocuments: ['Aadhaar Card', 'Bank Account Details', 'Land Possession / Tenancy Certificate', 'Sowing Certificate'],
    officialApplyUrl: 'https://pmfby.gov.in/',
    officialSourceName: 'Ministry of Agriculture & Farmers Welfare (pmfby.gov.in)',
    eligibilityNote: 'Crop coverage and cut-off dates vary by district and notified crop list.',
  },
  {
    code: 'SOIL_HEALTH_CARD',
    name: 'Soil Health Card (SHC) Scheme',
    level: 'Central',
    state: 'All India',
    category: 'Soil Health',
    summary: 'Provides every farmer with a soil status card every two years detailing 12 soil parameters and crop-wise fertilizer recommendations.',
    benefits: ['Free or subsidized laboratory testing of pH, EC, OC, N, P, K, S, Zn, Fe, Cu, Mn, B', 'Reduces excessive urea/DAP spending'],
    eligibilityCriteria: ['Available to all agricultural landholders through State Agriculture Departments / KVKs'],
    requiredDocuments: ['Aadhaar Card', 'Soil Sample & Farm Survey Number'],
    officialApplyUrl: 'https://soilhealth.dac.gov.in/',
    officialSourceName: 'Department of Agriculture & Farmers Welfare (soilhealth.dac.gov.in)',
    eligibilityNote: 'Contact your local Krishi Vigyan Kendra or Gram Sevak for soil sample collection.',
  },
  {
    code: 'PMKSY_PDMC',
    name: 'PMKSY – Per Drop More Crop (Micro-Irrigation)',
    level: 'Central',
    state: 'All India',
    category: 'Irrigation',
    summary: 'Financial assistance for installing drip and sprinkler irrigation systems to increase water-use efficiency and yield.',
    benefits: ['Up to 45–55% subsidy (higher in some states for small/marginal farmers)', 'Saves 30–50% water and lowers weeding & fertilizer labour'],
    eligibilityCriteria: [
      'Farmers with dependable water source and cultivable land',
      'Must apply through State Horticulture / Agriculture DBT portal prior to installation',
    ],
    requiredDocuments: ['Aadhaar Card', 'Land Record', 'Water Source Declaration', 'Vendor Quotation'],
    officialApplyUrl: 'https://pmksy.gov.in/',
    officialSourceName: 'Pradhan Mantri Krishi Sinchayee Yojana Portal (pmksy.gov.in)',
    eligibilityNote: 'Subsidy percentages and state top-ups depend on your state horticulture/agriculture portal.',
  },
  {
    code: 'KCC',
    name: 'Kisan Credit Card (KCC) & Interest Subvention',
    level: 'Central',
    state: 'All India',
    category: 'Credit',
    summary: 'Timely, affordable short-term credit for crop cultivation, post-harvest expenses, and allied activities.',
    benefits: ['Subsidized crop loan interest (effective 4% p.a. on prompt repayment up to ₹3 lakh)', 'Flexible withdrawal and repayment aligned to harvest'],
    eligibilityCriteria: ['Owner cultivators, tenant farmers, oral lessees, and SHGs/JLGs'],
    requiredDocuments: ['Identity & Address Proof (Aadhaar/Voter ID)', 'Land Ownership/Lease Proof', 'Passport Photos'],
    officialApplyUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    officialSourceName: 'MyScheme / Ministry of Agriculture & NABARD',
    eligibilityNote: 'Sanction limit depends on Scale of Finance fixed by District Level Technical Committee.',
  },
  {
    code: 'ENAM_AIF',
    name: 'eNAM & Agriculture Infrastructure Fund (AIF)',
    level: 'Central',
    state: 'All India',
    category: 'Market & Storage',
    summary: 'Pan-India electronic trading portal networking APMCs plus 3% interest subvention for building farm-gate cold storage and grading units.',
    benefits: ['Transparent online bidding across integrated mandis', '3% interest subvention & credit guarantee up to ₹2 crore for post-harvest infrastructure under AIF'],
    eligibilityCriteria: ['Farmers, FPOs, PACS, and agri-entrepreneurs'],
    requiredDocuments: ['Aadhaar/PAN', 'Bank Details', 'Mandi Registration (for eNAM) or Project DPR (for AIF)'],
    officialApplyUrl: 'https://enam.gov.in/',
    officialSourceName: 'SFAC / Ministry of Agriculture (enam.gov.in & agriinfra.dac.gov.in)',
    eligibilityNote: 'Verify whether your nearest APMC is currently live on eNAM before transporting produce.',
  },
];

export async function ensureSeedData() {
  const locCount = await MarketLocation.countDocuments();
  if (locCount === 0) {
    await MarketLocation.insertMany(MARKET_LOCATIONS);
  }

  const priceCount = await MandiPrice.countDocuments();
  if (priceCount === 0) {
    const today = new Date();
    const docs = REFERENCE_MANDI_QUOTES.map((q) => ({
      commodity: q.commodity,
      variety: q.variety,
      state: q.state,
      district: q.district,
      mandiName: q.mandiName,
      minPrice: q.min,
      maxPrice: q.max,
      modalPrice: q.modal,
      previousModalPrice: q.prev,
      arrivalQuintals: q.arr,
      marketDate: today,
      dataSource: 'DEMO_REFERENCE',
      historicalPrices: buildHistoricalSeries(q.modal, q.arr),
    }));
    await MandiPrice.insertMany(docs);
  }

  const schemeCount = await GovernmentScheme.countDocuments();
  if (schemeCount === 0) {
    await GovernmentScheme.insertMany(SCHEMES);
  }

  const cropCount = await Crop.countDocuments();
  if (cropCount === 0) {
    await Crop.insertMany([
      {
        name: 'Onion',
        hindiName: 'प्याज',
        category: 'Vegetable',
        seasons: ['Kharif', 'Rabi'],
        suitableSoils: ['Loamy', 'Black Cotton (Regur)'],
        phRange: { min: 6.0, max: 7.5 },
        idealTempC: { min: 15, max: 30 },
        rainfallMm: { min: 450, max: 750 },
        waterRequirement: 'Medium',
        growingDurationDays: { min: 100, max: 130 },
        avgCostPerAcreInr: 36000,
        avgYieldQuintalPerAcre: 85,
        shelfLifeDays: 30,
        commonDiseases: ['Purple Blotch', 'Stemphylium Blight', 'Anthracnose'],
        marketDemand: 'High',
        majorStates: ['Maharashtra', 'Madhya Pradesh', 'Karnataka', 'Gujarat'],
      },
      {
        name: 'Tomato',
        hindiName: 'टमाटर',
        category: 'Vegetable',
        seasons: ['Kharif', 'Rabi', 'Zaid'],
        suitableSoils: ['Loamy', 'Red & Yellow', 'Black Cotton (Regur)'],
        phRange: { min: 6.0, max: 7.0 },
        idealTempC: { min: 18, max: 30 },
        rainfallMm: { min: 500, max: 800 },
        waterRequirement: 'High',
        growingDurationDays: { min: 75, max: 95 },
        avgCostPerAcreInr: 45000,
        avgYieldQuintalPerAcre: 110,
        shelfLifeDays: 4,
        commonDiseases: ['Early Blight', 'Late Blight', 'Leaf Curl Virus'],
        marketDemand: 'High',
        majorStates: ['Maharashtra', 'Andhra Pradesh', 'Karnataka', 'Madhya Pradesh'],
      },
      {
        name: 'Wheat',
        hindiName: 'गेहूं',
        category: 'Cereal',
        seasons: ['Rabi'],
        suitableSoils: ['Alluvial', 'Loamy', 'Black Cotton (Regur)'],
        phRange: { min: 6.0, max: 7.8 },
        idealTempC: { min: 14, max: 25 },
        rainfallMm: { min: 350, max: 650 },
        waterRequirement: 'Medium',
        growingDurationDays: { min: 110, max: 130 },
        avgCostPerAcreInr: 18000,
        avgYieldQuintalPerAcre: 18,
        shelfLifeDays: 180,
        commonDiseases: ['Yellow Rust', 'Brown Rust', 'Loose Smut'],
        marketDemand: 'High',
        majorStates: ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh', 'Maharashtra'],
      },
      {
        name: 'Soybean',
        hindiName: 'सोयाबीन',
        category: 'Oilseed',
        seasons: ['Kharif'],
        suitableSoils: ['Black Cotton (Regur)', 'Loamy'],
        phRange: { min: 6.0, max: 7.5 },
        idealTempC: { min: 22, max: 32 },
        rainfallMm: { min: 600, max: 1000 },
        waterRequirement: 'Medium',
        growingDurationDays: { min: 90, max: 105 },
        avgCostPerAcreInr: 16500,
        avgYieldQuintalPerAcre: 9,
        shelfLifeDays: 120,
        commonDiseases: ['Yellow Mosaic Virus', 'Rust', 'Anthracnose'],
        marketDemand: 'High',
        majorStates: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan'],
      },
    ]);
  }

  // Seed Demo Farmer account for easy testing & onboarding showcase
  let demoUser = await User.findOne({ mobile: '9876543210' });
  if (!demoUser) {
    const passwordHash = await bcrypt.hash('Farmer@123', 12);
    demoUser = await User.create({
      name: 'Ramesh Patil',
      mobile: '9876543210',
      email: 'ramesh.patil@krishimitra.demo',
      passwordHash,
      preferredLanguage: 'en',
      onboardingCompleted: true,
    });

    await FarmerProfile.create({
      userId: demoUser._id,
      farmerName: 'Ramesh Patil',
      mobile: '9876543210',
      preferredLanguage: 'en',
      state: 'Maharashtra',
      district: 'Pune',
      village: 'Baramati',
      coordinates: { lat: 18.5204, lng: 73.8567 },
      totalLandArea: 4.5,
      landAreaUnit: 'acre',
      soilType: 'Black Cotton (Regur)',
      irrigationAvailability: 'Partial',
      waterSource: 'Drip/Sprinkler',
      currentCrops: ['Onion', 'Wheat'],
      farmingSeason: 'Rabi',
      favoriteCommodities: ['Onion', 'Tomato', 'Soybean'],
      favoriteMarkets: ['Pune APMC (Gultekdi)', 'Lasalgaon APMC (Nashik)'],
    });

    const farm = await Farm.create({
      userId: demoUser._id,
      name: 'Baramati East Plot',
      state: 'Maharashtra',
      district: 'Pune',
      village: 'Baramati',
      coordinates: { lat: 18.5204, lng: 73.8567 },
      area: 4.5,
      areaUnit: 'acre',
      soilType: 'Black Cotton (Regur)',
      irrigationAvailability: 'Partial',
      waterSource: 'Drip/Sprinkler',
      currentCrops: ['Onion', 'Wheat'],
      farmingSeason: 'Rabi',
      isPrimary: true,
    });

    const now = Date.now();
    await FarmingActivity.insertMany([
      {
        userId: demoUser._id,
        farmId: farm._id,
        cropName: 'Onion',
        activityType: 'Irrigation',
        title: 'Drip irrigation cycle (morning)',
        scheduledDate: new Date(now + 1 * 86400000),
        status: 'pending',
        notes: 'Check weather forecast first — delay if >15mm rain predicted.',
      },
      {
        userId: demoUser._id,
        farmId: farm._id,
        cropName: 'Onion',
        activityType: 'Fertilizer',
        title: 'Top dressing split dose (Potash)',
        scheduledDate: new Date(now + 4 * 86400000),
        status: 'pending',
        notes: 'Based on soil test report.',
      },
      {
        userId: demoUser._id,
        farmId: farm._id,
        cropName: 'Wheat',
        activityType: 'Harvesting',
        title: 'Check grain moisture before harvesting',
        scheduledDate: new Date(now + 10 * 86400000),
        status: 'pending',
      },
    ]);

    await FarmingExpense.insertMany([
      { userId: demoUser._id, farmId: farm._id, cropName: 'Onion', season: 'Rabi', entryType: 'expense', category: 'Seeds', amountInr: 14500, areaAcres: 2.5, notes: 'N-53 / Bhima Shakti seedlings' },
      { userId: demoUser._id, farmId: farm._id, cropName: 'Onion', season: 'Rabi', entryType: 'expense', category: 'Fertilizers', amountInr: 11200, areaAcres: 2.5, notes: 'Basal DAP + Vermicompost' },
      { userId: demoUser._id, farmId: farm._id, cropName: 'Onion', season: 'Rabi', entryType: 'expense', category: 'Labour', amountInr: 16800, areaAcres: 2.5, notes: 'Transplanting & weeding' },
      { userId: demoUser._id, farmId: farm._id, cropName: 'Onion', season: 'Rabi', entryType: 'revenue', category: 'Crop Sale', amountInr: 168000, areaAcres: 2.5, notes: 'First lot sold at APMC' },
    ]);

    await Notification.create({
      userId: demoUser._id,
      type: 'PRICE_ALERT',
      title: 'Price Alert Set: Onion ≥ ₹2,400/q',
      message: 'Lasalgaon APMC is currently quoting ₹2,450/quintal (above your ₹2,400 target).',
      meta: {
        commodity: 'Onion',
        mandiName: 'Lasalgaon APMC (Nashik)',
        targetPrice: 2400,
        currentPrice: 2450,
        active: true,
      },
    });
  }

  const postCount = await CommunityPost.countDocuments();
  if (postCount === 0 && demoUser) {
    await CommunityPost.insertMany([
      {
        userId: demoUser._id,
        authorName: 'Ramesh Patil',
        state: 'Maharashtra',
        district: 'Pune',
        category: 'Market Prices',
        cropTag: 'Onion',
        title: 'Comparing Pune vs Lasalgaon onion net profit after transport',
        content:
          'Checked KrishiMitra Profit Optimizer for 100 quintals. Even though Nagpur price looked highest, Lasalgaon gave better net profit per quintal with lower transit spoilage and diesel cost!',
        comments: [
          {
            userId: demoUser._id,
            authorName: 'Suresh Deshmukh (Nashik)',
            content: 'Agreed! Morning auction arrivals at Lasalgaon were steady today.',
          },
        ],
      },
      {
        userId: demoUser._id,
        authorName: 'Gurpreet Singh',
        state: 'Punjab',
        district: 'Ludhiana',
        category: 'Soil & Fertilizer',
        cropTag: 'Wheat',
        title: 'Soil Health Card helped cut excess Urea by 25%',
        content:
          'After entering our Soil Health Card numbers, our soil had medium Nitrogen already. Split application saved money and reduced lodging.',
      },
    ]);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seedDatabase.js')) {
  connectDatabase()
    .then(() => ensureSeedData())
    .then(() => {
      console.log('[Seed] KrishiMitra database seeded successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
