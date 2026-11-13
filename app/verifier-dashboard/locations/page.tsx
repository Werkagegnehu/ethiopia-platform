'use client';

// app/verifier-dashboard/locations/page.tsx — Location & Geolocation Verification Hub

import { useState } from 'react';

// Reference center: Meskel Square, Addis Ababa
const ADDIS_CENTER = { lat: 9.0105, lng: 38.7615, name: 'Meskel Square, Addis Ababa' };

// Ethiopian territory sovereign boundary limits
const BOUNDS = {
  minLat: 3.4000,
  maxLat: 14.8900,
  minLng: 32.9900,
  maxLng: 47.9800,
};

// Haversine formula to compute km distance
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

const SUB_CITIES = [
  { name: 'Bole Sub-City', center: '9.0010° N, 38.7850° E', desc: 'Airport, major international hotels, embassies, upscale shopping & nightlife.' },
  { name: 'Kirkos Sub-City', center: '9.0120° N, 38.7620° E', desc: 'Meskel Square, AU Headquarters, exhibition centers, major government ministries.' },
  { name: 'Arada Sub-City', center: '9.0350° N, 38.7520° E', desc: 'Historic Piassa, St. George Cathedral, National Museum, cultural cafes.' },
  { name: 'Yeka Sub-City', center: '9.0280° N, 38.8050° E', desc: 'British Embassy, Megenagna transport hub, Shola market, residential hills.' },
  { name: 'Lideta Sub-City', center: '9.0150° N, 38.7350° E', desc: 'Federal High Court, Balcha Hospital, modern commercial malls & developments.' },
  { name: 'Nifas Silk-Lafto', center: '8.9700° N, 38.7300° E', desc: 'Saris commercial zone, industrial parks, southern gateway to Bishoftu.' },
];

export default function VerifierLocationsPage() {
  const [latInput, setLatInput] = useState('9.0054');
  const [lngInput, setLngInput] = useState('38.7842');
  const [mapsUrl, setMapsUrl] = useState('');
  const [extractedCoords, setExtractedCoords] = useState<{ lat: number; lng: number } | null>(null);

  const latNum = parseFloat(latInput);
  const lngNum = parseFloat(lngInput);

  const isValidNumber = !isNaN(latNum) && !isNaN(lngNum);
  const isWithinEthiopia =
    isValidNumber &&
    latNum >= BOUNDS.minLat &&
    latNum <= BOUNDS.maxLat &&
    lngNum >= BOUNDS.minLng &&
    lngNum <= BOUNDS.maxLng;

  const distanceToCapital = isValidNumber
    ? calculateDistanceKm(latNum, lngNum, ADDIS_CENTER.lat, ADDIS_CENTER.lng)
    : null;

  const handleParseUrl = () => {
    if (!mapsUrl.trim()) return;

    // Matches @9.0054,38.7842 or ?q=9.0054,38.7842 or ll=9.0054,38.7842
    const regex = /[@?q=ll=](-?\d+\.\d+),(-?\d+\.\d+)/;
    const match = mapsUrl.match(regex);

    if (match && match[1] && match[2]) {
      const parsedLat = parseFloat(match[1]);
      const parsedLng = parseFloat(match[2]);
      setExtractedCoords({ lat: parsedLat, lng: parsedLng });
      setLatInput(parsedLat.toString());
      setLngInput(parsedLng.toString());
    } else {
      alert('Could not automatically parse coordinates from this URL. Please verify the link or enter latitude/longitude directly.');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Location & Geolocation Auditing</h1>
        <p className="text-sm text-gray-500 mt-1">
          Validate GPS coordinates against Ethiopian sovereign territorial bounds, parse Google Maps URLs, and prevent duplicate storefronts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tool 1: Coordinate Bounds & Haversine Distance Tester */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Coordinate Sovereign Bounds Tester</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              Sovereign Bounding Box
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Latitude (° N)
              </label>
              <input
                type="text"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="e.g. 9.0054"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">Range: 3.4000° to 14.8900° N</span>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Longitude (° E)
              </label>
              <input
                type="text"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                placeholder="e.g. 38.7842"
              />
              <span className="text-[10px] text-gray-400 mt-0.5 block">Range: 32.9900° to 47.9800° E</span>
            </div>
          </div>

          {/* Validation Result Box */}
          <div
            className={`p-4 rounded-xl border text-xs space-y-2 ${
              isWithinEthiopia
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <span>{isWithinEthiopia ? '✓ Valid Ethiopian Geographic Territory' : '⚠️ Coordinate Outside Sovereign Bounds'}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              {isWithinEthiopia
                ? `Coordinates (${latNum.toFixed(4)}, ${lngNum.toFixed(4)}) resolve properly within Ethiopian borders. Distance to Meskel Square (Addis Ababa reference center) is approximately ${distanceToCapital} km.`
                : 'These coordinates fall outside Ethiopian sovereign jurisdiction (in international waters, neighbouring country territory, or invalid lat/lng format). Listing cannot be certified until coordinates are corrected.'}
            </p>
          </div>

          {/* Direct Map Preview Link */}
          {isWithinEthiopia && (
            <div className="pt-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${latNum},${lngNum}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
              >
                📍 Verify Pin on Google Satellite Maps ↗
              </a>
            </div>
          )}
        </div>

        {/* Tool 2: Google Maps Link Parser */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">Google Maps URL Parser</h2>
            <p className="text-xs text-gray-500 mt-0.5">Paste a maps link to extract verified coordinates automatically</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Google Maps Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=9.001,38.784 or https://goo.gl/maps/..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-teal-500 outline-none"
                />
                <button
                  type="button"
                  onClick={handleParseUrl}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition shadow-xs"
                >
                  Extract
                </button>
              </div>
            </div>

            {extractedCoords && (
              <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs space-y-1">
                <span className="font-bold text-teal-900 block">Extracted GPS Coordinates:</span>
                <p className="font-mono text-teal-800">
                  Latitude: <strong>{extractedCoords.lat}</strong> · Longitude: <strong>{extractedCoords.lng}</strong>
                </p>
                <p className="text-[11px] text-teal-700">Coordinates automatically populated into testing fields.</p>
              </div>
            )}

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600 space-y-1">
              <span className="font-bold text-gray-800 block">Auditing Guidelines:</span>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-500">
                <li>Never approve URLs that point to generic city search queries (e.g. &quot;maps?q=Addis+Ababa&quot;).</li>
                <li>Ensure the marker lands directly on the physical commercial roof or storefront entrance.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Cities and Neighborhood Reference */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Addis Ababa Sub-City Geocoding Directory</h2>
            <p className="text-xs text-gray-500 mt-0.5">Reference coordinates for municipal subdivisions and key commercial zones.</p>
          </div>
          <span className="text-xs font-bold text-gray-500">
            {SUB_CITIES.length} Major Administrative Zones
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUB_CITIES.map((sc) => (
            <div key={sc.name} className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-xs">{sc.name}</h3>
                <span className="font-mono text-[10px] text-teal-700 font-bold bg-white px-2 py-0.5 rounded border border-gray-200">
                  {sc.center}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed">{sc.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
