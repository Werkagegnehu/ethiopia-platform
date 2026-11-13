'use client';

// app/verifier-dashboard/sources/page.tsx — Evidence & Data Provenance Hub

import { useState } from 'react';

interface CallLog {
  id: string;
  businessName: string;
  phone: string;
  contactPerson: string;
  status: 'connected' | 'busy' | 'invalid' | 'unreachable';
  notes: string;
  timestamp: string;
}

export default function VerifierSourcesPage() {
  // TIN validator state
  const [tinInput, setTinInput] = useState('0049281928');
  const [tinResult, setTinResult] = useState<{ isValid: boolean; message: string } | null>(null);

  // Call logger state
  const [callBizName, setCallBizName] = useState('');
  const [callPhone, setCallPhone] = useState('');
  const [callContact, setCallContact] = useState('');
  const [callStatus, setCallStatus] = useState<'connected' | 'busy' | 'invalid' | 'unreachable'>('connected');
  const [callNotes, setCallNotes] = useState('');

  const [callLogs, setCallLogs] = useState<CallLog[]>([
    {
      id: 'log-1',
      businessName: 'Skylight Hotel Addis Ababa',
      phone: '+251 11 681 8181',
      contactPerson: 'Abebe (Front Desk Manager)',
      status: 'connected',
      notes: 'Confirmed 24/7 front desk, verified deluxe room rack rate and active trade license.',
      timestamp: 'Today at 09:42 AM',
    },
    {
      id: 'log-2',
      businessName: 'Lalibela Eco-Lodge',
      phone: '+251 33 336 0120',
      contactPerson: 'Tadesse (Operations)',
      status: 'connected',
      notes: 'Verified solar power amenities, shuttle service, and certified local guides.',
      timestamp: 'Yesterday at 04:15 PM',
    },
  ]);

  // Scoring calculator state
  const [hasGovLicense, setHasGovLicense] = useState(true);
  const [hasPhoneVerified, setHasPhoneVerified] = useState(true);
  const [hasPhotoProof, setHasPhotoProof] = useState(true);
  const [hasDomainWebsite, setHasDomainWebsite] = useState(false);

  const credibilityScore =
    (hasGovLicense ? 40 : 0) +
    (hasPhoneVerified ? 30 : 0) +
    (hasPhotoProof ? 20 : 0) +
    (hasDomainWebsite ? 10 : 0);

  const handleValidateTin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = tinInput.replace(/\s|-/g, '');

    if (!/^\d{10}$/.test(clean)) {
      setTinResult({
        isValid: false,
        message: 'Invalid TIN format: Ethiopian Tax Identification Numbers must be exactly 10 digits.',
      });
      return;
    }

    if (!clean.startsWith('00') && !clean.startsWith('01') && !clean.startsWith('02')) {
      setTinResult({
        isValid: false,
        message: 'Suspicious TIN prefix: Official Ethiopian corporate TINs typically begin with 00, 01, or 02.',
      });
      return;
    }

    setTinResult({
      isValid: true,
      message: `TIN ${clean} is valid and formatted in accordance with Ministry of Revenues registry standards.`,
    });
  };

  const handleAddCallLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callBizName || !callPhone) return;

    const newLog: CallLog = {
      id: `log-${Date.now()}`,
      businessName: callBizName,
      phone: callPhone,
      contactPerson: callContact || 'Staff',
      status: callStatus,
      notes: callNotes || 'Telephone verification completed.',
      timestamp: 'Just now',
    };

    setCallLogs([newLog, ...callLogs]);
    setCallBizName('');
    setCallPhone('');
    setCallContact('');
    setCallNotes('');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Evidence & Provenance Hub</h1>
        <p className="text-sm text-gray-500 mt-1">
          Validate Ethiopian Tax Identification Numbers (TIN), log direct telephone audits, and calculate listing trust scores.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tool 1: Ethiopian TIN Validator */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Tax Identification Number (TIN) Validator</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              Ministry of Revenues Standard
            </span>
          </div>

          <form onSubmit={handleValidateTin} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Enter 10-Digit TIN Number
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={tinInput}
                  onChange={(e) => setTinInput(e.target.value)}
                  placeholder="0049281928"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition shadow-xs"
                >
                  Verify TIN
                </button>
              </div>
            </div>

            {tinResult && (
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                  tinResult.isValid
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  <span>{tinResult.isValid ? '✓ Valid TIN Structure' : '✕ Format Error'}</span>
                </div>
                <p className="text-[11px] leading-relaxed">{tinResult.message}</p>
              </div>
            )}
          </form>

          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600 space-y-1.5">
            <span className="font-bold text-gray-800 block">Accepted Licensing Documents:</span>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-500">
              <li>Ministry of Innovation & Technology (MInT) Digital Business Registration</li>
              <li>Ministry of Tourism (MoT) Tour Operator / Hotel Star Rating Certificate</li>
              <li>Regional Trade Bureau Commercial License (Addis Ababa, Oromia, Sidama, Amhara)</li>
            </ul>
          </div>
        </div>

        {/* Tool 2: Credibility & Provenance Score Calculator */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Provenance Credibility Score</h2>
            <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
              credibilityScore >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {credibilityScore} / 100 Points
            </span>
          </div>

          <div className="space-y-2.5">
            {[
              { label: 'Government Trade License / Verified TIN', pts: 40, state: hasGovLicense, set: setHasGovLicense },
              { label: 'Direct Phone Call with Property Management', pts: 30, state: hasPhoneVerified, set: setHasPhoneVerified },
              { label: 'Storefront Signage & Physical Premise Photos', pts: 20, state: hasPhotoProof, set: setHasPhotoProof },
              { label: 'Official Domain Website / SSL Secure Portal', pts: 10, state: hasDomainWebsite, set: setHasDomainWebsite },
            ].map((crit) => (
              <label
                key={crit.label}
                className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={crit.state}
                    onChange={(e) => crit.set(e.target.checked)}
                    className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                  />
                  <span className={crit.state ? 'font-bold text-gray-900' : 'text-gray-600'}>
                    {crit.label}
                  </span>
                </div>
                <span className="font-mono font-bold text-teal-700">+{crit.pts} pts</span>
              </label>
            ))}
          </div>

          <div className="p-3.5 bg-teal-50 rounded-xl border border-teal-200 text-xs text-teal-900 space-y-1">
            <span className="font-bold block">
              Badge Status: {credibilityScore >= 80 ? '🏅 Gold Tier Verified Listing' : credibilityScore >= 50 ? '🥈 Silver Standard Verified' : '⚠️ Insufficient Evidence'}
            </span>
            <p className="text-[11px] text-teal-700 leading-relaxed">
              Listings scoring 80+ receive the verified seal on public search results and AI assistant recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* Telephone Call Log Recorder & History */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">Telephone Audit Call Logger</h2>
            <p className="text-xs text-gray-500 mt-0.5">Record live verifier phone checks to maintain official audit records.</p>
          </div>
          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-xl">
            {callLogs.length} Total Recorded Calls
          </span>
        </div>

        {/* Form to log new call */}
        <form onSubmit={handleAddCallLog} className="p-5 bg-gray-50/70 border-b border-gray-100 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Business Name</label>
              <input
                type="text"
                required
                value={callBizName}
                onChange={(e) => setCallBizName(e.target.value)}
                placeholder="e.g. South Star Hotel"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Telephone Number</label>
              <input
                type="text"
                required
                value={callPhone}
                onChange={(e) => setCallPhone(e.target.value)}
                placeholder="+251 9..."
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-mono bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Contact Person</label>
              <input
                type="text"
                value={callContact}
                onChange={(e) => setCallContact(e.target.value)}
                placeholder="e.g. Front Desk / Manager"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Call Outcome</label>
              <select
                value={callStatus}
                onChange={(e) => setCallStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white focus:outline-none"
              >
                <option value="connected">Connected & Verified</option>
                <option value="busy">Line Busy</option>
                <option value="unreachable">Unreachable</option>
                <option value="invalid">Invalid Number</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              placeholder="Audit notes (e.g. Confirmed operating hours 08:00-22:00, verified manager name, confirmed rate)..."
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex-shrink-0"
            >
              + Record Audit Call
            </button>
          </div>
        </form>

        {/* Call Log Table */}
        <div className="divide-y divide-gray-100">
          {callLogs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">{log.businessName}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      log.status === 'connected'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : log.status === 'invalid'
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {log.status.toUpperCase()}
                  </span>
                  <span className="text-gray-400 font-mono text-[11px]">{log.phone}</span>
                </div>
                <p className="text-gray-600 text-[11px]">
                  Contact: <strong>{log.contactPerson}</strong> · {log.notes}
                </p>
              </div>
              <span className="text-[11px] text-gray-400 whitespace-nowrap">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
