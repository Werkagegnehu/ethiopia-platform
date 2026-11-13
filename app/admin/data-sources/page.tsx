'use client';

// app/admin/data-sources/page.tsx — Data Provenance & Reliability Oversight

interface DataSourceItem {
  id: string;
  name: string;
  type: 'government' | 'partner' | 'field_survey' | 'user_submitted' | 'api';
  coverage: string;
  reliabilityScore: number;
  lastSync: string;
  status: 'active' | 'review_needed' | 'deprecated';
  notes: string;
}

const SOURCES: DataSourceItem[] = [
  {
    id: 'ethiopia-tourism',
    name: 'Ethiopian Tourism Board (Tourism Ethiopia)',
    type: 'government',
    coverage: 'National Heritage, UNESCO sites, National Parks',
    reliabilityScore: 98,
    lastSync: '2026-10-15',
    status: 'active',
    notes: 'Official heritage descriptions, entry guidelines and cultural protocols.',
  },
  {
    id: 'ethiopian-airlines',
    name: 'Ethiopian Airlines Domestic Destination Network',
    type: 'partner',
    coverage: 'Airport codes, domestic flight frequencies, regional hubs',
    reliabilityScore: 99,
    lastSync: '2026-10-18',
    status: 'active',
    notes: 'Direct flight route coordination and regional terminal access.',
  },
  {
    id: 'field-audits',
    name: 'Addis Ababa & Regional Field Audits',
    type: 'field_survey',
    coverage: 'Hotels, Restaurants, Coffee Roasters in Addis Ababa, Hawassa, Bahir Dar',
    reliabilityScore: 95,
    lastSync: '2026-10-10',
    status: 'active',
    notes: 'In-person verifier visits verifying physical address, amenities, and current phone.',
  },
  {
    id: 'google-places-poi',
    name: 'Google Maps POI Coordinates & Geocoding',
    type: 'api',
    coverage: 'Geocoding, latitude & longitude validation, place links',
    reliabilityScore: 94,
    lastSync: '2026-10-17',
    status: 'active',
    notes: 'Validates satellite positioning and route accessibility.',
  },
  {
    id: 'user-submissions',
    name: 'Business Owner Self-Registrations',
    type: 'user_submitted',
    coverage: 'All cities and categories',
    reliabilityScore: 78,
    lastSync: 'Continuous',
    status: 'review_needed',
    notes: 'Requires manual verification before publishing to public travelers.',
  },
];

export default function AdminDataSourcesPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Data Provenance & Sources</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track data origin, freshness, reliability scoring, and strict anti-hallucination policies.
          </p>
        </div>
      </div>

      {/* Policy card */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-900 text-xs leading-relaxed">
        <h2 className="font-bold text-sm mb-1">Strict Data Accuracy Policy</h2>
        <p>
          Around Ethiopia strictly prohibits fabricating hotel rates, menu prices, or live seat availability.
          Prices and facilities must have an identified source and last-updated timestamp. Unverified submissions remain in the
          verifier queue until confirmed.
        </p>
      </div>

      {/* Source Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3.5">Source Provider</th>
                <th className="px-5 py-3.5">Type & Coverage</th>
                <th className="px-5 py-3.5">Reliability</th>
                <th className="px-5 py-3.5">Last Sync</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {SOURCES.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-gray-900 text-sm">{s.name}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{s.notes}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-gray-800 uppercase text-[10px] bg-gray-100 px-2 py-0.5 rounded-full">
                      {s.type}
                    </span>
                    <p className="text-gray-500 mt-1 text-[11px]">{s.coverage}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${s.reliabilityScore}%` }}
                        />
                      </div>
                      <span className="font-bold text-gray-700">{s.reliabilityScore}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{s.lastSync}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        s.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {s.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
