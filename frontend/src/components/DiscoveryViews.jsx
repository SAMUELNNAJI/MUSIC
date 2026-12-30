import { useEffect, useState } from 'react';
import {
  Play, Trophy, ArrowUp, ArrowDown, Minus, BookOpen, Video, FileText,
  Newspaper, Calendar, MapPin, Ticket, Search, Plus, ListMusic, Sparkles, Trash2
} from 'lucide-react';
import { apiFetch, FALLBACK_COVER, formatNumber, handleImgError } from '../api';
import { usePlayer } from '../context/PlayerContext';

export function ChartsView({ onSelectSong }) {
  const [charts, setCharts] = useState(null);
  const [activeChart, setActiveChart] = useState('choicy_top_100_nigeria');
  const { playTrack } = usePlayer();

  useEffect(() => {
    apiFetch('/charts/').then(setCharts).catch(console.error);
  }, []);

  const tabs = [
    { id: 'choicy_top_100_nigeria', label: 'Choicy Top 100 Nigeria' },
    { id: 'choicy_gospel_top_50', label: 'Gospel Top 50' },
    { id: 'choicy_afrobeats_top_50', label: 'Afrobeats Top 50' },
    { id: 'choicy_african_top_100', label: 'African Top 100' },
    { id: 'choicy_international_top_50', label: 'International Top 50' },
  ];

  const songs = charts?.[activeChart] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-7 h-7 text-blue-600" /> Choicy Music Charts
          </h1>
          <p className="text-sm text-slate-500">Transparent, verified organic rankings across Nigeria, Africa & the world.</p>
        </div>
        {songs.length > 0 && (
          <button
            onClick={() => playTrack(songs[0], songs)}
            className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer self-start"
          >
            <Play className="w-4 h-4 fill-current" /> Play Chart
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveChart(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              activeChart === t.id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                : 'bg-blue-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {songs.map((song, idx) => {
            const rank = idx + 1;
            const prev = song.prev_chart_rank || rank;
            const diff = prev - rank;
            return (
              <div
                key={song.id}
                onClick={() => onSelectSong(song)}
                className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 hover:bg-blue-50/60 dark:hover:bg-slate-800/50 transition cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-8 text-center font-black text-lg text-blue-600 dark:text-blue-400">{rank}</div>
                  <div className="w-6 flex justify-center">
                    {diff > 0 ? <ArrowUp className="w-4 h-4 text-emerald-500" /> : diff < 0 ? <ArrowDown className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4 text-slate-400" />}
                  </div>
                  <img src={song.cover_url} alt={song.title} className="w-12 h-12 rounded-xl object-cover shrink-0" onError={handleImgError} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{song.title}</p>
                      {song.is_sponsored && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                          Sponsored
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">{song.artist_name} • {song.genre}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:inline text-xs font-semibold text-slate-500">{formatNumber(song.streams_count)} streams</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playTrack(song, songs);
                    }}
                    className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HymnsView() {
  const [hymns, setHymns] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { playTrack } = usePlayer();

  useEffect(() => {
    apiFetch(`/hymns/?search=${encodeURIComponent(search)}`).then(setHymns).catch(console.error);
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-blue-600" /> Choicy Hymns & Christian Library
          </h1>
          <p className="text-sm text-slate-500">Search by hymn number, title, first line, composer, or collection.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hymn #1, Amazing Grace..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2.5">
          {hymns.map((h) => (
            <div
              key={h.id}
              onClick={() => setSelected(h)}
              className={`p-4 rounded-2xl border cursor-pointer transition ${
                selected?.id === h.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/25'
                  : 'bg-white dark:bg-[#0D1322] border-blue-100 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                  selected?.id === h.id ? 'bg-white/20 text-white' : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                }`}>
                  Hymn #{h.number}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playTrack({ ...h, isHymn: true, artist_name: h.composer, cover_url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&q=80' });
                  }}
                  className={`p-1.5 rounded-full ${selected?.id === h.id ? 'bg-white text-blue-600' : 'bg-blue-600 text-white'}`}
                  title="Play Hymn Audio"
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </button>
              </div>
              <h3 className="font-bold text-base mt-2">{h.title}</h3>
              <p className={`text-xs mt-0.5 ${selected?.id === h.id ? 'text-blue-100' : 'text-slate-500'}`}>
                {h.composer} • {h.collection}
              </p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8">
          {selected || hymns[0] ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
                <div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    Hymn #{(selected || hymns[0]).number} • {(selected || hymns[0]).collection}
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{(selected || hymns[0]).title}</h2>
                  <p className="text-sm text-slate-500">By {(selected || hymns[0]).composer}</p>
                </div>
                <button
                  onClick={() => {
                    const h = selected || hymns[0];
                    playTrack({ ...h, isHymn: true, artist_name: h.composer, cover_url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&q=80' });
                  }}
                  className="px-4 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center gap-2 shadow cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" /> Listen
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {(selected || hymns[0]).lyrics}
              </pre>
            </>
          ) : (
            <p className="text-slate-400">Select a hymn to read and listen.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function VideosView() {
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    apiFetch('/videos/').then(setVideos).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Video className="w-7 h-7 text-blue-600" /> Choicy Music Videos
        </h1>
        <p className="text-sm text-slate-500">Official music videos, live worship sessions, acoustic & concert films.</p>
      </div>

      {activeVideo && (
        <div className="rounded-3xl bg-slate-950 text-white overflow-hidden shadow-2xl border border-blue-900/50">
          <video controls autoPlay className="w-full max-h-[460px] bg-black" src={activeVideo.video_url} />
          <div className="p-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">{activeVideo.title}</h2>
              <p className="text-xs text-blue-300">{activeVideo.artist_name} • {activeVideo.category} • {formatNumber(activeVideo.views_count)} views</p>
            </div>
            <button onClick={() => setActiveVideo(null)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold">Close Player</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((v) => (
          <div
            key={v.id}
            onClick={() => {
              setActiveVideo(v);
              apiFetch(`/videos/${v.id}/view/`, { method: 'POST' }).catch(() => {});
            }}
            className="group rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden cursor-pointer hover:border-blue-400 transition shadow-sm"
          >
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <img src={v.thumbnail_url || FALLBACK_COVER} onError={handleImgError} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-blue-600/95 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-600 text-white">
                {v.video_type}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1">{v.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{v.artist_name} • {formatNumber(v.views_count)} views</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NewsView() {
  const [articles, setArticles] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiFetch('/news/').then(setArticles).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Newspaper className="w-7 h-7 text-blue-600" /> Entertainment Newsroom
        </h1>
        <p className="text-sm text-slate-500">Nigerian, African & Gospel music news, interviews, and industry reports.</p>
      </div>

      {selected && (
        <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-200 dark:border-blue-900/50 p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">{selected.category}</span>
            <button onClick={() => setSelected(null)} className="text-xs font-bold text-slate-500 hover:text-blue-600">← Back to Newsroom</button>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{selected.title}</h2>
          <p className="text-xs text-slate-500">By {selected.author_name}</p>
          <img src={selected.featured_image} alt={selected.title} className="w-full max-h-80 object-cover rounded-2xl" />
          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">{selected.content}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {articles.map((a) => (
          <div
            key={a.id}
            onClick={() => setSelected(a)}
            className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden cursor-pointer hover:border-blue-400 transition shadow-sm"
          >
            <img src={a.featured_image || FALLBACK_COVER} onError={handleImgError} alt={a.title} className="w-full h-44 object-cover" />
            <div className="p-4 space-y-2">
              <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">{a.category}</span>
              <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2">{a.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{a.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsView({ notify }) {
  const [events, setEvents] = useState([]);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    apiFetch('/events/').then(setEvents).catch(console.error);
  }, []);

  const bookTicket = async (ev, tierName = 'Regular') => {
    try {
      const res = await apiFetch(`/events/${ev.id}/buy_ticket/`, {
        method: 'POST',
        body: JSON.stringify({ tier_name: tierName, quantity: 1 }),
      });
      setTicket(res);
      notify(`Digital ticket issued: ${res.ticket_code}`);
    } catch (e) {
      notify(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-7 h-7 text-blue-600" /> Concerts, Gospel Events & Ticketing
        </h1>
        <p className="text-sm text-slate-500">Discover live concerts, worship nights & festivals with instant digital tickets.</p>
      </div>

      {ticket && (
        <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <p className="text-xs uppercase font-bold tracking-wider text-blue-100">Verified Digital Ticket</p>
            <h3 className="text-lg font-extrabold">{ticket.event_title} — {ticket.tier_name}</h3>
            <p className="text-xs text-blue-100">Paid: ₦{ticket.total_amount_ngn.toLocaleString()}</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white text-blue-700 font-mono font-black text-base">
            {ticket.ticket_code}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((ev) => (
          <div key={ev.id} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden shadow-sm">
            <img src={ev.banner_url || FALLBACK_COVER} onError={handleImgError} alt={ev.title} className="w-full h-52 object-cover" />
            <div className="p-6 space-y-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                {ev.category}
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{ev.title}</h3>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> {ev.venue}, {ev.location}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{ev.description}</p>
              <div className="pt-2 flex flex-wrap gap-2">
                {(ev.ticket_tiers || [{ name: 'Regular', price: ev.ticket_price_ngn }]).map((t) => (
                  <button
                    key={t.name}
                    onClick={() => bookTicket(ev, t.name)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Ticket className="w-3.5 h-3.5" /> {t.name} • ₦{Number(t.price).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LyricsHubView({ onSelectSong }) {
  const [songs, setSongs] = useState([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    apiFetch(`/songs/?search=${encodeURIComponent(q)}`).then(setSongs).catch(console.error);
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-600" /> Choicy Lyrics Hub
          </h1>
          <p className="text-sm text-slate-500">Authorised gospel, Afrobeats, Nigerian & international song lyrics.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search lyrics, song, artist..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {songs.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelectSong(s)}
            className="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 hover:border-blue-400 cursor-pointer transition space-y-2"
          >
            <div className="flex items-center gap-3">
              <img src={s.cover_url} alt={s.title} className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{s.artist_name} • {s.genre}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-3 whitespace-pre-line">{s.lyrics_text || 'Lyrics pending submission.'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PlaylistsView({ notify }) {
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const { playTrack } = usePlayer();

  const load = () => apiFetch('/playlists/').then(setPlaylists).catch((e) => notify && notify(e.message));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      notify('Please enter a playlist name.');
      return;
    }
    setCreating(true);
    try {
      await apiFetch('/playlists/', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), is_public: true }),
      });
      setName('');
      notify('Playlist created!');
      load();
    } catch (err) {
      notify(err.message || 'Could not create playlist');
    } finally {
      setCreating(false);
    }
  };

  const removePlaylist = async (id) => {
    try {
      await apiFetch(`/playlists/${id}/`, { method: 'DELETE' });
      notify('Playlist deleted.');
      load();
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ListMusic className="w-7 h-7 text-blue-600" /> Playlists & Collections
          </h1>
          <p className="text-sm text-slate-500">Official Choicy Music playlists and community mixes.</p>
        </div>
        <form onSubmit={create} className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New playlist name..."
            className="px-4 py-2 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-sm outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> {creating ? 'Creating...' : 'Create'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {playlists.map((pl) => (
          <div key={pl.id} className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={pl.cover_url || 'https://images.unsplash.com/photo-1614613535768-56852bb394b1?w=300&q=80'}
                  alt={pl.name}
                  className="w-14 h-14 rounded-xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 dark:text-white">{pl.name}</h3>
                    {pl.is_official && <Sparkles className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                  <p className="text-xs text-slate-500">{pl.song_count || 0} songs</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {pl.songs_detail?.length > 0 && (
                  <button
                    onClick={() => playTrack(pl.songs_detail[0], pl.songs_detail)}
                    className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                )}
                {!pl.is_official && (
                  <button
                    onClick={() => removePlaylist(pl.id)}
                    className="p-2 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                    title="Delete Playlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500">{pl.description || 'Custom Choicy Music playlist.'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
