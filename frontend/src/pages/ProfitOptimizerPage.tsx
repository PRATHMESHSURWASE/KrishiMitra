import React, { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  TrendingUp,
  Truck,
  ShieldCheck,
  SlidersHorizontal,
  MapPin,
  Warehouse,
} from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton, formatInr } from '../components/Common';

const originIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const ORIGIN_PRESETS: Record<string, { lat: number; lng: number }> = {
  'Pune, Maharashtra': { lat: 18.5204, lng: 73.8567 },
  'Nashik, Maharashtra': { lat: 19.9975, lng: 73.7898 },
  'Ahmednagar, Maharashtra': { lat: 19.0948, lng: 74.748 },
  'Indore, Madhya Pradesh': { lat: 22.7196, lng: 75.8577 },
  'Ludhiana, Punjab': { lat: 30.901, lng: 75.8573 },
  'Bengaluru, Karnataka': { lat: 12.9716, lng: 77.5946 },
};

const VEHICLE_CAPACITIES: Record<string, number> = {
  'Tractor Trolley': 40,
  'Mini Pickup (Bolero/Ace)': 20,
  'Light Truck (407/Eicher)': 60,
  'Medium Truck (10-Tyre)': 150,
  'Heavy Truck (12-Tyre)': 220,
};

export function ProfitOptimizerPage() {
  const [form, setForm] = useState({
    originLabel: 'Pune, Maharashtra',
    originLat: 18.5204,
    originLng: 73.8567,
    commodity: 'Onion',
    quantityQuintals: 100,
    harvestDate: new Date().toISOString().slice(0, 10),
    vehicleType: 'Light Truck (407/Eicher)',
    vehicleCapacityQuintals: 60,
    transportPreference: 'hired_transport',
    loadingExpensePerQuintal: 18,
    dieselPricePerLitre: 94,
    storageDays: 0,
  });

  const [result, setResult] = useState<any>(null);
  const [selectedMandi, setSelectedMandi] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // What-If Calculator Adjustments
  const [whatIf, setWhatIf] = useState({
    dieselChangePct: 0,
    priceChangePct: 0,
    transportChangePct: 0,
    extraDamagePct: 0,
  });

  const handlePresetChange = (label: string) => {
    const coords = ORIGIN_PRESETS[label] || { lat: 18.5204, lng: 73.8567 };
    setForm((f) => ({ ...f, originLabel: label, originLat: coords.lat, originLng: coords.lng }));
  };

  const handleVehicleChange = (v: string) => {
    setForm((f) => ({
      ...f,
      vehicleType: v,
      vehicleCapacityQuintals: VEHICLE_CAPACITIES[v] || 60,
    }));
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const resp = await api.post('/profit-optimizer/calculate', form);
      const data = resp.data.data;
      setResult(data);
      setSelectedMandi(data?.topRecommendations?.bestRiskAdjusted || data?.comparisons?.[0] || null);
      setWhatIf({ dieselChangePct: 0, priceChangePct: 0, transportChangePct: 0, extraDamagePct: 0 });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const adjustedComparisons = useMemo(() => {
    if (!result?.comparisons) return [];
    return result.comparisons.map((c: any) => {
      const adjPrice = c.modalPrice * (1 + whatIf.priceChangePct / 100);
      const adjGross = Math.round(result.quantityQuintals * adjPrice);
      const adjFuel = Math.round(c.breakdown.fuelCost * (1 + whatIf.dieselChangePct / 100));
      const otherTransport = c.breakdown.totalTransportCost - c.breakdown.fuelCost;
      const adjTransport = Math.round((adjFuel + otherTransport) * (1 + whatIf.transportChangePct / 100));
      const extraDamageCost = Math.round(adjGross * (whatIf.extraDamagePct / 100));
      const adjSelling = c.breakdown.totalSellingExpenses + extraDamageCost;
      const adjTotalExp = adjTransport + adjSelling;
      const adjNetProfit = adjGross - adjTotalExp;

      return {
        ...c,
        adjModalPrice: Math.round(adjPrice),
        adjTransport,
        adjTotalExp,
        adjNetProfit,
        adjProfitPerQuintal: Number((adjNetProfit / result.quantityQuintals).toFixed(1)),
      };
    });
  }, [result, whatIf]);

  const topRec = result?.topRecommendations;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-harvest-100 px-2.5 py-1 rounded-full">
            Flagship Decision Engine
          </span>
          <h1 className="text-2xl font-bold text-gray-900 mt-1.5">
            AI Mandi & Profit Optimizer
          </h1>
          <p className="text-sm text-gray-600">
            Find where you earn the highest <strong>actual net profit</strong> after diesel, tolls, vehicle trips, mandi fees, and transit spoilage.
          </p>
        </div>
        {result && (
          <DataBadge
            mode={result.dataMode === 'AGMARKNET_LIVE' ? 'live' : 'demo'}
            label={result.dataMode === 'AGMARKNET_LIVE' ? 'Live AGMARKNET Prices' : 'Demo Reference Prices'}
          />
        )}
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Input Form */}
      <form onSubmit={handleCalculate}>
        <Card className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Farm Origin Location</label>
              <select
                value={form.originLabel}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                {Object.keys(ORIGIN_PRESETS).map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Commodity</label>
              <select
                value={form.commodity}
                onChange={(e) => setForm({ ...form, commodity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                {['Onion', 'Tomato', 'Potato', 'Wheat', 'Rice', 'Soybean', 'Cotton', 'Grapes', 'Chilli', 'Maize'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity Available (Quintals)</label>
              <input
                type="number"
                min="1"
                required
                value={form.quantityQuintals}
                onChange={(e) => setForm({ ...form, quantityQuintals: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Expected Harvest Date</label>
              <input
                type="date"
                value={form.harvestDate}
                onChange={(e) => setForm({ ...form, harvestDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Vehicle Type</label>
              <select
                value={form.vehicleType}
                onChange={(e) => handleVehicleChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                {Object.keys(VEHICLE_CAPACITIES).map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Vehicle Capacity (Quintals)</label>
              <input
                type="number"
                min="5"
                value={form.vehicleCapacityQuintals}
                onChange={(e) => setForm({ ...form, vehicleCapacityQuintals: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Transport Mode</label>
              <select
                value={form.transportPreference}
                onChange={(e) => setForm({ ...form, transportPreference: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                <option value="hired_transport">Hired Transport / Rental</option>
                <option value="own_vehicle">Own Vehicle (Fuel + Maintenance)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Diesel Price (₹/Litre) & Loading (₹/q)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={form.dieselPricePerLitre}
                  onChange={(e) => setForm({ ...form, dieselPricePerLitre: Number(e.target.value) })}
                  title="Diesel ₹/L"
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm"
                />
                <input
                  type="number"
                  value={form.loadingExpensePerQuintal}
                  onChange={(e) => setForm({ ...form, loadingExpensePerQuintal: Number(e.target.value) })}
                  title="Loading ₹/q"
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Warehouse className="w-4 h-4 text-forest-700" />
              <span>Optional holding/storage days before selling:</span>
              <input
                type="number"
                min="0"
                max="60"
                value={form.storageDays}
                onChange={(e) => setForm({ ...form, storageDays: Number(e.target.value) })}
                className="w-16 px-2 py-1 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition inline-flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4" />
              {loading ? 'Calculating Routes & Net Profit...' : 'Optimize Mandi Profit'}
            </button>
          </div>
        </Card>
      </form>

      {loading && <LoadingSkeleton rows={4} />}

      {result && topRec && (
        <>
          {/* 3 Recommendations */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-2 border-forest-500 bg-forest-50/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-forest-800">
                <TrendingUp className="w-4 h-4" />
                1. Highest Estimated Net Profit
              </div>
              <h3 className="text-lg font-bold text-gray-900">{topRec.highestNetProfit.mandiName}</h3>
              <p className="text-2xl font-extrabold text-forest-800">
                {formatInr(topRec.highestNetProfit.netProfit)}
              </p>
              <p className="text-xs text-gray-600">
                ₹{topRec.highestNetProfit.profitPerQuintal}/q net · {topRec.highestNetProfit.distanceKm} km ({topRec.highestNetProfit.durationHours} hrs)
              </p>
            </Card>

            <Card className="border border-sky-200 bg-sky-50/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-sky-800">
                <Truck className="w-4 h-4" />
                2. Lowest Transportation Cost
              </div>
              <h3 className="text-lg font-bold text-gray-900">{topRec.lowestTransportCost.mandiName}</h3>
              <p className="text-2xl font-extrabold text-sky-900">
                {formatInr(topRec.lowestTransportCost.breakdown.totalTransportCost)} freight
              </p>
              <p className="text-xs text-gray-600">
                Est. Net Profit: {formatInr(topRec.lowestTransportCost.netProfit)} · {topRec.lowestTransportCost.distanceKm} km
              </p>
            </Card>

            <Card className="border-2 border-amber-400 bg-harvest-100/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-900">
                <ShieldCheck className="w-4 h-4" />
                3. Best Risk-Adjusted Option
              </div>
              <h3 className="text-lg font-bold text-gray-900">{topRec.bestRiskAdjusted.mandiName}</h3>
              <p className="text-2xl font-extrabold text-amber-900">
                {formatInr(topRec.bestRiskAdjusted.riskAdjustedProfit)}
              </p>
              <p className="text-xs text-gray-700">
                Balances profit against {topRec.bestRiskAdjusted.breakdown.wastagePercent}% spoilage & price spread risk
              </p>
            </Card>
          </div>

          {/* Interactive Map + What-If Calculator */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-forest-700" />
                  Route & Mandi Map ({selectedMandi?.mandiName || 'Select a Mandi'})
                </h2>
                <span className="text-xs text-gray-500">
                  Route source: {selectedMandi?.routeSource === 'OSRM_LIVE' ? 'OSRM Live Driving' : 'Road Distance Estimate'}
                </span>
              </div>
              <div className="h-80 rounded-2xl overflow-hidden border border-forest-100">
                <MapContainer
                  center={[result.origin.lat, result.origin.lng]}
                  zoom={6}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[result.origin.lat, result.origin.lng]} icon={originIcon}>
                    <Popup>
                      <strong>Your Farm:</strong> {result.origin.label}
                    </Popup>
                  </Marker>
                  {result.comparisons.map((m: any) => (
                    <Marker
                      key={m.mandiName}
                      position={[m.coordinates.lat, m.coordinates.lng]}
                      icon={originIcon}
                      eventHandlers={{ click: () => setSelectedMandi(m) }}
                    >
                      <Popup>
                        <strong>{m.mandiName}</strong>
                        <br />
                        Modal: ₹{m.modalPrice}/q · {m.distanceKm} km ({m.durationHours}h)
                        <br />
                        Est. Net Profit: {formatInr(m.netProfit)}
                      </Popup>
                    </Marker>
                  ))}
                  {selectedMandi?.routeGeometry && (
                    <Polyline positions={selectedMandi.routeGeometry} color="#1B5E20" weight={4} />
                  )}
                </MapContainer>
              </div>
            </Card>

            {/* What-If Calculator */}
            <Card className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-forest-700" />
                <h2 className="text-lg font-bold text-gray-900">“What If” Sensitivity Calculator</h2>
              </div>
              <p className="text-xs text-gray-600">
                Test market shocks before dispatching your truck. Changes update the comparison table immediately.
              </p>

              <div className="space-y-3 text-sm">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Mandi Price Change</span>
                    <strong className={whatIf.priceChangePct < 0 ? 'text-rose-700' : 'text-forest-800'}>
                      {whatIf.priceChangePct > 0 ? '+' : ''}{whatIf.priceChangePct}%
                    </strong>
                  </div>
                  <input
                    type="range"
                    min="-25"
                    max="25"
                    value={whatIf.priceChangePct}
                    onChange={(e) => setWhatIf({ ...whatIf, priceChangePct: Number(e.target.value) })}
                    className="w-full accent-forest-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span>Diesel Price Change</span>
                    <strong>{whatIf.dieselChangePct > 0 ? '+' : ''}{whatIf.dieselChangePct}%</strong>
                  </div>
                  <input
                    type="range"
                    min="-15"
                    max="35"
                    value={whatIf.dieselChangePct}
                    onChange={(e) => setWhatIf({ ...whatIf, dieselChangePct: Number(e.target.value) })}
                    className="w-full accent-amber-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span>Total Transport Cost Change</span>
                    <strong>{whatIf.transportChangePct > 0 ? '+' : ''}{whatIf.transportChangePct}%</strong>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="40"
                    value={whatIf.transportChangePct}
                    onChange={(e) => setWhatIf({ ...whatIf, transportChangePct: Number(e.target.value) })}
                    className="w-full accent-amber-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span>Extra Produce Damage / Spoilage</span>
                    <strong className="text-rose-700">+{whatIf.extraDamagePct}%</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={whatIf.extraDamagePct}
                    onChange={(e) => setWhatIf({ ...whatIf, extraDamagePct: Number(e.target.value) })}
                    className="w-full accent-rose-600"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setWhatIf({ dieselChangePct: 0, priceChangePct: 0, transportChangePct: 0, extraDamagePct: 0 })
                }
                className="text-xs font-semibold text-forest-700 hover:underline"
              >
                Reset What-If Sliders
              </button>
            </Card>
          </div>

          {/* Interactive Comparison Table */}
          <Card className="overflow-x-auto space-y-3">
            <h2 className="text-lg font-bold text-gray-900">
              Full Mandi Net Profit Comparison ({result.quantityQuintals} Quintals {result.commodity})
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                  <th className="pb-2">Destination Mandi</th>
                  <th className="pb-2 text-right">Price (₹/q)</th>
                  <th className="pb-2 text-right">Distance / Time</th>
                  <th className="pb-2 text-right">Transport Cost</th>
                  <th className="pb-2 text-right">Fees + Wastage</th>
                  <th className="pb-2 text-right">Break-Even ₹/q</th>
                  <th className="pb-2 text-right">Est. Net Profit</th>
                  <th className="pb-2 text-right">vs Nearest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {adjustedComparisons.map((m: any) => {
                  const isBest = m.mandiName === topRec.highestNetProfit.mandiName;
                  return (
                    <tr
                      key={m.mandiName}
                      onClick={() => setSelectedMandi(m)}
                      className={`cursor-pointer hover:bg-forest-50/50 ${
                        selectedMandi?.mandiName === m.mandiName ? 'bg-forest-50' : ''
                      }`}
                    >
                      <td className="py-3 font-semibold text-gray-900">
                        {m.mandiName}
                        {isBest && (
                          <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-forest-700 text-white">
                            Top Profit
                          </span>
                        )}
                        <span className="block text-[11px] font-normal text-gray-500">
                          {m.district}, {m.state} · {m.isEnamIntegrated ? 'eNAM' : 'APMC'}
                        </span>
                      </td>
                      <td className="py-3 text-right font-semibold">₹{m.adjModalPrice.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right text-xs text-gray-600">
                        {m.distanceKm} km · {m.durationHours}h
                        <span className="block text-[10px] text-gray-400">{m.trips} trip(s)</span>
                      </td>
                      <td className="py-3 text-right">{formatInr(m.adjTransport)}</td>
                      <td className="py-3 text-right text-xs text-gray-600">
                        {formatInr(m.breakdown.totalSellingExpenses)}
                        <span className="block text-[10px] text-rose-600">
                          {m.breakdown.wastagePercent + whatIf.extraDamagePct}% spoilage
                        </span>
                      </td>
                      <td className="py-3 text-right text-xs">₹{m.breakEvenPrice}/q</td>
                      <td className="py-3 text-right font-extrabold text-forest-800">
                        {formatInr(m.adjNetProfit)}
                        <span className="block text-[11px] font-normal text-gray-500">
                          ₹{m.adjProfitPerQuintal}/q
                        </span>
                      </td>
                      <td className="py-3 text-right text-xs font-semibold">
                        <span className={m.additionalProfitVsNearest >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {m.additionalProfitVsNearest >= 0 ? '+' : ''}
                          {formatInr(m.additionalProfitVsNearest)} ({m.pctDiffVsNearest}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
