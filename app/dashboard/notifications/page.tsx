'use client';

// app/dashboard/notifications/page.tsx — Notifications Center

import { useState, useEffect, useCallback } from 'react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const TYPE_COLORS: Record<string, string> = {
  info: 'bg-blue-100 text-blue-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  review: 'bg-purple-100 text-purple-700',
  verification: 'bg-teal-100 text-teal-700',
  inquiry: 'bg-indigo-100 text-indigo-700',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'review' | 'system'>('all');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAllRead = async () => {
    try {
      await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      await fetchNotifications();
    } catch {}
  };

  const markSingleRead = async (id: string) => {
    try {
      await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      await fetchNotifications();
    } catch {}
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'review') return n.type === 'review';
    if (filter === 'system') return n.type === 'info' || n.type === 'warning' || n.type === 'success';
    return true;
  });

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Notifications Center</h1>
          <p className="text-sm text-gray-500 mt-1">Updates on verification, reviews, and platform activity.</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-bold transition shadow-sm border border-emerald-200"
          >
            ✓ Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: 'all', label: `All Alerts (${notifications.length})` },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'review', label: 'Reviews & Responses' },
          { key: 'system', label: 'System & Security' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              filter === tab.key
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading notifications…</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">
            <span className="text-3xl block mb-2">🔔</span>
            No notifications in this view.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredNotifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 transition ${
                  !n.isRead ? 'bg-emerald-50/25' : 'hover:bg-gray-50/50'
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${TYPE_COLORS[n.type] || 'bg-gray-100'}`}>
                      {n.type}
                    </span>
                    <h2 className={`text-sm ${!n.isRead ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                      {n.title}
                    </h2>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-gray-400">{new Date(n.createdAt).toLocaleString()}</p>
                </div>

                {!n.isRead && (
                  <button
                    onClick={() => markSingleRead(n.id)}
                    className="text-[11px] font-semibold text-emerald-600 hover:underline flex-shrink-0 ml-2"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
