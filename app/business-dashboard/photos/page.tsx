'use client';

// app/business-dashboard/photos/page.tsx — Photos & Media Management

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function BusinessPhotosPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const list = data.businesses || [];
      setBusinesses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        setCoverImage(list[0].coverImage || '');
        setImages(list[0].images || []);
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const handleSelectBiz = (id: string) => {
    setSelectedId(id);
    const b = businesses.find((biz) => biz.id === id);
    if (b) {
      setCoverImage(b.coverImage || '');
      setImages(b.images || []);
    }
  };

  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setImages([...images, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coverImage: coverImage.trim(),
          images,
        }),
      });
      if (res.ok) setSavedSuccess(true);
    } catch {} finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Photos & Visual Gallery</h1>
          <p className="text-sm text-gray-500 mt-1">High-quality photography drives traveler confidence and bookings.</p>
        </div>
        {businesses.length > 1 && (
          <select
            value={selectedId}
            onChange={(e) => handleSelectBiz(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-white font-bold"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
          ✓ Gallery photos saved successfully.
        </div>
      )}

      {/* Cover Image */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Cover Banner Photo</h2>
        <div>
          <label className="text-xs font-bold text-gray-700 block mb-1">Image URL</label>
          <input
            type="url"
            placeholder="https://images.unsplash.com/... or /images/..."
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
          />
        </div>

        {coverImage && (
          <div className="w-full h-44 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Additional Photos */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Gallery Photos ({images.length})</h2>

        <div className="flex gap-2">
          <input
            type="url"
            placeholder="Add photo URL (e.g. guest room, restaurant dish, tour landmark)…"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
          />
          <button
            type="button"
            onClick={addImage}
            className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800"
          >
            Add Photo
          </button>
        </div>

        {images.length === 0 ? (
          <p className="text-xs text-gray-400 py-4">No gallery photos added yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {images.map((img, idx) => (
              <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-video bg-gray-100">
                <img src={img} alt={`Gallery item ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center opacity-80 hover:opacity-100 shadow"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Gallery'}
          </button>
        </div>
      </div>
    </div>
  );
}
