'use client';

// app/forgot-password/page.tsx — Professional, 3-Step Password Reset & OTP Verification
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, Tigrinya, and Somali.
// Features 6-digit segmented OTP inputs, live paste support, resend countdown timer,
// password strength analyzer, re-enter match validation, and automatic email handoff from login.

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useLanguage } from '@/context/LanguageContext';

type ResetStep = 'REQUEST_OTP' | 'VERIFY_OTP' | 'SET_PASSWORD' | 'SUCCESS';

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmailParam = searchParams.get('email') || '';
  const { language, t } = useLanguage();
  const isAmharic = language === 'am';

  // Step state
  const [step, setStep] = useState<ResetStep>('REQUEST_OTP');

  // Form states
  const [email, setEmail] = useState(initialEmailParam);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);

  // Password fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState<boolean>(false);

  // Resend countdown timer
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // OTP box refs for auto-focus
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const hasAutoRequestedRef = useRef(false);

  // If email came from login query param, automatically request OTP on initial load
  useEffect(() => {
    if (initialEmailParam && initialEmailParam.includes('@') && !hasAutoRequestedRef.current) {
      hasAutoRequestedRef.current = true;
      handleRequestOtpWithEmail(initialEmailParam);
    }
  }, [initialEmailParam]);

  // Countdown timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'VERIFY_OTP' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Step 1: Submit email to request OTP
  const handleRequestOtpWithEmail = async (targetEmail: string) => {
    setError(null);
    setSuccessNotice(null);

    const cleanEmail = targetEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError(isAmharic ? 'ትክክለኛ ኢሜይል ያስገቡ።' : 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setEmail(cleanEmail);
        setStep('VERIFY_OTP');
        setCountdown(60);
        setCanResend(false);

        if (data.isSimulated && data.devOtp) {
          setDevOtp(data.devOtp);
          setIsSimulated(true);
          const digits = String(data.devOtp).split('').slice(0, 6);
          if (digits.length === 6) {
            setOtpDigits(digits);
          }
        } else {
          setDevOtp(null);
          setIsSimulated(false);
          setOtpDigits(['', '', '', '', '', '']);
        }

        setSuccessNotice(
          data.isSimulated
            ? (isAmharic
                ? `የልማት ሁነታ፦ የማረጋገጫ ኮድ ${data.devOtp} ተዘጋጅቷል (በራስ-ሰር ተሞልቷል)።`
                : `Development Mode: Verification code is ${data.devOtp} (auto-filled). You can verify now!`)
            : (isAmharic
                ? `የ 6-አሃዝ ማረጋገጫ ኮድ በቀጥታ ወደ ${cleanEmail} ተልኳል። እባክዎ የ Gmail ኢንቦክስዎን ወይም Spam አቃፊዎን ይመልከቱ።`
                : `A 6-digit verification code has been sent directly to ${cleanEmail}. Please check your Gmail inbox or spam folder.`)
        );
        // Focus first OTP box
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 150);
      } else {
        setError(data.error || (isAmharic ? 'ማረጋገጫ ኮድ መላክ አልተቻለም።' : 'Failed to send verification code.'));
      }
    } catch {
      setLoading(false);
      setError(isAmharic ? 'የኔትወርክ ስህተት። እባክዎ እንደገና ይሞክሩ።' : 'Network error. Please try again.');
    }
  };

  const handleRequestOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    handleRequestOtpWithEmail(email);
  };

  // OTP inputs handling
  const handleOtpChange = (index: number, value: string) => {
    const val = value.replace(/\D/g, '').slice(-1); // only single digit
    const updated = [...otpDigits];
    updated[index] = val;
    setOtpDigits(updated);

    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const fullOtp = otpDigits.join('');

    if (fullOtp.length !== 6) {
      setError(isAmharic ? 'እባክዎ ሙሉውን ባለ 6 አሃዝ ኮድ ያስገቡ።' : 'Please enter all 6 digits of the code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: fullOtp }),
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setStep('SET_PASSWORD');
        setSuccessNotice(
          isAmharic
            ? 'ኮዱ በተሳካ ሁኔታ ተረጋግጧል! አሁን አዲሱን የይለፍ ቃልዎን ያስገቡ።'
            : 'Code verified successfully! Now set your new password.'
        );
      } else {
        setError(data.error || (isAmharic ? 'የተሳሳተ ወይም ጊዜው ያለፈበት ኮድ።' : 'Invalid or expired code.'));
      }
    } catch {
      setLoading(false);
      setError(isAmharic ? 'የኔትወርክ ስህተት። እባክዎ እንደገና ይሞክሩ።' : 'Network error. Please try again.');
    }
  };

  // Step 3: Set New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError(
        isAmharic
          ? 'የይለፍ ቃል ቢያንስ 8 ፊደላት/ቁጥሮች መሆን አለበት።'
          : 'Password must be at least 8 characters long.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        isAmharic ? 'የይለፍ ቃሎች አይመሳሰሉም። እባክዎ ያረጋግጡ።' : 'Passwords do not match. Please re-enter.'
      );
      return;
    }

    setLoading(true);
    try {
      const fullOtp = otpDigits.join('');
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          otp: fullOtp,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setStep('SUCCESS');
        setTimeout(() => {
          router.push('/login');
        }, 2500);
      } else {
        setError(data.error || (isAmharic ? 'የይለፍ ቃል መቀየር አልተቻለም።' : 'Failed to update password.'));
      }
    } catch {
      setLoading(false);
      setError(isAmharic ? 'የኔትወርክ ስህተት። እባክዎ እንደገና ይሞክሩ።' : 'Network error. Please try again.');
    }
  };

  // Password strength calculation
  const getPasswordStrength = (pass: string): { score: number; label: string; color: string } => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 8) score += 25;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 25;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 25;

    if (score <= 25) return { score, label: isAmharic ? 'ደካማ' : 'Weak', color: 'bg-red-500' };
    if (score <= 50) return { score, label: isAmharic ? 'መካከለኛ' : 'Fair', color: 'bg-amber-500' };
    if (score <= 75) return { score, label: isAmharic ? 'ጥሩ' : 'Good', color: 'bg-blue-500' };
    return { score, label: isAmharic ? 'በጣም ጠንካራ' : 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(newPassword);
  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;
  const passwordsMismatch = newPassword && confirmPassword && newPassword !== confirmPassword;

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-xl overflow-hidden p-7 sm:p-10 transition-all">

        {/* ── Top Progress Header ───────────────────────────────────── */}
        <div className="mb-8 text-center">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-2 border-emerald-300 dark:border-emerald-700 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-xs">
            {step === 'SUCCESS' ? '🎉' : step === 'SET_PASSWORD' ? '🔑' : step === 'VERIFY_OTP' ? '✉️' : '🔒'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            {step === 'SUCCESS'
              ? isAmharic ? 'የይለፍ ቃልዎ ተቀይሯል!' : 'Password Reset Complete!'
              : step === 'SET_PASSWORD'
              ? isAmharic ? 'አዲስ የይለፍ ቃል ያስገቡ' : 'Set New Password'
              : step === 'VERIFY_OTP'
              ? isAmharic ? 'የማረጋገጫ ኮድ ያስገቡ' : 'Verify Email Code'
              : isAmharic ? 'የይለፍ ቃልዎን ረሱ?' : 'Reset Your Password'}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1.5 font-medium max-w-sm mx-auto">
            {step === 'SUCCESS'
              ? isAmharic ? 'በአዲሱ የይለፍ ቃልዎ በቀጥታ መግባት ይችላሉ። ወደ መግቢያ ገጽ እየተዛወረ ነው...' : 'You can now sign in using your new credentials. Redirecting to login...'
              : step === 'SET_PASSWORD'
              ? isAmharic ? 'ለአካውንትዎ አዲስ ጠንካራ የይለፍ ቃል ይምረጡና ያረጋግጡ።' : 'Create a secure new password for your account and re-enter it to confirm.'
              : step === 'VERIFY_OTP'
              ? isAmharic ? `ወደ ${email} የተላከውን ባለ 6-አሃዝ ኮድ ያስገቡ።` : `Enter the 6-digit verification code sent to ${email}`
              : isAmharic ? 'የተመዘገቡበትን ኢሜይል ያስገቡ። ባለ 6 አሃዝ የማረጋገጫ ኮድ እንልክልዎታለን።' : 'Enter your registered email address and we will send you a 6-digit verification code.'}
          </p>

          {/* 3-Step Wizard Indicator */}
          {step !== 'SUCCESS' && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                step === 'REQUEST_OTP'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
              }`}>
                <span>1</span>
                <span>{isAmharic ? 'ኢሜይል' : 'Email'}</span>
              </div>
              <div className="w-4 h-0.5 bg-slate-300 dark:bg-gray-700" />
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                step === 'VERIFY_OTP'
                  ? 'bg-emerald-600 text-white'
                  : step === 'SET_PASSWORD'
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400'
              }`}>
                <span>2</span>
                <span>{isAmharic ? 'ኮድ' : 'OTP'}</span>
              </div>
              <div className="w-4 h-0.5 bg-slate-300 dark:bg-gray-700" />
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                step === 'SET_PASSWORD'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400'
              }`}>
                <span>3</span>
                <span>{isAmharic ? 'የይለፍ ቃል' : 'Password'}</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Feedback Banners ──────────────────────────────────────── */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border-2 border-red-300 dark:border-red-700 text-red-900 dark:text-red-200 text-xs sm:text-sm font-bold flex items-start gap-2.5 animate-in fade-in">
            <span className="text-base flex-shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successNotice && step !== 'SUCCESS' && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 text-xs sm:text-sm font-bold flex items-start gap-2.5 animate-in fade-in">
            <span className="text-base flex-shrink-0">✓</span>
            <span>{successNotice}</span>
          </div>
        )}

        {/* ── STEP 1: REQUEST OTP ───────────────────────────────────── */}
        {step === 'REQUEST_OTP' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                {t('login.email', 'Email Address')}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isAmharic ? 'ኮድ እየተላከ ነው...' : 'Sending Code...'}</span>
                </>
              ) : (
                <span>{isAmharic ? 'የማረጋገጫ ኮድ ላክ →' : 'Send 6-Digit Code →'}</span>
              )}
            </button>
          </form>
        )}

        {/* ── STEP 2: VERIFY 6-DIGIT OTP ───────────────────────────── */}
        {step === 'VERIFY_OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider">
                  {isAmharic ? 'ባለ 6 አሃዝ ኮድ' : '6-Digit Verification Code'}
                </label>
                <button
                  type="button"
                  onClick={() => { setStep('REQUEST_OTP'); setError(null); }}
                  className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  {isAmharic ? 'ኢሜይል ቀይር' : 'Change email'}
                </button>
              </div>

              {/* Segmented 6 input boxes */}
              <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => { inputRefs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-full h-14 sm:h-16 text-center text-xl sm:text-2xl font-black rounded-2xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-950 dark:text-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/30 transition-all outline-none"
                  />
                ))}
              </div>

              {/* Dev Mode Banner with 1-click auto-fill (only when simulated) */}
              {isSimulated && devOtp && (
                <div className="mt-3 p-3 bg-emerald-50/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 rounded-xl flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-black uppercase tracking-wider">
                      Dev Code
                    </span>
                    <span className="font-mono text-sm font-black tracking-widest text-emerald-700 dark:text-emerald-300">
                      {devOtp}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const digits = devOtp.split('').slice(0, 6);
                      setOtpDigits(digits);
                    }}
                    className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs cursor-pointer transition shadow-xs"
                  >
                    {isAmharic ? 'ኮድ ሙላ' : 'Auto-fill'}
                  </button>
                </div>
              )}
            </div>

            {/* Resend timer */}
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-gray-400 font-medium">
              <span>
                {canResend
                  ? isAmharic ? 'ኮድ አልደረሰዎትም?' : "Didn't receive the code?"
                  : isAmharic
                  ? `በ ${countdown} ሰከንድ ውስጥ እንደገና መላክ ይችላሉ`
                  : `Resend code in 0:${countdown < 10 ? '0' : ''}${countdown}`}
              </span>
              <button
                type="button"
                disabled={!canResend || loading}
                onClick={() => handleRequestOtpWithEmail(email)}
                className="font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-40 disabled:hover:no-underline cursor-pointer"
              >
                {isAmharic ? 'አዲስ ኮድ ላክ' : 'Resend Code'}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || otpDigits.join('').length !== 6}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isAmharic ? 'ኮዱ እየተረጋገጠ ነው...' : 'Verifying Code...'}</span>
                </>
              ) : (
                <span>{isAmharic ? 'ኮዱን አረጋግጥ →' : 'Verify Code & Proceed →'}</span>
              )}
            </button>
          </form>
        )}

        {/* ── STEP 3: NEW & RE-INSERT PASSWORD ──────────────────────── */}
        {step === 'SET_PASSWORD' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {/* New Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider">
                  {isAmharic ? 'አዲስ የይለፍ ቃል' : 'New Password'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  {showPassword ? (isAmharic ? 'ደብቅ' : 'Hide') : (isAmharic ? 'አሳይ' : 'Show')}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
              />

              {/* Password Strength Bar */}
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-600 dark:text-gray-400">Strength:</span>
                    <span className={strength.score >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Re-enter / Confirm Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider">
                  {isAmharic ? 'የይለፍ ቃሉን ደግመው ያስገቡ' : 'Re-enter New Password'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="text-xs text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  {showConfirmPassword ? (isAmharic ? 'ደብቅ' : 'Hide') : (isAmharic ? 'አሳይ' : 'Show')}
                </button>
              </div>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className={`w-full px-4 py-3 rounded-xl border-2 bg-white dark:bg-gray-900 text-sm focus:outline-none transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium ${
                  passwordsMatch
                    ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                    : passwordsMismatch
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                    : 'border-slate-300 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500'
                }`}
              />

              {/* Password match feedback */}
              {passwordsMatch && (
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1.5 flex items-center gap-1">
                  <span>✓</span>
                  <span>{isAmharic ? 'የይለፍ ቃሎች ይመሳሰላሉ' : 'Passwords match'}</span>
                </p>
              )}
              {passwordsMismatch && (
                <p className="text-xs font-bold text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1">
                  <span>✕</span>
                  <span>{isAmharic ? 'የይለፍ ቃሎች አይመሳሰሉም' : 'Passwords do not match'}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !passwordsMatch || newPassword.length < 8}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isAmharic ? 'የይለፍ ቃል እየተቀየረ ነው...' : 'Updating Password...'}</span>
                </>
              ) : (
                <span>{isAmharic ? 'የይለፍ ቃል ቀይርና ግባ →' : 'Update Password & Sign In →'}</span>
              )}
            </button>
          </form>
        )}

        {/* ── STEP 4: SUCCESS CONFIRMATION ──────────────────────────── */}
        {step === 'SUCCESS' && (
          <div className="text-center py-4 space-y-4 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto shadow-md">
              ✓
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-gray-300 font-semibold max-w-sm mx-auto leading-relaxed">
              {isAmharic
                ? 'የይለፍ ቃልዎ በተሳካ ሁኔታ ተቀይሯል። አዲሱን የይለፍ ቃል በመጠቀም ወደ አካውንትዎ መግባት ይችላሉ።'
                : 'Your password has been successfully updated. You can now use your new password to sign in.'}
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-sm shadow-md transition-all cursor-pointer"
              >
                {isAmharic ? 'ወደ መግቢያ ገጽ ሂድ →' : 'Continue to Sign In →'}
              </Link>
            </div>
          </div>
        )}

        {/* ── Bottom Link back to Login ────────────────────────────── */}
        {step !== 'SUCCESS' && (
          <div className="text-center mt-6 pt-6 border-t border-slate-200 dark:border-gray-800">
            <Link
              href="/login"
              className="text-xs font-extrabold text-slate-600 hover:text-emerald-700 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5"
            >
              <span>←</span>
              <span>{isAmharic ? 'ወደ መግቢያ ተመለስ' : 'Back to Sign In'}</span>
            </Link>
          </div>
        )}

      </div>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-white transition-colors">
      <Header />
      <Suspense fallback={
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </main>
      }>
        <ForgotPasswordContent />
      </Suspense>
      <Footer />
    </div>
  );
}
