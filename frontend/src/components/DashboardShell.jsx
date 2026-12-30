import { useState } from 'react';
import {
  ArrowLeft, LayoutDashboard, Music, ShieldCheck, Building2, Megaphone,
  Calendar, Heart, Sun, Moon, LogOut, Menu, X, Sparkles
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function DashboardShell({ user, section, setSection, onLogout, children }) {
  const { dark, toggleTheme } = useTheme();
  const [mobileNav, setMobileNav] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.is_superuser;
  const rolePortals = [
    { id: 'listener-dashboard', label: 'Listener Hub', icon: Heart, roles: ['listener', 'artist', 'label', 'advertiser', 'organiser', 'admin'] },
    { id: 'artist-portal', label: 'Artist Studio', icon: Music, roles: ['artist', 'admin'] },
    { id: 'label-dashboard', label: 'Record Label', icon: Building2, roles: ['label', 'admin'] },
    { id: 'advertiser-dashboard', label: 'Ad Manager', icon: Megaphone, roles: ['advertiser', 'admin'] },
    { id: 'organiser-dashboard', label: 'Event Organiser', icon: Calendar, roles: ['organiser', 'admin'] },
    { id: 'admin', label: 'Super Admin', icon: ShieldCheck, roles: ['admin'] },
  ].filter((p) => isAdmin || p.roles.includes(user?.role));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050811] text-slate-900 dark:text-slate-100 flex">
      {/* Dedicated Dashboard Sidebar */}
      <aside
        className={`${
          mobileNav ? 'fixed inset-y-0 left-0 z-50 w-64 block' : 'hidden'
        } lg:block lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white dark:bg-[#080D1A] border-r border-blue-100 dark:border-blue-950/60 flex flex-col justify-between p-4`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <div className="leading-none">
                <span className="font-black text-sm tracking-tight text-blue-700 dark:text-white">CHOICY STUDIO</span>
                <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-500">{user?.role} Portal</p>
              </div>
            </div>
            <button onClick={() => setMobileNav(false)} className="lg:hidden p-1.5 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={() => setSection('home')}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-cyan-300 text-xs font-extrabold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Choicy Music
          </button>

          <div className="space-y-1">
            <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Workspace</p>
            {rolePortals.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setSection(item.id); setMobileNav(false); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-600/25'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-blue-100 dark:border-slate-800">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600/10 to-cyan-500/10 border border-blue-200/60 dark:border-blue-900/40 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" /> Signed In
            </div>
            <p className="text-xs font-bold mt-1 truncate">{user?.first_name || user?.username}</p>
            <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => { onLogout(); setSection('home'); }}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Dedicated Dashboard Main Area */}
      <div className="flex-1 lg:ml-64 min-w-0 flex flex-col">
        {/* Dedicated Dashboard Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#080D1A]/90 backdrop-blur-xl border-b border-blue-100 dark:border-blue-950/60 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={() => setMobileNav(true)} className="lg:hidden p-2 rounded-xl bg-blue-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 shrink-0">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold capitalize truncate">
                {section.replace('-', ' ')}
              </h2>
              <p className="text-[11px] text-slate-400 hidden sm:block">Choicy Music Commercial & Operations Suite</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setSection('home')}
              className="sm:hidden p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400"
              title="Back to Public Site"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-cyan-400 cursor-pointer"
              title="Toggle Theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <span className="px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[11px] sm:text-xs font-bold uppercase">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 pb-10">
          <div key={section} className="page-3d-enter space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
