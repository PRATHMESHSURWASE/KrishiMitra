import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun,
  TrendingUp,
  Sprout,
  Microscope,
  Store,
  MessageSquareText,
  AlertTriangle,
  Bell,
  CalendarDays,
  Wallet,
  MapPin,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import { api, saveOfflineCache, loadOfflineCache } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n/translations';
import {
  Card,
  StatCard,
  DataBadge,
  LoadingSkeleton,
  ErrorAlert,
  formatInr,
} from '../components/Common';

export function DashboardPage() {
  const { user, language } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offlineNote, setOfflineNote] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/summary')
      .then((res) => {
        if (!active) return;
        setData(res.data.data);
        saveOfflineCache('dashboard', res.data.data);
      })
      .catch((err) => {
        const cached = loadOfflineCache<any>('dashboard');
        if (cached && active) {
          setData(cached.data);
          setOfflineNote(`Showing offline cached dashboard from ${new Date(cached.savedAt).toLocaleString()}.`);
        } else if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error && !data) return <ErrorAlert message={error} />;

  const profile = data?.profile;
  const farm = data?.primaryFarm;
  const weather = data?.weather;
  const mandi = data?.mandiHighlights;
  const fin = data?.financialSummary || { totalExpenses: 0, totalRevenue: 0, netProfit: 0 };

  const locationText = [farm?.village || profile?.village, farm?.district || profile?.district, farm?.state || profile?.state]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      {offlineNote && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-medium text-amber-900">
          {offlineNote}
        </div>
      )}

      {/* Hero Greeting Banner */}
      <div className="bg-forest-800 text-white rounded-3xl p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-forest-200 text-sm font-medium flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            {locationText || 'India · Update your farm location'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {t(language, 'greeting')}, {profile?.farmerName || user?.name || 'Farmer'}!
          </h1>
          <p className="text-sm text-forest-100">
            Active Crops:{' '}
            <strong>
              {(farm?.currentCrops?.length ? farm.currentCrops : profile?.currentCrops)?.join(', ') ||
                'Not set yet'}
            </strong>{' '}
            · Season: <strong>{farm?.farmingSeason || profile?.farmingSeason || 'Kharif'}</strong>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Link
            to="/profit-optimizer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-harvest-500 text-gray-900 font-semibold text-sm hover:bg-harvest-400 transition"
          >
            <TrendingUp className="w-4 h-4" />
            Find Best Market
          </Link>
          <Link
            to="/disease"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 text-white font-medium text-sm hover:bg-white/25 transition"
          >
            <Microscope className="w-4 h-4" />
            Detect Disease
          </Link>
          <Link
            to="/crops"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 text-white font-medium text-sm hover:bg-white/25 transition"
          >
            <Sprout className="w-4 h-4" />
            Recommend Crops
          </Link>
          <Link
            to="/mandi"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 text-white font-medium text-sm hover:bg-white/25 transition"
          >
            <Store className="w-4 h-4" />
            Mandi Prices
          </Link>
          <Link
            to="/assistant"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 text-white font-medium text-sm hover:bg-white/25 transition"
          >
            <MessageSquareText className="w-4 h-4" />
            Ask KrishiMitra AI
          </Link>
        </div>
      </div>

      {/* Weather Warning Banner (if any) */}
      {weather?.officialWarnings?.length > 0 && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm text-rose-900">
              Official Weather Alert: {weather.officialWarnings[0].title}
            </p>
            <p className="text-sm text-rose-800 mt-0.5">
              {weather.officialWarnings[0].description}
            </p>
          </div>
        </div>
      )}

      {/* Top KPI Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Local Weather"
          value={weather ? `${weather.current.temperatureC}°C` : '--'}
          subtext={
            weather
              ? `${weather.current.condition} · Humidity ${weather.current.humidity}%`
              : 'Weather loading'
          }
          icon={<CloudSun className="w-5 h-5" />}
          tone="blue"
        />
        <StatCard
          label="Estimated Farm Net Profit"
          value={formatInr(fin.netProfit)}
          subtext={`Revenue ${formatInr(fin.totalRevenue)} · Expense ${formatInr(fin.totalExpenses)}`}
          icon={<Wallet className="w-5 h-5" />}
          tone={fin.netProfit >= 0 ? 'green' : 'red'}
        />
        <StatCard
          label="Upcoming Activities"
          value={data?.upcomingActivities?.length || 0}
          subtext={
            data?.upcomingActivities?.[0]?.title || 'No pending reminders'
          }
          icon={<CalendarDays className="w-5 h-5" />}
          tone="amber"
        />
        <StatCard
          label="Price Alerts"
          value={data?.alerts?.length || 0}
          subtext={data?.alerts?.[0]?.title || 'Set target mandi prices'}
          icon={<Bell className="w-5 h-5" />}
          tone="green"
        />
      </div>

      {/* Mandi Highlights + Weather Advisory */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Today’s Mandi Highlights</h2>
              <p className="text-xs text-gray-500">Prices in INR per Quintal (100 kg)</p>
            </div>
            <DataBadge
              mode={mandi?.isLive ? 'live' : 'demo'}
              label={mandi?.isLive ? 'AGMARKNET Live' : 'Demo Reference Data'}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2">Commodity</th>
                  <th className="pb-2">Mandi</th>
                  <th className="pb-2 text-right">Modal (₹/q)</th>
                  <th className="pb-2 text-right">Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(mandi?.records || []).map((r: any, i: number) => (
                  <tr key={i}>
                    <td className="py-2.5 font-semibold text-gray-900">{r.commodity}</td>
                    <td className="py-2.5 text-gray-600">
                      {r.mandiName}
                      <span className="block text-[11px] text-gray-400">{r.district}, {r.state}</span>
                    </td>
                    <td className="py-2.5 text-right font-bold text-forest-800">
                      ₹{r.modalPrice?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 text-right text-xs text-gray-500">
                      ₹{r.minPrice}–₹{r.maxPrice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center pt-2">
            <Link to="/mandi" className="text-sm font-semibold text-forest-700 hover:underline inline-flex items-center gap-1">
              Explore all mandis <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/profit-optimizer"
              className="text-sm font-semibold text-amber-700 hover:underline inline-flex items-center gap-1"
            >
              Calculate Net Profit after Freight <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">Agromet Field Advice</h2>
            <DataBadge
              mode={weather?.provider === 'DEMO_OFFLINE_CACHE' ? 'demo' : 'ai'}
              label={weather?.provider === 'IMD_LIVE' ? 'IMD Live' : 'AI Agromet'}
            />
          </div>
          <div className="space-y-3">
            {(weather?.agroAdvisories || []).map((adv: any, i: number) => (
              <div key={i} className="p-3 rounded-xl bg-cream-100 border border-forest-100">
                <p className="text-xs font-bold text-forest-800 uppercase">{adv.category}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{adv.advice}</p>
                <p className="text-xs text-gray-600 mt-1">{adv.reason}</p>
              </div>
            ))}
          </div>
          <Link to="/weather" className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">
            View 5-day forecast <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>
      </div>

      {/* Crop Health, Soil & Recommended Crops Summary */}
      <div className="grid md:grid-cols-3 gap-5">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-forest-800 font-bold">
            <Sprout className="w-5 h-5" />
            <span>Recommended Crops</span>
          </div>
          {data?.recommendedCrops?.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {data.recommendedCrops.map((c: any) => (
                <li key={c.cropName} className="flex justify-between items-center py-1 border-b border-gray-100">
                  <span className="font-medium">{c.cropName}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-800">
                    {c.suitabilityScore}% match
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">Run AI Crop Advisor to see the top 5 profitable crops for your plot.</p>
          )}
          <Link to="/crops" className="text-sm font-semibold text-forest-700 hover:underline inline-flex items-center gap-1">
            Open Crop Advisor <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-forest-800 font-bold">
            <FlaskConical className="w-5 h-5" />
            <span>Soil & Fertilizer Status</span>
          </div>
          {data?.latestSoil ? (
            <div className="text-sm space-y-1.5">
              <p>
                Crop: <strong>{data.latestSoil.crop}</strong> ({data.latestSoil.growthStage})
              </p>
              <p className="text-gray-600">
                pH {data.latestSoil.measurements.ph} · N {data.latestSoil.measurements.nitrogen} · P{' '}
                {data.latestSoil.measurements.phosphorus} · K {data.latestSoil.measurements.potassium} kg/ha
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Enter your Soil Health Card values to get safe NPK & organic fertilizer guidance.</p>
          )}
          <Link to="/soil" className="text-sm font-semibold text-forest-700 hover:underline inline-flex items-center gap-1">
            Open Soil Intelligence <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-forest-800 font-bold">
            <Microscope className="w-5 h-5" />
            <span>Crop Health Summary</span>
          </div>
          {data?.latestDisease ? (
            <div className="text-sm space-y-1.5">
              <p className="font-semibold text-gray-900">{data.latestDisease.result.possibleDisease}</p>
              <p className="text-xs text-gray-600">
                Crop: {data.latestDisease.selectedCrop} · Severity: {data.latestDisease.result.severityEstimate}
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Upload or capture a leaf photo anytime for rapid disease screening.</p>
          )}
          <Link to="/disease" className="text-sm font-semibold text-forest-700 hover:underline inline-flex items-center gap-1">
            Open AI Crop Doctor <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>
      </div>
    </div>
  );
}
