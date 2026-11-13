'use client';

// app/business-dashboard/settings/page.tsx — Business Account & Payout Settings

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function BusinessSettingsPage() {
  const { user } = useAuth();
  const [notifyReviews, setNotifyReviews] = useState(true);
  const [notifyInquiries, setNotifyInquiries] = useState(true);
  const [notifyVerification, setNotifyVerification] = useState(true);
  const [notifySms, setNotifySms] = useState(false);

  // Ethiopian Banking & Payout Settings
  const [bankName, setBankName] = useState('Commercial Bank of Ethiopia (CBE)');
  const [accountNumber, setAccountNumber] = useState('1000189382109');
  const [accountName, setAccountName] = useState(user?.name || 'Ethiopian Enterprise PLC');
  const [telebirrNumber, setTelebirrNumber] = useState('+251 91 123 4567');
  const [tinNumber, setTinNumber] = useState('0049281928');
  const [vatRegistered, setVatRegistered] = useState(true);

  // Operating Status
  const [operatingStatus, setOperatingStatus] = useState<'open' | 'renovation' | 'vacation'>('open');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Business Account Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure communication alerts, Ethiopian financial payouts, tax identity, and team operations.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <span>✓</span>
          <span>Business preferences and payout settings saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Operating Status */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">Operating Availability</h2>
            <p className="text-xs text-gray-500 mt-0.5">Control how your business appears to travelers on Around Ethiopia.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'open', label: 'Active & Open', desc: 'Accepting travelers and reservations', color: 'border-emerald-500 bg-emerald-50/50 text-emerald-800' },
              { id: 'renovation', label: 'Under Renovation', desc: 'Listing visible with temporary notice', color: 'border-amber-500 bg-amber-50/50 text-amber-800' },
              { id: 'vacation', label: 'Seasonal Break', desc: 'Temporarily paused for off-season', color: 'border-blue-500 bg-blue-50/50 text-blue-800' },
            ].map((st) => (
              <button
                type="button"
                key={st.id}
                onClick={() => setOperatingStatus(st.id as any)}
                className={`p-4 rounded-xl border-2 text-left transition ${
                  operatingStatus === st.id
                    ? st.color
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <p className="text-xs font-bold">{st.label}</p>
                <p className="text-[11px] text-gray-500 mt-1">{st.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Ethiopian Payout & Banking Details */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">Ethiopian Banking & Payouts</h2>
              <p className="text-xs text-gray-500 mt-0.5">Direct settlement for verified booking deposits and customer vouchers.</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Verified Gateway
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Settlement Bank
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Commercial Bank of Ethiopia (CBE)">Commercial Bank of Ethiopia (CBE)</option>
                <option value="Awash Bank">Awash International Bank</option>
                <option value="Bank of Abyssinia">Bank of Abyssinia (BOA)</option>
                <option value="Dashen Bank">Dashen Bank</option>
                <option value="Cooperative Bank of Oromia">Cooperative Bank of Oromia (Coop)</option>
                <option value="Hibret Bank">Hibret Bank</option>
                <option value="Zemen Bank">Zemen Bank</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Bank Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="1000..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Beneficiary Account Holder Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Enterprise or Individual Name"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Telebirr Merchant / Mobile Number
              </label>
              <input
                type="text"
                value={telebirrNumber}
                onChange={(e) => setTelebirrNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="+251 9..."
              />
            </div>
          </div>

          {/* Tax Compliance */}
          <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Tax Identification Number (TIN)
              </label>
              <input
                type="text"
                value={tinNumber}
                onChange={(e) => setTinNumber(e.target.value)}
                maxLength={10}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="10-digit TIN number"
              />
              <p className="text-[10px] text-gray-400 mt-1">Cross-referenced against Ministry of Revenue records.</p>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={vatRegistered}
                  onChange={(e) => setVatRegistered(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <div>
                  <span className="font-bold">VAT Registered Entity (15%)</span>
                  <p className="text-[11px] text-gray-400">All invoices will reflect official VAT compliance.</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">Notification Preferences</h2>

          <div className="space-y-3">
            {[
              { id: 'rev', label: 'New Traveler Reviews', desc: 'Receive immediate email alert when a guest submits a review', state: notifyReviews, set: setNotifyReviews },
              { id: 'inq', label: 'Customer Inquiries & Direct Messages', desc: 'Get alerted whenever a prospective customer sends an inquiry', state: notifyInquiries, set: setNotifyInquiries },
              { id: 'ver', label: 'Verification & Status Updates', desc: 'Receive notification when verifiers approve or request changes to your listings', state: notifyVerification, set: setNotifyVerification },
              { id: 'sms', label: 'SMS Urgent Alerts (Ethiopia Mobile)', desc: 'Receive instant SMS alert for urgent booking inquiries', state: notifySms, set: setNotifySms },
            ].map((item) => (
              <label key={item.id} className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/50 cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-gray-900">{item.label}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={item.state}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </label>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Save All Business Settings
            </button>
          </div>
        </div>

        {/* Account Credentials */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-gray-900">Account Credentials</h2>
          <p className="text-xs text-gray-500">
            Primary Owner Account: <strong>{user?.name}</strong> ({user?.email})
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/settings"
              className="inline-block px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-xs"
            >
              Change Password & Personal Profile →
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
