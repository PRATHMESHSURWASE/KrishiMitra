import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, ArrowRight, SkipForward } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LangCode } from '../i18n/translations';
import { Card, ErrorAlert } from '../components/Common';

// Fix default marker icon path in bundled Leaflet
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function LocationPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4)));
    },
  });
  return <Marker position={[lat, lng]} icon={markerIcon} />;
}

export function OnboardingPage() {
  const { user, refreshUser, language, setLanguage } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    farmerName: user?.name || '',
    preferredLanguage: (user?.preferredLanguage || language) as LangCode,
    state: 'Maharashtra',
    district: 'Pune',
    village: '',
    coordinates: { lat: 18.5204, lng: 73.8567 },
    totalLandArea: '4',
    landAreaUnit: 'acre',
    soilType: 'Unknown',
    irrigationAvailability: 'Partial',
    waterSource: 'Borewell',
    currentCropsText: 'Onion, Wheat',
    farmingSeason: 'Rabi',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setError('GPS location is not supported on this browser. Tap the map to select your farm.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          coordinates: {
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4)),
          },
        }));
      },
      () => setError('Unable to read GPS location. Tap anywhere on the map instead.')
    );
  };

  const handleSave = async (e?: React.FormEvent, skipOptional = false) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.put('/profile', {
        farmerName: form.farmerName || user?.name,
        preferredLanguage: form.preferredLanguage,
        state: form.state,
        district: form.district,
        village: skipOptional ? '' : form.village,
        coordinates: form.coordinates,
        totalLandArea: skipOptional ? 0 : Number(form.totalLandArea) || 0,
        landAreaUnit: form.landAreaUnit,
        soilType: skipOptional ? 'Unknown' : form.soilType,
        irrigationAvailability: skipOptional ? 'Unknown' : form.irrigationAvailability,
        waterSource: skipOptional ? 'Unknown' : form.waterSource,
        currentCrops: skipOptional
          ? []
          : form.currentCropsText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
        farmingSeason: form.farmingSeason,
        markOnboardingComplete: true,
      });
      setLanguage(form.preferredLanguage);
      await refreshUser();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Welcome to KrishiMitra, {user?.name}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Set up your farm profile so recommendations, weather, and mandi prices match your land. Optional fields can be skipped and updated anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSave(undefined, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-forest-200 bg-white text-sm font-semibold text-forest-800 hover:bg-forest-50"
          >
            <SkipForward className="w-4 h-4" />
            Skip for Now
          </button>
        </div>

        {error && <ErrorAlert message={error} />}

        <form onSubmit={(e) => handleSave(e, false)} className="space-y-6">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">1. Personal & Location Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Farmer Name</label>
                <input
                  type="text"
                  required
                  value={form.farmerName}
                  onChange={(e) => setForm({ ...form, farmerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as LangCode })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native} ({l.label})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  {[
                    'Maharashtra',
                    'Madhya Pradesh',
                    'Punjab',
                    'Haryana',
                    'Gujarat',
                    'Rajasthan',
                    'Uttar Pradesh',
                    'Karnataka',
                    'Andhra Pradesh',
                    'Telangana',
                    'Tamil Nadu',
                    'Kerala',
                    'West Bengal',
                    'Bihar',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  placeholder="e.g., Pune, Nashik, Indore"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Village / Taluka (Optional)
                </label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                  placeholder="Enter village name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Farm Location on Map ({form.coordinates.lat}, {form.coordinates.lng})
                </label>
                <button
                  type="button"
                  onClick={handleUseGPS}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-50 text-forest-800 text-xs font-semibold hover:bg-forest-100"
                >
                  <LocateFixed className="w-4 h-4" />
                  Use My Current GPS
                </button>
              </div>
              <div className="h-56 rounded-2xl overflow-hidden border border-forest-100">
                <MapContainer
                  center={[form.coordinates.lat, form.coordinates.lng]}
                  zoom={7}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationPicker
                    lat={form.coordinates.lat}
                    lng={form.coordinates.lng}
                    onPick={(lat, lng) => setForm((p) => ({ ...p, coordinates: { lat, lng } }))}
                  />
                </MapContainer>
              </div>
              <p className="text-xs text-gray-500">Tap anywhere on the map to pin your farm plot.</p>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900">2. Land, Soil & Irrigation (Optional)</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Land Area</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.totalLandArea}
                  onChange={(e) => setForm({ ...form, totalLandArea: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                <select
                  value={form.landAreaUnit}
                  onChange={(e) => setForm({ ...form, landAreaUnit: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="acre">Acre</option>
                  <option value="hectare">Hectare</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Farming Season</label>
                <select
                  value={form.farmingSeason}
                  onChange={(e) => setForm({ ...form, farmingSeason: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="Kharif">Kharif (Monsoon)</option>
                  <option value="Rabi">Rabi (Winter)</option>
                  <option value="Zaid">Zaid (Summer)</option>
                  <option value="Perennial">Perennial</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Soil Type (if known)</label>
                <select
                  value={form.soilType}
                  onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="Unknown">Not Sure / Unknown</option>
                  <option value="Black Cotton (Regur)">Black Cotton (Regur)</option>
                  <option value="Alluvial">Alluvial</option>
                  <option value="Red & Yellow">Red & Yellow</option>
                  <option value="Loamy">Loamy</option>
                  <option value="Laterite">Laterite</option>
                  <option value="Sandy / Arid">Sandy / Arid</option>
                  <option value="Clayey">Clayey</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Irrigation Availability</label>
                <select
                  value={form.irrigationAvailability}
                  onChange={(e) => setForm({ ...form, irrigationAvailability: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="Full">Full Year-Round</option>
                  <option value="Partial">Partial / Seasonal</option>
                  <option value="Rainfed">Rainfed Only</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Water Source</label>
                <select
                  value={form.waterSource}
                  onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="Borewell">Borewell</option>
                  <option value="Drip/Sprinkler">Drip / Sprinkler</option>
                  <option value="Canal">Canal</option>
                  <option value="Well">Open Well</option>
                  <option value="River/Pond">River / Farm Pond</option>
                  <option value="Rainwater">Rainwater Only</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Crops (comma separated, optional)
                </label>
                <input
                  type="text"
                  value={form.currentCropsText}
                  onChange={(e) => setForm({ ...form, currentCropsText: e.target.value })}
                  placeholder="e.g., Onion, Wheat, Soybean"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
                />
              </div>
            </div>
          </Card>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 transition flex items-center justify-center gap-2"
          >
            {saving ? 'Saving Farm Profile...' : 'Save & Open Farmer Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
