import { SoilReport } from '../models/index.js';

/**
 * Validated Soil & Fertilizer Intelligence Engine based on ICAR / Soil Health Card
 * threshold norms (Low / Medium / High) for Indian agricultural soils.
 * Never invents missing soil test values or unsafe chemical pesticide dosages.
 */
const CROP_STAGE_NUTRIENT_GUIDANCE = {
  'Basal / Pre-Sowing': {
    nShare: 0.4,
    pShare: 1.0,
    kShare: 0.75,
    timing: 'Incorporate into soil at final land preparation / sowing.',
  },
  Vegetative: {
    nShare: 0.35,
    pShare: 0,
    kShare: 0,
    timing: 'Top-dress when soil has adequate moisture (after light irrigation or rain).',
  },
  'Flowering / Fruiting': {
    nShare: 0.25,
    pShare: 0,
    kShare: 0.25,
    timing: 'Apply split dose at flower initiation; avoid excess Nitrogen during fruiting.',
  },
  Maturity: {
    nShare: 0,
    pShare: 0,
    kShare: 0,
    timing: 'Avoid basal/top-dress NPK fertilizers near maturity; focus on moisture management.',
  },
};

export async function analyzeSoilAndRecommend(userId, input) {
  const {
    farmId,
    source = 'manual',
    soilHealthCardNumber,
    cardFileName,
    crop = 'Wheat',
    growthStage = 'Basal / Pre-Sowing',
    measurements,
  } = input;

  const ph = Number(measurements.ph);
  const n = Number(measurements.nitrogen);
  const p = Number(measurements.phosphorus);
  const k = Number(measurements.potassium);
  const oc = measurements.organicCarbon !== undefined && measurements.organicCarbon !== '' ? Number(measurements.organicCarbon) : null;
  const zn = measurements.zinc !== undefined && measurements.zinc !== '' ? Number(measurements.zinc) : null;
  const boron = measurements.boron !== undefined && measurements.boron !== '' ? Number(measurements.boron) : null;

  const deficiencies = [];
  const fertilizerRecommendations = [];
  const organicManure = [];
  const compostAndBiofertilizers = [];
  const soilImprovement = [];

  // ICAR Soil Health Card Rating Thresholds:
  // Available N: Low < 280 kg/ha, Medium 280-560, High > 560
  // Available P: Low < 10 kg/ha, Medium 10-25, High > 25
  // Available K: Low < 108 kg/ha, Medium 108-280, High > 280
  // pH: Acidic < 6.5, Neutral 6.5-7.5, Alkaline > 7.5
  const stageInfo = CROP_STAGE_NUTRIENT_GUIDANCE[growthStage] || CROP_STAGE_NUTRIENT_GUIDANCE['Basal / Pre-Sowing'];

  if (n < 280) {
    deficiencies.push({
      nutrient: 'Nitrogen (N)',
      status: 'Low',
      measuredValue: `${n} kg/ha`,
      optimalRange: '280 – 560 kg/ha',
    });
    fertilizerRecommendations.push({
      nutrient: 'Nitrogen (N)',
      fertilizerOptions: ['Neem-Coated Urea (46% N)', 'Ammonium Sulphate (20.6% N, 24% S)'],
      dosageGuidance:
        stageInfo.nShare > 0
          ? `Apply ${Math.round(stageInfo.nShare * 100)}% of your state KVK recommended N dose for ${crop} (approx. 20–30 kg Urea/acre split dose, adjusted to local soil card).`
          : `Nitrogen application is not recommended at ${growthStage} stage for ${crop}.`,
      applicationTiming: stageInfo.timing,
      approximateCostInr: stageInfo.nShare > 0 ? 380 : 0,
      environmentalNote: 'Use Neem-Coated Urea in split doses to reduce nitrate leaching and nitrous oxide loss.',
    });
  } else if (n <= 560) {
    deficiencies.push({
      nutrient: 'Nitrogen (N)',
      status: 'Medium (Adequate)',
      measuredValue: `${n} kg/ha`,
      optimalRange: '280 – 560 kg/ha',
    });
  }

  if (p < 10) {
    deficiencies.push({
      nutrient: 'Phosphorus (P)',
      status: 'Low',
      measuredValue: `${p} kg/ha`,
      optimalRange: '10 – 25 kg/ha',
    });
    fertilizerRecommendations.push({
      nutrient: 'Phosphorus (P)',
      fertilizerOptions: ['DAP (18-46-0)', 'Single Super Phosphate (SSP 16% P₂O₅ + 11% S)'],
      dosageGuidance:
        stageInfo.pShare > 0
          ? `Apply basal Phosphorus near root zone (approx. 25–35 kg DAP/acre or equivalent SSP, per state agriculture package of practices for ${crop}).`
          : `Phosphorus is best applied at sowing; for standing crop at ${growthStage}, avoid broadcasting granular DAP.`,
      applicationTiming: 'Basal placement 4–5 cm below seed row at sowing.',
      approximateCostInr: stageInfo.pShare > 0 ? 950 : 0,
      environmentalNote: 'Band placement prevents phosphorus runoff into nearby water bodies and improves root uptake.',
    });
  } else if (p <= 25) {
    deficiencies.push({
      nutrient: 'Phosphorus (P)',
      status: 'Medium (Adequate)',
      measuredValue: `${p} kg/ha`,
      optimalRange: '10 – 25 kg/ha',
    });
  }

  if (k < 108) {
    deficiencies.push({
      nutrient: 'Potassium (K)',
      status: 'Low',
      measuredValue: `${k} kg/ha`,
      optimalRange: '108 – 280 kg/ha',
    });
    fertilizerRecommendations.push({
      nutrient: 'Potassium (K)',
      fertilizerOptions: ['Muriate of Potash (MOP 60% K₂O)', 'Sulphate of Potash (SOP, chloride-free for fruits/vegetables)'],
      dosageGuidance: `Apply standard KVK-recommended Potash dose for ${crop} (approx. 15–25 kg MOP/acre; prefer SOP for Grapes/Potato/Tomato).`,
      applicationTiming: stageInfo.timing,
      approximateCostInr: 680,
      environmentalNote: 'Balanced Potassium improves drought tolerance and disease resistance without harming soil microflora.',
    });
  }

  if (zn !== null && zn < 0.6) {
    deficiencies.push({
      nutrient: 'Zinc (Zn)',
      status: 'Deficient',
      measuredValue: `${zn} ppm`,
      optimalRange: '≥ 0.6 ppm',
    });
    fertilizerRecommendations.push({
      nutrient: 'Zinc (Zn)',
      fertilizerOptions: ['Zinc Sulphate Heptahydrate (21% Zn)', 'Chelated Zinc (Zn-EDTA)'],
      dosageGuidance: 'Consult local KVK for soil application (~10 kg Zinc Sulphate/acre once in 2–3 years) — do not mix directly with DAP.',
      applicationTiming: 'Basal soil application separately from phosphatic fertilizers.',
      approximateCostInr: 450,
      environmentalNote: 'Avoid over-application of micronutrients to prevent heavy metal buildup.',
    });
  }

  if (boron !== null && boron < 0.5) {
    deficiencies.push({
      nutrient: 'Boron (B)',
      status: 'Deficient',
      measuredValue: `${boron} ppm`,
      optimalRange: '≥ 0.5 ppm',
    });
    fertilizerRecommendations.push({
      nutrient: 'Boron (B)',
      fertilizerOptions: ['Borax / Disodium Octaborate Tetrahydrate'],
      dosageGuidance: 'Use only verified micro-doses per soil card; Boron has a narrow safety margin between deficiency and toxicity.',
      applicationTiming: 'Pre-flowering stage based on agronomist guidance.',
      approximateCostInr: 320,
      environmentalNote: 'Excess Boron can cause leaf-tip burn in sensitive crops.',
    });
  }

  // pH management
  if (ph < 6.0) {
    deficiencies.push({
      nutrient: 'Soil Reaction (pH)',
      status: 'Acidic',
      measuredValue: `${ph}`,
      optimalRange: '6.5 – 7.5',
    });
    soilImprovement.push(
      `Soil is acidic (pH ${ph}). Apply agricultural lime (calcium carbonate) as per Soil Health Card lime-requirement test before sowing.`
    );
  } else if (ph > 8.0) {
    deficiencies.push({
      nutrient: 'Soil Reaction (pH)',
      status: 'Alkaline / Sodic Tendency',
      measuredValue: `${ph}`,
      optimalRange: '6.5 – 7.5',
    });
    soilImprovement.push(
      `Soil is alkaline (pH ${ph}). Incorporate gypsum based on soil gypsum-requirement test along with green manuring and farmyard manure.`
    );
  } else {
    soilImprovement.push(`Soil pH (${ph}) is favorable for nutrient availability in ${crop}.`);
  }

  if (oc !== null && oc < 0.5) {
    deficiencies.push({
      nutrient: 'Organic Carbon',
      status: 'Low',
      measuredValue: `${oc}%`,
      optimalRange: '0.50% – 0.75%',
    });
    organicManure.push('Apply 4–5 tonnes/acre well-decomposed Farmyard Manure (FYM) or Vermicompost before sowing.');
  } else {
    organicManure.push('Apply 2–3 tonnes/acre well-rotted FYM or compost annually to sustain soil structure and microbial life.');
  }

  organicManure.push('Practice green manuring (Dhaincha / Sunhemp) between main crop cycles where water permits.');
  compostAndBiofertilizers.push(
    'Seed treatment with crop-specific biofertilizers: Rhizobium (for pulses/soybean) or Azotobacter/Azospirillum (for cereals/vegetables).',
    'Apply Phosphate Solubilizing Bacteria (PSB) and Trichoderma enriched compost to boost phosphorus uptake and root health.'
  );

  const irrigationScheduling =
    growthStage === 'Flowering / Fruiting'
      ? `Critical moisture stage for ${crop}: maintain light, frequent irrigation (drip preferred) and avoid moisture stress during flowering.`
      : `Irrigate ${crop} based on soil moisture at 15 cm depth; avoid waterlogging especially in heavy black or clay soils.`;

  const analysis = {
    deficiencies,
    fertilizerRecommendations,
    organicManure,
    compostAndBiofertilizers,
    soilImprovement,
    irrigationScheduling,
    safetyDisclaimer:
      'Recommendations follow ICAR Soil Health Card deficiency norms. Exact chemical quantities per acre depend on your crop variety, irrigation type, and state agriculture university package of practices. Verify with your local Krishi Vigyan Kendra (KVK) before bulk application.',
  };

  const saved = await SoilReport.create({
    userId,
    farmId: farmId || undefined,
    source,
    soilHealthCardNumber,
    cardFileName,
    crop,
    growthStage,
    measurements: {
      ph,
      nitrogen: n,
      phosphorus: p,
      potassium: k,
      ...(oc !== null && { organicCarbon: oc }),
      ...(zn !== null && { zinc: zn }),
      ...(boron !== null && { boron: boron }),
    },
    analysis,
  });

  return saved;
}
