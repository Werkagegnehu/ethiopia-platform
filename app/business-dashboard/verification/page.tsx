'use client';

// app/business-dashboard/verification/page.tsx — Official Company Verification Portal
// Allows business owners and department heads to submit company documentation, TIN,
// official websites, and receive official verification from the System Administrator.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';
import { SAMPLE_CITIES } from '@/lib/sampleData';

interface BusinessProfile {
  _id: string;
  name: string;
  categoryName: string;
  cityName: string;
  address: string;
  phone: string;
  website?: string;
  tinNumber?: string;
  departmentHead?: string;
  officialDocumentsUrl?: string;
  description?: string;
  status: 'pending' | 'verified' | 'rejected' | 'draft';
  verificationStatus?: 'pending' | 'verified' | 'rejected' | 'draft';
  rejectionReason?: string;
  updatedAt?: string;
}

export default function BusinessVerificationPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useAdminAlert();

  const [business, setBusiness] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [tinNumber, setTinNumber] = useState('');
  const [departmentHead, setDepartmentHead] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [cityName, setCityName] = useState('Addis Ababa');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [officialDocumentsUrl, setOfficialDocumentsUrl] = useState('');

  const loadProfile = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const current = data.businesses?.[0];

      if (current) {
        setBusiness(current);
        setName(current.name || '');
        setTinNumber(current.tinNumber || '00' + Math.floor(1000000 + Math.random() * 9000000));
        setDepartmentHead(current.departmentHead || user.name || '');
        setPhone(current.phone || '');
        setWebsite(current.website || '');
        setCityName(current.cityName || 'Addis Ababa');
        setAddress(current.address || '');
        setDescription(current.description || '');
        setOfficialDocumentsUrl(current.officialDocumentsUrl || '');
      }
    } catch {
      showError('Error', 'Unable to load company profile.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/businesses/${business._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          tinNumber: tinNumber.trim(),
          departmentHead: departmentHead.trim(),
          phone: phone.trim(),
          website: website.trim(),
          cityName,
          address: address.trim(),
          description: description.trim(),
          officialDocumentsUrl: officialDocumentsUrl.trim(),
          submitForVerification: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit verification dossier.');

      showSuccess(
        'Dossier Submitted to Admin',
        'Your official corporate documents and details have been submitted to the System Administrator for verification. Notifications were dispatched to Admin & HR.'
      );

      loadProfile();
    } catch (err: unknown) {
      showError('Submission Failed', err instanceof Error ? err.message : 'Error submitting dossier.');
    } finally {
      setSubmitting(false);
    }
  };

  const isVerified = business?.status === 'verified' || business?.verificationStatus === 'verified';
  const isPending = (business?.status === 'pending' || business?.verificationStatus === 'pending') && !isVerified;
  const isRejected = (business?.status === 'rejected' || business?.verificationStatus === 'rejected') && !isVerified;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
          <span>🛡️</span> Official Company Verification Portal
        </h1>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
          Verify your business credentials, register your Tax Identification Number (TIN), and gain official certified status from the System Administrator.
        </p>
      </div>

      {/* Verification Status Card */}
      <div className={`p-5 rounded-2xl border transition-all ${
        isVerified
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
          : isPending
          ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
          : isRejected
          ? 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200'
          : 'bg-slate-100 dark:bg-gray-800 border-slate-200 dark:border-gray-700'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="text-3xl flex-shrink-0">
              {isVerified ? '✅' : isPending ? '⏳' : isRejected ? '⚠️' : '📝'}
            </span>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-black">
                  {isVerified
                    ? 'Officially Verified & Certified Enterprise'
                    : isPending
                    ? 'Pending System Admin Verification'
                    : isRejected
                    ? 'Revision Requested by Admin'
                    : 'Draft Verification Dossier'}
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  isVerified
                    ? 'bg-emerald-600 text-white'
                    : isPending
                    ? 'bg-amber-600 text-white'
                    : isRejected
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-600 text-white'
                }`}>
                  {business?.status || 'Draft'}
                </span>
              </div>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {isVerified
                  ? 'Your company profile holds official verified status. The verified shield badge is visible to all travelers, clients, and prospective job seekers.'
                  : isPending
                  ? 'Your profile, TIN credentials, and documents have been submitted to the platform System Administrator for review. Both you and the admin have received confirmation notifications.'
                  : isRejected
                  ? `System Admin notes: ${business?.rejectionReason || 'Please review information and update TIN or documents.'}`
                  : 'Complete the official registration form below and submit your documents for System Admin verification.'}
              </p>
            </div>
          </div>

          {business?.updatedAt && (
            <span className="text-[11px] opacity-75 self-start sm:self-center whitespace-nowrap">
              Last updated: {new Date(business.updatedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Prominent Revision Alert with Reason */}
      {isRejected && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border-2 border-rose-500/30 text-rose-950 dark:text-rose-200 text-xs flex items-start gap-3.5">
          <span className="text-2xl flex-shrink-0">⚠️</span>
          <div>
            <p className="font-extrabold text-xs text-rose-900 dark:text-rose-300 uppercase tracking-wide">
              Official Revision Required by System Administrator
            </p>
            <p className="text-xs text-rose-800 dark:text-rose-200 mt-1 leading-relaxed font-bold">
              Feedback from Admin: &quot;{business?.rejectionReason || 'Please verify TIN and commercial documents.'}&quot;
            </p>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1">
              Please correct the indicated fields in the dossier below and click &quot;Submit Dossier for Admin Verification&quot; to request re-evaluation.
            </p>
          </div>
        </div>
      )}

      {/* Stepper Progress */}
      <div className="bg-white dark:bg-[#161b22] p-5 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
        <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider block mb-4">
          Verification Pipeline
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {[
            { step: '1', title: 'Corporate Registration', desc: 'Enterprise account created', status: 'completed' },
            { step: '2', title: 'Dossier & TIN Submission', desc: 'Legal details & Department Head', status: business ? 'completed' : 'current' },
            { step: '3', title: 'System Admin Review', desc: 'Compliance & documentation check', status: isPending ? 'current' : isVerified ? 'completed' : 'pending' },
            { step: '4', title: 'Certified Public Status', desc: 'Verified shield & priority search', status: isVerified ? 'completed' : 'pending' },
          ].map((item) => (
            <div
              key={item.step}
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                item.status === 'completed'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300'
                  : item.status === 'current'
                  ? 'bg-blue-500/10 border-blue-500/40 text-blue-900 dark:text-blue-300 ring-2 ring-blue-500/20'
                  : 'bg-slate-50 dark:bg-gray-900/50 border-slate-200 dark:border-gray-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-gray-800 flex items-center justify-center text-xs font-black">
                  {item.status === 'completed' ? '✓' : item.step}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  {item.status}
                </span>
              </div>
              <div>
                <p className="text-xs font-black">{item.title}</p>
                <p className="text-[10px] opacity-75 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Official Profile Form */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading corporate dossier...</div>
      ) : (
        <form onSubmit={handleSubmitVerification} className="bg-white dark:bg-[#161b22] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-gray-800 shadow-xs space-y-5">
          <div className="pb-4 border-b border-slate-200 dark:border-gray-800">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>🏢</span> Corporate Legal Information & Department Sign-Off
            </h2>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Ensure accurate commercial registration details to expedite platform verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Legal Entity / Establishment Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Skylight Luxury Hotel PLC"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Tax Identification Number (TIN) *
              </label>
              <input
                type="text"
                required
                value={tinNumber}
                onChange={(e) => setTinNumber(e.target.value)}
                placeholder="0012345678"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Head of Department / Director Name *
              </label>
              <input
                type="text"
                required
                value={departmentHead}
                onChange={(e) => setDepartmentHead(e.target.value)}
                placeholder="e.g. Almaz Tadesse (Corporate VP)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Official Business Phone *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 11 681 0000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Official Website / Portal URL
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://company.et"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                Headquarters City
              </label>
              <select
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
              >
                {SAMPLE_CITIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.region})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
              Registered Physical Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Bole Subcity, Africa Avenue, Addis Ababa"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
              Official License / Registration Document URL (or Cloud Storage Link)
            </label>
            <input
              type="url"
              value={officialDocumentsUrl}
              onChange={(e) => setOfficialDocumentsUrl(e.target.value)}
              placeholder="https://storage.googleapis.com/... or Google Drive link"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
              Official Company Profile & Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a comprehensive profile of your establishment, amenities, hospitality standards, and career opportunities..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-gray-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-gray-400">
              🛡️ Submitting sends real-time notifications to the System Admin & your Department Head.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Submitting to Admin...' : 'Submit Dossier for Admin Verification'}
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
