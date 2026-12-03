import mongoose from 'mongoose';

const weatherReportSchema = new mongoose.Schema(
  {
    locationKey: { type: String, required: true, index: true },
    state: String,
    district: String,
    coordinates: { lat: Number, lng: Number },
    provider: { type: String, enum: ['IMD_LIVE', 'OPEN_METEO_LIVE', 'DEMO_OFFLINE_CACHE'], required: true },
    current: {
      temperatureC: Number,
      maxTempC: Number,
      minTempC: Number,
      humidity: Number,
      windSpeedKmh: Number,
      windDirection: String,
      rainfallMm: Number,
      condition: String,
    },
    forecast5Day: [
      {
        date: String,
        minTempC: Number,
        maxTempC: Number,
        rainfallMm: Number,
        humidity: Number,
        windSpeedKmh: Number,
        condition: String,
      },
    ],
    officialWarnings: [
      {
        title: String,
        severity: String,
        source: String,
        description: String,
      },
    ],
    agroAdvisories: [
      {
        category: String,
        advice: String,
        reason: String,
        sourceType: { type: String, default: 'AI_AGROMET_SUGGESTION' },
      },
    ],
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const WeatherReport = mongoose.model('WeatherReport', weatherReportSchema);
