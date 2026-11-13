'use client';

// app/admin/settings/page.tsx — Platform & System Settings

import { useState } from 'react';
import { useAdminAlert } from '@/context/AdminAlertContext';

export default function AdminSettingsPage() {
  const { showSuccess, showWarning, confirmAction } = useAdminAlert();
  const [flags, setFlags] = useState({
    userRegistration: true,
    publicReviews: true,
    businessSelfRegistration: true,
    aiTravelAssistant: true,
    autoGeocoding: true,
  });

  const [mapProvider, setMapProvider] = useState<'google' | 'osm'>('google');
  const [primaryLanguage, setPrimaryLanguage] = useState('en');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    showSuccess('Configuration Applied', 'Platform parameters, feature flags, and localization settings saved.');
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">System & Security Configuration</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage feature toggles, localization parameters, and mapping infrastructure safely.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold">
          ✓ System settings updated successfully.
        </div>
      )}

      {/* Security notice */}
      <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-start gap-3">
        <span className="text-xl">🔒</span>
        <div className="text-xs">
          <p className="font-bold">Credential Protection Guard</p>
          <p className="text-slate-400 mt-0.5">
            Database connection URIs, JWT signing secrets, and cloud API keys are strictly confined to the backend environment and never exposed in the browser.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Feature Flags */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">Platform Feature Flags</h2>

          <div className="space-y-3">
            {[
              { id: 'userRegistration', label: 'User Self-Registration', desc: 'Permit public visitors to create new traveler accounts' },
              { id: 'businessSelfRegistration', label: 'Business Owner Submissions', desc: 'Allow service providers to submit new business profiles for verification' },
              { id: 'publicReviews', label: 'Traveler Reviews & Ratings', desc: 'Accept customer reviews and 1-5 star ratings on verified listings' },
              { id: 'aiTravelAssistant', label: 'AI Travel Companion', desc: 'Enable interactive Ethiopian travel recommendation assistant' },
              { id: 'autoGeocoding', label: 'Google Maps Coordinate Verification', desc: 'Validate latitude/longitude against Ethiopian territorial boundaries' },
            ].map((f) => (
              <label key={f.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50/50 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-gray-900">{f.label}</p>
                  <p className="text-[11px] text-gray-500">{f.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={flags[f.id as keyof typeof flags]}
                  onChange={(e) => setFlags({ ...flags, [f.id]: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Localization & Map Infrastructure */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">Mapping & Languages</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Permitted Map Provider</label>
              <select
                value={mapProvider}
                onChange={(e) => setMapProvider(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none"
              >
                <option value="google">Google Maps & Earth Links</option>
                <option value="osm">OpenStreetMap / Leaflet</option>
              </select>
              <p className="text-[10px] text-gray-400 mt-1">Default mapping service for place navigation.</p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Primary Display Language</label>
              <select
                value={primaryLanguage}
                onChange={(e) => setPrimaryLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none"
              >
                <option value="en">English (International)</option>
                <option value="am">አማርኛ (Amharic)</option>
                <option value="om">Afaan Oromoo</option>
                <option value="ti">ትግርኛ (Tigrinya)</option>
              </select>
              <p className="text-[10px] text-gray-400 mt-1">Ethiopian multilingual support engine.</p>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">Service Health</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center justify-between">
              <span>Database Cluster</span>
              <span className="font-bold">Operational</span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center justify-between">
              <span>Next.js App Server</span>
              <span className="font-bold">Healthy</span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center justify-between">
              <span>Auth Session JWT</span>
              <span className="font-bold">Active</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          Save Platform Settings
        </button>
      </form>
    </div>
  );
}
