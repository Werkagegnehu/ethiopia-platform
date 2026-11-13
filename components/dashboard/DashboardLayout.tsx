'use client';

// components/dashboard/DashboardLayout.tsx — Shared responsive sidebar layout for all role dashboards

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

import { useAdminAlert } from '@/context/AdminAlertContext';
import AdminNotificationDrawer from '@/components/admin/AdminNotificationDrawer';

export interface NavSection {
  heading?: string;
  items: NavItem[];
}

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: number | string;
}

interface Props {
  sections: NavSection[];
  title: string;
  subtitle?: string;
  accentColor?: string;  // tailwind bg class e.g. 'bg-emerald-600'
  showNotificationCenter?: boolean;
  children: React.ReactNode;
}

function AdminHeaderTools() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { history, soundEnabled, toggleSound } = useAdminAlert();
  const unreadCount = history.length;

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Live System Indicator */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>System Healthy</span>
        </div>

        {/* Audio Chime Mute/Unmute */}
        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Chime sound active (Click to mute)' : 'Chime sound muted (Click to enable)'}
          className={`p-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
            soundEnabled
              ? 'bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 text-slate-700 dark:text-gray-200'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
          }`}
        >
          <span>{soundEnabled ? '🔊' : '🔇'}</span>
        </button>

        {/* Notification Bell */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative p-2 rounded-xl text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 transition cursor-pointer"
          title="Open Admin Notification Center"
        >
          <span className="text-base">🔔</span>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center animate-bounce">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      <AdminNotificationDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}

export default function DashboardLayout({
  sections,
  title,
  subtitle,
  accentColor = 'bg-emerald-600',
  showNotificationCenter = false,
  children,
}: Props) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const roleLabel: Record<string, string> = {
    USER: 'Traveler',
    BUSINESS: 'Business Owner',
    VERIFIER: 'Data Verifier',
    SUPPORT: 'Support Agent',
    ADMIN: 'Administrator',
  };

  const Sidebar = () => (
    <aside className="flex flex-col h-full w-64 bg-gray-900 text-white">
      {/* Brand */}
      <div className={`px-5 py-5 border-b border-white/10`}>
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className={`w-9 h-9 rounded-xl ${accentColor} flex items-center justify-center font-bold text-lg shadow-lg`}>
            A
          </div>
          <div>
            <p className="text-sm font-extrabold leading-tight text-white">Around Ethiopia</p>
            <p className="text-[10px] text-gray-400">{title}</p>
          </div>
        </Link>
      </div>

      {/* User info */}
      {user && (
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-gray-400 truncate">{roleLabel[user.role] || user.role}</p>
          </div>
        </div>
      )}

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto py-3 scrollbar-none">
        {sections.map((section, si) => (
          <div key={si} className="mb-1">
            {section.heading && (
              <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                {section.heading}
              </p>
            )}
            {section.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-gray-400 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge !== 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/8 hover:text-white transition-all"
        >
          <span className="text-base">🚪</span>
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-white overflow-hidden transition-colors">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-50 w-64 flex flex-col">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 bg-white dark:bg-[#161b22] border-b border-slate-200 dark:border-gray-800 h-14 flex items-center px-4 sm:px-6 gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 cursor-pointer"
            aria-label="Open navigation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-extrabold text-slate-950 dark:text-white truncate">{title}</h1>
            {subtitle && <p className="text-xs text-slate-600 dark:text-gray-400 hidden sm:block font-medium">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            {showNotificationCenter && <AdminHeaderTools />}
            <Link href="/" className="text-xs text-slate-700 dark:text-gray-300 hover:text-emerald-700 dark:hover:text-emerald-400 font-bold hidden sm:block">
              ← Back to site
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
