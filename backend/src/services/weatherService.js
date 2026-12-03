import axios from 'axios';
import { env } from '../config/env.js';
import { WeatherReport } from '../models/index.js';
import { apiCache } from '../utils/cache.js';
import { resolveCoordinates } from '../utils/geo.js';

function windDegToCompass(deg) {
  if (deg === undefined || deg === null) return 'W';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function wmoCodeToCondition(code) {
  if (code === 0) return 'Clear Sky';
  if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
  if ([45, 48].includes(code)) return 'Fog / Mist';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Rain / Showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Moderate Weather';
}

function buildAgroAdvisories(current, forecast5Day) {
  const advisories = [];
  const totalRainNext3Days = forecast5Day
    .slice(0, 3)
    .reduce((sum, d) => sum + (Number(d.rainfallMm) || 0), 0);

  if (current.windSpeedKmh > 18 || totalRainNext3Days > 10) {
    advisories.push({
      category: 'Spraying',
      advice: 'Avoid foliar pesticide or micronutrient spraying today.',
      reason:
        current.windSpeedKmh > 18
          ? `Wind speed is ${current.windSpeedKmh} km/h, causing spray drift.`
          : `Rain (${totalRainNext3Days.toFixed(1)} mm) is forecast in the next 72 hours, which can wash off sprays.`,
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  } else {
    advisories.push({
      category: 'Spraying',
      advice: 'Suitable calm window for early-morning or late-evening spraying.',
      reason: `Low wind (${current.windSpeedKmh} km/h) and dry short-term outlook.`,
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  }

  if (totalRainNext3Days >= 15) {
    advisories.push({
      category: 'Irrigation',
      advice: 'Delay scheduled irrigation and inspect field drainage channels.',
      reason: `Expected rainfall of ~${totalRainNext3Days.toFixed(1)} mm over the next 3 days can meet crop moisture needs.`,
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  } else if (current.maxTempC >= 37) {
    advisories.push({
      category: 'Heat & Irrigation',
      advice: 'Irrigate during cooler evening/early-morning hours to reduce heat stress.',
      reason: `High daytime temperature (${current.maxTempC}°C) increases evapotranspiration.`,
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  } else {
    advisories.push({
      category: 'Irrigation',
      advice: 'Maintain regular soil-moisture-based irrigation schedule.',
      reason: 'Moderate temperatures and minimal immediate rainfall.',
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  }

  const heavyRainDay = forecast5Day.find((d) => (d.rainfallMm || 0) >= 25);
  if (heavyRainDay) {
    advisories.push({
      category: 'Harvesting & Storage',
      advice: `Complete mature crop harvesting before ${heavyRainDay.date} or arrange waterproof tarpaulins.`,
      reason: `Substantial rainfall (~${heavyRainDay.rainfallMm} mm) is forecast around ${heavyRainDay.date}.`,
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  } else {
    advisories.push({
      category: 'Harvesting',
      advice: 'Dry conditions favor harvesting, sun-drying, and mandi transport.',
      reason: 'No heavy rainfall spike detected in the 5-day window.',
      sourceType: 'AI_AGROMET_SUGGESTION',
    });
  }

  return advisories;
}

function buildOfficialWarnings(current, forecast5Day, providerLabel) {
  const warnings = [];
  if (current.maxTempC >= 41) {
    warnings.push({
      title: 'Heatwave Alert Threshold Reached',
      severity: 'High',
      source: providerLabel,
      description: `Maximum temperature reaching ${current.maxTempC}°C. Protect field workers and heat-sensitive vegetables.`,
    });
  }
  const heavyDay = forecast5Day.find((d) => (d.rainfallMm || 0) >= 50);
  if (heavyDay) {
    warnings.push({
      title: 'Heavy Rainfall Warning',
      severity: 'High',
      source: providerLabel,
      description: `Forecast rainfall exceeds 50 mm (${heavyDay.rainfallMm} mm) on ${heavyDay.date}. Keep harvested grain covered.`,
    });
  }
  if (current.windSpeedKmh >= 35) {
    warnings.push({
      title: 'Strong Surface Winds Warning',
      severity: 'Moderate',
      source: providerLabel,
      description: `Winds around ${current.windSpeedKmh} km/h may lodge tall crops like sugarcane, maize, or banana.`,
    });
  }
  return warnings;
}

export async function getWeatherForecast({ state = 'Maharashtra', district = 'Pune', lat, lng }) {
  const coords = resolveCoordinates(state, district, lat ? Number(lat) : undefined, lng ? Number(lng) : undefined);
  const locationKey = `${coords.lat.toFixed(2)},${coords.lng.toFixed(2)}`;
  const cached = apiCache.get(`weather:${locationKey}`);
  if (cached) return cached;

  // 1. Prioritize IMD API if IMD_API_KEY is configured
  if (env.imdApiKey) {
    try {
      const imdResp = await axios.get(`${env.imdApiBaseUrl}/weather`, {
        params: { lat: coords.lat, lon: coords.lng, apikey: env.imdApiKey },
        timeout: 5000,
      });
      if (imdResp.data && imdResp.data.current) {
        const result = {
          locationKey,
          state,
          district,
          coordinates: { lat: coords.lat, lng: coords.lng },
          provider: 'IMD_LIVE',
          providerNote: 'Official India Meteorological Department (IMD) data feed.',
          current: imdResp.data.current,
          forecast5Day: imdResp.data.forecast5Day || [],
          officialWarnings: imdResp.data.warnings || [],
          agroAdvisories: buildAgroAdvisories(imdResp.data.current, imdResp.data.forecast5Day || []),
          fetchedAt: new Date().toISOString(),
        };
        apiCache.set(`weather:${locationKey}`, result, 1800);
        return result;
      }
    } catch {
      // Fall through to Open-Meteo real live weather API
    }
  }

  // 2. Real Live Weather via Open-Meteo (no API key required)
  try {
    const url = 'https://api.open-meteo.com/v1/forecast';
    const resp = await axios.get(url, {
      params: {
        latitude: coords.lat,
        longitude: coords.lng,
        current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,relative_humidity_2m_mean',
        timezone: 'Asia/Kolkata',
        forecast_days: 7,
      },
      timeout: 7000,
    });

    const d = resp.data;
    const forecastDays = (d.daily?.time || []).map((date, idx) => ({
      date,
      minTempC: Math.round(d.daily.temperature_2m_min[idx] ?? 20),
      maxTempC: Math.round(d.daily.temperature_2m_max[idx] ?? 32),
      rainfallMm: Number((d.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
      humidity: Math.round(d.daily.relative_humidity_2m_mean?.[idx] ?? d.current?.relative_humidity_2m ?? 60),
      windSpeedKmh: Math.round(d.daily.wind_speed_10m_max[idx] ?? 10),
      condition: wmoCodeToCondition(d.daily.weather_code[idx]),
    }));

    const current = {
      temperatureC: Math.round(d.current?.temperature_2m ?? forecastDays[0]?.maxTempC ?? 28),
      maxTempC: forecastDays[0]?.maxTempC ?? 32,
      minTempC: forecastDays[0]?.minTempC ?? 20,
      humidity: Math.round(d.current?.relative_humidity_2m ?? 58),
      windSpeedKmh: Math.round(d.current?.wind_speed_10m ?? 11),
      windDirection: windDegToCompass(d.current?.wind_direction_10m),
      rainfallMm: Number((d.current?.precipitation ?? 0).toFixed(1)),
      condition: wmoCodeToCondition(d.current?.weather_code ?? 1),
    };

    const forecast5Day = forecastDays.slice(0, 5);
    const officialWarnings = buildOfficialWarnings(current, forecast5Day, 'Meteorological Threshold Alert (Open-Meteo Live)');
    const agroAdvisories = buildAgroAdvisories(current, forecast5Day);

    const result = {
      locationKey,
      state,
      district,
      coordinates: { lat: coords.lat, lng: coords.lng },
      provider: 'OPEN_METEO_LIVE',
      providerNote: env.imdApiKey
        ? 'IMD live feed unavailable; showing live Open-Meteo meteorological data.'
        : 'Live meteorological forecast via Open-Meteo. Configure IMD_API_KEY in backend/.env to prioritize direct IMD official feeds.',
      current,
      forecast5Day,
      extendedOutlook: forecastDays,
      officialWarnings,
      agroAdvisories,
      fetchedAt: new Date().toISOString(),
    };

    await WeatherReport.create({
      locationKey,
      state,
      district,
      coordinates: { lat: coords.lat, lng: coords.lng },
      provider: 'OPEN_METEO_LIVE',
      current,
      forecast5Day,
      officialWarnings,
      agroAdvisories,
    }).catch(() => {});

    apiCache.set(`weather:${locationKey}`, result, 1800);
    return result;
  } catch {
    // 3. Offline Cached/Demo Fallback
    const today = new Date();
    const forecast5Day = Array.from({ length: 5 }, (_, i) => {
      const dt = new Date(today.getTime() + i * 86400000);
      return {
        date: dt.toISOString().slice(0, 10),
        minTempC: 20 + (i % 2),
        maxTempC: 31 + (i % 3),
        rainfallMm: i === 2 ? 4.5 : 0,
        humidity: 55 + i * 3,
        windSpeedKmh: 10 + i,
        condition: i === 2 ? 'Light Showers' : 'Partly Cloudy',
      };
    });
    const current = {
      temperatureC: 29,
      maxTempC: 32,
      minTempC: 20,
      humidity: 56,
      windSpeedKmh: 11,
      windDirection: 'W',
      rainfallMm: 0,
      condition: 'Partly Cloudy',
    };

    return {
      locationKey,
      state,
      district,
      coordinates: { lat: coords.lat, lng: coords.lng },
      provider: 'DEMO_OFFLINE_CACHE',
      providerNote: 'Live weather providers unreachable (offline environment). Showing cached reference weather.',
      current,
      forecast5Day,
      extendedOutlook: forecast5Day,
      officialWarnings: [],
      agroAdvisories: buildAgroAdvisories(current, forecast5Day),
      fetchedAt: new Date().toISOString(),
    };
  }
}
