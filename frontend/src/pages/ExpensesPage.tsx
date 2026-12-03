import React, { useEffect, useState } from 'react';
import { Wallet, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { Card, StatCard, ErrorAlert, LoadingSkeleton, formatInr } from '../components/Common';

export function ExpensesPage() {
  const [data, setData] = useState<any>({ entries: [], summary: { totalExpenses: 0, totalRevenue: 0, netProfit: 0, profitPerAcre: 0 } });
  const [form, setForm] = useState({
    cropName: 'Onion',
    entryType: 'expense',
    category: 'Seeds',
    amountInr: '',
    areaAcres: '2.5',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/expenses');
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

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/expenses', form);
      setForm((f) => ({ ...f, amountInr: '', notes: '' }));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const remove = async (id: string) => {
    await api.delete(`/expenses/${id}`);
    await load();
  };

  const s = data.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Agricultural Expense & Profit Tracker</h1>
        <p className="text-sm text-gray-600">
          Track seeds, fertilizers, pesticides, labour, irrigation, equipment, transport, and crop sale revenue.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Cultivation Expenses" value={formatInr(s.totalExpenses)} icon={<Wallet className="w-5 h-5" />} tone="amber" />
        <StatCard label="Total Crop Revenue" value={formatInr(s.totalRevenue)} icon={<Wallet className="w-5 h-5" />} tone="blue" />
        <StatCard label="Net Farm Profit" value={formatInr(s.netProfit)} icon={<Wallet className="w-5 h-5" />} tone={s.netProfit >= 0 ? 'green' : 'red'} />
        <StatCard label="Estimated Profit / Acre" value={formatInr(s.profitPerAcre)} icon={<Wallet className="w-5 h-5" />} tone="green" />
      </div>

      <form onSubmit={handleAdd}>
        <Card className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
            <select
              value={form.entryType}
              onChange={(e) =>
                setForm({
                  ...form,
                  entryType: e.target.value,
                  category: e.target.value === 'revenue' ? 'Crop Sale' : 'Seeds',
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
            >
              <option value="expense">Expense (-)</option>
              <option value="revenue">Sale Revenue (+)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
            >
              {['Seeds', 'Fertilizers', 'Pesticides', 'Labour', 'Irrigation', 'Equipment', 'Transportation', 'Crop Sale', 'Other'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Crop</label>
            <input
              type="text"
              required
              value={form.cropName}
              onChange={(e) => setForm({ ...form, cropName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Amount (₹)</label>
            <input
              type="number"
              required
              min="1"
              value={form.amountInr}
              onChange={(e) => setForm({ ...form, amountInr: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
            <input
              type="text"
              placeholder="Optional note"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-forest-700 text-white font-semibold text-sm hover:bg-forest-800 inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Save Entry
          </button>
        </Card>
      </form>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                <th className="pb-2">Date</th>
                <th className="pb-2">Crop</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Notes</th>
                <th className="pb-2 text-right">Amount</th>
                <th className="pb-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.entries.map((entry: any) => (
                <tr key={entry._id}>
                  <td className="py-2.5 text-xs text-gray-500">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="py-2.5 font-semibold">{entry.cropName}</td>
                  <td className="py-2.5">{entry.category}</td>
                  <td className="py-2.5 text-xs text-gray-600">{entry.notes || '—'}</td>
                  <td className={`py-2.5 text-right font-bold ${entry.entryType === 'revenue' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {entry.entryType === 'revenue' ? '+' : '-'}{formatInr(entry.amountInr)}
                  </td>
                  <td className="py-2.5 text-right">
                    <button type="button" onClick={() => remove(entry._id)} className="text-gray-400 hover:text-rose-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
