import axios from 'axios';
import { env } from '../config/env.js';
import { MandiPrice, MarketLocation } from '../models/index.js';
import { apiCache } from '../utils/cache.js';

/**
 * Fetches live AGMARKNET commodity prices from Data.gov.in if DATA_GOV_API_KEY is configured.
 * Otherwise falls back honestly to seeded reference data marked as DEMO_REFERENCE.
 */
export async function getMandiPrices(filters = {}) {
  const { commodity, state, district, mandiName, limit = 100 } = filters;
  const cacheKey = `mandi:${commodity || ''}:${state || ''}:${district || ''}:${mandiName || ''}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  let liveRecords = [];
  let apiMessage = '';
  let isLive = false;

  if (env.dataGovApiKey) {
    try {
      const params = {
        'api-key': env.dataGovApiKey,
        format: 'json',
        limit: Math.min(Number(limit) || 100, 200),
      };
      if (commodity) params['filters[commodity]'] = commodity;
      if (state) params['filters[state]'] = state;
      if (district) params['filters[district]'] = district;
      if (mandiName) params['filters[market]'] = mandiName;

      const url = `https://api.data.gov.in/resource/${env.dataGovMandiResourceId}`;
      const resp = await axios.get(url, { params, timeout: 7000 });
      const records = resp.data?.records || [];

      if (records.length > 0) {
        isLive = true;
        liveRecords = records.map((r) => ({
          commodity: r.commodity || commodity || 'Unknown',
          variety: r.variety || 'FAQ',
          state: r.state || '',
          district: r.district || '',
          mandiName: r.market || '',
          minPrice: Number(r.min_price) || 0,
          maxPrice: Number(r.max_price) || 0,
          modalPrice: Number(r.modal_price) || 0,
          previousModalPrice: Number(r.modal_price) || 0,
          arrivalQuintals: null,
          marketDate: r.arrival_date ? new Date(r.arrival_date) : new Date(),
          dataSource: 'AGMARKNET_LIVE',
          historicalPrices: [],
        }));
      } else {
        apiMessage = 'AGMARKNET live API returned 0 matching records for these filters. Showing cached reference records.';
      }
    } catch (err) {
      apiMessage = `AGMARKNET live API unreachable (${err.message}). Showing last available reference dataset.`;
    }
  } else {
    apiMessage =
      'Demo Reference Mode: DATA_GOV_API_KEY is not configured in backend/.env. Configure a free Data.gov.in AGMARKNET API key for real-time daily mandi prices.';
  }

  if (isLive && liveRecords.length > 0) {
    const response = {
      isLive: true,
      dataSource: 'AGMARKNET_LIVE',
      lastUpdated: new Date().toISOString(),
      message: 'Live prices fetched from Data.gov.in AGMARKNET.',
      enamStatus: getEnamIntegrationStatus(),
      records: liveRecords,
    };
    apiCache.set(cacheKey, response, 900);
    return response;
  }

  // Query MongoDB cached/seeded reference mandi prices
  const query = {};
  if (commodity) query.commodity = new RegExp(commodity, 'i');
  if (state) query.state = new RegExp(state, 'i');
  if (district) query.district = new RegExp(district, 'i');
  if (mandiName) query.mandiName = new RegExp(mandiName, 'i');

  const dbRecords = await MandiPrice.find(query)
    .sort({ marketDate: -1, modalPrice: -1 })
    .limit(Number(limit) || 100)
    .lean();

  const latestDate = dbRecords[0]?.marketDate || new Date();

  const response = {
    isLive: false,
    dataSource: 'DEMO_REFERENCE',
    lastUpdated: latestDate,
    message: apiMessage,
    enamStatus: getEnamIntegrationStatus(),
    records: dbRecords,
  };
  apiCache.set(cacheKey, response, 300);
  return response;
}

export async function getMarketLocations(filters = {}) {
  const query = {};
  if (filters.state) query.state = new RegExp(filters.state, 'i');
  if (filters.commodity) query.commoditiesHandled = new RegExp(filters.commodity, 'i');
  return MarketLocation.find(query).sort({ state: 1, mandiName: 1 }).lean();
}

export function getEnamIntegrationStatus() {
  return {
    configured: Boolean(env.enamApiKey && env.enamApiBaseUrl),
    portalUrl: 'https://enam.gov.in/web/',
    note: env.enamApiKey
      ? 'eNAM institutional API credentials configured.'
      : 'eNAM API requires institutional partner credentials from enam.gov.in. eNAM-enabled mandis are tagged in Market Directory.',
  };
}
