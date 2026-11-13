'use client';

// context/AdminAlertContext.tsx — Enterprise Alert, Sound & Confirmation System for Platform Administration
// Features pure Web Audio API synthesis for zero-latency chimes without external audio assets,
// glassmorphic stacked toasts, timer progress bars, and accessible promise-based confirmation modals.

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

export type AlertType = 'success' | 'error' | 'warning' | 'info' | 'security';

export interface ToastAlert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  duration?: number; // ms, 0 for sticky
  createdAt: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ConfirmModalOptions {
  title: string;
  message: string;
  details?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  requireWord?: string; // e.g. "CONFIRM" or "DELETE"
}

interface AdminAlertContextType {
  toasts: ToastAlert[];
  history: ToastAlert[];
  soundEnabled: boolean;
  toggleSound: () => void;
  showAlert: (
    type: AlertType,
    title: string,
    message: string,
    options?: { duration?: number; action?: { label: string; onClick: () => void } }
  ) => string;
  showSuccess: (title: string, message: string, options?: { duration?: number }) => string;
  showError: (title: string, message: string, options?: { duration?: number }) => string;
  showWarning: (title: string, message: string, options?: { duration?: number }) => string;
  showInfo: (title: string, message: string, options?: { duration?: number }) => string;
  showSecurity: (title: string, message: string, options?: { duration?: number }) => string;
  dismissToast: (id: string) => void;
  clearAllToasts: () => void;
  clearHistory: () => void;
  confirmAction: (options: ConfirmModalOptions) => Promise<boolean>;
}

const AdminAlertContext = createContext<AdminAlertContextType | undefined>(undefined);

// ============================================================================
// Web Audio API Sound Synthesizer (Zero-latency, no network audio files needed)
// ============================================================================
function playAlertSound(type: AlertType) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.12, now); // Gentle, professional volume
    masterGain.connect(ctx.destination);

    if (type === 'success') {
      // Elegant positive ascending chime (E5 -> B5)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now); // E5
      gain1.gain.setValueAtTime(0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, now + 0.12); // B5
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.setValueAtTime(0.25, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc1.connect(gain1);
      gain1.connect(masterGain);
      osc2.connect(gain2);
      gain2.connect(masterGain);

      osc1.start(now);
      osc1.stop(now + 0.36);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.56);
    } else if (type === 'error') {
      // Subtle double soft low tone (300Hz -> 200Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.28);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 0.31);
    } else if (type === 'warning') {
      // Warm caution double-harmonic
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.setValueAtTime(554.37, now + 0.1); // C#5

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'security') {
      // Futuristic digital double chirp (800Hz / 1200Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.66, now + 0.08);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      // Info: Soft subtle single ping
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(783.99, now); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 0.31);
    }
  } catch {
    // Ignore audio permission/context errors
  }
}

// ============================================================================
// Context Provider Component
// ============================================================================
export function AdminAlertProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastAlert[]>([]);
  const [history, setHistory] = useState<ToastAlert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    options: ConfirmModalOptions;
    resolve: (val: boolean) => void;
  } | null>(null);

  const [confirmInput, setConfirmInput] = useState('');

  // Load sound preference from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('ae_admin_alert_sound');
      if (stored !== null) {
        setSoundEnabled(stored === 'true');
      }
    } catch {
      // non-critical
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ae_admin_alert_sound', String(next));
      } catch {
        // non-critical
      }
      if (next) {
        playAlertSound('success');
      }
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const showAlert = useCallback(
    (
      type: AlertType,
      title: string,
      message: string,
      options?: { duration?: number; action?: { label: string; onClick: () => void } }
    ) => {
      const id = 'alt_' + Math.random().toString(36).substring(2, 9);
      const duration = options?.duration !== undefined ? options.duration : 4500;

      const newAlert: ToastAlert = {
        id,
        type,
        title,
        message,
        duration,
        createdAt: Date.now(),
        action: options?.action,
      };

      setToasts((prev) => [newAlert, ...prev.slice(0, 4)]); // Keep at most 5 on screen
      setHistory((prev) => [newAlert, ...prev.slice(0, 49)]); // Keep last 50 in history

      if (soundEnabled) {
        playAlertSound(type);
      }

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [soundEnabled, dismissToast]
  );

  const showSuccess = useCallback(
    (title: string, message: string, options?: { duration?: number }) =>
      showAlert('success', title, message, options),
    [showAlert]
  );

  const showError = useCallback(
    (title: string, message: string, options?: { duration?: number }) =>
      showAlert('error', title, message, options),
    [showAlert]
  );

  const showWarning = useCallback(
    (title: string, message: string, options?: { duration?: number }) =>
      showAlert('warning', title, message, options),
    [showAlert]
  );

  const showInfo = useCallback(
    (title: string, message: string, options?: { duration?: number }) =>
      showAlert('info', title, message, options),
    [showAlert]
  );

  const showSecurity = useCallback(
    (title: string, message: string, options?: { duration?: number }) =>
      showAlert('security', title, message, options),
    [showAlert]
  );

  // Promise-based Confirm Action
  const confirmAction = useCallback((options: ConfirmModalOptions): Promise<boolean> => {
    setConfirmInput('');
    return new Promise<boolean>((resolve) => {
      setConfirmModal({
        isOpen: true,
        options,
        resolve,
      });
      if (options.danger) {
        playAlertSound('warning');
      }
    });
  }, []);

  const handleConfirmClose = (result: boolean) => {
    if (confirmModal) {
      confirmModal.resolve(result);
      setConfirmModal(null);
      setConfirmInput('');
    }
  };

  return (
    <AdminAlertContext.Provider
      value={{
        toasts,
        history,
        soundEnabled,
        toggleSound,
        showAlert,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showSecurity,
        dismissToast,
        clearAllToasts,
        clearHistory,
        confirmAction,
      }}
    >
      {children}

      {/* Floating Glassmorphic Toast Deck */}
      <div className="fixed top-4 right-4 z-[99999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-3 sm:px-0">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
        ))}
      </div>

      {/* Professional Confirmation Modal */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 scale-in-95 animate-in duration-150">
            {/* Modal Header */}
            <div className="flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl font-bold ${
                  confirmModal.options.danger
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                }`}
              >
                {confirmModal.options.danger ? '⚠️' : '🛡️'}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-extrabold text-gray-950 dark:text-white">
                  {confirmModal.options.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                  {confirmModal.options.message}
                </p>
              </div>
            </div>

            {/* Optional Details Box */}
            {confirmModal.options.details && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 font-mono">
                {confirmModal.options.details}
              </div>
            )}

            {/* Verification word requirement for high-impact actions */}
            {confirmModal.options.requireWord && (
              <div className="space-y-1.5 pt-1">
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block">
                  To confirm this action, please type <strong className="text-rose-600 font-mono select-all uppercase">{confirmModal.options.requireWord}</strong> below:
                </label>
                <input
                  type="text"
                  autoFocus
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  placeholder={`Type "${confirmModal.options.requireWord}" to confirm`}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-mono text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}

            {/* Actions Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
              >
                {confirmModal.options.cancelText || 'Cancel'}
              </button>
              <button
                type="button"
                disabled={
                  confirmModal.options.requireWord
                    ? confirmInput.trim().toUpperCase() !== confirmModal.options.requireWord.toUpperCase()
                    : false
                }
                onClick={() => handleConfirmClose(true)}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  confirmModal.options.danger
                    ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800'
                    : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
                }`}
              >
                {confirmModal.options.confirmText || 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminAlertContext.Provider>
  );
}

// ============================================================================
// Single Glassmorphic Toast Card Component
// ============================================================================
function ToastCard({ toast, onDismiss }: { toast: ToastAlert; onDismiss: () => void }) {
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const startTimeRef = useRef(Date.now());
  const elapsedRef = useRef(0);

  const duration = toast.duration || 4500;

  useEffect(() => {
    if (duration <= 0) return;

    const interval = setInterval(() => {
      if (!isPaused) {
        elapsedRef.current += 50;
        const remainingPct = Math.max(0, 100 - (elapsedRef.current / duration) * 100);
        setProgress(remainingPct);
        if (remainingPct <= 0) {
          clearInterval(interval);
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, isPaused]);

  // Color mappings
  const typeConfigs: Record<
    AlertType,
    { icon: string; border: string; bg: string; badge: string; progressColor: string }
  > = {
    success: {
      icon: '✓',
      border: 'border-emerald-500/40 shadow-emerald-500/10',
      bg: 'bg-white/95 dark:bg-gray-900/95',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      progressColor: 'bg-emerald-500',
    },
    error: {
      icon: '✕',
      border: 'border-rose-500/40 shadow-rose-500/10',
      bg: 'bg-white/95 dark:bg-gray-900/95',
      badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
      progressColor: 'bg-rose-500',
    },
    warning: {
      icon: '⚠️',
      border: 'border-amber-500/40 shadow-amber-500/10',
      bg: 'bg-white/95 dark:bg-gray-900/95',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      progressColor: 'bg-amber-500',
    },
    info: {
      icon: 'ℹ️',
      border: 'border-blue-500/40 shadow-blue-500/10',
      bg: 'bg-white/95 dark:bg-gray-900/95',
      badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
      progressColor: 'bg-blue-500',
    },
    security: {
      icon: '🛡️',
      border: 'border-purple-500/50 shadow-purple-500/15',
      bg: 'bg-white/95 dark:bg-gray-900/95',
      badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
      progressColor: 'bg-purple-600',
    },
  };

  const config = typeConfigs[toast.type] || typeConfigs.info;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`pointer-events-auto relative overflow-hidden backdrop-blur-md rounded-2xl border ${config.border} ${config.bg} p-4 shadow-xl transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl animate-in slide-in-from-top-3 fade-in`}
    >
      <div className="flex items-start gap-3">
        {/* Type Icon Badge */}
        <div
          className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 ${config.badge}`}
        >
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-xs font-black tracking-tight text-gray-950 dark:text-white truncate">
            {toast.title}
          </p>
          <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5 leading-snug break-words">
            {toast.message}
          </p>

          {/* Action button if present */}
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                onDismiss();
              }}
              className="mt-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {toast.action.label} →
            </button>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={onDismiss}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs p-1 rounded-lg transition-transform hover:rotate-90 cursor-pointer"
          aria-label="Close notification"
        >
          ✕
        </button>
      </div>

      {/* Progress Bar (countdown timer) */}
      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-75 ${config.progressColor}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Custom Hook
// ============================================================================
export function useAdminAlert() {
  const context = useContext(AdminAlertContext);
  if (!context) {
    throw new Error('useAdminAlert must be used within an AdminAlertProvider');
  }
  return context;
}
