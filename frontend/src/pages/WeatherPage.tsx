import React, { useEffect, useState } from 'react';
import { CloudSun, Wind, Droplets, AlertTriangle, Search } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function WeatherPage() {
  const [state, setState] = useState('Maharashtra');
  const [district, setDistrict] = useState('Pune');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWeather = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.get('/weather', { params: { state, district } });
      setData(resp.data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Weather & Agromet Intelligence</h1>
          <p className="text-sm text-gray-600">
            Location-specific weather forecasts, official severe weather warnings, and spraying/irrigation advisories.
          </p>
        </div>
        {data && (
          <DataBadge
            mode={data.provider === 'DEMO_OFFLINE_CACHE' ? 'demo' : 'live'}
            label={
              data.provider === 'IMD_LIVE'
                ? 'IMD Official Feed'
                : data.provider === 'OPEN_METEO_LIVE'
                ? 'Open-Meteo Live Feed'
                : 'Offline Cached Forecast'
            }
          />
        )}
      </div>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadWeather();
          }}
          className="grid sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="State (e.g., Maharashtra)"
            className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="District (e.g., Pune)"
            className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-forest-700 text-white font-semibold text-sm hover:bg-forest-800 inline-flex items-center justify-center gap-1.5"
          >
            <Search className="w-4 h-4" />
            Update Location Forecast
          </button>
        </form>
      </Card>

      {error && <ErrorAlert message={error} />}
      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        data && (
          <>
            <p className="text-xs text-gray-500">{data.providerNote}</p>

            {data.officialWarnings?.length > 0 && (
              <div className="space-y-2">
                {data.officialWarnings.map((w: any, i: number) => (
                  <div key={i} className="rounded-2xl border border-rose-300 bg-rose-50 p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[11px] font-bold uppercase text-rose-700">{w.source}</span>
                      <h3 className="font-bold text-rose-900">{w.title}</h3>
                      <p className="text-sm text-rose-800">{w.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Card className="grid sm:grid-cols-4 gap-4 items-center">
              <div>
                <p className="text-xs font-semibold text-gray-500">{data.district}, {data.state}</p>
                <p className="text-4xl font-extrabold text-forest-800 mt-1">{data.current.temperatureC}°C</p>
                <p className="text-sm font-medium text-gray-700">{data.current.condition}</p>
              </div>
              <div className="text-sm space-y-1">
                <p>Max / Min: <strong>{data.current.maxTempC}° / {data.current.minTempC}°C</strong></p>
                <p className="flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-sky-600" />
                  Humidity: <strong>{data.current.humidity}%</strong>
                </p>
              </div>
              <div className="text-sm space-y-1">
                <p className="flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-forest-700" />
                  Wind: <strong>{data.current.windSpeedKmh} km/h ({data.current.windDirection})</strong>
                </p>
                <p className="flex items-center gap-1.5">
                  <CloudSun className="w-4 h-4 text-amber-600" />
                  Rainfall today: <strong>{data.current.rainfallMm} mm</strong>
                </p>
              </div>
              <div className="text-xs text-gray-500">
                Updated: {new Date(data.fetchedAt).toLocaleString()}
              </div>
            </Card>

            {/* 5-day forecast */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {data.forecast5Day.map((d: any) => (
                <Card key={d.date} className="text-center space-y-1.5 p-4">
                  <p className="text-xs font-bold text-gray-500">{d.date}</p>
                  <p className="text-sm font-semibold text-gray-900">{d.condition}</p>
                  <p className="text-lg font-bold text-forest-800">
                    {d.maxTempC}° / {d.minTempC}°
                  </p>
                  <p className="text-xs text-sky-700">Rain: {d.rainfallMm} mm</p>
                  <p className="text-[11px] text-gray-500">Wind: {d.windSpeedKmh} km/h</p>
                </Card>
              ))}
            </div>

            {/* AI Agromet Advisories (explicitly separated from official warnings) */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">AI-Generated Farming Advisories</h2>
                <DataBadge mode="ai" label="Advisory Suggestion (Not Official IMD Warning)" />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {data.agroAdvisories.map((adv: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl bg-cream-100 border border-forest-100 space-y-1">
                    <p className="text-xs font-bold uppercase text-forest-800">{adv.category}</p>
                    <p className="font-semibold text-sm text-gray-900">{adv.advice}</p>
                    <p className="text-xs text-gray-600">{adv.reason}</p>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )
      )}
    </div>
  );
}
