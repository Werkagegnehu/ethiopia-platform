'use client';

// components/admin/AdminNotificationDrawer.tsx — Slide-out Notification & Security Event Center
// Displays real-time database notifications, workflow alerts, and audio chime toggles for all dashboards.

import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAlert, AlertType } from '@/context/AdminAlertContext';

interface ServerNotification {
  id: string;
  _id?: string;
  title: string;
  message: string;
  type: string;
  relatedId?: string;
  isRead: boolean;
  createdAt: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminNotificationDrawer({ isOpen, onClose }: Props) {
  const { history, soundEnabled, toggleSound, clearHistory, showSuccess, showWarning, showError, showSecurity } =
    useAdminAlert();

  const [serverNotifications, setServerNotifications] = useState<ServerNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchServerNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/notifications');
      const data = await res.json();
      setServerNotifications(data.notifications || []);
    } catch {
      // Non-critical fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchServerNotifications();
    }
  }, [isOpen, fetchServerNotifications]);

  if (!isOpen) return null;

  const getTypeBadge = (type: string) => {
    const lower = (type || 'info').toLowerCase();
    if (lower.includes('verif') || lower.includes('system')) {
      return { label: 'VERIFICATION', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300', icon: '🛡️' };
    }
    if (lower.includes('warn') || lower.includes('reject') || lower.includes('revision')) {
      return { label: 'REVISION / REJECT', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300', icon: '⚠️' };
    }
    if (lower.includes('manager')) {
      return { label: 'MANAGER SIGN-OFF', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300', icon: '📋' };
    }
    if (lower.includes('candidate')) {
      return { label: 'CANDIDATE', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300', icon: '🎯' };
    }
    if (lower.includes('success')) {
      return { label: 'SUCCESS', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300', icon: '✓' };
    }
    return { label: 'INFO', color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200', icon: 'ℹ️' };
  };

  const totalCount = serverNotifications.length + history.length;

  return (
    <div className="fixed inset-0 z-[99998] flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Drawer Panel */}
      <aside className="w-full max-w-md bg-white dark:bg-gray-900 h-full shadow-2xl flex flex-col border-l border-gray-200 dark:border-gray-800 slide-in-from-right animate-in duration-250">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm">
              🔔
            </span>
            <div>
              <h2 className="text-sm font-black text-gray-950 dark:text-white">Workflow Notification Center</h2>
              <p className="text-[11px] text-gray-500">{totalCount} live alerts & events</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sound Toggle Button */}
            <button
              type="button"
              onClick={toggleSound}
              title={soundEnabled ? 'Chime sound is enabled' : 'Chime sound is muted'}
              className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              <span>{soundEnabled ? '🔊' : '🔇'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Quick Test Bar */}
        <div className="p-3 bg-gray-50 dark:bg-gray-800/40 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Real-Time Event Stream</p>
          <button
            onClick={() => fetchServerNotifications()}
            className="text-[10px] text-emerald-600 hover:underline font-bold"
          >
            🔄 Refresh Stream
          </button>
        </div>

        {/* Notification Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && serverNotifications.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">Loading notifications...</div>
          ) : totalCount === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
              <span className="text-3xl mb-2">📭</span>
              <p className="text-xs font-bold text-gray-700 dark:text-gray-300">No Notifications Yet</p>
              <p className="text-[11px] text-gray-500 mt-1 max-w-xs">
                Administrative verifications, manager sign-offs, and candidate application events will stream here.
              </p>
            </div>
          ) : (
            <>
              {/* Server Database Notifications */}
              {serverNotifications.map((item) => {
                const badge = getTypeBadge(item.type);
                const timeString = new Date(item.createdAt).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={item.id || item._id}
                    className="p-3.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xs hover:border-gray-300 dark:hover:border-gray-700 transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${badge.color}`}>
                        {badge.icon} {badge.label}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">{timeString}</span>
                    </div>
                    <h4 className="text-xs font-black text-gray-900 dark:text-white">{item.title}</h4>
                    <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                );
              })}

              {/* In-Memory Recent Session Toasts */}
              {history.map((item) => {
                const badge = getTypeBadge(item.type);
                const timeString = new Date(item.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-slate-50 dark:bg-gray-800/40 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${badge.color}`}>
                        {badge.icon} {badge.label} (SESSION)
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">{timeString}</span>
                    </div>
                    <h4 className="text-xs font-black text-gray-900 dark:text-white">{item.title}</h4>
                    <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        {totalCount > 0 && (
          <div className="p-3.5 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <span className="text-[11px] text-gray-400 font-medium">All notifications saved to database</span>
            <button
              type="button"
              onClick={clearHistory}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Clear Session Cache
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
