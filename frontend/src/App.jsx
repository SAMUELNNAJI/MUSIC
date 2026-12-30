import { useEffect, useState } from 'react';
import {
  Home, Music, Video, Sparkles, FileText, BookOpen, Users, Disc3,
  Newspaper, Calendar, Megaphone, UploadCloud, Trophy, Search, Sun, Moon,
  LogIn, LogOut, ShieldCheck, Play, Download, Heart, Share2, BadgeCheck,
  Menu, X, ListMusic, ArrowLeft, Plus, Crown, Mail, ChevronRight, LayoutDashboard
} from 'lucide-react';
import { apiFetch, FALLBACK_COVER, formatNumber, handleImgError, setToken } from './api';
import { updatePageSEO } from './seo';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import SongCard from './components/SongCard';
import PlayerBar from './components/PlayerBar';
import AuthModal from './components/AuthModal';
import DashboardShell from './components/DashboardShell';
import {
  ChartsView, EventsView, HymnsView, LyricsHubView, NewsView, PlaylistsView, VideosView
} from './components/DiscoveryViews';
import {
  AdminOverviewView, AdvertiserDashboardView, ArtistPortalView,
  LabelDashboardView, ListenerDashboardView, OrganiserDashboardView
} from './components/Portals';

const DASHBOARD_SECTIONS = [
  'listener-dashboard',
  'artist-portal',
  'label-dashboard',
  'advertiser-dashboard',
  'organiser-dashboard',
  'admin',
];

function ChoicyApp() {
  const { dark, toggleTheme } = useTheme();
  const { playTrack, addToQueue, currentTrack } = usePlayer();

  const [section, setSection] = useState(() => localStorage.getItem('choicy_section') || 'home');
  const [authReady, setAuthReady] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [homeData, setHomeData] = useState(null);
  const [homeError, setHomeError] = useState(false);
  const [allSongs, setAllSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [genreFilter, setGenreFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [topPeriod, setTopPeriod] = useState('Month');
  const [heroIndex, setHeroIndex] = useState(0);
  const [user, setUser] = useState(null);
  const [likedIds, setLikedIds] = useState([]);
  const [followedIds, setFollowedIds] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [songExtras, setSongExtras] = useState({ related_songs: [], similar_artists: [], comments: [] });
  const [commentText, setCommentText] = useState('');
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [supportForm, setSupportForm] = useState({ name: '', email: '', ticket_type: 'support', subject: '', message: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadHome = () => {
    setHomeError(false);
    apiFetch('/home/')
      .then(setHomeData)
      .catch(() => setHomeError(true));
    apiFetch('/songs/').then(setAllSongs).catch(console.error);
    apiFetch('/artists/').then(setArtists).catch(console.error);
    apiFetch('/albums/').then(setAlbums).catch(console.error);
  };

  useEffect(() => {
    localStorage.setItem('choicy_section', section);
    if (section === 'song-detail' && selectedSong) {
      updatePageSEO({
        title: `${selectedSong.title} by ${selectedSong.artist_name}`,
        description: selectedSong.description || `Stream and download ${selectedSong.title} by ${selectedSong.artist_name} on Choicy Music.`,
        image: selectedSong.cover_url,
        path: `/song/${selectedSong.slug}`,
        type: 'music.song',
        schema: {
          '@type': 'MusicRecording',
          name: selectedSong.title,
          byArtist: { '@type': 'MusicGroup', name: selectedSong.artist_name },
          genre: selectedSong.genre,
          datePublished: selectedSong.release_date,
        },
      });
    } else if (section === 'artist-detail' && selectedArtist?.artist) {
      const a = selectedArtist.artist;
      updatePageSEO({
        title: `${a.stage_name} — Songs, Bio & Albums`,
        description: a.bio || `Listen to ${a.stage_name} on Choicy Music.`,
        image: a.avatar_url,
        path: `/artist/${a.slug}`,
        type: 'profile',
        schema: { '@type': 'MusicGroup', name: a.stage_name, genre: a.primary_genre },
      });
    } else {
      const titles = {
        home: 'Nigerian, African & Gospel Music, Hymns & Charts',
        music: 'Music Library — Afrobeats, Gospel, Amapiano & More',
        gospel: 'Gospel & Worship Music',
        charts: 'Choicy Top 100 Nigeria & African Charts',
        videos: 'Official Music Videos & Live Worship',
        hymns: 'Christian Hymns & Worship Library',
        lyrics: 'Song Lyrics Hub',
        news: 'Entertainment News & Artist Interviews',
        events: 'Concerts, Gospel Events & Digital Tickets',
        playlists: 'Official Playlists & Mixes',
        artists: 'Artists & Gospel Ministers Directory',
        albums: 'Albums, EPs & Live Recordings',
      };
      updatePageSEO({ title: titles[section] || 'Choicy Music', path: section === 'home' ? '/' : `/${section}` });
    }
  }, [section, selectedSong, selectedArtist]);

  useEffect(() => {
    loadHome();
    apiFetch('/auth/me/')
      .then((res) => {
        setUser(res.user);
        setLikedIds(res.liked_song_ids || []);
        setFollowedIds(res.followed_artist_ids || []);
      })
      .catch(() => {})
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    if (!selectedSong) return;
    Promise.all([
      apiFetch(`/songs/${selectedSong.id}/related/`).catch(() => ({ related_songs: [], similar_artists: [] })),
      apiFetch(`/songs/${selectedSong.id}/comments/`).catch(() => []),
      user ? apiFetch('/playlists/').catch(() => []) : Promise.resolve([]),
    ]).then(([rel, comms, pls]) => {
      setSongExtras({
        related_songs: rel.related_songs || [],
        similar_artists: rel.similar_artists || [],
        comments: comms || [],
      });
      setUserPlaylists(pls || []);
    });
  }, [selectedSong, user]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(() => {
      apiFetch(`/search/?q=${encodeURIComponent(searchQuery)}`).then(setSearchResults).catch(console.error);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleLike = async (song) => {
    if (!user) {
      setAuthOpen(true);
      notify('Sign in to like & save songs.');
      return;
    }
    try {
      const res = await apiFetch(`/songs/${song.id}/like/`, { method: 'POST' });
      setLikedIds((prev) => (res.liked ? [...prev, song.id] : prev.filter((id) => id !== song.id)));
      notify(res.liked ? `Saved "${song.title}" to Favourites` : 'Removed from Favourites');
    } catch (e) {
      notify(e.message);
    }
  };

  const handleDownload = async (song) => {
    try {
      const res = await apiFetch(`/songs/${song.id}/download/`, { method: 'POST' });
      notify(`Authorised download started (${res.downloads_count} total)`);
      if (res.download_url) {
        const a = document.createElement('a');
        a.href = res.download_url;
        a.download = `${song.title}.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (e) {
      notify(e.message);
    }
  };

  const handleFollowArtist = async (artist) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await apiFetch(`/artists/${artist.id}/follow/`, { method: 'POST' });
      setFollowedIds((prev) => (res.following ? [...prev, artist.id] : prev.filter((id) => id !== artist.id)));
      notify(res.following ? `Following ${artist.stage_name}` : `Unfollowed ${artist.stage_name}`);
    } catch (e) {
      notify(e.message);
    }
  };

  const openArtistProfile = async (artistId) => {
    try {
      const res = await apiFetch(`/artists/${artistId}/catalog/`);
      setSelectedArtist(res);
      setSelectedSong(null);
      setSection('artist-detail');
    } catch (e) {
      notify(e.message);
    }
  };

  const openSongDetail = (song) => {
    setSelectedSong(song);
    setSection('song-detail');
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    try {
      const res = await apiFetch('/newsletter/', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setNewsletterEmail('');
      notify(res.detail || 'Subscribed!');
    } catch (err) {
      notify(err.message);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setLikedIds([]);
    setFollowedIds([]);
    notify('Signed out.');
  };

  const openUserDashboard = () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (user.role === 'admin') setSection('admin');
    else if (user.role === 'artist') setSection('artist-portal');
    else if (user.role === 'label') setSection('label-dashboard');
    else if (user.role === 'advertiser') setSection('advertiser-dashboard');
    else if (user.role === 'organiser') setSection('organiser-dashboard');
    else setSection('listener-dashboard');
  };

  const spotlightList = (homeData?.hero_releases?.length ? homeData.hero_releases : homeData?.trending_songs) || [];
  const heroTrack = spotlightList[heroIndex % (spotlightList.length || 1)];

  useEffect(() => {
    if (spotlightList.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % spotlightList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [spotlightList.length]);

  // Wait for auth check if user reloaded directly onto a dashboard section
  if (DASHBOARD_SECTIONS.includes(section) && !authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#050811] text-slate-400 text-sm font-semibold">
        Restoring your Choicy Studio session...
      </div>
    );
  }

  // Dedicated Dashboard Shell (Separate Sidebar & Header!)
  if (DASHBOARD_SECTIONS.includes(section) && user) {
    const isAdmin = user.role === 'admin' || user.is_superuser;
    return (
      <>
        {toast && (
          <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-2xl bg-blue-600 text-white text-xs font-bold shadow-xl">
            {toast}
          </div>
        )}
        <DashboardShell user={user} section={section} setSection={setSection} onLogout={logout}>
          {section === 'listener-dashboard' && <ListenerDashboardView notify={notify} onSelectSong={openSongDetail} />}
          {section === 'artist-portal' && (user.role === 'artist' || isAdmin) && <ArtistPortalView notify={notify} />}
          {section === 'label-dashboard' && (user.role === 'label' || isAdmin) && <LabelDashboardView notify={notify} />}
          {section === 'advertiser-dashboard' && (user.role === 'advertiser' || isAdmin) && <AdvertiserDashboardView notify={notify} />}
          {section === 'organiser-dashboard' && (user.role === 'organiser' || isAdmin) && <OrganiserDashboardView notify={notify} />}
          {section === 'admin' && isAdmin && <AdminOverviewView onRefreshHome={loadHome} notify={notify} />}
        </DashboardShell>
      </>
    );
  }

  const navDiscover = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'artists', label: 'Artists', icon: Users },
    { id: 'charts', label: 'Top Charts', icon: Trophy },
  ];
  const navLibrary = [
    { id: 'music', label: 'Music Library', icon: Music },
    { id: 'gospel', label: 'Gospel & Worship', icon: Sparkles },
    { id: 'albums', label: 'Albums & EPs', icon: Disc3 },
    { id: 'playlists', label: 'Playlists', icon: ListMusic },
    { id: 'videos', label: 'Music Videos', icon: Video },
    { id: 'hymns', label: 'Hymns', icon: BookOpen },
    { id: 'lyrics', label: 'Lyrics', icon: FileText },
  ];
  const navEcosystem = [
    { id: 'news', label: 'Entertainment News', icon: Newspaper },
    { id: 'events', label: 'Concerts & Events', icon: Calendar },
    { id: 'support', label: 'Support & Copyright', icon: ShieldCheck },
  ];

  const filteredSongs = allSongs.filter((s) => {
    if (section === 'gospel' && !s.is_gospel) return false;
    if (genreFilter !== 'All' && !s.genre.toLowerCase().includes(genreFilter.toLowerCase())) return false;
    if (regionFilter !== 'All' && s.region !== regionFilter.toLowerCase()) return false;
    return true;
  });

  const shortcutGenres = ['All', 'Afrobeats', 'Gospel', 'Worship', 'Amapiano', 'Highlife', 'Hip-Hop', 'Pop'];

  return (
    <div className={`min-h-screen pt-16 bg-slate-50/70 dark:bg-[#050811] text-slate-900 dark:text-slate-100 transition-colors duration-300 ${currentTrack ? 'pb-36 lg:pb-24' : 'pb-20 lg:pb-8'}`}>
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold shadow-xl shadow-blue-600/30 animate-bounce">
          {toast}
        </div>
      )}

      {/* Fixed Glass Header with Animated Gradient Top Accent */}
      <header className="fixed top-0 inset-x-0 z-40 w-full max-w-[100vw] overflow-x-clip bg-white/85 dark:bg-[#080D1A]/85 backdrop-blur-2xl border-b border-blue-100/80 dark:border-blue-950/60 shadow-sm">
        <div className="h-0.5 w-full bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-700 animate-gradient" />
        <div className="max-w-[1680px] mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button onClick={() => setMobileMenu(!mobileMenu)} className="lg:hidden p-2 rounded-xl bg-blue-50/80 dark:bg-slate-900 text-slate-700 dark:text-slate-200 shrink-0">
              {mobileMenu ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button onClick={() => setMobileSearch(!mobileSearch)} className="sm:hidden p-2 rounded-xl bg-blue-50/80 dark:bg-slate-900 text-blue-600 dark:text-cyan-400 shrink-0">
              <Search className="w-4 h-4" />
            </button>
            <div onClick={() => { setSection('home'); setSearchQuery(''); }} className="flex items-center gap-2 cursor-pointer group min-w-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 animate-gradient flex items-center justify-center text-white shadow-lg shadow-blue-600/35 group-hover:scale-105 transition shrink-0">
                <Music className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="leading-none truncate">
                <span className="font-black text-sm sm:text-xl tracking-tight text-blue-700 dark:text-white">CHOICY</span>
                <span className="font-black text-sm sm:text-xl tracking-tight text-cyan-500 ml-1">MUSIC</span>
                <div className="hidden md:flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Live Ecosystem</span>
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="relative hidden sm:block flex-1 max-w-md lg:max-w-xl">
            <Search className="w-4 h-4 text-blue-500 absolute left-4 top-3.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, gospel, hymns, lyrics..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full border border-blue-200/80 dark:border-slate-700 bg-blue-50/50 dark:bg-slate-900/90 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition"
            />
            {searchResults && (
              <div className="absolute top-12 inset-x-0 rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 shadow-2xl p-4 max-h-96 overflow-y-auto z-50 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                  <span>Search Results</span>
                  <button onClick={() => setSearchQuery('')} className="text-blue-600">Clear</button>
                </div>
                {searchResults.songs?.map((s) => (
                  <div key={s.id} onClick={() => { openSongDetail(s); setSearchQuery(''); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <img src={s.cover_url || FALLBACK_COVER} onError={handleImgError} alt={s.title} className="w-9 h-9 rounded-lg object-cover" />
                      <div>
                        <p className="text-xs font-bold">{s.title}</p>
                        <p className="text-[11px] text-slate-500">{s.artist_name}</p>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); playTrack(s); }} className="p-1.5 rounded-full bg-blue-600 text-white">
                      <Play className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                ))}
                {searchResults.hymns?.map((h) => (
                  <div key={h.id} onClick={() => { setSection('hymns'); setSearchQuery(''); }} className="p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer text-xs">
                    <strong>Hymn #{h.number}</strong> — {h.title}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              className="p-2 sm:p-2.5 rounded-full bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-cyan-400 cursor-pointer"
              title={dark ? 'White & Blue Mode' : 'Dark Mode'}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <button
                onClick={openUserDashboard}
                className="px-2.5 sm:px-3.5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/25 cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">My Dashboard</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/25 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" /> <span>Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {mobileSearch && (
          <div className="sm:hidden px-3 pb-3 space-y-2">
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, hymns..."
              className="w-full px-4 py-2 rounded-full border border-blue-200 dark:border-slate-700 bg-blue-50/60 dark:bg-slate-900 text-sm outline-none"
            />
            {searchResults && (
              <div className="rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 shadow-xl p-3 max-h-64 overflow-y-auto space-y-2">
                {searchResults.songs?.map((s) => (
                  <div key={s.id} onClick={() => { openSongDetail(s); setSearchQuery(''); setMobileSearch(false); }} className="flex items-center justify-between p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer">
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{s.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{s.artist_name}</p>
                    </div>
                    <Play className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      <div className="max-w-[1680px] mx-auto relative">
        {/* Left Sticky Sidebar (Inspired by Reference Image 3) */}
        <aside
          className={`${
            mobileMenu ? 'fixed inset-y-16 left-0 z-40 w-64 block' : 'hidden'
          } lg:block lg:fixed lg:top-16 lg:bottom-0 lg:w-60 bg-white/95 dark:bg-[#080D1A]/95 backdrop-blur-xl border-r border-blue-100 dark:border-blue-950/60 p-4 pb-28 overflow-y-auto z-20 space-y-6`}
        >
          {[
            { title: 'DISCOVER', items: navDiscover },
            { title: 'LIBRARY', items: navLibrary },
            { title: 'ECOSYSTEM', items: navEcosystem },
          ].map((grp) => (
            <div key={grp.title}>
              <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{grp.title}</p>
              <nav className="space-y-1">
                {grp.items.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setSection(item.id); setMobileMenu(false); }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-600/25'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 hover:text-blue-600 dark:hover:text-white'
                      }`}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}

          <div className="pt-3 border-t border-blue-100 dark:border-slate-800 space-y-1.5">
            {user ? (
              <button
                onClick={() => { openUserDashboard(); setMobileMenu(false); }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" /> Open {user.role} Studio
              </button>
            ) : (
              <>
                <button onClick={() => { setAuthOpen(true); setMobileMenu(false); }} className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 cursor-pointer">
                  <UploadCloud className="w-4 h-4" /> Artist Registration
                </button>
                <button onClick={() => { setAuthOpen(true); setMobileMenu(false); }} className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 cursor-pointer">
                  <Megaphone className="w-4 h-4" /> Advertise With Us
                </button>
              </>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:ml-60 min-w-0 p-3.5 sm:p-6 lg:p-7">
          <div key={section} className="page-3d-enter space-y-6">
          {section === 'home' && !homeData && (
            <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-blue-900/40 p-8 text-center space-y-3">
              {homeError ? (
                <>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Cannot reach Choicy Music Backend</h2>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    Start the Django server in a second terminal with <code className="px-2 py-0.5 rounded bg-blue-50 dark:bg-slate-900 text-blue-600">cd backend && .venv\Scripts\python manage.py runserver</code>, then click Retry.
                  </p>
                  <button onClick={loadHome} className="px-5 py-2.5 rounded-full bg-blue-600 text-white text-sm font-bold cursor-pointer">
                    Retry Connection
                  </button>
                </>
              ) : (
                <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading Choicy Music catalog...</p>
              )}
            </div>
          )}
          {section === 'home' && homeData && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Center Stage (9 cols on xl) */}
              <div className="xl:col-span-9 space-y-7 min-w-0">
                {/* Greeting + Shortcuts Row (Image 3) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                        {user ? `Hi! ${user.first_name || user.username}` : 'Welcome to Choicy Music'}
                      </h1>
                      <p className="text-sm text-slate-500">What music would you like to hear today?</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 rounded-full p-1">
                      {['Day', 'Week', 'Month'].map((p) => (
                        <button
                          key={p}
                          onClick={() => setTopPeriod(p)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                            topPeriod === p ? 'bg-blue-600 text-white' : 'text-slate-500'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Horizontal Scrollable Shortcut Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {shortcutGenres.map((g) => (
                      <button
                        key={g}
                        onClick={() => { setGenreFilter(g); setSection('music'); }}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                          g === 'All'
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white border-transparent shadow-md shadow-blue-600/20'
                            : 'bg-white dark:bg-[#0D1322] border-blue-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500'
                        }`}
                      >
                        {g === 'All' ? 'All Hits' : g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Coverflow Carousel (Inspired by Image 2) */}
                <section className="sm:hidden space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">Top Music</h2>
                    <div className="flex items-center gap-1 bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 rounded-full p-0.5">
                      {['Day', 'Week', 'Month'].map((p) => (
                        <button
                          key={p}
                          onClick={() => setTopPeriod(p)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            topPeriod === p ? 'bg-blue-600 text-white' : 'text-slate-400'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
                    {homeData.trending_songs?.slice(0, 6).map((s, idx) => (
                      <div
                        key={s.id}
                        onClick={() => playTrack(s, homeData.trending_songs)}
                        className={`snap-center shrink-0 relative rounded-2xl overflow-hidden shadow-xl cursor-pointer ${
                          idx === 0 ? 'w-52 h-52 ring-2 ring-blue-500' : 'w-44 h-44 mt-4 opacity-90'
                        }`}
                      >
                        <img src={s.cover_url || FALLBACK_COVER} onError={handleImgError} alt={s.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                        <div className="absolute bottom-3 inset-x-3 text-white text-center">
                          <p className="font-extrabold text-sm truncate">{s.title}</p>
                          <p className="text-[11px] text-blue-200 truncate">{s.artist_name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Wide Trending Spotlight Banner (Auto-Rotating Carousel on Mobile & Desktop) */}
                {heroTrack && (
                  <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-600 text-white shadow-2xl shadow-blue-600/20 glow-blue transition-all duration-500">
                    <div className="absolute inset-0 opacity-30">
                      <img key={heroTrack.id} src={heroTrack.cover_url || FALLBACK_COVER} onError={handleImgError} alt={heroTrack.title} className="w-full h-full object-cover blur-sm scale-105 transition-opacity duration-500" />
                    </div>
                    <div className="relative z-10 p-5 sm:p-7 lg:p-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-5 sm:gap-6">
                      <div className="space-y-2.5 sm:space-y-3 max-w-lg text-center sm:text-left">
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-200">
                          TRENDING SPOTLIGHT ({(heroIndex % spotlightList.length) + 1}/{spotlightList.length}) • {heroTrack.genre}
                        </span>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight uppercase leading-none">
                          {heroTrack.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-blue-100">{heroTrack.artist_name} — {heroTrack.description}</p>
                        <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
                          <button
                            onClick={() => playTrack(heroTrack, spotlightList)}
                            className="px-5 py-2.5 rounded-full bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-xs flex items-center gap-2 shadow-lg cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" /> Play
                          </button>
                          <button
                            onClick={() => openArtistProfile(heroTrack.artist)}
                            className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-md cursor-pointer"
                          >
                            + Follow
                          </button>
                        </div>
                        {spotlightList.length > 1 && (
                          <div className="flex items-center justify-center sm:justify-start gap-1.5 pt-2">
                            {spotlightList.map((item, idx) => (
                              <button
                                key={item.id}
                                onClick={() => setHeroIndex(idx)}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  idx === heroIndex % spotlightList.length ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                                }`}
                                title={item.title}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      <img
                        src={heroTrack.cover_url || FALLBACK_COVER}
                        onError={handleImgError}
                        alt={heroTrack.title}
                        className="w-32 h-32 sm:w-36 sm:h-36 lg:w-44 lg:h-44 rounded-2xl object-cover shadow-2xl ring-2 ring-white/30 shrink-0 animate-float"
                      />
                    </div>
                  </section>
                )}

                {/* Newest Tracks Compact List (Inspired by Image 2) */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Newest Releases</h2>
                    <button onClick={() => setSection('music')} className="text-xs font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      View All <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {homeData.latest_releases?.slice(0, 4).map((song) => (
                      <div
                        key={song.id}
                        onClick={() => openSongDetail(song)}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/95 dark:bg-[#0D1322]/95 border border-blue-100/80 dark:border-slate-800 hover:border-blue-400 transition cursor-pointer shadow-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={(e) => { e.stopPropagation(); playTrack(song, homeData.latest_releases); }}
                            className="w-9 h-9 rounded-full bg-blue-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0 transition cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </button>
                          <img src={song.cover_url || FALLBACK_COVER} onError={handleImgError} alt={song.title} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold truncate">{song.title}</p>
                            <p className="text-[11px] text-slate-500 truncate">{song.artist_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 shrink-0">
                          {song.is_download_authorized && (
                            <button onClick={(e) => { e.stopPropagation(); handleDownload(song); }} className="p-1.5 hover:text-blue-600"><Download className="w-3.5 h-3.5" /></button>
                          )}
                          <button onClick={(e) => { e.stopPropagation(); handleLike(song); }} className={`p-1.5 hover:text-blue-600 ${likedIds.includes(song.id) ? 'text-blue-600' : ''}`}>
                            <Heart className={`w-3.5 h-3.5 ${likedIds.includes(song.id) ? 'fill-current' : ''}`} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); addToQueue(song); notify('Added to queue'); }} className="p-1.5 hover:text-blue-600 hidden sm:inline-flex">
                            <ListMusic className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Best Of / Official Playlists (4-card row like Image 3 + horizontal scroll on mobile like Image 2) */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold">Play Lists & Best Of</h2>
                    <button onClick={() => setSection('playlists')} className="text-xs font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      View All <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex sm:grid sm:grid-cols-2 md:grid-cols-4 gap-3.5 overflow-x-auto no-scrollbar pb-1">
                    {homeData.official_playlists?.map((pl) => (
                      <div
                        key={pl.id}
                        onClick={() => pl.songs_detail?.length && playTrack(pl.songs_detail[0], pl.songs_detail)}
                        className="group relative shrink-0 w-44 sm:w-auto aspect-square rounded-2xl overflow-hidden cursor-pointer shadow-md"
                      >
                        <img src={pl.cover_url || FALLBACK_COVER} onError={handleImgError} alt={pl.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between text-white">
                          <div className="min-w-0">
                            <p className="font-extrabold text-xs truncate">{pl.name}</p>
                            <p className="text-[10px] text-blue-200">{pl.song_count} Songs</p>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 shadow">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </div>
                        </div>
                      </div>
                    ))}
                    {homeData.popular_albums?.slice(0, 2).map((alb) => (
                      <div
                        key={alb.id}
                        onClick={() => alb.songs?.length && playTrack(alb.songs[0], alb.songs)}
                        className="group relative shrink-0 w-44 sm:w-auto aspect-square rounded-2xl overflow-hidden cursor-pointer shadow-md"
                      >
                        <img src={alb.cover_url || FALLBACK_COVER} onError={handleImgError} alt={alb.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                        <span className="absolute bottom-12 left-3 px-2 py-0.5 rounded-full bg-blue-600/90 text-white text-[10px] font-bold">
                          {alb.songs?.length || 1} ♫
                        </span>
                        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between text-white">
                          <div className="min-w-0">
                            <p className="font-extrabold text-xs truncate">{alb.title}</p>
                            <p className="text-[10px] text-blue-200 truncate">{alb.artist_name}</p>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 shadow">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Featured Gospel & Worship */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold">Featured Gospel & Worship</h2>
                    <button onClick={() => setSection('gospel')} className="text-sm font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      View All <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {homeData.featured_gospel?.slice(0, 4).map((song) => (
                      <SongCard key={song.id} song={song} list={homeData.featured_gospel} onSelectSong={openSongDetail} onLike={handleLike} isLiked={likedIds.includes(song.id)} onDownload={handleDownload} />
                    ))}
                  </div>
                </section>

                {/* Featured Artists & Ministers */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold">Featured Artists & Ministers</h2>
                    <button onClick={() => setSection('artists')} className="text-sm font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      All Artists <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {homeData.featured_artists?.slice(0, 4).map((a) => (
                      <div
                        key={a.id}
                        onClick={() => openArtistProfile(a.id)}
                        className="group rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-4 text-center cursor-pointer hover:border-blue-400 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                      >
                        <img src={a.avatar_url || FALLBACK_COVER} onError={handleImgError} alt={a.stage_name} className="w-20 h-20 mx-auto rounded-full object-cover ring-2 ring-blue-500/30 group-hover:scale-105 transition" />
                        <h3 className="font-bold text-sm mt-3 truncate flex items-center justify-center gap-1">
                          {a.stage_name} {a.is_verified && <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">{a.primary_genre} • {formatNumber(a.monthly_listeners)}/mo</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Latest Music Videos */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold">Latest Music Videos</h2>
                    <button onClick={() => setSection('videos')} className="text-sm font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      View All <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {homeData.latest_videos?.slice(0, 4).map((v) => (
                      <div key={v.id} onClick={() => setSection('videos')} className="group rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden cursor-pointer hover:border-blue-400 hover:-translate-y-1 transition-all duration-300 shadow-sm">
                        <div className="relative aspect-video bg-slate-900 overflow-hidden">
                          <img src={v.thumbnail_url || FALLBACK_COVER} onError={handleImgError} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                          <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg">
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </div>
                          </div>
                        </div>
                        <div className="p-3.5">
                          <h3 className="font-bold text-sm truncate">{v.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{v.artist_name} • {formatNumber(v.views_count)} views</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Entertainment News & Hymns Spotlight */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 scroll-3d">
                  <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold">Entertainment Newsroom</h2>
                      <button onClick={() => setSection('news')} className="text-xs font-bold text-blue-600 cursor-pointer">All News →</button>
                    </div>
                    <div className="space-y-2.5">
                      {homeData.entertainment_news?.slice(0, 3).map((n) => (
                        <div key={n.id} onClick={() => setSection('news')} className="flex gap-3 p-2.5 rounded-2xl hover:bg-blue-50 dark:hover:bg-slate-800/60 cursor-pointer transition">
                          <img src={n.featured_image || FALLBACK_COVER} onError={handleImgError} alt={n.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold uppercase text-blue-600">{n.category}</span>
                            <h3 className="font-bold text-sm line-clamp-2 mt-0.5">{n.title}</h3>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold">Hymns & Worship Library</h2>
                      <button onClick={() => setSection('hymns')} className="text-xs font-bold text-blue-600 cursor-pointer">All Hymns →</button>
                    </div>
                    <div className="space-y-2.5">
                      {homeData.hymns_spotlight?.slice(0, 4).map((h) => (
                        <div key={h.id} onClick={() => setSection('hymns')} className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-blue-50 dark:hover:bg-slate-800/60 cursor-pointer transition">
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">#{h.number} — {h.title}</p>
                            <p className="text-xs text-slate-500 truncate">{h.first_line}</p>
                          </div>
                          <span className="text-xs font-bold text-blue-600 shrink-0 ml-2">{h.composer}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Concerts & Events Masonry (Inspired by Image 2) */}
                <section className="space-y-3 scroll-3d">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-extrabold">Concerts & Gospel Events</h2>
                      <p className="text-xs text-slate-500">Live music experiences across Nigeria & Africa</p>
                    </div>
                    <button onClick={() => setSection('events')} className="text-xs font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-0.5 cursor-pointer">
                      View All <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3.5">
                    {homeData.upcoming_events?.slice(0, 2).map((ev) => (
                      <div key={ev.id} onClick={() => setSection('events')} className="group relative h-48 sm:h-56 rounded-2xl overflow-hidden cursor-pointer shadow-lg">
                        <img src={ev.banner_url || FALLBACK_COVER} onError={handleImgError} alt={ev.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                        <div className="absolute bottom-3.5 inset-x-3.5 text-white">
                          <span className="px-2 py-0.5 rounded-full bg-blue-600 text-[10px] font-bold">From ₦{ev.ticket_price_ngn.toLocaleString()}</span>
                          <h3 className="font-extrabold text-sm sm:text-base mt-1 line-clamp-1">{ev.title}</h3>
                          <p className="text-[11px] text-blue-200 truncate">{ev.venue}, {ev.location}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Redesigned Compact Subscribe Card */}
                <section className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-200/80 dark:border-blue-900/50 p-5 sm:p-6 shadow-lg shadow-blue-600/5 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-cyan-400">Weekly Dispatch</span>
                      <h3 className="text-base sm:text-lg font-extrabold">Stay Tuned to Choicy Music</h3>
                      <p className="text-xs text-slate-500">Top 100 Nigeria charts, gospel drops & concert alerts.</p>
                    </div>
                  </div>
                  <form onSubmit={handleNewsletter} className="flex w-full md:w-auto items-center bg-blue-50/70 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 rounded-full p-1">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 md:w-56 bg-transparent px-4 py-2 text-xs sm:text-sm outline-none"
                    />
                    <button className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs shadow cursor-pointer">
                      Subscribe
                    </button>
                  </form>
                </section>
              </div>

              {/* Right Rail: Sticky TOP CHARTS / QUICK PLAY (3 cols on xl, Inspired by Image 3) */}
              <aside className="xl:col-span-3 rounded-3xl bg-white/95 dark:bg-[#0D1322]/95 border border-blue-100 dark:border-blue-900/40 p-5 shadow-lg space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto no-scrollbar self-start">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-blue-600" /> TOP CHARTS
                  </h3>
                  <button onClick={() => setSection('charts')} className="text-xs font-bold text-blue-600 dark:text-cyan-400 cursor-pointer">View All</button>
                </div>
                <div className="space-y-2">
                  {homeData.top_charts?.slice(0, 8).map((s, idx) => (
                    <div
                      key={s.id}
                      onClick={() => playTrack(s, homeData.top_charts)}
                      className="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800/70 cursor-pointer transition group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs font-black text-blue-600 dark:text-cyan-400 w-4">{idx + 1}</span>
                        <img src={s.cover_url || FALLBACK_COVER} onError={handleImgError} alt={s.title} className="w-11 h-11 rounded-full object-cover shrink-0 ring-1 ring-blue-500/20" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">{s.title}</p>
                          <p className="text-xs text-slate-500 truncate">{s.artist_name}</p>
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 opacity-70 group-hover:opacity-100" />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSection('charts')}
                  className="w-full py-2.5 rounded-xl bg-blue-50 dark:bg-slate-900 hover:bg-blue-100 dark:hover:bg-slate-800 text-blue-600 dark:text-cyan-400 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  View Full Charts <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </aside>
            </div>
          )}

          {/* Music Library & Gospel Filterable Views */}
          {(section === 'music' || section === 'gospel') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold">
                    {section === 'gospel' ? 'Gospel & Christian Music' : 'Choicy Music Library'}
                  </h1>
                  <p className="text-sm text-slate-500">Stream and download authorised Nigerian, African & International tracks.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Afrobeats', 'Gospel', 'Worship', 'Praise', 'Amapiano', 'Highlife', 'Hip-Hop', 'Pop'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGenreFilter(g)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        genreFilter === g ? 'bg-blue-600 text-white' : 'bg-blue-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                  {['All', 'Nigeria', 'Africa', 'International'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRegionFilter(r)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        regionFilter === r ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredSongs.map((song) => (
                  <SongCard key={song.id} song={song} list={filteredSongs} onSelectSong={openSongDetail} onLike={handleLike} isLiked={likedIds.includes(song.id)} onDownload={handleDownload} />
                ))}
              </div>
            </div>
          )}

          {section === 'charts' && <ChartsView onSelectSong={openSongDetail} />}
          {section === 'videos' && <VideosView />}
          {section === 'hymns' && <HymnsView />}
          {section === 'lyrics' && <LyricsHubView onSelectSong={openSongDetail} />}
          {section === 'news' && <NewsView />}
          {section === 'events' && <EventsView notify={notify} />}
          {section === 'playlists' && <PlaylistsView notify={notify} />}

          {/* Artists Directory */}
          {section === 'artists' && (
            <div className="space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold">Artists & Gospel Ministers</h1>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                {artists.map((a) => (
                  <div key={a.id} onClick={() => openArtistProfile(a.id)} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 text-center cursor-pointer hover:border-blue-400 transition">
                    <img src={a.avatar_url || FALLBACK_COVER} onError={handleImgError} alt={a.stage_name} className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full object-cover ring-2 ring-blue-500/30" />
                    <h3 className="font-bold text-sm sm:text-base mt-3 flex items-center justify-center gap-1">
                      {a.stage_name} {a.is_verified && <BadgeCheck className="w-4 h-4 text-blue-600" />}
                    </h3>
                    <p className="text-xs text-slate-500">{a.primary_genre} • {a.state_city}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums & EPs */}
          {section === 'albums' && (
            <div className="space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold">Albums, EPs & Live Recordings</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {albums.map((alb) => (
                  <div key={alb.id} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-4 flex gap-4 shadow-sm">
                    <img src={alb.cover_url || FALLBACK_COVER} onError={handleImgError} alt={alb.title} className="w-24 h-24 rounded-2xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full">
                        {alb.release_type} • {alb.genre}
                      </span>
                      <h3 className="font-extrabold text-base mt-1 truncate">{alb.title}</h3>
                      <p className="text-xs text-slate-500">{alb.artist_name}</p>
                      {alb.songs?.length > 0 && (
                        <button onClick={() => playTrack(alb.songs[0], alb.songs)} className="mt-2.5 px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                          <Play className="w-3 h-3 fill-current" /> Play {alb.songs.length} Tracks
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Song Detail Page */}
          {section === 'song-detail' && selectedSong && (
            <div className="space-y-6">
              <button onClick={() => setSection('home')} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row gap-8">
                <img src={selectedSong.cover_url || FALLBACK_COVER} onError={handleImgError} alt={selectedSong.title} className="w-56 h-56 rounded-3xl object-cover shadow-xl shrink-0" />
                <div className="space-y-4 flex-1">
                  <h1 className="text-3xl font-black">{selectedSong.title}</h1>
                  <p onClick={() => openArtistProfile(selectedSong.artist)} className="text-blue-600 dark:text-cyan-400 font-bold cursor-pointer hover:underline inline-flex items-center gap-1">
                    {selectedSong.artist_name} {selectedSong.artist_verified && <BadgeCheck className="w-4 h-4" />}
                  </p>
                  <p className="text-sm text-slate-500">{selectedSong.description}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={() => playTrack(selectedSong, allSongs)} className="px-6 py-3 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center gap-2 cursor-pointer">
                      <Play className="w-4 h-4 fill-current" /> Play Song
                    </button>
                    {selectedSong.is_download_authorized && (
                      <button onClick={() => handleDownload(selectedSong)} className="px-5 py-3 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-cyan-300 font-bold text-sm flex items-center gap-2 cursor-pointer">
                        <Download className="w-4 h-4" /> Download
                      </button>
                    )}
                    <button onClick={() => handleLike(selectedSong)} className="px-4 py-3 rounded-full border border-blue-200 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 cursor-pointer">
                      <Heart className={`w-4 h-4 ${likedIds.includes(selectedSong.id) ? 'fill-blue-600 text-blue-600' : ''}`} />
                      {formatNumber(selectedSong.likes_count)}
                    </button>
                    {userPlaylists.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={async (e) => {
                          const pid = e.target.value;
                          if (!pid) return;
                          try {
                            await apiFetch(`/playlists/${pid}/add_song/`, {
                              method: 'POST',
                              body: JSON.stringify({ song_id: selectedSong.id }),
                            });
                            notify('Added song to playlist!');
                          } catch (err) {
                            notify(err.message);
                          }
                          e.target.value = '';
                        }}
                        className="px-4 py-3 rounded-full border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold cursor-pointer"
                      >
                        <option value="">+ Add to Playlist</option>
                        {userPlaylists.map((pl) => (
                          <option key={pl.id} value={pl.id}>{pl.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
              <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8">
                <h2 className="text-lg font-extrabold mb-3">Official Lyrics</h2>
                <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  {selectedSong.lyrics_text || 'Lyrics not yet submitted.'}
                </pre>
              </div>

              {/* Fan Comments */}
              <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 space-y-4">
                <h2 className="text-lg font-extrabold">Fan Comments ({songExtras.comments.length})</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!user) { setAuthOpen(true); return; }
                    try {
                      const c = await apiFetch(`/songs/${selectedSong.id}/comments/`, {
                        method: 'POST',
                        body: JSON.stringify({ body: commentText }),
                      });
                      setSongExtras((prev) => ({ ...prev, comments: [c, ...prev.comments] }));
                      setCommentText('');
                    } catch (err) {
                      notify(err.message);
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={user ? 'Share your thoughts on this release...' : 'Sign in to leave a comment...'}
                    className="flex-1 rounded-full border border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm outline-none"
                  />
                  <button className="px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-bold cursor-pointer">Post</button>
                </form>
                <div className="space-y-2.5">
                  {songExtras.comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-2xl bg-blue-50/50 dark:bg-slate-900 text-sm">
                      <span className="font-bold text-blue-600 dark:text-cyan-400">@{c.username}</span>
                      <p className="text-slate-700 dark:text-slate-200 mt-0.5">{c.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Related Songs */}
              {songExtras.related_songs.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-extrabold">Recommended For You</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {songExtras.related_songs.slice(0, 4).map((rs) => (
                      <SongCard key={rs.id} song={rs} list={songExtras.related_songs} onSelectSong={openSongDetail} onLike={handleLike} isLiked={likedIds.includes(rs.id)} onDownload={handleDownload} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Support & Copyright Takedown Center */}
          {section === 'support' && (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-xl">
              <h1 className="text-2xl font-black">Support, Enquiries & Copyright Takedown</h1>
              <p className="text-sm text-slate-500">Submit artist support requests, advertising enquiries, or DMCA/copyright notices.</p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await apiFetch('/support/', { method: 'POST', body: JSON.stringify(supportForm) });
                    notify(res.detail);
                    setSupportForm({ name: '', email: '', ticket_type: 'support', subject: '', message: '' });
                  } catch (err) {
                    notify(err.message);
                  }
                }}
                className="space-y-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required value={supportForm.name} onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })} placeholder="Your Name *" className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
                  <input required type="email" value={supportForm.email} onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })} placeholder="Email *" className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select value={supportForm.ticket_type} onChange={(e) => setSupportForm({ ...supportForm, ticket_type: e.target.value })} className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm">
                    <option value="support">General / Artist Support</option>
                    <option value="copyright">Copyright / Takedown Notice</option>
                    <option value="business">Business / Advertising</option>
                  </select>
                  <input required value={supportForm.subject} onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })} placeholder="Subject *" className="rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
                </div>
                <textarea required rows={4} value={supportForm.message} onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })} placeholder="Describe your enquiry or include the release URL for copyright claims..." className="w-full rounded-2xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm" />
                <button className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-sm cursor-pointer shadow-lg">
                  Submit Ticket
                </button>
              </form>
            </div>
          )}

          {/* Artist Profile Page */}
          {section === 'artist-detail' && selectedArtist && (
            <div className="space-y-6">
              <button onClick={() => setSection('artists')} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> All Artists
              </button>
              <div className="rounded-3xl bg-gradient-to-r from-blue-800 to-blue-600 text-white p-8 flex flex-col sm:flex-row items-center gap-6">
                <img src={selectedArtist.artist.avatar_url || FALLBACK_COVER} onError={handleImgError} alt={selectedArtist.artist.stage_name} className="w-28 h-28 rounded-full object-cover ring-4 ring-white/30" />
                <div className="space-y-2 text-center sm:text-left">
                  <h1 className="text-3xl font-black">{selectedArtist.artist.stage_name}</h1>
                  <p className="text-blue-100 text-sm">{selectedArtist.artist.bio}</p>
                  <button onClick={() => handleFollowArtist(selectedArtist.artist)} className="px-5 py-2 rounded-full bg-white text-blue-700 font-bold text-xs cursor-pointer">
                    {followedIds.includes(selectedArtist.artist.id) ? 'Following ✓' : '+ Follow Artist'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedArtist.songs.map((s) => (
                  <SongCard key={s.id} song={s} list={selectedArtist.songs} onSelectSong={openSongDetail} onLike={handleLike} isLiked={likedIds.includes(s.id)} onDownload={handleDownload} />
                ))}
              </div>
            </div>
          )}

          {/* Compact Footer */}
          <footer className="mt-6 pt-5 border-t border-blue-100 dark:border-slate-800/80 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-bold text-slate-700 dark:text-slate-300">CHOICY MUSIC — More Than Music. An Entire Entertainment Ecosystem.</p>
            <p>Nigeria • Africa • Global</p>
          </footer>
          </div>
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Pill (Inspired by Image 2) */}
      <nav className="lg:hidden fixed bottom-2 inset-x-3 z-40 h-14 rounded-2xl bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-xl border border-blue-100 dark:border-blue-900/50 shadow-2xl flex items-center justify-around px-2">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'music', label: 'Music', icon: Music },
          { id: 'gospel', label: 'Gospel', icon: Sparkles },
          { id: 'charts', label: 'Charts', icon: Trophy },
          { id: 'hymns', label: 'Hymns', icon: BookOpen },
        ].map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                active ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md font-bold' : 'text-slate-400'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {active && <span className="text-[11px]">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <PlayerBar
        onLike={handleLike}
        isLiked={likedIds.includes(currentTrack?.id)}
        onDownload={handleDownload}
        onSelectSong={openSongDetail}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => {
          setUser(u);
          notify(`Welcome, ${u.username}!`);
          if (u.role === 'admin') setSection('admin');
          else if (u.role === 'artist') setSection('artist-portal');
          else if (u.role === 'label') setSection('label-dashboard');
          else if (u.role === 'advertiser') setSection('advertiser-dashboard');
          else if (u.role === 'organiser') setSection('organiser-dashboard');
          else setSection('listener-dashboard');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PlayerProvider>
        <ChoicyApp />
      </PlayerProvider>
    </ThemeProvider>
  );
}
