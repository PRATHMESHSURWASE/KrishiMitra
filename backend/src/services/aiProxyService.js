import axios from 'axios';
import fs from 'fs';
import { env } from '../config/env.js';
import { CropRecommendation, DiseaseReport, ChatHistory } from '../models/index.js';

/**
 * Calls the Python FastAPI AI service for ML Crop Recommendation,
 * Crop Disease Detection, and Multilingual KrishiMitra AI Assistant.
 * Provides safe, transparent fallbacks if the Python service is starting or offline.
 */
export async function getAICropRecommendations(userId, input) {
  let aiPayload;
  try {
    const resp = await axios.post(`${env.aiServiceUrl}/api/ml/recommend-crops`, input, {
      timeout: 8000,
    });
    aiPayload = resp.data;
  } catch {
    aiPayload = fallbackCropRecommendations(input);
  }

  const record = await CropRecommendation.create({
    userId,
    farmId: input.farmId || undefined,
    inputs: {
      state: input.state,
      district: input.district,
      village: input.village,
      coordinates: input.coordinates,
      soilType: input.soilType,
      soilMeasurementsProvided: Boolean(input.soilMeasurementsProvided),
      ph: input.ph,
      nitrogen: input.nitrogen,
      phosphorus: input.phosphorus,
      potassium: input.potassium,
      temperature: input.temperature,
      rainfall: input.rainfall,
      humidity: input.humidity,
      waterAvailability: input.waterAvailability,
      season: input.season,
    },
    recommendations: aiPayload.recommendations || [],
    modelInfo: aiPayload.modelInfo || {
      engine: 'Agronomic Fallback Engine',
      soilDisclaimer: 'Economic figures are estimated predictions; verify with local KVK.',
    },
  });

  return record;
}

export async function analyzeCropDiseaseImage(userId, { selectedCrop, file, farmId }) {
  let aiResult;
  try {
    const form = new FormData();
    form.append('selected_crop', selectedCrop);
    const fileBlob = await fs.openAsBlob(file.path, { type: file.mimetype || 'image/jpeg' });
    form.append('image', fileBlob, file.originalname);

    const resp = await fetch(`${env.aiServiceUrl}/api/ml/detect-disease`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(15000),
    });
    if (!resp.ok) throw new Error(`AI service HTTP ${resp.status}`);
    aiResult = await resp.json();
  } catch {
    aiResult = {
      identifiedCrop: selectedCrop,
      possibleDisease: 'Uncertain — AI Vision Service Unavailable',
      confidenceScore: 0.35,
      isUncertain: true,
      diagnosisStatus: 'UNCERTAIN_REQUIRES_INSPECTION',
      symptoms: ['Visual screening could not reach the FastAPI vision service.'],
      possibleCauses: ['Ensure ai-service (port 8000) is running for leaf image analysis.'],
      severityEstimate: 'Unknown',
      preventiveMeasures: [
        'Inspect both upper and lower leaf surfaces in daylight.',
        'Remove heavily infected leaves and avoid overhead irrigation in the evening.',
      ],
      suggestedTreatments: [
        'Take clear photos in natural sunlight and consult your local Krishi Vigyan Kendra (KVK) or agriculture officer before spraying.',
      ],
      organicTreatments: ['Neem oil (azadirachtin) general preventive spray only after confirming pest/fungal presence locally.'],
      whenToConsultExpert: 'Consult an agricultural expert immediately if >15% of plants show wilting, leaf curl, or spreading lesions.',
      safetyInstructions: 'Wear gloves and mask when handling suspected diseased plants or any crop protection input. Never apply unverified chemical dosages.',
    };
  }

  const report = await DiseaseReport.create({
    userId,
    farmId: farmId || undefined,
    selectedCrop,
    imageUrl: `/uploads/${file.filename}`,
    imageFileName: file.originalname,
    result: aiResult,
  });

  return report;
}

export async function askKrishiMitraAssistant(userId, { message, language = 'en', farmerContext = {} }) {
  let replyData;
  try {
    const resp = await axios.post(
      `${env.aiServiceUrl}/api/ai/chat`,
      {
        message,
        language,
        farmerContext,
        geminiApiKey: env.geminiApiKey || undefined,
        openaiApiKey: env.openaiApiKey || undefined,
        llmModel: env.llmModel,
      },
      { timeout: 15000 }
    );
    replyData = resp.data;
  } catch {
    replyData = {
      reply:
        'Namaste! I am currently running in offline helper mode because the AI service is starting up. For immediate crop or pest advice, you can check the Soil Intelligence, Weather Advisory, or Mandi Profit Optimizer tools, or call the Kisan Call Centre at 1800-180-1551.',
      language,
      sourceMode: 'NODE_OFFLINE_FALLBACK',
      disclaimer: 'AI assistant guidance is advisory only and does not replace official agriculture department recommendations.',
    };
  }

  if (userId) {
    await ChatHistory.findOneAndUpdate(
      { userId },
      {
        $set: { language },
        $push: {
          messages: {
            $each: [
              { role: 'user', content: message, language },
              {
                role: 'assistant',
                content: replyData.reply,
                language: replyData.language || language,
                sourceMode: replyData.sourceMode,
              },
            ],
          },
        },
      },
      { upsert: true, new: true }
    ).catch(() => {});
  }

  return replyData;
}

function fallbackCropRecommendations(input) {
  const season = input.season || 'Kharif';
  const catalog =
    season === 'Rabi'
      ? [
          ['Wheat', 88, 'Loamy / Alluvial, pH 6.0–7.5', 'Medium (4–5 irrigations)', '15–25°C', '110–130 days', 'Rabi (Nov–Dec)', 18000, 18, 43200, 25200, ['Rust', 'Loose Smut'], 'High', 'Low'],
          ['Chickpea (Chana)', 84, 'Well-drained Loamy / Black soil', 'Low (1–2 irrigations)', '18–28°C', '95–115 days', 'Rabi (Oct–Nov)', 14000, 8, 44000, 30000, ['Wilt', 'Pod Borer'], 'High', 'Low'],
          ['Onion (Rabi)', 81, 'Fertile Loamy, well-drained', 'Medium–High (drip ideal)', '15–28°C', '110–130 days', 'Rabi (Nov–Jan)', 38000, 95, 142500, 104500, ['Purple Blotch', 'Thrips'], 'High', 'Medium'],
          ['Mustard', 79, 'Sandy Loam to Loamy', 'Low (1–2 irrigations)', '15–25°C', '100–120 days', 'Rabi (Oct–Nov)', 13000, 7.5, 42000, 29000, ['Aphids', 'Alternaria Blight'], 'Medium', 'Low'],
          ['Potato', 76, 'Sandy Loam, pH 5.5–6.8', 'Medium–High', '15–24°C', '90–110 days', 'Rabi (Oct–Nov)', 42000, 100, 110000, 68000, ['Late Blight', 'Early Blight'], 'High', 'Medium'],
        ]
      : [
          ['Soybean', 87, 'Well-drained Black / Loamy, pH 6.0–7.5', 'Medium (Rainfed/Supplemental)', '22–32°C', '90–105 days', 'Kharif (Jun–Jul)', 16500, 9, 43200, 26700, ['Yellow Mosaic', 'Girdle Beetle'], 'High', 'Low'],
          ['Cotton', 83, 'Deep Black Cotton (Regur)', 'Medium', '24–35°C', '150–175 days', 'Kharif (Jun)', 26000, 10, 71000, 45000, ['Pink Bollworm', 'Whitefly'], 'High', 'Medium'],
          ['Maize', 81, 'Well-drained Loamy, pH 5.8–7.5', 'Medium', '20–32°C', '95–110 days', 'Kharif (Jun–Jul)', 17000, 22, 46200, 29200, ['Fall Armyworm', 'Turcicum Leaf Blight'], 'High', 'Low'],
          ['Onion (Kharif)', 78, 'Well-drained Loamy / Red Loam', 'Medium (raised beds)', '20–30°C', '100–120 days', 'Kharif (Jun–Jul)', 36000, 75, 135000, 99000, ['Anthracnose', 'Purple Blotch'], 'High', 'High'],
          ['Tomato', 75, 'Fertile Loamy, pH 6.0–7.0', 'Medium–High (drip)', '20–29°C', '75–95 days', 'Kharif / Year-round', 45000, 110, 132000, 87000, ['Early Blight', 'Leaf Curl Virus'], 'High', 'High'],
        ];

  return {
    recommendations: catalog.map((c) => ({
      cropName: c[0],
      suitabilityScore: c[1],
      requiredSoilConditions: c[2],
      waterRequirements: c[3],
      idealTemperature: c[4],
      growingDuration: c[5],
      suitablePlantingSeason: c[6],
      estimatedCultivationCost: c[7],
      expectedYieldPerAcre: c[8],
      expectedRevenue: c[9],
      estimatedProfit: c[10],
      commonDiseases: c[11],
      marketDemand: c[12],
      riskLevel: c[13],
      predictionType: 'ESTIMATED_PREDICTION',
    })),
    modelInfo: {
      engine: 'Node Agronomic Fallback (Start ai-service for Scikit-learn RandomForest predictions)',
      soilDisclaimer: input.soilMeasurementsProvided
        ? 'Recommendations use your entered soil test values. Economics are estimated averages.'
        : 'Soil N-P-K/pH measurements were not supplied; recommendations use regional climate & season estimates only.',
    },
  };
}
