import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Search, Star, Bell, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, EmptyState, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function MandiPricesPage() {
  const [commodity, setCommodity] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [feed, setFeed] = useState<any>(null);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('km_fav_mandis') || '[]');
    } catch {
      return [];
    }
  });
  const [alertPrice, setAlertPrice] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPrices = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.get('/mandi/prices', {
        params: {
          commodity: commodity || undefined,
          state: stateFilter || undefined,
          district: districtFilter || undefined,
        },
      });
      setFeed(resp.data.data);
      if (resp.data.data?.records?.length > 0) {
        setSelectedRecord(resp.data.data.records[0]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const toggleFavorite = (key: string) => {
    const next = favorites.includes(key) ? favorites.filter((x) => x !== key) : [...favorites, key];
    setFavorites(next);
    localStorage.setItem('km_fav_mandis', JSON.stringify(next));
  };

  const handleSetAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord || !alertPrice) return;
    try {
      const resp = await api.post('/alerts/price', {
        commodity: selectedRecord.commodity,
        mandiName: selectedRecord.mandiName,
        targetPrice: Number(alertPrice),
      });
      setAlertMsg(resp.data.data.title);
      setAlertPrice('');
    } catch (err: any) {
      setAlertMsg(err.message);
    }
  };

  const records = feed?.records || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mandi Price Intelligence</h1>
          <p className="text-sm text-gray-600">
            Search Indian APMC & eNAM commodity prices in INR per Quintal (100 kg).
          </p>
        </div>
        <DataBadge
          mode={feed?.isLive ? 'live' : 'demo'}
          label={
            feed?.isLive
              ? 'AGMARKNET Live API'
              : `Demo Reference · Updated ${feed?.lastUpdated ? new Date(feed.lastUpdated).toLocaleDateString() : 'Today'}`
          }
        />
      </div>

      {feed?.message && !feed?.isLive && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-900">
          {feed.message}
        </div>
      )}

      {error && <ErrorAlert message={error} />}

      {/* Search & Filters */}
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchPrices();
          }}
          className="grid sm:grid-cols-4 gap-3"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Commodity</label>
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
            >
              <option value="">All Commodities</option>
              {['Onion', 'Tomato', 'Potato', 'Wheat', 'Rice', 'Soybean', 'Cotton', 'Grapes', 'Chilli', 'Maize'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
            <input
              type="text"
              placeholder="e.g., Maharashtra, Punjab"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">District</label>
            <input
              type="text"
              placeholder="e.g., Nashik, Pune"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-forest-700 text-white font-semibold text-sm hover:bg-forest-800 inline-flex items-center justify-center gap-1.5"
            >
              <Search className="w-4 h-4" />
              Filter Prices
            </button>
          </div>
        </form>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : records.length === 0 ? (
        <EmptyState
          title="No Mandi Prices Found"
          description="Try clearing the state or district filter to view available reference or live mandi quotes."
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                  <th className="pb-2">Fav</th>
                  <th className="pb-2">Commodity</th>
                  <th className="pb-2">Mandi / District</th>
                  <th className="pb-2 text-right">Min–Max</th>
                  <th className="pb-2 text-right">Modal (₹/q)</th>
                  <th className="pb-2 text-right">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((r: any, i: number) => {
                  const key = `${r.commodity}-${r.mandiName}`;
                  const isFav = favorites.includes(key);
                  const diff = r.previousModalPrice ? r.modalPrice - r.previousModalPrice : 0;
                  const active = selectedRecord?.mandiName === r.mandiName && selectedRecord?.commodity === r.commodity;
                  return (
                    <tr
                      key={i}
                      onClick={() => setSelectedRecord(r)}
                      className={`cursor-pointer hover:bg-forest-50/50 ${active ? 'bg-forest-50' : ''}`}
                    >
                      <td className="py-2.5" onClick={(e) => { e.stopPropagation(); toggleFavorite(key); }}>
                        <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : 'text-gray-300'}`} />
                      </td>
                      <td className="py-2.5 font-semibold text-gray-900">
                        {r.commodity}
                        <span className="block text-[11px] text-gray-400">{r.variety}</span>
                      </td>
                      <td className="py-2.5 text-gray-700">
                        {r.mandiName}
                        <span className="block text-[11px] text-gray-400">{r.district}, {r.state}</span>
                      </td>
                      <td className="py-2.5 text-right text-xs text-gray-600">
                        ₹{r.minPrice}–₹{r.maxPrice}
                      </td>
                      <td className="py-2.5 text-right font-bold text-forest-800">
                        ₹{r.modalPrice?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 text-right text-xs font-semibold">
                        {diff >= 0 ? (
                          <span className="text-emerald-700 inline-flex items-center">
                            <ArrowUpRight className="w-3.5 h-3.5" />+₹{diff}
                          </span>
                        ) : (
                          <span className="text-rose-700 inline-flex items-center">
                            <ArrowDownRight className="w-3.5 h-3.5" />₹{diff}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* Historical Trend + Price Alert */}
          <div className="lg:col-span-5 space-y-5">
            {selectedRecord && (
              <>
                <Card className="space-y-3">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {selectedRecord.commodity} · {selectedRecord.mandiName}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Arrivals: {selectedRecord.arrivalQuintals ? `${selectedRecord.arrivalQuintals} quintals` : 'Not reported'} · Date:{' '}
                      {new Date(selectedRecord.marketDate).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedRecord.historicalPrices?.length > 0 ? (
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedRecord.historicalPrices}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                          <Tooltip />
                          <Line type="monotone" dataKey="modalPrice" name="Modal ₹/q" stroke="#1B5E20" strokeWidth={2.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">7-day historical trend chart unavailable for this live quote.</p>
                  )}
                </Card>

                <Card className="space-y-3">
                  <div className="flex items-center gap-2 font-bold text-gray-900">
                    <Bell className="w-4 h-4 text-amber-600" />
                    <span>Set Target Price Alert</span>
                  </div>
                  <form onSubmit={handleSetAlert} className="flex gap-2">
                    <input
                      type="number"
                      required
                      placeholder={`Target ₹/q (now ₹${selectedRecord.modalPrice})`}
                      value={alertPrice}
                      onChange={(e) => setAlertPrice(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-harvest-500 text-gray-900 font-semibold text-sm hover:bg-harvest-400"
                    >
                      Set Alert
                    </button>
                  </form>
                  {alertMsg && <p className="text-xs font-medium text-forest-800">{alertMsg}</p>}
                </Card>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
