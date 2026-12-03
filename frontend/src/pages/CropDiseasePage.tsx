import React, { useEffect, useState } from 'react';
import { Microscope, Camera, Upload, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api, saveOfflineCache, loadOfflineCache } from '../api/client';
import { Card, DataBadge, ErrorAlert } from '../components/Common';

const SUPPORTED_CROPS = [
  'Tomato',
  'Potato',
  'Onion',
  'Cotton',
  'Soybean',
  'Wheat',
  'Rice',
  'Maize',
  'Grapes',
  'Sugarcane',
  'Chilli',
];

export function CropDiseasePage() {
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [report, setReport] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/disease/history')
      .then((res) => {
        setHistory(res.data.data || []);
        saveOfflineCache('disease_history', res.data.data || []);
        if (res.data.data?.[0]) setReport(res.data.data[0]);
      })
      .catch(() => {
        const cached = loadOfflineCache<any[]>('disease_history');
        if (cached) {
          setHistory(cached.data);
          if (cached.data[0]) setReport(cached.data[0]);
        }
      });
  }, []);

  const handleFileChange = (f: File | null) => {
    setFile(f);
    if (f) {
      setPreviewUrl(URL.createObjectURL(f));
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload or capture a crop leaf photograph first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('selectedCrop', selectedCrop);
      fd.append('image', file);
      const resp = await api.post('/disease/detect', fd);
      setReport(resp.data.data);
      const updated = [resp.data.data, ...history];
      setHistory(updated);
      saveOfflineCache('disease_history', updated);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const res = report?.result;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Crop Disease Detection</h1>
          <p className="text-sm text-gray-600">
            Upload or capture a clear daylight leaf photo for rapid visual disease screening and safe treatment guidance.
          </p>
        </div>
        <DataBadge mode="ai" label="Visual Screening (Not a Lab Diagnosis)" />
      </div>

      {error && <ErrorAlert message={error} />}

      <form onSubmit={handleAnalyze}>
        <Card className="space-y-4">
          <div className="grid md:grid-cols-2 gap-5 items-center">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Select Affected Crop
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  {SUPPORTED_CROPS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="flex-1 min-w-[150px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-forest-300 bg-forest-50 text-forest-800 font-semibold text-sm cursor-pointer hover:bg-forest-100">
                  <Upload className="w-4 h-4" />
                  Upload Leaf Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  />
                </label>

                <label className="flex-1 min-w-[150px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-forest-300 bg-white text-forest-800 font-semibold text-sm cursor-pointer hover:bg-forest-50">
                  <Camera className="w-4 h-4" />
                  Use Camera
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Microscope className="w-4 h-4" />
                {loading ? 'Analyzing Leaf Image...' : 'Analyze Crop Health'}
              </button>
            </div>

            <div className="h-56 rounded-2xl border border-dashed border-gray-300 bg-cream-100 flex items-center justify-center overflow-hidden">
              {previewUrl ? (
                <img src={previewUrl} alt="Selected leaf preview" className="h-full w-full object-contain" />
              ) : (
                <div className="text-center p-4 text-sm text-gray-500">
                  Leaf image preview will appear here. Take a close-up photo in natural sunlight for best results.
                </div>
              )}
            </div>
          </div>
        </Card>
      </form>

      {res && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                  res.isUncertain
                    ? 'bg-amber-100 text-amber-900'
                    : res.diagnosisStatus === 'LIKELY_HEALTHY'
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                {res.diagnosisStatus?.replace(/_/g, ' ')} · Confidence {Math.round((res.confidenceScore || 0) * 100)}%
              </span>
              <h2 className="text-xl font-bold text-gray-900">{res.possibleDisease}</h2>
              <p className="text-sm text-gray-600">
                Crop: <strong>{res.identifiedCrop}</strong> · Estimated Severity: <strong>{res.severityEstimate}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>{res.safetyInstructions}</div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-cream-100 space-y-2">
              <h3 className="font-bold text-gray-900">Observed Symptoms</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {(res.symptoms || []).map((s: string, i: number) => <li key={i}>{s}</li>)}
              </ul>
              <h3 className="font-bold text-gray-900 pt-2">Possible Causes</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {(res.possibleCauses || []).map((s: string, i: number) => <li key={i}>{s}</li>)}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-forest-50/70 space-y-2">
              <h3 className="font-bold text-forest-900">Suggested & Organic Care</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {(res.suggestedTreatments || []).map((s: string, i: number) => <li key={i}>{s}</li>)}
              </ul>
              <h3 className="font-bold text-forest-900 pt-2">Organic Options</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {(res.organicTreatments || []).map((s: string, i: number) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-1.5">Preventive Measures</h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {(res.preventiveMeasures || []).map((s: string, i: number) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-forest-200 bg-white flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-gray-900">When to Consult an Agricultural Expert</h3>
                <p className="text-gray-700 mt-1">{res.whenToConsultExpert}</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {history.length > 0 && (
        <Card className="space-y-3">
          <h3 className="text-lg font-bold text-gray-900">Saved Disease Inspection History</h3>
          <div className="divide-y divide-gray-100 text-sm">
            {history.map((item) => (
              <div key={item._id} className="py-2.5 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-semibold text-gray-900">{item.selectedCrop}</span> —{' '}
                  <span className="text-gray-700">{item.result?.possibleDisease}</span>
                  <span className="block text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setReport(item)}
                  className="text-xs font-semibold text-forest-700 hover:underline"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
