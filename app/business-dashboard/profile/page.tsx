'use client';

// app/business-dashboard/profile/page.tsx — Business Profile Editor

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MAIN_CATEGORIES, SAMPLE_CITIES } from '@/lib/sampleData';

function ProfileForm() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [cityName, setCityName] = useState('');
  const [region, setRegion] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const list = data.businesses || [];
      setBusinesses(list);

      const toSelect = requestedId ? list.find((b: any) => b.id === requestedId) : list[0];
      if (toSelect) {
        populateForm(toSelect);
      }
    } catch {} finally {
      setLoading(false);
    }
  }, [user, requestedId]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const populateForm = (b: any) => {
    setSelectedId(b.id);
    setName(b.name || '');
    setCategoryId(b.categoryId || MAIN_CATEGORIES[0].id);
    setCityName(b.cityName || SAMPLE_CITIES[0].name);
    setRegion(b.region || '');
    setAddress(b.address || '');
    setPhone(b.phone || '');
    setWebsite(b.website || '');
    setGoogleMapsUrl(b.googleMapsUrl || '');
    setLat(b.lat !== undefined ? b.lat.toString() : '');
    setLng(b.lng !== undefined ? b.lng.toString() : '');
    setDescription(b.description || '');
    setShortDescription(b.shortDescription || '');
    setCurrentStatus(b.status || 'draft');
  };

  const handleSelectBusiness = (id: string) => {
    const found = businesses.find((b) => b.id === id);
    if (found) populateForm(found);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const cat = MAIN_CATEGORIES.find((c) => c.id === categoryId);
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          categoryName: cat?.name || '',
          cityName,
          region,
          address: address.trim(),
          phone: phone.trim(),
          website: website.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          lat: lat ? parseFloat(lat) : undefined,
          lng: lng ? parseFloat(lng) : undefined,
          description: description.trim(),
          shortDescription: shortDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile.');
      setSuccessMsg('Business profile saved successfully. Changes to sensitive contact/location data will undergo verification.');
      await fetchBusinesses();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error updating business profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-gray-500">Loading business profile…</div>;
  }

  if (businesses.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center max-w-md mx-auto">
        <h2 className="text-base font-bold text-gray-900 mb-1">No businesses found</h2>
        <p className="text-xs text-gray-500 mb-4">Please create a business listing before configuring its profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Business Profile & Details</h1>
          <p className="text-sm text-gray-500 mt-1">Configure your primary business identity, contact methods, and location.</p>
        </div>

        {businesses.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Select Business:</span>
            <select
              value={selectedId}
              onChange={(e) => handleSelectBusiness(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-white font-bold"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
          ✓ {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs font-semibold">
          ✕ {errorMsg}
        </div>
      )}

      {currentStatus === 'verified' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
          <strong>Notice:</strong> Your business is currently <strong>Verified</strong>. Updating phone numbers, street addresses, or coordinates will submit the listing for re-verification to safeguard travelers.
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Business Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none"
            >
              {MAIN_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">City *</label>
            <select
              value={cityName}
              onChange={(e) => {
                const c = SAMPLE_CITIES.find((ci) => ci.name === e.target.value);
                setCityName(e.target.value);
                if (c) setRegion(c.region);
              }}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none"
            >
              {SAMPLE_CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Region / State</label>
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-gray-700 block mb-1">Physical Street Address *</label>
            <input
              type="text"
              required
              placeholder="e.g. Bole Road, Near Medhane Alem Church, House 104"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Public Phone Number</label>
            <input
              type="text"
              placeholder="+251 11 ..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Official Website</label>
            <input
              type="url"
              placeholder="https://..."
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-gray-700 block mb-1">Google Maps Location Link</label>
            <input
              type="url"
              placeholder="https://maps.google.com/?q=..."
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Latitude</label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 9.0125"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Longitude</label>
            <input
              type="number"
              step="any"
              placeholder="e.g. 38.7612"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-gray-700 block mb-1">Short Tagline (1 sentence)</label>
            <input
              type="text"
              placeholder="e.g. Modern boutique hotel in the heart of Bole with complimentary airport shuttle"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-gray-700 block mb-1">Full Description</label>
            <textarea
              rows={4}
              placeholder="Detail services, amenities, atmosphere, and traveler experience…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
          >
            {saving ? 'Saving Changes…' : 'Save Profile Details'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function BusinessProfilePage() {
  return (
    <div className="p-6">
      <Suspense fallback={<div className="p-12 text-center text-xs text-gray-500">Loading editor…</div>}>
        <ProfileForm />
      </Suspense>
    </div>
  );
}
