'use client';

// app/verifier-dashboard/prices/page.tsx — Price & Tariff Verification Suite

import { useState } from 'react';

interface PriceAuditListing {
  id: string;
  businessName: string;
  category: string;
  city: string;
  item: string;
  amount: number;
  currency: 'ETB' | 'USD';
  billingUnit: string;
  vatIncluded: boolean;
  serviceChargeIncluded: boolean;
  status: 'pending' | 'certified' | 'flagged';
  source: string;
}

const NBE_USD_RATE = 125.0; // Benchmark NBE rate

const BENCHMARKS: Record<string, { minETB: number; maxETB: number; unit: string }> = {
  'Luxury Hotel Suite': { minETB: 8000, maxETB: 45000, unit: 'per night' },
  'Standard Hotel Room': { minETB: 2000, maxETB: 12000, unit: 'per night' },
  'Budget Guest House': { minETB: 600, maxETB: 2500, unit: 'per night' },
  'Traditional Cultural Meal': { minETB: 350, maxETB: 1400, unit: 'per person' },
  'Specialty Ethiopian Buna (Coffee)': { minETB: 35, maxETB: 150, unit: 'per cup' },
  'Full-Day Guided Trek': { minETB: 2500, maxETB: 9500, unit: 'per day' },
};

export default function VerifierPricesPage() {
  // Calculator state
  const [calcAmount, setCalcAmount] = useState<number>(3500);
  const [calcCurrency, setCalcCurrency] = useState<'ETB' | 'USD'>('ETB');
  const [hasVat, setHasVat] = useState<boolean>(true);
  const [hasServiceCharge, setHasServiceCharge] = useState<boolean>(true);

  // Outlier tester state
  const [selectedBenchmark, setSelectedBenchmark] = useState<string>('Standard Hotel Room');
  const [testAmount, setTestAmount] = useState<number>(4500);

  // Audit queue state
  const [auditQueue, setAuditQueue] = useState<PriceAuditListing[]>([
    {
      id: 'pa-1',
      businessName: 'Skylight Hotel Addis Ababa',
      category: 'Hotels & Lodges',
      city: 'Addis Ababa',
      item: 'Deluxe King Room',
      amount: 14500,
      currency: 'ETB',
      billingUnit: 'per night',
      vatIncluded: true,
      serviceChargeIncluded: true,
      status: 'pending',
      source: 'Official Reception Tariff Sheet',
    },
    {
      id: 'pa-2',
      businessName: 'Tomoca Coffee Bole Branch',
      category: 'Dining & Coffee',
      city: 'Addis Ababa',
      item: 'Single Macchiato / Espresso',
      amount: 65,
      currency: 'ETB',
      billingUnit: 'per cup',
      vatIncluded: true,
      serviceChargeIncluded: false,
      status: 'pending',
      source: 'In-store Menu Board',
    },
    {
      id: 'pa-3',
      businessName: 'Simien Highland Trekking Co.',
      category: 'Sights & Attractions',
      city: 'Debark',
      item: '3-Day Gich & Imet Gogo Expedition',
      amount: 180,
      currency: 'USD',
      billingUnit: 'per person',
      vatIncluded: false,
      serviceChargeIncluded: false,
      status: 'pending',
      source: 'Official Tour Operator Brochure',
    },
    {
      id: 'pa-4',
      businessName: 'Lake View Pension Hawassa',
      category: 'Hotels & Lodges',
      city: 'Hawassa',
      item: 'Standard Double Room',
      amount: 150,
      currency: 'ETB',
      billingUnit: 'per night',
      vatIncluded: false,
      serviceChargeIncluded: false,
      status: 'flagged',
      source: 'Unverified Owner Submission',
    },
  ]);

  // Tax breakdown math
  const serviceChargeAmount = hasServiceCharge ? calcAmount * 0.1 : 0;
  const taxableBase = calcAmount + serviceChargeAmount;
  const vatAmount = hasVat ? taxableBase * 0.15 : 0;
  const totalGrossAmount = taxableBase + vatAmount;

  // Currency conversions
  const convertedToUSD = calcCurrency === 'ETB' ? (calcAmount / NBE_USD_RATE).toFixed(2) : (calcAmount * 1).toFixed(2);
  const convertedToETB = calcCurrency === 'USD' ? (calcAmount * NBE_USD_RATE).toFixed(2) : (calcAmount * 1).toFixed(2);

  // Outlier evaluation
  const benchmark = BENCHMARKS[selectedBenchmark];
  const isOutOfRange = testAmount < benchmark.minETB || testAmount > benchmark.maxETB;
  const isSuspiciouslyLow = testAmount < benchmark.minETB;
  const isSuspiciouslyHigh = testAmount > benchmark.maxETB;

  const handleUpdateStatus = (id: string, newStatus: 'certified' | 'flagged') => {
    setAuditQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Price & Tariff Verification Suite</h1>
        <p className="text-sm text-gray-500 mt-1">
          Audit rate authenticity, verify 15% VAT and 10% Service Charge compliance, and detect tariff outliers across Ethiopia.
        </p>
      </div>

      {/* Top Tools: Tax & Currency Calculator + Anomaly Benchmark */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tool 1: Ethiopian Tax & FX Converter */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">Ethiopian Tax & FX Breakdown</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              1 USD ≈ {NBE_USD_RATE} ETB
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Base Amount</label>
              <input
                type="number"
                value={calcAmount}
                onChange={(e) => setCalcAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Currency</label>
              <select
                value={calcCurrency}
                onChange={(e) => setCalcCurrency(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold bg-white"
              >
                <option value="ETB">Ethiopian Birr (ETB)</option>
                <option value="USD">US Dollar (USD)</option>
              </select>
            </div>
          </div>

          {/* Tax switches */}
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasServiceCharge}
                onChange={(e) => setHasServiceCharge(e.target.checked)}
                className="rounded text-teal-600 focus:ring-teal-500"
              />
              <span className="font-semibold text-gray-700">+10% Service Charge</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasVat}
                onChange={(e) => setHasVat(e.target.checked)}
                className="rounded text-teal-600 focus:ring-teal-500"
              />
              <span className="font-semibold text-gray-700">+15% Ethiopian VAT</span>
            </label>
          </div>

          {/* Results table */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Net Base Price:</span>
              <span className="font-mono font-bold">{calcAmount.toFixed(2)} {calcCurrency}</span>
            </div>
            {hasServiceCharge && (
              <div className="flex justify-between text-gray-600">
                <span>Service Charge (10%):</span>
                <span className="font-mono text-teal-700">+{serviceChargeAmount.toFixed(2)} {calcCurrency}</span>
              </div>
            )}
            {hasVat && (
              <div className="flex justify-between text-gray-600">
                <span>Value Added Tax (15%):</span>
                <span className="font-mono text-teal-700">+{vatAmount.toFixed(2)} {calcCurrency}</span>
              </div>
            )}
            <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-gray-900 text-sm">
              <span>Gross Traveler Total:</span>
              <span className="font-mono text-teal-800">{totalGrossAmount.toFixed(2)} {calcCurrency}</span>
            </div>
            <div className="text-[11px] text-gray-400 pt-1 flex justify-between">
              <span>Equivalent Exchange:</span>
              <span className="font-mono">
                {calcCurrency === 'ETB' ? `≈ $${convertedToUSD} USD` : `≈ ${convertedToETB} ETB`}
              </span>
            </div>
          </div>
        </div>

        {/* Tool 2: Category Outlier & Anomaly Benchmark */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">Regional Price Benchmark Inspector</h2>
            <p className="text-xs text-gray-500 mt-0.5">Detect fraudulent, obsolete, or mistyped tariffs</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Benchmark Category</label>
              <select
                value={selectedBenchmark}
                onChange={(e) => setSelectedBenchmark(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
              >
                {Object.keys(BENCHMARKS).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Submitted Amount (ETB)
              </label>
              <input
                type="number"
                value={testAmount}
                onChange={(e) => setTestAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          {/* Outlier Result Badge */}
          <div
            className={`p-4 rounded-xl border text-xs space-y-1.5 ${
              isOutOfRange
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              <span>{isOutOfRange ? '⚠️ Anomaly Detected' : '✓ Within Acceptable Range'}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Standard market norm for <strong>{selectedBenchmark}</strong> is{' '}
              <strong>{benchmark.minETB.toLocaleString()} ETB – {benchmark.maxETB.toLocaleString()} ETB</strong> ({benchmark.unit}).
            </p>
            {isSuspiciouslyLow && (
              <p className="text-[11px] font-bold text-rose-700">
                Flag: Amount is suspiciously below the minimum operating cost for this category in Ethiopia.
              </p>
            )}
            {isSuspiciouslyHigh && (
              <p className="text-[11px] font-bold text-rose-700">
                Flag: Amount exceeds standard luxury upper limits. Verify if foreign tourist rate or package.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Price Audit Queue */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">Tariff Auditing Queue</h2>
            <p className="text-xs text-gray-500 mt-0.5">Examine and certify prices submitted by business owners and field verifiers.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-xl bg-teal-50 text-teal-800 border border-teal-200">
            {auditQueue.filter((q) => q.status === 'pending').length} Tariffs Awaiting Auditor Sign-off
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3.5">Business & Location</th>
                <th className="px-5 py-3.5">Item / Service</th>
                <th className="px-5 py-3.5">Published Rate</th>
                <th className="px-5 py-3.5">Taxes Included?</th>
                <th className="px-5 py-3.5">Evidence Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Auditor Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {auditQueue.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-5 py-4 font-bold text-gray-900">
                    {item.businessName}
                    <span className="block text-[11px] font-normal text-gray-400">
                      📍 {item.city} · {item.category}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-800 font-semibold">{item.item}</td>

                  <td className="px-5 py-4 font-mono font-bold text-gray-900">
                    {item.amount.toLocaleString()} {item.currency}
                    <span className="block text-[10px] text-gray-400 font-normal">{item.billingUnit}</span>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    <span className="block">{item.vatIncluded ? '✓ 15% VAT Inc.' : '✕ Net VAT'}</span>
                    <span className="block text-[10px] text-gray-400">{item.serviceChargeIncluded ? '✓ 10% Service Inc.' : '✕ Net Service'}</span>
                  </td>

                  <td className="px-5 py-4 text-gray-600 text-[11px] max-w-xs">{item.source}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.status === 'certified'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : item.status === 'flagged'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {item.status.toUpperCase()}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right space-x-2">
                    {item.status !== 'certified' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'certified')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition shadow-xs"
                      >
                        Certify Rate
                      </button>
                    )}
                    {item.status !== 'flagged' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'flagged')}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold transition"
                      >
                        Flag Anomaly
                      </button>
                    )}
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
