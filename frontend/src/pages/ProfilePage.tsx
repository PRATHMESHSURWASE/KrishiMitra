import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LangCode } from '../i18n/translations';
import { Card, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function ProfilePage() {
  const { setLanguage, refreshUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [farms, setFarms] = useState<any[]>([]);
  const [newFarm, setNewFarm] = useState({
    name: '',
    state: 'Maharashtra',
    district: 'Pune',
    area: '2',
    areaUnit: 'acre',
    soilType: 'Black Cotton (Regur)',
    irrigationAvailability: 'Partial',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/profile');
      setProfile(resp.data.data.profile);
      setFarms(resp.data.data.farms || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const resp = await api.put('/profile', profile);
      setProfile(resp.data.data.profile);
      if (profile.preferredLanguage) setLanguage(profile.preferredLanguage as LangCode);
      await refreshUser();
      setMsg('Farmer profile updated successfully.');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const resp = await api.post('/profile/farms', newFarm);
      setFarms((prev) => [resp.data.data, ...prev]);
      setNewFarm({ ...newFarm, name: '' });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteFarm = async (id: string) => {
    await api.delete(`/profile/farms/${id}`);
    setFarms((prev) => prev.filter((f) => f._id !== id));
  };

  if (loading) return <LoadingSkeleton rows={3} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Farmer Profile & Multi-Plot Settings</h1>
        <p className="text-sm text-gray-600">
          Manage your account language, farm location, and multiple agricultural plots.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">{msg}</div>}

      {profile && (
        <form onSubmit={handleSaveProfile}>
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Profile Information</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Farmer Name</label>
                <input
                  type="text"
                  value={profile.farmerName || ''}
                  onChange={(e) => setProfile({ ...profile, farmerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Language</label>
                <select
                  value={profile.preferredLanguage || 'en'}
                  onChange={(e) => setProfile({ ...profile, preferredLanguage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">State</label>
                <input
                  type="text"
                  value={profile.state || ''}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">District</label>
                <input
                  type="text"
                  value={profile.district || ''}
                  onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Village</label>
                <input
                  type="text"
                  value={profile.village || ''}
                  onChange={(e) => setProfile({ ...profile, village: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Season</label>
                <select
                  value={profile.farmingSeason || 'Kharif'}
                  onChange={(e) => setProfile({ ...profile, farmingSeason: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                >
                  {['Kharif', 'Rabi', 'Zaid', 'Perennial'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-forest-700 text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-forest-800"
            >
              <Save className="w-4 h-4" />
              Save Profile Changes
            </button>
          </Card>
        </form>
      )}

      {/* Multi-farm Management */}
      <Card className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Saved Farms & Agricultural Plots</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {farms.map((f) => (
            <div key={f._id} className="p-4 rounded-xl bg-cream-100 border border-forest-100 flex justify-between items-start">
              <div className="text-sm">
                <p className="font-bold text-gray-900">
                  {f.name} {f.isPrimary && <span className="text-[11px] bg-forest-700 text-white px-2 py-0.5 rounded-full ml-1">Primary</span>}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {f.district}, {f.state} · {f.area} {f.areaUnit}
                </p>
                <p className="text-xs text-gray-500">
                  Soil: {f.soilType} · Irrigation: {f.irrigationAvailability}
                </p>
              </div>
              <button type="button" onClick={() => handleDeleteFarm(f._id)} className="text-gray-400 hover:text-rose-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddFarm} className="grid sm:grid-cols-5 gap-3 pt-3 border-t border-gray-100 items-end">
          <input
            type="text"
            required
            placeholder="Plot Name (e.g., Riverbank Plot)"
            value={newFarm.name}
            onChange={(e) => setNewFarm({ ...newFarm, name: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <input
            type="text"
            required
            placeholder="District"
            value={newFarm.district}
            onChange={(e) => setNewFarm({ ...newFarm, district: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <input
            type="number"
            required
            step="0.1"
            min="0.1"
            placeholder="Area (acres)"
            value={newFarm.area}
            onChange={(e) => setNewFarm({ ...newFarm, area: e.target.value })}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-xl bg-forest-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Plot
          </button>
        </form>
      </Card>
    </div>
  );
}
