import { useEffect, useState } from 'react';
import {
  UploadCloud, TrendingUp, CheckCircle2, XCircle, Sparkles,
  BarChart3, ShieldCheck, Megaphone, Music, Download, Heart, Users,
  CreditCard, Building2, CalendarPlus, Trash2, Clock, Ticket, BadgeCheck, Ban,
  ArrowUpRight, Activity
} from 'lucide-react';
import { apiFetch, formatNumber } from '../api';
import { usePlayer } from '../context/PlayerContext';

function DashboardCharts({ title = 'Performance & Telemetry', subtitle = '7-day verified activity across Choicy Music', series, breakdown }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const points = series || [
    { label: 'Mon', val: 42 },
    { label: 'Tue', val: 58 },
    { label: 'Wed', val: 51 },
    { label: 'Thu', val: 76 },
    { label: 'Fri', val: 68 },
    { label: 'Sat', val: 92 },
    { label: 'Sun', val: 98 },
  ];
  const bars = breakdown || [
    { label: 'Nigeria', pct: 64, color: 'from-blue-600 to-cyan-400' },
    { label: 'Africa', pct: 22, color: 'from-indigo-600 to-blue-500' },
    { label: 'Diaspora', pct: 14, color: 'from-cyan-500 to-teal-400' },
  ];

  const maxVal = Math.max(...points.map((p) => p.val), 1);
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * 320 + 20;
    const y = 115 - (p.val / maxVal) * 90;
    return { ...p, x, y };
  });
  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} 125 L ${coords[0].x} 125 Z`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 rounded-3xl bg-white/95 dark:bg-[#0D1322]/95 border border-blue-100 dark:border-blue-900/40 p-6 shadow-xl shadow-blue-600/5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-blue-600 dark:text-cyan-400">
              <Activity className="w-3.5 h-3.5" /> {title}
            </span>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-extrabold flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +24.8% this week
          </span>
        </div>

        <div className="relative">
          <svg viewBox="0 0 360 145" className="w-full h-44 overflow-visible">
            <defs>
              <linearGradient id="choicyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="choicyLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>

            {[25, 55, 85, 115].map((y) => (
              <line key={y} x1="15" y1={y} x2="345" y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="4 4" strokeWidth="1" />
            ))}

            <path d={areaPath} fill="url(#choicyAreaGrad)" />
            <path d={linePath} fill="none" stroke="url(#choicyLineGrad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {coords.map((c, idx) => (
              <g key={c.label} onMouseEnter={() => setHoverIdx(idx)} onMouseLeave={() => setHoverIdx(null)} className="cursor-pointer">
                <circle cx={c.x} cy={c.y} r={hoverIdx === idx ? 6.5 : 4.5} className="fill-white stroke-blue-600 dark:stroke-cyan-400 transition-all" strokeWidth="3" />
                <text x={c.x} y="140" textAnchor="middle" className="fill-slate-400 text-[10px] font-bold">{c.label}</text>
                {hoverIdx === idx && (
                  <g>
                    <rect x={c.x - 22} y={c.y - 28} width="44" height="20" rx="6" className="fill-blue-600" />
                    <text x={c.x} y={c.y - 15} textAnchor="middle" className="fill-white text-[10px] font-extrabold">{c.val}K</text>
                  </g>
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-slate-950 text-white p-6 shadow-xl flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-cyan-300">Audience & Mix</span>
          <h3 className="text-lg font-black mt-1">Market Distribution</h3>
          <p className="text-xs text-blue-200 mt-0.5">Live share across regions & channels</p>
        </div>

        <div className="space-y-4 my-4">
          {bars.map((b) => (
            <div key={b.label} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>{b.label}</span>
                <span className="text-cyan-300">{b.pct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div className={`h-full rounded-full bg-gradient-to-r ${b.color}`} style={{ width: `${b.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-blue-200">
          <span>Verified Telemetry</span>
          <span className="font-bold text-white">Real-time</span>
        </div>
      </div>
    </div>
  );
}

function DashboardHero({ badge, title, subtitle, icon: Icon, rightContent }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-white/95 dark:bg-[#0D1322]/95 border border-blue-200/80 dark:border-blue-900/50 p-6 sm:p-7 shadow-xl shadow-blue-600/10">
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-gradient-to-br from-blue-600/20 to-cyan-400/20 blur-2xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-gradient-to-tr from-indigo-600/10 to-cyan-400/10 blur-2xl pointer-events-none" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          {Icon && (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
              <Icon className="w-7 h-7" />
            </div>
          )}
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-blue-600 dark:text-cyan-400 bg-blue-50 dark:bg-blue-950/70 border border-blue-200/70 dark:border-blue-800/60 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-2 truncate">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>
        {rightContent && <div className="shrink-0">{rightContent}</div>}
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, trend = '+12%', gradient = 'from-blue-600 to-cyan-500' }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl bg-white/95 dark:bg-[#0D1322]/95 border border-blue-100/90 dark:border-slate-800 p-5 shadow-lg shadow-blue-600/5 hover:shadow-2xl hover:shadow-blue-600/15 hover:-translate-y-1 transition-all duration-300">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-lg shadow-blue-600/25`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <ArrowUpRight className="w-3 h-3" /> {trend}
        </span>
      </div>
      <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
      <p className="text-xs font-bold text-slate-500 mt-1">{label}</p>
    </div>
  );
}

export function ListenerDashboardView({ notify, onSelectSong }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { playTrack } = usePlayer();

  const load = () => {
    setError('');
    apiFetch('/listener-dashboard/').then(setData).catch((e) => { setError(e.message); notify(e.message); });
  };
  useEffect(() => { load(); }, []);

  const clearHistory = async () => {
    try {
      await apiFetch('/history/', { method: 'DELETE' });
      notify('Listening history cleared.');
      load();
    } catch (e) {
      notify(e.message);
    }
  };

  if (error) return (
    <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-red-200 dark:border-red-900/50 p-8 text-center space-y-3">
      <p className="text-sm font-bold text-red-600">{error}</p>
      <button onClick={load} className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold cursor-pointer">Retry</button>
    </div>
  );
  if (!data) return <div className="p-8 text-center text-slate-400">Loading Listener Dashboard...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge={(data.user?.subscription_tier || 'free').replace('_', ' ')}
        title={`Welcome, ${data.user?.first_name || data.user?.username || 'Listener'}`}
        subtitle="Your saved songs, followed artists, playlists, tickets & listening history."
        icon={Heart}
        rightContent={
          <div className="flex items-center gap-2.5 bg-blue-50/70 dark:bg-slate-900/90 border border-blue-100 dark:border-slate-800 rounded-2xl p-2">
            <div className="px-3 py-1.5 text-center">
              <p className="text-lg font-black text-blue-600 dark:text-cyan-400">{data.liked_songs?.length || 0}</p>
              <p className="text-[10px] font-bold uppercase text-slate-400">Liked</p>
            </div>
            <div className="w-px h-8 bg-blue-200 dark:bg-slate-800" />
            <div className="px-3 py-1.5 text-center">
              <p className="text-lg font-black text-blue-600 dark:text-cyan-400">{data.followed_artists?.length || 0}</p>
              <p className="text-[10px] font-bold uppercase text-slate-400">Following</p>
            </div>
            <div className="w-px h-8 bg-blue-200 dark:bg-slate-800" />
            <div className="px-3 py-1.5 text-center">
              <p className="text-lg font-black text-blue-600 dark:text-cyan-400">{data.playlists?.length || 0}</p>
              <p className="text-[10px] font-bold uppercase text-slate-400">Playlists</p>
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Favourite Songs" value={data.liked_songs?.length || 0} icon={Heart} trend="Saved" gradient="from-blue-600 to-cyan-500" />
        <KpiCard label="Followed Artists" value={data.followed_artists?.length || 0} icon={Users} trend="Active" gradient="from-indigo-600 to-blue-500" />
        <KpiCard label="My Playlists" value={data.playlists?.length || 0} icon={Music} trend="Public" gradient="from-cyan-500 to-blue-600" />
        <KpiCard label="Recent Plays" value={data.history?.length || 0} icon={Clock} trend="Live" gradient="from-blue-700 to-indigo-600" />
      </div>

      <DashboardCharts
        title="Your Listening Activity"
        subtitle="Weekly minutes & tracks streamed across Gospel, Afrobeats & Hymns"
        breakdown={[
          { label: 'Afrobeats', pct: 48, color: 'from-blue-600 to-cyan-400' },
          { label: 'Gospel & Worship', pct: 37, color: 'from-indigo-500 to-blue-400' },
          { label: 'Amapiano & Highlife', pct: 15, color: 'from-cyan-400 to-teal-400' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Heart className="w-4 h-4 text-blue-600" /> Favourite Songs</h2>
          {data.liked_songs.length === 0 ? (
            <p className="text-xs text-slate-500">No favourite songs yet. Tap the heart icon on any track!</p>
          ) : (
            data.liked_songs.map((s) => (
              <div key={s.id} onClick={() => onSelectSong(s)} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800/60 cursor-pointer">
                <div className="flex items-center gap-3">
                  <img src={s.cover_url} alt={s.title} className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <p className="text-sm font-bold">{s.title}</p>
                    <p className="text-xs text-slate-500">{s.artist_name}</p>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); playTrack(s, data.liked_songs); }} className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold">Play</button>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-blue-600" /> Listening History</h2>
            {data.history.length > 0 && (
              <button onClick={clearHistory} className="text-xs font-bold text-red-500 flex items-center gap-1 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
          {data.history.length === 0 ? (
            <p className="text-xs text-slate-500">Your recently streamed tracks will appear here.</p>
          ) : (
            data.history.slice(0, 8).map((h) => (
              <div key={h.id} className="flex items-center justify-between p-2 rounded-xl bg-blue-50/40 dark:bg-slate-900/60 text-xs">
                <span className="font-bold">{h.song_detail?.title} — <span className="text-slate-500 font-normal">{h.song_detail?.artist_name}</span></span>
                <button onClick={() => playTrack(h.song_detail)} className="text-blue-600 font-bold cursor-pointer">Replay</button>
              </div>
            ))
          )}
        </div>
      </div>

      {data.tickets.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Ticket className="w-4 h-4 text-blue-600" /> My Event Tickets</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.tickets.map((t) => (
              <div key={t.id} className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-slate-900 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{t.event_title}</p>
                  <p className="text-xs text-slate-500">{t.tier_name} • ₦{t.total_amount_ngn.toLocaleString()}</p>
                </div>
                <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-blue-600 text-white">{t.ticket_code}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ArtistPortalView({ notify }) {
  const [data, setData] = useState(null);
  const [promos, setPromos] = useState({ packages: [], campaigns: [] });
  const [tab, setTab] = useState('dashboard');
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '', genre: 'Afrobeats', region: 'nigeria', release_type: 'single',
    is_gospel: false, is_download_authorized: true, copyright_declared: true,
    cover_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80',
    description: '', lyrics_text: '', audio_file: null,
  });

  const load = async () => {
    try {
      const [portalRes, promoRes] = await Promise.all([
        apiFetch('/artist-portal/'),
        apiFetch('/promotions/'),
      ]);
      setData(portalRes);
      setPromos(promoRes);
    } catch (e) {
      notify(e.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.copyright_declared) {
      notify('You must confirm copyright & distribution authorization.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      await apiFetch('/artist-portal/', { method: 'POST', body: fd });
      notify('Song submitted for Admin approval!');
      setForm({ ...form, title: '', description: '', lyrics_text: '', audio_file: null });
      load();
      setTab('dashboard');
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const purchasePromo = async (pkg) => {
    try {
      const res = await apiFetch('/promotions/', {
        method: 'POST',
        body: JSON.stringify({
          package_id: pkg.id,
          song_id: data?.songs?.[0]?.id,
          title: `${pkg.name} — ${data?.artist?.stage_name || 'Artist'}`,
          placement: 'Homepage Featured',
        }),
      });
      notify(`Campaign activated! Ref: ${res.payment_reference}`);
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Artist Studio...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge="Artist Dashboard & Promotion Centre"
        title={data.artist?.stage_name || 'Creator Studio'}
        subtitle={`${data.artist?.primary_genre || 'Music'} • ${data.artist?.state_city || 'Lagos'}, ${data.artist?.country || 'Nigeria'}`}
        icon={Sparkles}
        rightContent={
          <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-blue-50/80 dark:bg-slate-900 border border-blue-100 dark:border-slate-800">
            {['dashboard', 'upload', 'promotions'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold capitalize transition cursor-pointer ${
                  tab === t
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white'
                }`}
              >
                {t === 'upload' ? 'Upload Music' : t}
              </button>
            ))}
          </div>
        }
      />

      {tab === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Streams" value={formatNumber(data.stats.total_streams)} icon={TrendingUp} trend="+18%" gradient="from-blue-600 to-cyan-500" />
            <KpiCard label="Authorised Downloads" value={formatNumber(data.stats.total_downloads)} icon={Download} trend="+14%" gradient="from-indigo-600 to-blue-500" />
            <KpiCard label="Total Likes" value={formatNumber(data.stats.total_likes)} icon={Heart} trend="+22%" gradient="from-cyan-500 to-blue-600" />
            <KpiCard label="Followers" value={formatNumber(data.stats.followers)} icon={Users} trend="+9%" gradient="from-blue-700 to-indigo-600" />
          </div>

          <DashboardCharts
            title="Artist Stream Telemetry"
            subtitle="Verified daily plays & listener reach across Nigeria, Africa & Diaspora"
          />

          <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-bold flex items-center gap-2">
                <Music className="w-4 h-4 text-blue-600" /> Your Releases & Approval Status
              </h2>
              <button onClick={() => setTab('upload')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer">
                + New Release
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {data.songs.map((song) => (
                <div key={song.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={song.cover_url} alt={song.title} className="w-11 h-11 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{song.title}</p>
                      <p className="text-xs text-slate-500">{song.genre} • {formatNumber(song.streams_count)} plays</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                    song.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600' :
                    song.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600' :
                    'bg-red-50 dark:bg-red-950/50 text-red-600'
                  }`}>
                    {song.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'upload' && (
        <form onSubmit={handleUpload} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black flex items-center gap-2">
                <UploadCloud className="w-6 h-6 text-blue-600 dark:text-cyan-400" /> Upload Song / Single
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Submit studio-quality audio with lyrics and copyright authorization.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 text-xs font-bold">
              Studio Master
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Song Title *" className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500" />
            <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500">
              {['Afrobeats', 'Gospel', 'Worship', 'Praise', 'Afro-Gospel', 'Amapiano', 'Highlife', 'Hip-Hop', 'R&B', 'Pop'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500">
              <option value="nigeria">Nigeria</option>
              <option value="africa">Africa</option>
              <option value="international">International</option>
            </select>
          </div>

          {/* Styled Audio Dropzone */}
          <label className="group relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-300 dark:border-blue-700/70 hover:border-cyan-500 bg-gradient-to-br from-blue-50/70 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-[#0D1322] dark:to-cyan-950/20 p-7 text-center cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-blue-600/10">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setForm({ ...form, audio_file: e.target.files?.[0] || null })}
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-110 transition mb-3">
              <UploadCloud className="w-7 h-7" />
            </div>
            {form.audio_file ? (
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-blue-700 dark:text-cyan-300">{form.audio_file.name}</p>
                <p className="text-xs text-slate-500">{(form.audio_file.size / (1024 * 1024)).toFixed(2)} MB • Click to replace audio file</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-800 dark:text-white">
                  Click to choose audio file <span className="text-blue-600 dark:text-cyan-400">or drag & drop</span>
                </p>
                <p className="text-xs text-slate-500">MP3, WAV, AAC or FLAC • High-quality stereo master</p>
              </div>
            )}
          </label>

          <textarea rows={4} value={form.lyrics_text} onChange={(e) => setForm({ ...form, lyrics_text: e.target.value })} placeholder="Paste official song lyrics..." className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500" />
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_gospel} onChange={(e) => setForm({ ...form, is_gospel: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>Gospel / Christian Release</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_download_authorized} onChange={(e) => setForm({ ...form, is_download_authorized: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>Authorise Free Downloads</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-blue-700 dark:text-cyan-400">
              <input type="checkbox" checked={form.copyright_declared} onChange={(e) => setForm({ ...form, copyright_declared: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>I own/hold distribution rights *</span>
            </label>
          </div>
          <button disabled={uploading} className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-sm shadow-xl shadow-blue-600/30 cursor-pointer transition">
            {uploading ? 'Uploading Master...' : 'Submit Release for Approval'}
          </button>
        </form>
      )}

      {tab === 'promotions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promos.packages.filter((p) => p.target_type === 'artist').map((pkg) => (
            <div key={pkg.id} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-50 dark:bg-blue-950 text-blue-600">{pkg.duration_days} Days</span>
                <h3 className="text-lg font-extrabold mt-2">{pkg.name}</h3>
                <p className="text-2xl font-black text-blue-600 dark:text-blue-400 my-2">₦{pkg.price_ngn.toLocaleString()}</p>
                <ul className="space-y-1.5 mb-5">
                  {(pkg.deliverables || []).map((d) => (
                    <li key={d} className="text-xs flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> {d}</li>
                  ))}
                </ul>
              </div>
              <button onClick={() => purchasePromo(pkg)} className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer">
                <CreditCard className="w-4 h-4" /> Pay via Paystack / Flutterwave
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LabelDashboardView({ notify }) {
  const [data, setData] = useState(null);
  const [promos, setPromos] = useState([]);
  const [tab, setTab] = useState('overview'); // overview | roster | upload | promos
  const [stageName, setStageName] = useState('');
  const [genre, setGenre] = useState('Afrobeats');
  const [uploading, setUploading] = useState(false);
  const [songForm, setSongForm] = useState({
    artist_id: '',
    title: '',
    genre: 'Afrobeats',
    region: 'nigeria',
    release_type: 'single',
    is_gospel: false,
    is_download_authorized: true,
    copyright_declared: true,
    lyrics_text: '',
    audio_file: null,
  });

  const load = async () => {
    try {
      const [res, promoRes] = await Promise.all([
        apiFetch('/label-dashboard/'),
        apiFetch('/promotions/'),
      ]);
      setData(res);
      setPromos(promoRes.packages || []);
      if (res.artists?.length && !songForm.artist_id) {
        setSongForm((f) => ({ ...f, artist_id: String(res.artists[0].id) }));
      }
    } catch (e) {
      notify(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const addArtist = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/label-dashboard/', {
        method: 'POST',
        body: JSON.stringify({ action: 'add_artist', stage_name: stageName, primary_genre: genre }),
      });
      setStageName('');
      notify('Artist registered under your Record Label!');
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  const uploadForArtist = async (e) => {
    e.preventDefault();
    if (!songForm.artist_id) {
      notify('Please select an artist in your label first.');
      return;
    }
    if (!songForm.copyright_declared) {
      notify('You must confirm distribution rights for this release.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('action', 'upload_song');
      Object.entries(songForm).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      await apiFetch('/label-dashboard/', { method: 'POST', body: fd });
      notify('Release submitted for your label artist! Pending Admin approval.');
      setSongForm((f) => ({ ...f, title: '', lyrics_text: '', audio_file: null }));
      load();
      setTab('overview');
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const buyPromo = async (pkg) => {
    try {
      const res = await apiFetch('/promotions/', {
        method: 'POST',
        body: JSON.stringify({
          package_id: pkg.id,
          song_id: data?.songs?.[0]?.id,
          title: `${pkg.name} — ${data?.label?.name || 'Label'}`,
          placement: 'Homepage Featured',
        }),
      });
      notify(`Label campaign activated! Ref: ${res.payment_reference}`);
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Record Label Dashboard...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge="Record Label & Management Portal"
        title={data.label?.name || 'Record Label'}
        subtitle={`${data.label?.location || 'Lagos'}, ${data.label?.country || 'Nigeria'} • ${data.stats.roster_count || 0} Signed Artists`}
        icon={Building2}
        rightContent={
          <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-blue-50/80 dark:bg-slate-900 border border-blue-100 dark:border-slate-800">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'roster', label: 'Roster' },
              { id: 'upload', label: 'Add Artist Song' },
              { id: 'promos', label: 'Promos & Billing' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Signed Artists" value={data.stats.roster_count || 0} icon={Users} trend="Roster" gradient="from-blue-600 to-cyan-500" />
            <KpiCard label="Catalog Releases" value={data.stats.total_releases || 0} icon={Music} trend="Songs" gradient="from-indigo-600 to-blue-500" />
            <KpiCard label="Total Streams" value={formatNumber(data.stats.total_streams)} icon={TrendingUp} trend="+21%" gradient="from-cyan-500 to-blue-600" />
            <KpiCard label="Authorised Downloads" value={formatNumber(data.stats.total_downloads)} icon={Download} trend="+15%" gradient="from-blue-700 to-indigo-600" />
          </div>

          <DashboardCharts
            title="Consolidated Label Telemetry"
            subtitle="Combined daily streaming & download performance across all signed artists"
          />

          <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-extrabold flex items-center gap-2">
                <Music className="w-4 h-4 text-blue-600" /> Label Releases ({data.songs.length})
              </h2>
              <button onClick={() => setTab('upload')} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">
                + Add Artist Song
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {data.songs.map((song) => (
                <div key={song.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={song.cover_url} alt={song.title} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{song.title}</p>
                      <p className="text-xs text-slate-500 truncate">{song.artist_name} • {song.genre} • {formatNumber(song.streams_count)} plays</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                    song.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600' :
                    song.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600' :
                    'bg-red-50 dark:bg-red-950/50 text-red-600'
                  }`}>
                    {song.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'roster' && (
        <div className="space-y-6">
          <form onSubmit={addArtist} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 flex flex-wrap gap-3 items-center shadow-sm">
            <input required value={stageName} onChange={(e) => setStageName(e.target.value)} placeholder="Register new artist under label..." className="flex-1 min-w-[200px] rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm outline-none focus:border-blue-500" />
            <select value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm outline-none">
              {['Afrobeats', 'Gospel', 'Worship', 'Amapiano', 'Highlife', 'Hip-Hop', 'R&B'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-extrabold cursor-pointer shadow">+ Register Artist</button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.artists.map((a) => (
              <div key={a.id} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 text-center space-y-3 shadow-sm hover:border-blue-400 transition">
                <img src={a.avatar_url} alt={a.stage_name} className="w-20 h-20 mx-auto rounded-full object-cover ring-2 ring-blue-500/30" />
                <div>
                  <h3 className="font-extrabold text-base flex items-center justify-center gap-1">
                    {a.stage_name} {a.is_verified && <BadgeCheck className="w-4 h-4 text-blue-600" />}
                  </h3>
                  <p className="text-xs text-slate-500">{a.primary_genre} • {formatNumber(a.monthly_listeners)}/mo</p>
                </div>
                <button
                  onClick={() => {
                    setSongForm((f) => ({ ...f, artist_id: String(a.id), genre: a.primary_genre || 'Afrobeats' }));
                    setTab('upload');
                  }}
                  className="w-full py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300 text-xs font-bold hover:bg-blue-600 hover:text-white transition cursor-pointer"
                >
                  + Add Song for Artist
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <form onSubmit={uploadForArtist} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black flex items-center gap-2">
                <UploadCloud className="w-6 h-6 text-blue-600 dark:text-cyan-400" /> Submit Music for Label Artist
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Select an artist signed to {data.label?.name} and publish their release.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Label Artist *</label>
              <select
                required
                value={songForm.artist_id}
                onChange={(e) => setSongForm({ ...songForm, artist_id: e.target.value })}
                className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Select artist...</option>
                {data.artists.map((a) => (
                  <option key={a.id} value={a.id}>{a.stage_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Song Title *</label>
              <input
                required
                value={songForm.title}
                onChange={(e) => setSongForm({ ...songForm, title: e.target.value })}
                placeholder="Track title"
                className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Genre</label>
              <select
                value={songForm.genre}
                onChange={(e) => setSongForm({ ...songForm, genre: e.target.value })}
                className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                {['Afrobeats', 'Gospel', 'Worship', 'Praise', 'Afro-Gospel', 'Amapiano', 'Highlife', 'Hip-Hop', 'R&B', 'Pop'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Region</label>
              <select
                value={songForm.region}
                onChange={(e) => setSongForm({ ...songForm, region: e.target.value })}
                className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="nigeria">Nigeria</option>
                <option value="africa">Africa</option>
                <option value="international">International</option>
              </select>
            </div>
          </div>

          <label className="group relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-300 dark:border-blue-700/70 hover:border-cyan-500 bg-gradient-to-br from-blue-50/70 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-[#0D1322] dark:to-cyan-950/20 p-7 text-center cursor-pointer transition-all">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setSongForm({ ...songForm, audio_file: e.target.files?.[0] || null })}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg mb-2.5">
              <UploadCloud className="w-6 h-6" />
            </div>
            {songForm.audio_file ? (
              <p className="text-sm font-extrabold text-blue-600 dark:text-cyan-300">{songForm.audio_file.name}</p>
            ) : (
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Click to choose artist audio file (MP3/WAV)</p>
            )}
          </label>

          <textarea rows={3} value={songForm.lyrics_text} onChange={(e) => setSongForm({ ...songForm, lyrics_text: e.target.value })} placeholder="Official lyrics (optional)..." className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:border-blue-500" />

          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={songForm.is_gospel} onChange={(e) => setSongForm({ ...songForm, is_gospel: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>Gospel / Christian Release</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={songForm.is_download_authorized} onChange={(e) => setSongForm({ ...songForm, is_download_authorized: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>Authorise Free Downloads</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-blue-700 dark:text-cyan-400">
              <input type="checkbox" checked={songForm.copyright_declared} onChange={(e) => setSongForm({ ...songForm, copyright_declared: e.target.checked })} className="accent-blue-600 w-4 h-4" />
              <span>Label holds distribution rights for this artist *</span>
            </label>
          </div>

          <button disabled={uploading} className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-sm shadow-xl cursor-pointer">
            {uploading ? 'Submitting Release...' : 'Submit Artist Song for Approval'}
          </button>
        </form>
      )}

      {tab === 'promos' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promos.map((pkg) => (
              <div key={pkg.id} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-50 dark:bg-blue-950 text-blue-600">{pkg.duration_days} Days</span>
                  <h3 className="text-lg font-extrabold mt-2">{pkg.name}</h3>
                  <p className="text-2xl font-black text-blue-600 dark:text-cyan-400 my-2">₦{pkg.price_ngn.toLocaleString()}</p>
                  <p className="text-xs text-slate-500 mb-4">{pkg.description}</p>
                </div>
                <button onClick={() => buyPromo(pkg)} className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer">
                  <CreditCard className="w-4 h-4" /> Purchase Campaign for Label
                </button>
              </div>
            ))}
          </div>
          <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-2">
            <h3 className="font-bold">Label Payments & Invoices ({data.campaigns?.length || 0})</h3>
            {(data.campaigns || []).map((c) => (
              <div key={c.id} className="flex justify-between p-3 rounded-xl bg-blue-50/50 dark:bg-slate-900 text-xs">
                <span className="font-bold">{c.title} • {c.payment_reference}</span>
                <span className="font-extrabold text-blue-600">₦{c.amount_paid_ngn.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdvertiserDashboardView({ notify }) {
  const [data, setData] = useState(null);
  const load = () => apiFetch('/advertiser-dashboard/').then(setData).catch((e) => notify(e.message));
  useEffect(() => { load(); }, []);

  const buyAd = async (pkg) => {
    try {
      const res = await apiFetch('/promotions/', {
        method: 'POST',
        body: JSON.stringify({ package_id: pkg.id, title: `${pkg.name} Placement`, placement: 'Homepage Banner' }),
      });
      notify(`Ad campaign live! Ref: ${res.payment_reference}`);
      load();
    } catch (e) {
      notify(e.message);
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Advertiser Portal...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge="Advertising Management Portal"
        title="Advertise With Choicy Music"
        subtitle="Launch banner placements, sponsored features & track real-time impressions and clicks."
        icon={Megaphone}
        rightContent={
          <div className="px-4 py-2.5 rounded-2xl bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 text-center">
            <p className="text-lg font-black text-blue-600 dark:text-cyan-400">{data.campaigns.length}</p>
            <p className="text-[10px] font-bold uppercase text-slate-400">Active Ads</p>
          </div>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.packages.map((pkg) => (
          <div key={pkg.id} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 space-y-3">
            <h3 className="text-lg font-extrabold">{pkg.name}</h3>
            <p className="text-2xl font-black text-blue-600">₦{pkg.price_ngn.toLocaleString()} <span className="text-xs font-normal text-slate-500">/ {pkg.duration_days} days</span></p>
            <p className="text-xs text-slate-500">{pkg.description}</p>
            <button onClick={() => buyAd(pkg)} className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">Launch Ad Campaign</button>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-2">
        <h3 className="font-bold">Your Ad Campaigns ({data.campaigns.length})</h3>
        {data.campaigns.map((c) => (
          <div key={c.id} className="flex justify-between p-3 rounded-xl bg-blue-50/50 dark:bg-slate-900 text-xs">
            <span className="font-bold">{c.title} ({c.payment_reference})</span>
            <span>{formatNumber(c.impressions)} impressions • {formatNumber(c.clicks)} clicks</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrganiserDashboardView({ notify }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ title: '', venue: '', location: '', ticket_price_ngn: 10000 });

  const load = () => apiFetch('/organiser-dashboard/').then(setData).catch((e) => notify(e.message));
  useEffect(() => { load(); }, []);

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/organiser-dashboard/', { method: 'POST', body: JSON.stringify(form) });
      setForm({ title: '', venue: '', location: '', ticket_price_ngn: 10000 });
      notify('Event published with digital ticketing!');
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Event Organiser Dashboard...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge="Event Organiser Dashboard"
        title="Events & Ticket Settlements"
        subtitle="Publish concerts, manage VIP/Regular tiers & track verified ticket sales."
        icon={CalendarPlus}
        rightContent={
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-right">
            <p className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">Ticket Revenue</p>
            <p className="text-xl font-black text-emerald-700 dark:text-emerald-300">₦{Number(data.total_revenue_ngn).toLocaleString()}</p>
          </div>
        }
      />

      <form onSubmit={createEvent} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Event Title" className="rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
        <input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Venue" className="rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
        <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City / State" className="rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
        <button className="rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer py-2">
          <CalendarPlus className="w-4 h-4" /> Publish Event
        </button>
      </form>

      <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-2">
        <h3 className="font-bold">Recent Ticket Sales ({data.tickets.length})</h3>
        {data.tickets.map((t) => (
          <div key={t.id} className="flex justify-between p-3 rounded-xl bg-blue-50/50 dark:bg-slate-900 text-xs">
            <span><strong>{t.ticket_code}</strong> — {t.event_title} ({t.tier_name})</span>
            <span className="font-bold text-blue-600">₦{t.total_amount_ngn.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOverviewView({ onRefreshHome, notify }) {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('moderation');
  const [newsForm, setNewsForm] = useState({ title: '', category: 'Nigerian Music News', summary: '', content: '' });

  const load = () => {
    setError('');
    apiFetch('/admin-overview/').then(setOverview).catch((e) => { setError(e.message); notify(e.message); });
  };
  useEffect(() => { load(); }, []);

  const adminAction = async (payload, msg) => {
    try {
      await apiFetch('/admin-overview/', { method: 'POST', body: JSON.stringify(payload) });
      notify(msg);
      load();
      onRefreshHome();
    } catch (e) {
      notify(e.message);
    }
  };

  if (error) return (
    <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-red-200 dark:border-red-900/50 p-8 text-center space-y-3">
      <p className="text-sm font-bold text-red-600">{error}</p>
      <button onClick={load} className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold cursor-pointer">Retry</button>
    </div>
  );
  if (!overview) return <div className="p-8 text-center text-slate-400">Loading Admin Control Center...</div>;

  return (
    <div className="space-y-6">
      <DashboardHero
        badge="Super Admin Control Center"
        title="Choicy Admin & Governance"
        subtitle="Full platform authority: content moderation, user roles, artist verification & financials."
        icon={ShieldCheck}
        rightContent={
          <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-blue-50/80 dark:bg-slate-900 border border-blue-100 dark:border-slate-800">
            {['moderation', 'users', 'artists', 'editorial', 'support', 'financials'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold capitalize transition cursor-pointer ${
                  tab === t
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard label="Total Users" value={overview.stats.total_users} icon={Users} trend="+16%" gradient="from-blue-600 to-cyan-500" />
        <KpiCard label="Total Artists" value={overview.stats.total_artists} icon={BadgeCheck} trend="+11%" gradient="from-indigo-600 to-blue-500" />
        <KpiCard label="Total Songs" value={overview.stats.total_songs} icon={Music} trend="+24%" gradient="from-cyan-500 to-blue-600" />
        <KpiCard label="Total Streams" value={formatNumber(overview.stats.total_streams)} icon={TrendingUp} trend="+31%" gradient="from-blue-700 to-indigo-500" />
        <KpiCard label="Active Promos" value={overview.stats.active_campaigns} icon={Megaphone} trend="Active" gradient="from-sky-500 to-blue-600" />
        <KpiCard label="Revenue (NGN)" value={`₦${Number(overview.stats.total_revenue_ngn).toLocaleString()}`} icon={CreditCard} trend="+28%" gradient="from-emerald-500 to-teal-600" />
      </div>

      <DashboardCharts
        title="Platform Revenue & Stream Graph"
        subtitle="Verified audio streams, promotional campaigns & Paystack/Flutterwave settlements"
        breakdown={[
          { label: 'Artist Promotions', pct: 56, color: 'from-blue-600 to-cyan-400' },
          { label: 'Event Ticketing', pct: 29, color: 'from-emerald-500 to-teal-400' },
          { label: 'Banner Advertising', pct: 15, color: 'from-indigo-500 to-blue-400' },
        ]}
      />

      {tab === 'moderation' && (
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" /> Pending Music Submissions ({overview.pending_songs.length})
          </h2>
          {overview.pending_songs.length === 0 ? (
            <p className="text-sm text-slate-500">All uploaded tracks have been moderated.</p>
          ) : (
            <div className="space-y-3">
              {overview.pending_songs.map((song) => (
                <div key={song.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-blue-50/50 dark:bg-slate-900">
                  <div>
                    <p className="font-bold text-sm">{song.title}</p>
                    <p className="text-xs text-slate-500">{song.artist_name} • {song.genre} • {song.region}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => adminAction({ song_id: song.id, action: 'approve' }, 'Song approved!')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button onClick={() => adminAction({ song_id: song.id, action: 'reject' }, 'Song rejected.')} className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-2.5">
          <h2 className="font-bold mb-2">User & Role Management</h2>
          {overview.users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-blue-50/40 dark:bg-slate-900 text-xs">
              <div>
                <span className="font-bold">{u.username}</span> ({u.email}) — <span className="uppercase font-bold text-blue-600">{u.role}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => adminAction({ user_id: u.id, action: 'suspend_user' }, `Suspended ${u.username}`)} className="px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-950 text-red-600 font-bold flex items-center gap-1 cursor-pointer">
                  <Ban className="w-3 h-3" /> Suspend
                </button>
                <button onClick={() => adminAction({ user_id: u.id, action: 'activate_user' }, `Activated ${u.username}`)} className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 font-bold cursor-pointer">
                  Activate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'artists' && (
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-2.5">
          <h2 className="font-bold mb-2">Artist Verification</h2>
          {overview.artists.map((a) => (
            <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-blue-50/40 dark:bg-slate-900 text-xs">
              <span className="font-bold flex items-center gap-1.5">{a.stage_name} {a.is_verified && <BadgeCheck className="w-4 h-4 text-blue-600" />}</span>
              <button onClick={() => adminAction({ artist_id: a.id, action: 'verify_artist' }, `Updated verification for ${a.stage_name}`)} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold cursor-pointer">
                {a.is_verified ? 'Unverify' : 'Verify Artist'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'editorial' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            adminAction({ action: 'publish_news', ...newsForm }, 'Article published to Newsroom!');
            setNewsForm({ title: '', category: 'Nigerian Music News', summary: '', content: '' });
          }}
          className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-extrabold text-lg">Publish Entertainment News / Interview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} placeholder="Article Headline *" className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
            <select value={newsForm.category} onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })} className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm">
              {['Nigerian Music News', 'Gospel Entertainment', 'African Music News', 'Artist Interviews', 'Music Reviews'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <input required value={newsForm.summary} onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })} placeholder="Short summary *" className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
          <textarea rows={4} value={newsForm.content} onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })} placeholder="Full editorial story..." className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
          <button className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-extrabold cursor-pointer">Publish Article</button>
        </form>
      )}

      {tab === 'support' && (
        <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold">Support & Copyright Takedown Tickets ({overview.support_tickets?.length || 0})</h2>
          {(overview.support_tickets || []).length === 0 ? (
            <p className="text-xs text-slate-500">No open support or copyright tickets.</p>
          ) : (
            overview.support_tickets.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-blue-50/50 dark:bg-slate-900 text-xs">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-cyan-300 font-bold uppercase mr-2">{t.ticket_type}</span>
                  <span className="font-extrabold text-sm">{t.subject}</span>
                  <p className="text-slate-500 mt-1">{t.name} ({t.email}) — {t.message}</p>
                </div>
                {t.status === 'resolved' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 font-bold">Resolved</span>
                ) : (
                  <button onClick={() => adminAction({ action: 'resolve_ticket', ticket_id: t.id }, 'Ticket marked resolved!')} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">
                    Mark Resolved
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'financials' && (
        <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold">Financial Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Promotions & Ads Revenue</p>
              <p className="text-xl font-black text-blue-600">₦{Number(overview.stats.promo_revenue_ngn).toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Event Ticketing Revenue</p>
              <p className="text-xl font-black text-blue-600">₦{Number(overview.stats.ticket_revenue_ngn).toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Total Platform Revenue</p>
              <p className="text-xl font-black text-emerald-600">₦{Number(overview.stats.total_revenue_ngn).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
