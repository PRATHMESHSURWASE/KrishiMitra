import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Sprout, Scale, AlertCircle, CheckSquare } from 'lucide-react';
import { api, saveOfflineCache, loadOfflineCache } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton, formatInr } from '../components/Common';

export function CropRecommendationPage() {
  const [form, setForm] = useState({
    state: 'Maharashtra',
    district: 'Pune',
    soilType: 'Black Cotton (Regur)',
    soilMeasurementsProvided: false,
    ph: '6.8',
    nitrogen: '75',
    phosphorus: '48',
    potassium: '45',
    temperature: '27',
    rainfall: '85',
    humidity: '64',
    waterAvailability: 'Partial',
    season: 'Kharif',
  });
  const [result, setResult] = useState<any>(null);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/crops/history')
      .then((res) => {
        if (res.data.data?.length > 0) {
          setResult(res.data.data[0]);
          saveOfflineCache('crop_rec', res.data.data[0]);
        }
      })
      .catch(() => {
        const cached = loadOfflineCache<any>('crop_rec');
        if (cached) setResult(cached.data);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        ph: form.soilMeasurementsProvided ? Number(form.ph) : undefined,
        nitrogen: form.soilMeasurementsProvided ? Number(form.nitrogen) : undefined,
        phosphorus: form.soilMeasurementsProvided ? Number(form.phosphorus) : undefined,
        potassium: form.soilMeasurementsProvided ? Number(form.potassium) : undefined,
        temperature: Number(form.temperature),
        rainfall: Number(form.rainfall),
        humidity: Number(form.humidity),
      };
      const resp = await api.post('/crops/recommend', payload);
      setResult(resp.data.data);
      setCompareList([]);
      saveOfflineCache('crop_rec', resp.data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleCompare = (name: string) => {
    setCompareList((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name].slice(0, 3)
    );
  };

  const recs: any[] = result?.recommendations || [];
  const comparedCrops = recs.filter((c) => compareList.includes(c.cropName));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Crop Recommendation Engine</h1>
          <p className="text-sm text-gray-600">
            Top 5 crops ranked by Scikit-learn agronomic suitability, water needs, and expected profitability.
          </p>
        </div>
        <DataBadge mode="ai" label="Scikit-learn RandomForest + Indian Agronomic Rules" />
      </div>

      {error && <ErrorAlert message={error} />}

      <form onSubmit={handleSubmit}>
        <Card className="space-y-4">
          <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">District</label>
              <input
                type="text"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Season</label>
              <select
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
                <option value="Perennial">Perennial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Soil Type</label>
              <select
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                <option value="Black Cotton (Regur)">Black Cotton (Regur)</option>
                <option value="Alluvial">Alluvial</option>
                <option value="Loamy">Loamy</option>
                <option value="Red & Yellow">Red & Yellow</option>
                <option value="Sandy / Arid">Sandy / Arid</option>
                <option value="Clayey">Clayey</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Water Availability</label>
              <select
                value={form.waterAvailability}
                onChange={(e) => setForm({ ...form, waterAvailability: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                <option value="Full">Full Irrigation</option>
                <option value="Partial">Partial / Protective</option>
                <option value="Rainfed">Rainfed Only</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Avg Temperature (°C)</label>
              <input
                type="number"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Seasonal Rainfall (mm)</label>
              <input
                type="number"
                value={form.rainfall}
                onChange={(e) => setForm({ ...form, rainfall: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Humidity (%)</label>
              <input
                type="number"
                value={form.humidity}
                onChange={(e) => setForm({ ...form, humidity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-forest-900 cursor-pointer">
              <input
                type="checkbox"
                checked={form.soilMeasurementsProvided}
                onChange={(e) => setForm({ ...form, soilMeasurementsProvided: e.target.checked })}
                className="rounded text-forest-700"
              />
              I have verified Soil Health Card N-P-K and pH values
            </label>

            {form.soilMeasurementsProvided && (
              <div className="grid sm:grid-cols-4 gap-3 mt-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Soil pH</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.ph}
                    onChange={(e) => setForm({ ...form, ph: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Nitrogen (kg/ha)</label>
                  <input
                    type="number"
                    value={form.nitrogen}
                    onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Phosphorus (kg/ha)</label>
                  <input
                    type="number"
                    value={form.phosphorus}
                    onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Potassium (kg/ha)</label>
                  <input
                    type="number"
                    value={form.potassium}
                    onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition inline-flex items-center gap-2"
          >
            <Sprout className="w-4 h-4" />
            {loading ? 'Running AI Crop Model...' : 'Generate Top 5 Crop Recommendations'}
          </button>
        </Card>
      </form>

      {loading && <LoadingSkeleton rows={3} />}

      {recs.length > 0 && (
        <>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong>Transparency Notice:</strong> {result?.modelInfo?.soilDisclaimer} ({result?.modelInfo?.engine})
            </div>
          </div>

          {/* Profit vs Cost Chart */}
          <Card>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              Estimated Cultivation Cost vs Net Profit (INR/Acre)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recs}>
                  <XAxis dataKey="cropName" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: any) => formatInr(Number(v))} />
                  <Legend />
                  <Bar dataKey="estimatedCultivationCost" name="Est. Cost/Acre" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="estimatedProfit" name="Est. Profit/Acre" fill="#1B5E20" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Top 5 Crop Cards */}
          <div className="grid md:grid-cols-2 gap-5">
            {recs.map((crop: any, idx: number) => {
              const isSelected = compareList.includes(crop.cropName);
              return (
                <Card key={crop.cropName} className="space-y-3 border-l-4 border-l-forest-700">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-forest-700 uppercase">
                        Rank #{idx + 1} · Estimated Prediction
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">{crop.cropName}</h3>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 rounded-full bg-forest-50 text-forest-800 font-bold text-sm">
                        {crop.suitabilityScore}% Match
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-cream-100 p-3 rounded-xl">
                    <div>Est. Cost/acre: <strong>{formatInr(crop.estimatedCultivationCost)}</strong></div>
                    <div>Expected Yield: <strong>{crop.expectedYieldPerAcre} q/acre</strong></div>
                    <div>Expected Revenue: <strong>{formatInr(crop.expectedRevenue)}</strong></div>
                    <div className="text-forest-800">Est. Profit: <strong>{formatInr(crop.estimatedProfit)}</strong></div>
                  </div>

                  <div className="text-xs text-gray-600 space-y-1">
                    <p><strong>Soil:</strong> {crop.requiredSoilConditions}</p>
                    <p><strong>Water:</strong> {crop.waterRequirements} · <strong>Temp:</strong> {crop.idealTemperature}</p>
                    <p><strong>Duration:</strong> {crop.growingDuration} · <strong>Season:</strong> {crop.suitablePlantingSeason}</p>
                    <p><strong>Common Diseases:</strong> {(crop.commonDiseases || []).join(', ')}</p>
                    <p>
                      <strong>Market Demand:</strong> {crop.marketDemand} ·{' '}
                      <strong>Risk Level:</strong> {crop.riskLevel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompare(crop.cropName)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      isSelected
                        ? 'bg-forest-700 text-white border-forest-700'
                        : 'bg-white text-forest-800 border-forest-200 hover:bg-forest-50'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    {isSelected ? 'Selected for Compare' : 'Compare Crop'}
                  </button>
                </Card>
              );
            })}
          </div>

          {/* Crop Comparison Table */}
          {comparedCrops.length >= 2 && (
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-forest-700" />
                <h2 className="text-lg font-bold text-gray-900">Side-by-Side Crop Comparison</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left">
                      <th className="py-2 pr-4">Parameter</th>
                      {comparedCrops.map((c) => (
                        <th key={c.cropName} className="py-2 px-3 font-bold text-forest-800">
                          {c.cropName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[
                      ['Suitability Score', (c: any) => `${c.suitabilityScore}%`],
                      ['Est. Profit / Acre', (c: any) => formatInr(c.estimatedProfit)],
                      ['Est. Cost / Acre', (c: any) => formatInr(c.estimatedCultivationCost)],
                      ['Expected Yield', (c: any) => `${c.expectedYieldPerAcre} q/acre`],
                      ['Growing Duration', (c: any) => c.growingDuration],
                      ['Water Need', (c: any) => c.waterRequirements],
                      ['Risk Level', (c: any) => c.riskLevel],
                      ['Market Demand', (c: any) => c.marketDemand],
                    ].map(([label, fn]: any) => (
                      <tr key={label}>
                        <td className="py-2 pr-4 font-medium text-gray-600">{label}</td>
                        {comparedCrops.map((c) => (
                          <td key={c.cropName} className="py-2 px-3 font-semibold text-gray-900">
                            {fn(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
