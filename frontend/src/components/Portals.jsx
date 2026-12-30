import { useEffect, useState } from 'react';
import {
  UploadCloud, TrendingUp, CheckCircle2, XCircle, Sparkles,
  BarChart3, ShieldCheck, Megaphone, Music, Download, Heart, Users,
  CreditCard, Building2, CalendarPlus, Trash2, Clock, Ticket, BadgeCheck, Ban
} from 'lucide-react';
import { apiFetch, formatNumber } from '../api';
import { usePlayer } from '../context/PlayerContext';

export function ListenerDashboardView({ notify, onSelectSong }) {
  const [data, setData] = useState(null);
  const { playTrack } = usePlayer();

  const load = () => apiFetch('/listener-dashboard/').then(setData).catch((e) => notify(e.message));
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

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Listener Dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-cyan-600 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider">
            {data.user.subscription_tier.replace('_', ' ')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Welcome, {data.user.first_name || data.user.username}
          </h1>
          <p className="text-sm text-blue-100">Your saved songs, followed artists, playlists, tickets & listening history.</p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xl font-black">{data.liked_songs.length}</p>
            <p className="text-[11px] text-blue-100">Favourites</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xl font-black">{data.followed_artists.length}</p>
            <p className="text-[11px] text-blue-100">Following</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xl font-black">{data.playlists.length}</p>
            <p className="text-[11px] text-blue-100">Playlists</p>
          </div>
        </div>
      </div>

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
      <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Artist Dashboard & Promotion Centre
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{data.artist?.stage_name || 'Creator Studio'}</h1>
          <p className="text-blue-100 text-sm mt-1">
            {data.artist?.primary_genre} • {data.artist?.state_city}, {data.artist?.country}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['dashboard', 'upload', 'promotions'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-bold capitalize transition cursor-pointer ${
                tab === t ? 'bg-white text-blue-700 shadow' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {t === 'upload' ? 'Upload Music' : t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Streams', value: formatNumber(data.stats.total_streams), icon: TrendingUp },
              { label: 'Authorised Downloads', value: formatNumber(data.stats.total_downloads), icon: Download },
              { label: 'Total Likes', value: formatNumber(data.stats.total_likes), icon: Heart },
              { label: 'Followers', value: formatNumber(data.stats.followers), icon: Users },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 shadow-sm">
                <s.icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" />
                <p className="text-2xl font-extrabold">{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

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
        <form onSubmit={handleUpload} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-600" /> Upload Song / Single
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Song Title *" className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none" />
            <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none">
              {['Afrobeats', 'Gospel', 'Worship', 'Praise', 'Afro-Gospel', 'Amapiano', 'Highlife', 'Hip-Hop', 'R&B', 'Pop'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none">
              <option value="nigeria">Nigeria</option>
              <option value="africa">Africa</option>
              <option value="international">International</option>
            </select>
            <input type="file" accept="audio/*" onChange={(e) => setForm({ ...form, audio_file: e.target.files?.[0] || null })} className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold" />
          </div>
          <textarea rows={4} value={form.lyrics_text} onChange={(e) => setForm({ ...form, lyrics_text: e.target.value })} placeholder="Paste official song lyrics..." className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none" />
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_gospel} onChange={(e) => setForm({ ...form, is_gospel: e.target.checked })} className="accent-blue-600" />
              <span>Gospel / Christian Release</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_download_authorized} onChange={(e) => setForm({ ...form, is_download_authorized: e.target.checked })} className="accent-blue-600" />
              <span>Authorise Free Downloads</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-blue-700 dark:text-blue-400">
              <input type="checkbox" checked={form.copyright_declared} onChange={(e) => setForm({ ...form, copyright_declared: e.target.checked })} className="accent-blue-600" />
              <span>I own/hold distribution rights *</span>
            </label>
          </div>
          <button disabled={uploading} className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg cursor-pointer">
            {uploading ? 'Uploading...' : 'Submit Release for Approval'}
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
  const [stageName, setStageName] = useState('');
  const [genre, setGenre] = useState('Afrobeats');

  const load = () => apiFetch('/label-dashboard/').then(setData).catch((e) => notify(e.message));
  useEffect(() => { load(); }, []);

  const addArtist = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/label-dashboard/', {
        method: 'POST',
        body: JSON.stringify({ stage_name: stageName, primary_genre: genre }),
      });
      setStageName('');
      notify('Artist registered under your Record Label!');
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  if (!data) return <div className="p-8 text-center text-slate-400">Loading Record Label Dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-blue-800 to-blue-600 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase bg-white/15 px-3 py-1 rounded-full mb-2">
            <Building2 className="w-3.5 h-3.5" /> Record Label & Management Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{data.label?.name}</h1>
          <p className="text-sm text-blue-100">{data.label?.location}, {data.label?.country}</p>
        </div>
        <div className="flex gap-4">
          <div className="rounded-2xl bg-white/15 px-4 py-3 text-center">
            <p className="text-xl font-black">{data.stats.roster_count}</p>
            <p className="text-[11px]">Signed Artists</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 text-center">
            <p className="text-xl font-black">{formatNumber(data.stats.total_streams)}</p>
            <p className="text-[11px]">Catalog Streams</p>
          </div>
        </div>
      </div>

      <form onSubmit={addArtist} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 flex flex-wrap gap-3 items-center">
        <input required value={stageName} onChange={(e) => setStageName(e.target.value)} placeholder="Register new artist under label..." className="flex-1 min-w-[200px] rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm outline-none" />
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm outline-none">
          <option value="Afrobeats">Afrobeats</option>
          <option value="Gospel">Gospel</option>
          <option value="Amapiano">Amapiano</option>
        </select>
        <button className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">+ Add Artist</button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {data.artists.map((a) => (
          <div key={a.id} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-4 text-center">
            <img src={a.avatar_url} alt={a.stage_name} className="w-16 h-16 mx-auto rounded-full object-cover" />
            <h3 className="font-bold text-sm mt-2">{a.stage_name}</h3>
            <p className="text-xs text-slate-500">{a.primary_genre} • {formatNumber(a.monthly_listeners)}/mo</p>
          </div>
        ))}
      </div>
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
      <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-cyan-600 text-white p-6 sm:p-8">
        <span className="text-xs font-bold uppercase bg-white/15 px-3 py-1 rounded-full">Advertising Management Portal</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">Advertise With Choicy Music</h1>
        <p className="text-sm text-blue-100">Launch banner placements, sponsored features & track real-time impressions and clicks.</p>
      </div>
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
      <div className="rounded-3xl bg-gradient-to-r from-blue-800 to-cyan-600 text-white p-6 sm:p-8 flex justify-between items-center">
        <div>
          <span className="text-xs font-bold uppercase bg-white/15 px-3 py-1 rounded-full">Event Organiser Dashboard</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">Events & Ticket Settlements</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-100">Ticket Revenue</p>
          <p className="text-2xl font-black">₦{Number(data.total_revenue_ngn).toLocaleString()}</p>
        </div>
      </div>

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
  const [tab, setTab] = useState('moderation');

  const load = () => {
    apiFetch('/admin-overview/').then(setOverview).catch((e) => notify(e.message));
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

  if (!overview) return <div className="p-8 text-center text-slate-400">Loading Admin Control Center...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" /> Choicy Admin & Super-Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">Full platform authority: content moderation, user roles, artist verification & financials.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['moderation', 'users', 'artists', 'financials'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize cursor-pointer ${
                tab === t ? 'bg-blue-600 text-white' : 'bg-blue-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Users', val: overview.stats.total_users, color: 'from-blue-600 to-cyan-500' },
          { label: 'Total Artists', val: overview.stats.total_artists, color: 'from-indigo-600 to-blue-500' },
          { label: 'Total Songs', val: overview.stats.total_songs, color: 'from-cyan-600 to-blue-500' },
          { label: 'Total Streams', val: formatNumber(overview.stats.total_streams), color: 'from-blue-700 to-indigo-500' },
          { label: 'Active Promos', val: overview.stats.active_campaigns, color: 'from-sky-500 to-blue-600' },
          { label: 'Revenue (NGN)', val: `₦${Number(overview.stats.total_revenue_ngn).toLocaleString()}`, color: 'from-emerald-500 to-teal-600' },
        ].map((k) => (
          <div key={k.label} className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className={`h-1 w-12 rounded-full bg-gradient-to-r ${k.color} mb-3`} />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{k.label}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{k.val}</p>
          </div>
        ))}
      </div>

      {/* Live Revenue & Stream Activity Pulse */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-600 animate-gradient text-white p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-200">Live Platform Pulse</span>
          <h3 className="text-xl font-black mt-1">Streaming & Commercial Growth</h3>
          <p className="text-sm text-blue-100">Real-time verified audio streams, authorised downloads & Paystack/Flutterwave settlements.</p>
        </div>
        <div className="flex items-end gap-1.5 h-12 shrink-0">
          {[45, 70, 55, 90, 65, 100, 80, 95].map((h, i) => (
            <div key={i} className="w-2.5 rounded-full bg-white/80" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>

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
