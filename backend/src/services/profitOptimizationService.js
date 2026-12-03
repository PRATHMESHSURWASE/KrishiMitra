import axios from 'axios';
import { env } from '../config/env.js';
import { MarketLocation, ProfitCalculation } from '../models/index.js';
import { getMandiPrices } from './mandiDataService.js';
import { haversineDistanceKm } from '../utils/geo.js';

const VEHICLE_SPECS = {
  'Tractor Trolley': { defaultCapacityQ: 40, mileageKmPerL: 4.5, rentalPerKm: 18, baseFee: 800, speedKmh: 28 },
  'Mini Pickup (Bolero/Ace)': { defaultCapacityQ: 20, mileageKmPerL: 12, rentalPerKm: 14, baseFee: 700, speedKmh: 48 },
  'Light Truck (407/Eicher)': { defaultCapacityQ: 60, mileageKmPerL: 7.5, rentalPerKm: 24, baseFee: 1400, speedKmh: 44 },
  'Medium Truck (10-Tyre)': { defaultCapacityQ: 150, mileageKmPerL: 4.2, rentalPerKm: 38, baseFee: 2500, speedKmh: 40 },
  'Heavy Truck (12-Tyre)': { defaultCapacityQ: 220, mileageKmPerL: 3.5, rentalPerKm: 48, baseFee: 3200, speedKmh: 38 },
};

const COMMODITY_SHELF_LIFE_DAYS = {
  Tomato: 4,
  Grapes: 5,
  Chilli: 7,
  Onion: 30,
  Potato: 35,
  Soybean: 120,
  Wheat: 180,
  Rice: 180,
  Cotton: 150,
  Maize: 120,
  Sugarcane: 3,
};

async function getDrivingRoute(originLat, originLng, destLat, destLng) {
  try {
    const url = `${env.osrmBaseUrl}/route/v1/driving/${originLng},${originLat};${destLng},${destLat}`;
    const resp = await axios.get(url, {
      params: { overview: 'simplified', geometries: 'geojson' },
      timeout: 3500,
    });
    const route = resp.data?.routes?.[0];
    if (route) {
      return {
        distanceKm: Number((route.distance / 1000).toFixed(1)),
        durationHours: Number((route.duration / 3600).toFixed(2)),
        geometry: route.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) || [
          [originLat, originLng],
          [destLat, destLng],
        ],
        routeSource: 'OSRM_LIVE',
      };
    }
  } catch {
    // Fallback to Haversine road-factor approximation
  }

  const straightKm = haversineDistanceKm(originLat, originLng, destLat, destLng);
  const roadKm = Math.max(4, Number((straightKm * 1.26).toFixed(1)));
  return {
    distanceKm: roadKm,
    durationHours: Number((roadKm / 40).toFixed(2)),
    geometry: [
      [originLat, originLng],
      [destLat, destLng],
    ],
    routeSource: 'HAVERSINE_ESTIMATE',
  };
}

export async function calculateMandiProfitOptimization(userId, input) {
  const {
    originLat = 18.5204,
    originLng = 73.8567,
    originLabel = 'Pune, Maharashtra',
    commodity = 'Onion',
    quantityQuintals = 100,
    harvestDate = new Date().toISOString().slice(0, 10),
    vehicleType = 'Light Truck (407/Eicher)',
    vehicleCapacityQuintals,
    transportPreference = 'hired_transport',
    loadingExpensePerQuintal = 18,
    dieselPricePerLitre = 94,
    storageDays = 0,
    stateFilter = '',
  } = input;

  const qty = Math.max(1, Number(quantityQuintals) || 100);
  const spec = VEHICLE_SPECS[vehicleType] || VEHICLE_SPECS['Light Truck (407/Eicher)'];
  const capacityQ = Math.max(5, Number(vehicleCapacityQuintals) || spec.defaultCapacityQ);
  const trips = Math.ceil(qty / capacityQ);
  const shelfLifeDays = COMMODITY_SHELF_LIFE_DAYS[commodity] || 21;

  // Fetch latest mandi prices for this commodity
  const priceFeed = await getMandiPrices({ commodity, state: stateFilter || undefined, limit: 80 });
  const marketLocations = await MarketLocation.find().lean();
  const locationMap = new Map(
    marketLocations.map((m) => [m.mandiName.toLowerCase(), m])
  );

  // Deduplicate by mandiName keeping latest price record
  const latestByMandi = new Map();
  for (const rec of priceFeed.records) {
    const key = rec.mandiName.toLowerCase();
    if (!latestByMandi.has(key)) {
      latestByMandi.set(key, rec);
    }
  }

  const candidates = [];
  for (const [key, priceRec] of latestByMandi.entries()) {
    const loc = locationMap.get(key);
    // Do not invent destinations or missing prices
    if (!loc || !priceRec.modalPrice || priceRec.modalPrice <= 0) continue;
    candidates.push({ priceRec, loc });
  }

  // Sort by straight-line distance first to cap live OSRM calls to top 12 relevant mandis across state & India
  candidates.sort((a, b) => {
    const da = haversineDistanceKm(originLat, originLng, a.loc.coordinates.lat, a.loc.coordinates.lng);
    const db = haversineDistanceKm(originLat, originLng, b.loc.coordinates.lat, b.loc.coordinates.lng);
    return da - db;
  });

  const selectedCandidates = candidates.slice(0, 12);

  const evaluations = await Promise.all(
    selectedCandidates.map(async ({ priceRec, loc }) => {
      const route = await getDrivingRoute(
        Number(originLat),
        Number(originLng),
        loc.coordinates.lat,
        loc.coordinates.lng
      );

      const roundTripKm = route.distanceKm * 2;
      const fuelCostPerTrip = Math.round((roundTripKm / spec.mileageKmPerL) * dieselPricePerLitre);
      const tollChargesPerTrip = route.distanceKm > 35 ? Math.round(route.distanceKm * 1.65) : 0;
      const rentalPerTrip =
        transportPreference === 'own_vehicle'
          ? Math.round(route.distanceKm * 4) // wear & tear allowance
          : Math.round(spec.baseFee + route.distanceKm * spec.rentalPerKm);

      const totalFuelCost = fuelCostPerTrip * trips;
      const totalTollCharges = tollChargesPerTrip * trips;
      const totalVehicleRental = rentalPerTrip * trips;
      const loadingExpenses = Math.round(qty * (Number(loadingExpensePerQuintal) || 18));
      const unloadingExpenses = Math.round(qty * 15);
      const totalTransportCost =
        totalFuelCost + totalTollCharges + totalVehicleRental + loadingExpenses + unloadingExpenses;

      const grossRevenue = Math.round(qty * priceRec.modalPrice);

      // Selling & post-harvest expenses
      const mandiFee = Math.round(grossRevenue * ((loc.mandiFeePercent ?? 1.0) / 100));
      const commissionFee = Math.round(grossRevenue * ((loc.commissionPercent ?? 2.0) / 100));
      const handlingExpenses = Math.round(qty * 10);
      const storageCost = storageDays > 0 ? Math.round(qty * storageDays * 6) : 0;

      // Transit wastage / spoilage risk increases with travel hours relative to commodity shelf life
      const transitDays = route.durationHours / 24;
      const baseSpoilagePct = shelfLifeDays <= 7 ? 1.5 : 0.4;
      const distanceSpoilagePct = Number(
        Math.min(18, baseSpoilagePct + (transitDays / shelfLifeDays) * 28 + (storageDays / shelfLifeDays) * 10).toFixed(2)
      );
      const wastageCost = Math.round(grossRevenue * (distanceSpoilagePct / 100));

      const totalSellingExpenses = mandiFee + commissionFee + handlingExpenses + storageCost + wastageCost;
      const totalExpenses = totalTransportCost + totalSellingExpenses;
      const netProfit = grossRevenue - totalExpenses;
      const profitPerQuintal = Number((netProfit / qty).toFixed(2));
      const breakEvenPrice = Number((totalExpenses / qty).toFixed(2));

      // Price trend & volatility risk
      const prev = priceRec.previousModalPrice || priceRec.modalPrice;
      const priceChangePct = prev > 0 ? Number((((priceRec.modalPrice - prev) / prev) * 100).toFixed(2)) : 0;
      const spreadRatio = priceRec.modalPrice > 0 ? (priceRec.maxPrice - priceRec.minPrice) / priceRec.modalPrice : 0.15;

      // Risk-adjusted score balances net profit against transit spoilage, distance, and price volatility
      const riskPenaltyFactor = Math.min(0.28, distanceSpoilagePct / 100 + spreadRatio * 0.25 + (route.distanceKm > 400 ? 0.04 : 0));
      const riskAdjustedProfit = Math.round(netProfit * (1 - riskPenaltyFactor));

      return {
        mandiName: loc.mandiName,
        state: loc.state,
        district: loc.district,
        coordinates: loc.coordinates,
        isEnamIntegrated: loc.isEnamIntegrated,
        dataSource: priceRec.dataSource,
        marketDate: priceRec.marketDate,
        modalPrice: priceRec.modalPrice,
        minPrice: priceRec.minPrice,
        maxPrice: priceRec.maxPrice,
        priceChangePct,
        arrivalQuintals: priceRec.arrivalQuintals || loc.avgDailyArrivalsQuintals,
        distanceKm: route.distanceKm,
        durationHours: route.durationHours,
        routeSource: route.routeSource,
        routeGeometry: route.geometry,
        trips,
        breakdown: {
          grossRevenue,
          fuelCost: totalFuelCost,
          tollCharges: totalTollCharges,
          vehicleRental: totalVehicleRental,
          loadingExpenses,
          unloadingExpenses,
          totalTransportCost,
          mandiFee,
          commissionFee,
          handlingExpenses,
          storageCost,
          wastagePercent: distanceSpoilagePct,
          wastageCost,
          totalSellingExpenses,
          totalExpenses,
        },
        netProfit,
        riskAdjustedProfit,
        profitPerQuintal,
        breakEvenPrice,
      };
    })
  );

  if (evaluations.length === 0) {
    return {
      commodity,
      quantityQuintals: qty,
      dataMode: priceFeed.isLive ? 'LIVE' : 'DEMO_REFERENCE',
      message: `No verified mandi price records found for "${commodity}". Try another commodity or configure DATA_GOV_API_KEY.`,
      comparisons: [],
      topRecommendations: null,
    };
  }

  // Find nearest market baseline for relative profit comparisons
  const nearestMarket = [...evaluations].sort((a, b) => a.distanceKm - b.distanceKm)[0];

  const enriched = evaluations
    .map((ev) => {
      const additionalProfitVsNearest = ev.netProfit - nearestMarket.netProfit;
      const pctDiffVsNearest =
        nearestMarket.netProfit !== 0
          ? Number(((additionalProfitVsNearest / Math.abs(nearestMarket.netProfit)) * 100).toFixed(1))
          : 0;
      return {
        ...ev,
        additionalProfitVsNearest,
        pctDiffVsNearest,
      };
    })
    .sort((a, b) => b.netProfit - a.netProfit);

  const highestNetProfit = enriched[0];
  const lowestTransportCost = [...enriched].sort(
    (a, b) => a.breakdown.totalTransportCost - b.breakdown.totalTransportCost
  )[0];
  const bestRiskAdjusted = [...enriched].sort((a, b) => b.riskAdjustedProfit - a.riskAdjustedProfit)[0];

  const topRecommendations = {
    highestNetProfit,
    lowestTransportCost,
    bestRiskAdjusted,
    nearestBaselineMandi: nearestMarket.mandiName,
  };

  if (userId) {
    await ProfitCalculation.create({
      userId,
      inputs: {
        originLat,
        originLng,
        originLabel,
        commodity,
        quantityQuintals: qty,
        harvestDate,
        vehicleType,
        vehicleCapacityQuintals: capacityQ,
        transportPreference,
        loadingExpensePerQuintal,
        dieselPricePerLitre,
      },
      topRecommendations: {
        highestNetProfit: { mandiName: highestNetProfit.mandiName, netProfit: highestNetProfit.netProfit },
        lowestTransportCost: {
          mandiName: lowestTransportCost.mandiName,
          transportCost: lowestTransportCost.breakdown.totalTransportCost,
        },
        bestRiskAdjusted: {
          mandiName: bestRiskAdjusted.mandiName,
          riskAdjustedProfit: bestRiskAdjusted.riskAdjustedProfit,
        },
      },
      comparisons: enriched.map(({ routeGeometry: _geom, ...rest }) => rest),
      dataMode: priceFeed.isLive ? 'AGMARKNET_LIVE' : 'DEMO_REFERENCE',
    }).catch(() => {});
  }

  return {
    commodity,
    quantityQuintals: qty,
    origin: { lat: Number(originLat), lng: Number(originLng), label: originLabel },
    vehicle: { vehicleType, capacityQuintals: capacityQ, trips },
    dataMode: priceFeed.isLive ? 'AGMARKNET_LIVE' : 'DEMO_REFERENCE',
    dataMessage: priceFeed.message,
    lastUpdated: priceFeed.lastUpdated,
    topRecommendations,
    comparisons: enriched,
  };
}
