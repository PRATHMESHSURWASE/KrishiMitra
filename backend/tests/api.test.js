import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { ensureSeedData } from '../src/seeds/seedDatabase.js';
import { createApp } from '../src/server.js';

let server;
let baseUrl;
let authToken;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('KrishiMitra Full-Stack Backend API Suite', () => {
  before(async () => {
    await connectDatabase();
    await ensureSeedData();
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}/api`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
  });

  it('GET /api/health returns healthy DB and integration status', async () => {
    const { status, body } = await req('/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.db.connected, true);
  });

  it('Registers a new farmer, logs in, and rejects unauthenticated protected calls', async () => {
    const unauth = await req('/profile');
    assert.equal(unauth.status, 401);

    const reg = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Farmer',
        mobile: '9123456789',
        password: 'Password123',
        preferredLanguage: 'hi',
      }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.data.token);
    authToken = reg.body.data.token;

    const login = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobile: '9123456789', password: 'Password123' }),
    });
    assert.equal(login.status, 200);
    assert.equal(login.body.data.user.mobile, '9123456789');
  });

  it('Completes farmer onboarding and multi-farm creation', async () => {
    const onboarding = await req('/profile', {
      method: 'PUT',
      body: JSON.stringify({
        state: 'Maharashtra',
        district: 'Pune',
        village: 'Junnar',
        totalLandArea: 3.5,
        soilType: 'Black Cotton (Regur)',
        irrigationAvailability: 'Partial',
        currentCrops: ['Onion', 'Tomato'],
        markOnboardingComplete: true,
      }),
    });
    assert.equal(onboarding.status, 200);
    assert.equal(onboarding.body.data.farms.length, 1);

    const addFarm = await req('/profile/farms', {
      method: 'POST',
      body: JSON.stringify({
        name: 'North Plot',
        state: 'Maharashtra',
        district: 'Pune',
        area: 2,
      }),
    });
    assert.equal(addFarm.status, 201);
  });

  it('Computes AI Mandi & Profit Optimization with 3 distinct recommendations', async () => {
    const opt = await req('/profit-optimizer/calculate', {
      method: 'POST',
      body: JSON.stringify({
        originLabel: 'Pune, Maharashtra',
        originLat: 18.5204,
        originLng: 73.8567,
        commodity: 'Onion',
        quantityQuintals: 100,
        vehicleType: 'Light Truck (407/Eicher)',
      }),
    });
    assert.equal(opt.status, 200);
    assert.ok(opt.body.data.comparisons.length >= 5);
    assert.ok(opt.body.data.topRecommendations.highestNetProfit);
    assert.ok(opt.body.data.topRecommendations.lowestTransportCost);
    assert.ok(opt.body.data.topRecommendations.bestRiskAdjusted);
  });

  it('Analyzes Soil Health Card NPK values and returns safe recommendations', async () => {
    const soil = await req('/soil/analyze', {
      method: 'POST',
      body: JSON.stringify({
        crop: 'Onion',
        growthStage: 'Basal / Pre-Sowing',
        measurements: { ph: 6.8, nitrogen: 200, phosphorus: 8, potassium: 130 },
      }),
    });
    assert.equal(soil.status, 201);
    assert.ok(soil.body.data.analysis.deficiencies.length >= 2);
    assert.ok(soil.body.data.analysis.fertilizerRecommendations.length >= 2);
  });

  it('Generates Top 5 Crop Recommendations and fetches Weather, Bhuvan, Schemes & Dashboard', async () => {
    const crops = await req('/crops/recommend', {
      method: 'POST',
      body: JSON.stringify({ state: 'Maharashtra', district: 'Pune', season: 'Kharif', soilMeasurementsProvided: false }),
    });
    assert.equal(crops.status, 201);
    assert.equal(crops.body.data.recommendations.length, 5);

    const weather = await req('/weather?state=Maharashtra&district=Pune');
    assert.equal(weather.status, 200);
    assert.equal(weather.body.data.forecast5Day.length, 5);

    const bhuvan = await req('/land-intelligence?state=Maharashtra&district=Pune');
    assert.equal(bhuvan.status, 200);
    assert.ok(bhuvan.body.data.limitationsAndDisclaimer.importantWarning);

    const schemes = await req('/schemes');
    assert.equal(schemes.status, 200);
    assert.ok(schemes.body.data.length >= 5);

    const dash = await req('/dashboard/summary');
    assert.equal(dash.status, 200);
    assert.ok(dash.body.data.weather);
  });
});
