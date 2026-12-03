import { useEffect, useState } from 'react';
import { MapPin, Phone, Search } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function ServicesPage() {
  const [district, setDistrict] = useState('Pune');
  const [state, setState] = useState('Maharashtra');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.get('/services/nearby', { params: { district, state } });
      setData(resp.data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nearby Agricultural Services</h1>
          <p className="text-sm text-gray-600">
            Find KVK experts, soil testing labs, cold storage, equipment rentals, and seed/fertilizer suppliers.
          </p>
        </div>
        {data && (
          <DataBadge
            mode={data.source?.includes('OPENSTREETMAP') ? 'live' : 'demo'}
            label={data.source?.includes('OPENSTREETMAP') ? 'OpenStreetMap + Directory' : 'Reference Agri Directory'}
          />
        )}
      </div>

      <Card className="grid sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="State"
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
        />
        <input
          type="text"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="District"
          className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
        />
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 rounded-xl bg-forest-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5"
        >
          <Search className="w-4 h-4" />
          Find Nearby Services
        </button>
      </Card>

      {error && <ErrorAlert message={error} />}
      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(data?.services || []).map((svc: any, i: number) => (
            <Card key={i} className="space-y-2">
              <div className="flex justify-between items-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-forest-50 text-forest-800">
                  {svc.category}
                </span>
                <span className="text-xs font-semibold text-gray-500">~{svc.distanceKm} km away</span>
              </div>
              <h2 className="text-base font-bold text-gray-900">{svc.name}</h2>
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                {svc.address}
              </p>
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                {svc.phone}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
