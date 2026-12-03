import React, { useEffect, useState } from 'react';
import { FlaskConical, Upload, ShieldAlert, Droplets, Leaf } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, formatInr } from '../components/Common';

export function SoilFertilizerPage() {
  const [form, setForm] = useState({
    source: 'manual',
    soilHealthCardNumber: '',
    crop: 'Onion',
    growthStage: 'Basal / Pre-Sowing',
    ph: '6.9',
    nitrogen: '210',
    phosphorus: '8.5',
    potassium: '140',
    organicCarbon: '0.42',
    zinc: '0.48',
    boron: '0.6',
  });
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/soil/history')
      .then((res) => {
        setHistory(res.data.data || []);
        if (res.data.data?.[0]) setReport(res.data.data[0]);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('source', file ? 'soil_health_card' : form.source);
      fd.append('soilHealthCardNumber', form.soilHealthCardNumber);
      fd.append('crop', form.crop);
      fd.append('growthStage', form.growthStage);
      fd.append(
        'measurements',
        JSON.stringify({
          ph: Number(form.ph),
          nitrogen: Number(form.nitrogen),
          phosphorus: Number(form.phosphorus),
          potassium: Number(form.potassium),
          organicCarbon: form.organicCarbon ? Number(form.organicCarbon) : undefined,
          zinc: form.zinc ? Number(form.zinc) : undefined,
          boron: form.boron ? Number(form.boron) : undefined,
        })
      );
      if (file) fd.append('soilCard', file);

      const resp = await api.post('/soil/analyze', fd);
      setReport(resp.data.data);
      setHistory((prev) => [resp.data.data, ...prev]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Soil & Fertilizer Intelligence</h1>
          <p className="text-sm text-gray-600">
            Enter Soil Health Card lab values to identify deficiencies and get safe, stage-wise nutrient plans.
          </p>
        </div>
        <DataBadge mode="official" label="ICAR Soil Health Card Threshold Norms" />
      </div>

      {error && <ErrorAlert message={error} />}

      <form onSubmit={handleSubmit}>
        <Card className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Crop</label>
              <select
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                {['Onion', 'Wheat', 'Rice', 'Soybean', 'Cotton', 'Tomato', 'Potato', 'Maize', 'Sugarcane', 'Grapes', 'Chilli'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Crop Growth Stage</label>
              <select
                value={form.growthStage}
                onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
              >
                <option value="Basal / Pre-Sowing">Basal / Pre-Sowing</option>
                <option value="Vegetative">Vegetative Growth</option>
                <option value="Flowering / Fruiting">Flowering / Fruiting</option>
                <option value="Maturity">Maturity</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Soil Health Card No. (Optional)</label>
              <input
                type="text"
                placeholder="e.g., MH-PUN-2026-1042"
                value={form.soilHealthCardNumber}
                onChange={(e) => setForm({ ...form, soilHealthCardNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Upload Soil Health Card (Optional)</label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-forest-300 bg-forest-50/50 text-xs font-medium text-forest-800 cursor-pointer">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{file ? file.name : 'Upload PDF / Image'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              ['ph', 'Soil pH *', '0.1'],
              ['nitrogen', 'Nitrogen (kg/ha) *', '1'],
              ['phosphorus', 'Phosphorus (kg/ha) *', '0.5'],
              ['potassium', 'Potassium (kg/ha) *', '1'],
              ['organicCarbon', 'Org. Carbon (%)', '0.01'],
              ['zinc', 'Zinc (ppm)', '0.05'],
              ['boron', 'Boron (ppm)', '0.05'],
            ].map(([key, label, step]) => (
              <div key={key}>
                <label className="block text-xs text-gray-600 mb-1">{label}</label>
                <input
                  type="number"
                  step={step}
                  required={label.includes('*')}
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition inline-flex items-center gap-2"
          >
            <FlaskConical className="w-4 h-4" />
            {loading ? 'Analyzing Soil...' : 'Analyze Soil & Generate Plan'}
          </button>
        </Card>
      </form>

      {report?.analysis && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-900">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{report.analysis.safetyDisclaimer}</p>
          </div>

          {/* Nutrient Deficiencies */}
          <Card className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900">Soil Nutrient Status ({report.crop} · {report.growthStage})</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {report.analysis.deficiencies.map((d: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-cream-100 border border-forest-100">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-gray-900">{d.nutrient}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        d.status.includes('Low') || d.status.includes('Deficient') || d.status.includes('Acidic') || d.status.includes('Alkaline')
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Measured: <strong>{d.measuredValue}</strong> · Optimal: {d.optimalRange}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Fertilizer Recommendations */}
          <Card className="space-y-3">
            <h2 className="text-lg font-bold text-gray-900">Fertilizer Options & Timing</h2>
            {report.analysis.fertilizerRecommendations.length === 0 ? (
              <p className="text-sm text-emerald-700 font-medium">
                Your entered primary NPK levels are within adequate range! Focus on organic carbon & split maintenance doses.
              </p>
            ) : (
              <div className="space-y-3">
                {report.analysis.fertilizerRecommendations.map((rec: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl border border-forest-100 bg-white space-y-1.5">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-bold text-forest-800">{rec.nutrient}</span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-harvest-100 text-amber-900">
                        Approx. Cost: {formatInr(rec.approximateCostInr)}/acre
                      </span>
                    </div>
                    <p className="text-sm text-gray-800">
                      <strong>Options:</strong> {rec.fertilizerOptions.join(' OR ')}
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Guidance:</strong> {rec.dosageGuidance}
                    </p>
                    <p className="text-xs text-gray-600">
                      <strong>Timing:</strong> {rec.applicationTiming}
                    </p>
                    <p className="text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                      <strong>Environmental Note:</strong> {rec.environmentalNote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Organic, Biofertilizers & Irrigation */}
          <div className="grid md:grid-cols-2 gap-5">
            <Card className="space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-forest-800">
                <Leaf className="w-5 h-5" />
                <span>Organic Manure, Compost & Biofertilizers</span>
              </div>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1.5">
                {[...(report.analysis.organicManure || []), ...(report.analysis.compostAndBiofertilizers || [])].map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-sky-800">
                <Droplets className="w-5 h-5" />
                <span>Soil Improvement & Irrigation Scheduling</span>
              </div>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1.5">
                {(report.analysis.soilImprovement || []).map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <div className="p-3 rounded-xl bg-sky-50 text-sky-900 text-sm">
                <strong>Irrigation Advice:</strong> {report.analysis.irrigationScheduling}
              </div>
            </Card>
          </div>
        </div>
      )}

      {history.length > 1 && (
        <Card className="space-y-2">
          <h3 className="font-bold text-gray-900">Previous Soil Reports</h3>
          <div className="space-y-1 text-sm">
            {history.slice(1, 5).map((h) => (
              <div key={h._id} className="flex justify-between py-1.5 border-b border-gray-100">
                <span>{h.crop} ({h.growthStage}) — pH {h.measurements.ph}</span>
                <button
                  type="button"
                  onClick={() => setReport(h)}
                  className="text-forest-700 font-semibold text-xs hover:underline"
                >
                  View Report
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
