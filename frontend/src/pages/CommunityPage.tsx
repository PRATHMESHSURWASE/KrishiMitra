import React, { useEffect, useState } from 'react';
import { ThumbsUp, MessageCircle, Send, Image as ImageIcon } from 'lucide-react';
import { api } from '../api/client';
import { Card, ErrorAlert, LoadingSkeleton } from '../components/Common';

export function CommunityPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [form, setForm] = useState({ title: '', content: '', category: 'Question', cropTag: '' });
  const [image, setImage] = useState<File | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/community');
      setPosts(resp.data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('content', form.content);
      fd.append('category', form.category);
      fd.append('cropTag', form.cropTag);
      if (image) fd.append('image', image);
      const resp = await api.post('/community', fd);
      setPosts((prev) => [resp.data.data, ...prev]);
      setForm({ title: '', content: '', category: 'Question', cropTag: '' });
      setImage(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleLike = async (id: string) => {
    const resp = await api.post(`/community/${id}/like`);
    setPosts((prev) => prev.map((p) => (p._id === id ? resp.data.data : p)));
  };

  const handleComment = async (id: string) => {
    const content = (commentText[id] || '').trim();
    if (!content) return;
    const resp = await api.post(`/community/${id}/comments`, { content });
    setPosts((prev) => prev.map((p) => (p._id === id ? resp.data.data : p)));
    setCommentText((prev) => ({ ...prev, [id]: '' }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Farmer Community Forum</h1>
        <p className="text-sm text-gray-600">
          Ask questions, share crop problems or photos, and discuss local mandi trends with fellow farmers.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}

      <form onSubmit={handlePost}>
        <Card className="space-y-3">
          <h2 className="font-bold text-gray-900">Start a Discussion</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Question or topic title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm"
            >
              {['Question', 'Crop Problem', 'Market Prices', 'Soil & Fertilizer', 'Success Story'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Share details about your crop, soil, or local market..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Crop tag (e.g., Onion)"
                value={form.cropTag}
                onChange={(e) => setForm({ ...form, cropTag: e.target.value })}
                className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 cursor-pointer">
                <ImageIcon className="w-4 h-4" />
                {image ? image.name : 'Attach Crop Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImage(e.target.files?.[0] || null)} />
              </label>
            </div>
            <button type="submit" className="px-5 py-2 rounded-xl bg-forest-700 text-white text-sm font-semibold hover:bg-forest-800">
              Post to Community
            </button>
          </div>
        </Card>
      </form>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post._id} className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="text-xs font-bold text-forest-800 bg-forest-50 px-2.5 py-0.5 rounded-full">
                    {post.category} {post.cropTag ? `· ${post.cropTag}` : ''}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 mt-1">{post.title}</h3>
                  <p className="text-xs text-gray-500">
                    {post.authorName} · {[post.district, post.state].filter(Boolean).join(', ') || 'India'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-line">{post.content}</p>
              {post.imageUrl && (
                <img src={post.imageUrl} alt={post.title} className="max-h-64 rounded-xl border border-gray-100 object-cover" />
              )}

              <div className="flex items-center gap-4 pt-2 border-t border-gray-100 text-xs text-gray-600">
                <button
                  type="button"
                  onClick={() => handleLike(post._id)}
                  className="inline-flex items-center gap-1 font-semibold hover:text-forest-800"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({post.likes?.length || 0})
                </button>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  Replies ({post.comments?.length || 0})
                </span>
              </div>

              {post.comments?.length > 0 && (
                <div className="space-y-2 bg-cream-100 p-3 rounded-xl text-xs">
                  {post.comments.map((c: any, idx: number) => (
                    <div key={idx}>
                      <strong>{c.authorName}:</strong> {c.content}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a helpful reply..."
                  value={commentText[post._id] || ''}
                  onChange={(e) => setCommentText({ ...commentText, [post._id]: e.target.value })}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleComment(post._id)}
                  className="px-3 py-1.5 rounded-xl bg-forest-50 text-forest-800 font-semibold text-xs inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
