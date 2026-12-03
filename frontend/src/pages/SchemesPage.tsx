import { useEffect, useState } from 'react';
import { Landmark, ExternalLink, Search, AlertCircle } from 'lucide-react';
import { api } from '../api/client';
import { Card, DataBadge, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function SchemesPage() {
  const [schemes, setSchemes] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSchemes = async () => {
    setLoading(true);
    setError('');
    try {
      const [sResp, nResp] = await Promise.all([
        api.get('/schemes', { params: { category, search: search || undefined } }),
        api.get('/news'),
      ]);
      setSchemes(sResp.data.data || []);
      setNews(nResp.data.data?.items || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchemes();
  }, [category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Government Schemes & Verified News</h1>
          <p className="text-sm text-gray-600">
            Central and state agricultural support schemes with official application portals.
          </p>
        </div>
        <DataBadge mode="official" label="Verified Official Portal Links" />
      </div>

      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-900 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          KrishiMitra displays official eligibility criteria for reference only and does not claim automatic eligibility. Always verify your land & Aadhaar status on the official portal.
        </span>
      </div>

      <Card className="flex flex-wrap gap-3 items-center">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadSchemes()}
            placeholder="Search PM-KISAN, crop insurance, irrigation..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
        >
          {['All', 'Income Support', 'Crop Insurance', 'Soil Health', 'Irrigation', 'Credit', 'Market & Storage'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadSchemes}
          className="px-4 py-2 rounded-xl bg-forest-700 text-white text-sm font-semibold"
        >
          Search
        </button>
      </Card>

      {error && <ErrorAlert message={error} />}
      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {schemes.map((s) => (
            <Card key={s.code} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-50 text-forest-800">
                    {s.level} · {s.category}
                  </span>
                  <Landmark className="w-4 h-4 text-forest-700" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">{s.name}</h2>
                <p className="text-sm text-gray-600">{s.summary}</p>
                <div className="text-xs text-gray-700 space-y-1 pt-1">
                  <p className="font-bold text-gray-900">Key Benefits:</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {(s.benefits || []).map((b: string, i: number) => <li key={i}>{b}</li>)}
                  </ul>
                  <p className="font-bold text-gray-900 pt-1">Eligibility Criteria:</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {(s.eligibilityCriteria || []).map((b: string, i: number) => <li key={i}>{b}</li>)}
                  </ul>
                  <p className="text-gray-500 pt-1">
                    <strong>Documents:</strong> {(s.requiredDocuments || []).join(', ')}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-gray-500">{s.officialSourceName}</span>
                <a
                  href={s.officialApplyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-forest-700 text-white text-xs font-semibold hover:bg-forest-800 shrink-0"
                >
                  Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Official Agricultural News & Bulletins */}
      {news.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Agricultural News & Official Bulletins</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {news.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-cream-100 border border-forest-100 space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-forest-800">{item.category}</span>
                <h3 className="font-bold text-sm text-gray-900">{item.title}</h3>
                <p className="text-xs text-gray-600">{item.summary}</p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline pt-1"
                >
                  {item.source} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
