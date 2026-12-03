import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Compass, AlertTriangle, ExternalLink } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton } from '../components/Common';

const pinIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function BhuvanPicker({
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
  return (
    <Marker position={[lat, lng]} icon={pinIcon}>
      <Popup>Selected Point: {lat}, {lng}</Popup>
    </Marker>
  );
}

export function LandIntelligencePage() {
  const [coords, setCoords] = useState({ lat: 18.5204, lng: 73.8567 });
  const [state, setState] = useState('Maharashtra');
  const [district, setDistrict] = useState('Pune');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchIntel = async (lat = coords.lat, lng = coords.lng) => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.get('/land-intelligence', {
        params: { state, district, lat, lng },
      });
      setData(resp.data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntel();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Land Intelligence & ISRO Bhuvan</h1>
          <p className="text-sm text-gray-600">
            Tap a farm location on the map to inspect regional Land Use, Soil, Geomorphology, Watershed & Groundwater Prospects.
          </p>
        </div>
        <DataBadge
          mode={data?.integrationStatus === 'BHUVAN_LIVE' ? 'live' : 'demo'}
          label={data?.integrationStatus === 'BHUVAN_LIVE' ? 'ISRO Bhuvan Live' : 'Extensible Bhuvan Layer'}
        />
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-950">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong>Important Scientific Limitation:</strong>{' '}
          {data?.limitationsAndDisclaimer?.importantWarning ||
            'Groundwater prospect maps are 1:50,000 regional geological indicators, NOT live underground water sensors. They cannot prove whether a specific borewell has water.'}
        </div>
      </div>

      {error && <ErrorAlert message={error} />}

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-2 gap-2">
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
          </div>
          <div className="h-80 rounded-2xl overflow-hidden border border-forest-100">
            <MapContainer center={[coords.lat, coords.lng]} zoom={7} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <BhuvanPicker
                lat={coords.lat}
                lng={coords.lng}
                onPick={(lat, lng) => {
                  setCoords({ lat, lng });
                  fetchIntel(lat, lng);
                }}
              />
            </MapContainer>
          </div>
          <p className="text-xs text-gray-500">
            Selected Coordinates: <strong>{coords.lat}, {coords.lng}</strong> · Tap map to update.
          </p>
        </Card>

        <div className="lg:col-span-6 space-y-4">
          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : (
            data && (
              <>
                <Card className="space-y-3">
                  <div className="flex items-center gap-2 font-bold text-forest-800">
                    <Compass className="w-5 h-5" />
                    <span>Geospatial & Hydrological Summary</span>
                  </div>
                  <div className="divide-y divide-gray-100 text-sm">
                    {[
                      ['Land Use / Land Cover', data.layers.landUseLandCover],
                      ['Soil Thematic Class', data.layers.soilThematicClass],
                      ['Geomorphology', data.layers.geomorphology],
                      ['Groundwater Prospects (Regional)', data.layers.groundwaterProspects],
                      ['Water-Resource Potential', data.layers.waterResourcePotential],
                      ['Slope Category', data.layers.slopeCategory],
                      ['Watershed Basin', data.layers.watershedBasin],
                      ['Flood Hazard Risk', data.layers.floodHazardRisk],
                      ['Nearby Water Bodies', (data.layers.nearbyWaterBodies || []).join(', ')],
                    ].map(([k, v]) => (
                      <div key={k} className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span className="font-medium text-gray-500">{k}</span>
                        <span className="font-semibold text-gray-900 sm:text-right">{v}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="space-y-2 text-xs text-gray-600">
                  <p><strong>Spatial Scale:</strong> {data.limitationsAndDisclaimer.scale}</p>
                  <p><strong>Dataset Note:</strong> {data.limitationsAndDisclaimer.apiSetupNote}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={data.bhuvanPortalLinks.mainPortal}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-forest-700 hover:underline"
                    >
                      ISRO Bhuvan Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={data.bhuvanPortalLinks.groundwaterProspects}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-forest-700 hover:underline"
                    >
                      Bhuvan Groundwater Viewer <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </Card>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
