import React, { useEffect, useState } from 'react';
import { CalendarDays, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { Card, EmptyState, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function CalendarPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    cropName: 'Onion',
    activityType: 'Irrigation',
    title: '',
    scheduledDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/calendar');
      setItems(resp.data.data || []);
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
      const resp = await api.post('/calendar', form);
      setItems((prev) => [...prev, resp.data.data]);
      setForm((f) => ({ ...f, title: '', notes: '' }));
    } catch (err: any) {
      setError(err.message);
    }
  };

  const toggleStatus = async (item: any) => {
    const next = item.status === 'completed' ? 'pending' : 'completed';
    const resp = await api.patch(`/calendar/${item._id}`, { status: next });
    setItems((prev) => prev.map((x) => (x._id === item._id ? resp.data.data : x)));
  };

  const remove = async (id: string) => {
    await api.delete(`/calendar/${id}`);
    setItems((prev) => prev.filter((x) => x._id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Farming Calendar & Reminders</h1>
        <p className="text-sm text-gray-600">
          Schedule planting, irrigation, fertilizer, spraying, and harvesting tasks.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}

      <form onSubmit={handleAdd}>
        <Card className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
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
            <label className="block text-xs font-semibold text-gray-600 mb-1">Activity Type</label>
            <select
              value={form.activityType}
              onChange={(e) => setForm({ ...form, activityType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
            >
              {['Planting', 'Irrigation', 'Fertilizer', 'Spraying', 'Weeding', 'Harvesting', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Task Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Drip irrigation cycle"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Date</label>
            <input
              type="date"
              required
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-forest-700 text-white font-semibold text-sm hover:bg-forest-800 inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Reminder
          </button>
        </Card>
      </form>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyState title="No Scheduled Tasks" description="Add your upcoming irrigation, fertilizer, or harvest reminder above." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleStatus(item)}
                  className={`mt-0.5 p-1 rounded-full ${
                    item.status === 'completed' ? 'text-emerald-600' : 'text-gray-300 hover:text-forest-600'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-forest-50 text-forest-800">
                      {item.activityType} · {item.cropName}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {new Date(item.scheduledDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className={`font-semibold text-sm mt-1 ${item.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {item.title}
                  </p>
                  {item.notes && <p className="text-xs text-gray-500">{item.notes}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(item._id)}
                className="p-2 text-gray-400 hover:text-rose-600"
                title="Delete reminder"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
