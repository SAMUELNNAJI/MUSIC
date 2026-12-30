import { useEffect, useState } from 'react';
import {
  Home, Music, Video, Sparkles, FileText, BookOpen, Users, Disc3,
  Newspaper, Calendar, Megaphone, UploadCloud, Trophy, Search, Sun, Moon,
  LogIn, LogOut, ShieldCheck, Play, Download, Heart, Share2, BadgeCheck,
  Menu, X, ListMusic, ArrowLeft, Plus, Crown
} from 'lucide-react';
import { apiFetch, formatNumber, setToken } from './api';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import SongCard from './components/SongCard';
import PlayerBar from './components/PlayerBar';
import AuthModal from './components/AuthModal';
import {
  ChartsView, EventsView, HymnsView, LyricsHubView, NewsView, PlaylistsView, VideosView
} from './components/DiscoveryViews';
import {
  AdminOverviewView, AdvertiserDashboardView, ArtistPortalView,
  LabelDashboardView, ListenerDashboardView, OrganiserDashboardView
} from './components/Portals';

function ChoicyApp() {
  const { dark, toggleTheme } = useTheme();
  const { playTrack, addToQueue } = usePlayer();

  const [section, setSection] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [homeData, setHomeData] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [genreFilter, setGenreFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [user, setUser] = useState(null);
  const [likedIds, setLikedIds] = useState([]);
  const [followedIds, setFollowedIds] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadHome = () => {
    apiFetch('/home/').then(setHomeData).catch(console.error);
    apiFetch('/songs/').then(setAllSongs).catch(console.error);
    apiFetch('/artists/').then(setArtists).catch(console.error);
    apiFetch('/albums/').then(setAlbums).catch(console.error);
  };

  useEffect(() => {
    loadHome();
    apiFetch('/auth/me/')
      .then((res) => {
        setUser(res.user);
        setLikedIds(res.liked_song_ids || []);
        setFollowedIds(res.followed_artist_ids || []);
      })
      .catch(() => {});
  }, []);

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

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'music', label: 'Music', icon: Music },
    { id: 'gospel', label: 'Gospel', icon: Sparkles },
    { id: 'charts', label: 'Top Charts', icon: Trophy },
    { id: 'videos', label: 'Music Videos', icon: Video },
    { id: 'hymns', label: 'Hymns', icon: BookOpen },
    { id: 'lyrics', label: 'Lyrics', icon: FileText },
    { id: 'artists', label: 'Artists', icon: Users },
    { id: 'albums', label: 'Albums & EPs', icon: Disc3 },
    { id: 'playlists', label: 'Playlists', icon: ListMusic },
    { id: 'news', label: 'Entertainment News', icon: Newspaper },
    { id: 'events', label: 'Events & Tickets', icon: Calendar },
  ];

  const filteredSongs = allSongs.filter((s) => {
    if (section === 'gospel' && !s.is_gospel) return false;
    if (genreFilter !== 'All' && !s.genre.toLowerCase().includes(genreFilter.toLowerCase())) return false;
    if (regionFilter !== 'All' && s.region !== regionFilter.toLowerCase()) return false;
    return true;
  });

  const heroTrack = homeData?.hero_releases?.[0];

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-[#050811] text-slate-900 dark:text-slate-100 pb-28 transition-colors duration-300">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-2xl bg-blue-600 text-white text-xs font-bold shadow-xl shadow-blue-600/30 animate-bounce">
          {toast}
        </div>
      )}

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#080D1A]/90 backdrop-blur-xl border-b border-blue-100 dark:border-blue-950/60">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="lg:hidden p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div
              onClick={() => { setSection('home'); setSearchQuery(''); }}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <Music className="w-5 h-5" />
              </div>
              <div className="leading-none">
                <span className="font-black text-lg tracking-tight text-blue-700 dark:text-white">CHOICY</span>
                <span className="font-black text-lg tracking-tight text-cyan-500 ml-1">MUSIC</span>
                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 hidden sm:block">
                  Nigeria • Africa • Global
                </p>
              </div>
            </div>
          </div>

          {/* Global Search */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-blue-500 absolute left-3.5 top-3" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, gospel, Afrobeats, hymns, lyrics, artists..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-blue-200 dark:border-slate-700 bg-blue-50/50 dark:bg-slate-900/90 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            {searchResults && (
              <div className="absolute top-12 inset-x-0 rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 shadow-2xl p-4 max-h-96 overflow-y-auto z-50 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                  <span>Instant Results</span>
                  <button onClick={() => setSearchQuery('')} className="text-blue-600">Clear</button>
                </div>
                {searchResults.songs?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase text-blue-600 mb-1">Songs</p>
                    {searchResults.songs.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => { openSongDetail(s); setSearchQuery(''); }}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <img src={s.cover_url} alt={s.title} className="w-9 h-9 rounded-lg object-cover" />
                          <div>
                            <p className="text-xs font-bold">{s.title}</p>
                            <p className="text-[11px] text-slate-500">{s.artist_name}</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); playTrack(s); }}
                          className="p-1.5 rounded-full bg-blue-600 text-white"
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.hymns?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase text-blue-600 mb-1">Hymns</p>
                    {searchResults.hymns.map((h) => (
                      <div
                        key={h.id}
                        onClick={() => { setSection('hymns'); setSearchQuery(''); }}
                        className="p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer text-xs"
                      >
                        <strong>#{h.number}</strong> — {h.title} ({h.composer})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {user && user.role === 'listener' && (
              <button
                onClick={() => setSection('listener-dashboard')}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                My Dashboard
              </button>
            )}
            {user && (user.role === 'artist' || user.role === 'admin') && (
              <button
                onClick={() => setSection('artist-portal')}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Artist Studio
              </button>
            )}
            {user && user.role === 'label' && (
              <button
                onClick={() => setSection('label-dashboard')}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                Label Portal
              </button>
            )}
            {user && user.role === 'advertiser' && (
              <button
                onClick={() => setSection('advertiser-dashboard')}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                Ad Portal
              </button>
            )}
            {user && user.role === 'organiser' && (
              <button
                onClick={() => setSection('organiser-dashboard')}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold cursor-pointer"
              >
                Organiser Hub
              </button>
            )}
            {user && user.role === 'admin' && (
              <button
                onClick={() => setSection('admin')}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-blue-200 dark:border-slate-700 text-xs font-bold hover:border-blue-500 transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Admin
              </button>
            )}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-cyan-400 hover:scale-105 transition cursor-pointer"
              title={dark ? 'Switch to Crisp White & Blue' : 'Switch to Spotify Dark Mode'}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                  {user.username} ({user.role})
                </span>
                <button
                  onClick={() => { logout(); setSection('home'); }}
                  className="p-2 rounded-full text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/25 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" /> Login / Register
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto flex">
        {/* Left Sidebar */}
        <aside
          className={`${
            mobileMenu ? 'fixed inset-y-16 left-0 z-40 w-64 block' : 'hidden'
          } lg:block lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] w-64 shrink-0 bg-white dark:bg-[#080D1A] border-r border-blue-100 dark:border-blue-950/60 p-4 overflow-y-auto`}
        >
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setSection(item.id); setMobileMenu(false); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-600/25'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 hover:text-blue-600 dark:hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-blue-100 dark:border-slate-800 space-y-2">
            <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
              {user ? 'Your Portal' : 'Creator & Business'}
            </p>
            {!user && (
              <>
                <button
                  onClick={() => { setAuthOpen(true); setMobileMenu(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" /> Artist Registration
                </button>
                <button
                  onClick={() => { setAuthOpen(true); setMobileMenu(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900 cursor-pointer"
                >
                  <Megaphone className="w-4 h-4" /> Advertise With Us
                </button>
              </>
            )}
            {user && (
              <button
                onClick={() => { setSection('listener-dashboard'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'listener-dashboard' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <Heart className="w-4 h-4" /> Listener Dashboard
              </button>
            )}
            {user && (user.role === 'artist' || user.role === 'admin') && (
              <button
                onClick={() => { setSection('artist-portal'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'artist-portal' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <Megaphone className="w-4 h-4" /> Artist Studio
              </button>
            )}
            {user && (user.role === 'label' || user.role === 'admin') && (
              <button
                onClick={() => { setSection('label-dashboard'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'label-dashboard' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <Users className="w-4 h-4" /> Record Label Hub
              </button>
            )}
            {user && (user.role === 'advertiser' || user.role === 'admin') && (
              <button
                onClick={() => { setSection('advertiser-dashboard'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'advertiser-dashboard' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <Megaphone className="w-4 h-4" /> Advertiser Portal
              </button>
            )}
            {user && (user.role === 'organiser' || user.role === 'admin') && (
              <button
                onClick={() => { setSection('organiser-dashboard'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'organiser-dashboard' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4" /> Organiser Hub
              </button>
            )}
            {user && user.role === 'admin' && (
              <button
                onClick={() => { setSection('admin'); setMobileMenu(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  section === 'admin' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" /> Admin Control
              </button>
            )}
          </div>

          <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white p-4 space-y-2 shadow-lg shadow-blue-600/20">
            <div className="flex items-center gap-1.5 text-xs font-extrabold">
              <Crown className="w-4 h-4 text-yellow-300" /> Choicy Premium
            </div>
            <p className="text-[11px] text-blue-100 leading-relaxed">
              Ad-free streaming, exclusive gospel & Afrobeats drops, and artist analytics.
            </p>
            <button
              onClick={() => setSection('artist-portal')}
              className="w-full py-1.5 rounded-lg bg-white text-blue-700 text-xs font-bold cursor-pointer"
            >
              Explore Packages
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-10">
          {section === 'home' && homeData && (
            <>
              {/* Hero Spotlight */}
              {heroTrack && (
                <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-600 text-white shadow-2xl shadow-blue-600/25">
                  <div className="absolute inset-0 opacity-25">
                    <img src={heroTrack.cover_url} alt={heroTrack.title} className="w-full h-full object-cover blur-sm scale-105" />
                  </div>
                  <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row items-center gap-6 sm:gap-10">
                    <img
                      src={heroTrack.cover_url}
                      alt={heroTrack.title}
                      className="w-44 h-44 sm:w-56 sm:h-56 rounded-2xl object-cover shadow-2xl ring-2 ring-white/30 shrink-0"
                    />
                    <div className="space-y-4 text-center md:text-left">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-300" /> Featured Spotlight • {heroTrack.genre}
                      </span>
                      <h1 className="text-3xl sm:text-5xl font-black tracking-tight">{heroTrack.title}</h1>
                      <p className="text-blue-100 text-sm sm:text-base max-w-xl">
                        {heroTrack.artist_name} — {heroTrack.description}
                      </p>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                        <button
                          onClick={() => playTrack(heroTrack, homeData.trending_songs)}
                          className="px-6 py-3 rounded-full bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-sm flex items-center gap-2 shadow-xl cursor-pointer transition"
                        >
                          <Play className="w-4 h-4 fill-current" /> Stream Now
                        </button>
                        <button
                          onClick={() => openSongDetail(heroTrack)}
                          className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-sm backdrop-blur-md cursor-pointer transition"
                        >
                          Lyrics & Details
                        </button>
                        {heroTrack.is_download_authorized && (
                          <button
                            onClick={() => handleDownload(heroTrack)}
                            className="px-5 py-3 rounded-full bg-cyan-500/30 hover:bg-cyan-500/45 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer transition"
                          >
                            <Download className="w-4 h-4" /> Free Download
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Trending Songs */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">Trending on Choicy</h2>
                    <p className="text-xs text-slate-500">Most streamed Nigerian, African & Gospel hits right now</p>
                  </div>
                  <button onClick={() => setSection('charts')} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    View Top Charts →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                  {homeData.trending_songs?.slice(0, 5).map((song) => (
                    <SongCard
                      key={song.id}
                      song={song}
                      list={homeData.trending_songs}
                      onSelectSong={openSongDetail}
                      onLike={handleLike}
                      isLiked={likedIds.includes(song.id)}
                      onDownload={handleDownload}
                    />
                  ))}
                </div>
              </section>

              {/* Featured Gospel Music */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">Featured Gospel & Worship</h2>
                    <p className="text-xs text-slate-500">Anointed praise, worship, and Afro-gospel releases</p>
                  </div>
                  <button onClick={() => setSection('gospel')} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    Explore Gospel →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                  {homeData.featured_gospel?.slice(0, 5).map((song) => (
                    <SongCard
                      key={song.id}
                      song={song}
                      list={homeData.featured_gospel}
                      onSelectSong={openSongDetail}
                      onLike={handleLike}
                      isLiked={likedIds.includes(song.id)}
                      onDownload={handleDownload}
                    />
                  ))}
                </div>
              </section>

              {/* Featured Artists */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">Featured Artists & Ministers</h2>
                  <button onClick={() => setSection('artists')} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    All Artists →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
                  {homeData.featured_artists?.slice(0, 6).map((a) => (
                    <div
                      key={a.id}
                      onClick={() => openArtistProfile(a.id)}
                      className="group rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-4 text-center cursor-pointer hover:border-blue-400 hover:shadow-lg transition"
                    >
                      <img
                        src={a.avatar_url}
                        alt={a.stage_name}
                        className="w-24 h-24 mx-auto rounded-full object-cover ring-2 ring-blue-500/30 group-hover:scale-105 transition"
                      />
                      <h3 className="font-bold text-sm mt-3 truncate flex items-center justify-center gap-1">
                        {a.stage_name}
                        {a.is_verified && <BadgeCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </h3>
                      <p className="text-[11px] text-slate-500">{a.primary_genre} • {formatNumber(a.monthly_listeners)}/mo</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Nigerian, African & International + Albums */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-extrabold">Choicy Top Charts</h3>
                    <button onClick={() => setSection('charts')} className="text-xs font-bold text-blue-600 cursor-pointer">Full Chart →</button>
                  </div>
                  <div className="space-y-2.5">
                    {homeData.top_charts?.slice(0, 5).map((s, i) => (
                      <div
                        key={s.id}
                        onClick={() => openSongDetail(s)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800/60 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 font-black text-blue-600">{i + 1}</span>
                          <img src={s.cover_url} alt={s.title} className="w-10 h-10 rounded-lg object-cover" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{s.title}</p>
                            <p className="text-xs text-slate-500 truncate">{s.artist_name}</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); playTrack(s, homeData.top_charts); }}
                          className="p-2 rounded-full bg-blue-600 text-white cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-extrabold">Hymns & Worship Spotlight</h3>
                    <button onClick={() => setSection('hymns')} className="text-xs font-bold text-blue-600 cursor-pointer">All Hymns →</button>
                  </div>
                  <div className="space-y-2.5">
                    {homeData.hymns_spotlight?.slice(0, 5).map((h) => (
                      <div
                        key={h.id}
                        onClick={() => setSection('hymns')}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800/60 cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-bold">#{h.number} — {h.title}</p>
                          <p className="text-xs text-slate-500">{h.first_line}</p>
                        </div>
                        <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">{h.composer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Newsletter & Artist CTA */}
              <section className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h2 className="text-2xl font-extrabold">Stay Tuned to Choicy Music</h2>
                  <p className="text-sm text-blue-100">
                    Get weekly Nigerian & African chart updates, new gospel releases, lyrics, and concert alerts.
                  </p>
                </div>
                <form onSubmit={handleNewsletter} className="flex w-full lg:w-auto gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email..."
                    className="flex-1 sm:w-72 px-4 py-3 rounded-full bg-white text-slate-900 text-sm outline-none"
                  />
                  <button className="px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-900 text-white font-bold text-sm cursor-pointer">
                    Subscribe
                  </button>
                </form>
              </section>
            </>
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
                  <SongCard
                    key={song.id}
                    song={song}
                    list={filteredSongs}
                    onSelectSong={openSongDetail}
                    onLike={handleLike}
                    isLiked={likedIds.includes(song.id)}
                    onDownload={handleDownload}
                  />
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
          {section === 'listener-dashboard' && user && <ListenerDashboardView notify={notify} onSelectSong={openSongDetail} />}
          {section === 'artist-portal' && user && (user.role === 'artist' || user.role === 'admin') && <ArtistPortalView notify={notify} />}
          {section === 'label-dashboard' && user && (user.role === 'label' || user.role === 'admin') && <LabelDashboardView notify={notify} />}
          {section === 'advertiser-dashboard' && user && (user.role === 'advertiser' || user.role === 'admin') && <AdvertiserDashboardView notify={notify} />}
          {section === 'organiser-dashboard' && user && (user.role === 'organiser' || user.role === 'admin') && <OrganiserDashboardView notify={notify} />}
          {section === 'admin' && user && user.role === 'admin' && <AdminOverviewView onRefreshHome={loadHome} notify={notify} />}

          {/* Artists Directory */}
          {section === 'artists' && (
            <div className="space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold">Artists & Gospel Ministers</h1>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                {artists.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => openArtistProfile(a.id)}
                    className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-5 text-center cursor-pointer hover:border-blue-400 transition"
                  >
                    <img src={a.avatar_url} alt={a.stage_name} className="w-28 h-28 mx-auto rounded-full object-cover ring-2 ring-blue-500/30" />
                    <h3 className="font-bold text-base mt-3 flex items-center justify-center gap-1">
                      {a.stage_name} {a.is_verified && <BadgeCheck className="w-4 h-4 text-blue-600" />}
                    </h3>
                    <p className="text-xs text-slate-500">{a.primary_genre} • {a.state_city}, {a.country}</p>
                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-2">{formatNumber(a.followers_count)} followers</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Albums & EPs */}
          {section === 'albums' && (
            <div className="space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold">Albums, EPs & Live Recordings</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {albums.map((alb) => (
                  <div key={alb.id} className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="flex gap-4 p-5">
                      <img src={alb.cover_url} alt={alb.title} className="w-24 h-24 rounded-2xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full">
                          {alb.release_type} • {alb.genre}
                        </span>
                        <h3 className="font-extrabold text-lg mt-1 truncate">{alb.title}</h3>
                        <p className="text-xs text-slate-500">{alb.artist_name}</p>
                        {alb.songs?.length > 0 && (
                          <button
                            onClick={() => playTrack(alb.songs[0], alb.songs)}
                            className="mt-3 px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" /> Play {alb.songs.length} Tracks
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dedicated Song Detail Page */}
          {section === 'song-detail' && selectedSong && (
            <div className="space-y-6">
              <button onClick={() => setSection('home')} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row gap-8">
                <img src={selectedSong.cover_url} alt={selectedSong.title} className="w-60 h-60 rounded-3xl object-cover shadow-xl shrink-0" />
                <div className="space-y-4 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                      {selectedSong.genre}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                      {selectedSong.region}
                    </span>
                  </div>
                  <h1 className="text-3xl font-black">{selectedSong.title}</h1>
                  <p
                    onClick={() => openArtistProfile(selectedSong.artist)}
                    className="text-blue-600 dark:text-blue-400 font-bold cursor-pointer hover:underline inline-flex items-center gap-1"
                  >
                    {selectedSong.artist_name} {selectedSong.artist_verified && <BadgeCheck className="w-4 h-4" />}
                  </p>
                  <p className="text-sm text-slate-500">{selectedSong.description}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => playTrack(selectedSong, allSongs)}
                      className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" /> Play Song
                    </button>
                    {selectedSong.is_download_authorized && (
                      <button
                        onClick={() => handleDownload(selectedSong)}
                        className="px-5 py-3 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-sm flex items-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" /> Authorised Download
                      </button>
                    )}
                    <button
                      onClick={() => handleLike(selectedSong)}
                      className="px-4 py-3 rounded-full border border-blue-200 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${likedIds.includes(selectedSong.id) ? 'fill-blue-600 text-blue-600' : ''}`} />
                      {formatNumber(selectedSong.likes_count)}
                    </button>
                    <button
                      onClick={() => { addToQueue(selectedSong); notify('Added to Queue'); }}
                      className="px-4 py-3 rounded-full border border-blue-200 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Queue
                    </button>
                    <button
                      onClick={() => { navigator.clipboard?.writeText(window.location.href); notify('Song link copied!'); }}
                      className="px-4 py-3 rounded-full border border-blue-200 dark:border-slate-700 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" /> Share
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-slate-800 p-6 sm:p-8">
                <h2 className="text-lg font-extrabold mb-3">Official Lyrics</h2>
                <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700 dark:text-slate-200">
                  {selectedSong.lyrics_text || 'Lyrics not yet submitted for this release.'}
                </pre>
              </div>
            </div>
          )}

          {/* Artist Profile Page */}
          {section === 'artist-detail' && selectedArtist && (
            <div className="space-y-6">
              <button onClick={() => setSection('artists')} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> All Artists
              </button>
              <div className="rounded-3xl bg-gradient-to-r from-blue-800 to-blue-600 text-white p-8 flex flex-col sm:flex-row items-center gap-6">
                <img src={selectedArtist.artist.avatar_url} alt={selectedArtist.artist.stage_name} className="w-32 h-32 rounded-full object-cover ring-4 ring-white/30" />
                <div className="space-y-2 text-center sm:text-left">
                  <h1 className="text-3xl font-black flex items-center justify-center sm:justify-start gap-2">
                    {selectedArtist.artist.stage_name}
                    {selectedArtist.artist.is_verified && <BadgeCheck className="w-6 h-6 text-cyan-300" />}
                  </h1>
                  <p className="text-blue-100 text-sm">{selectedArtist.artist.bio}</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
                    <button
                      onClick={() => handleFollowArtist(selectedArtist.artist)}
                      className="px-5 py-2 rounded-full bg-white text-blue-700 font-bold text-xs cursor-pointer"
                    >
                      {followedIds.includes(selectedArtist.artist.id) ? 'Following ✓' : '+ Follow Artist'}
                    </button>
                    <span className="text-xs text-blue-100">{formatNumber(selectedArtist.artist.monthly_listeners)} monthly listeners</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {selectedArtist.songs.map((s) => (
                  <SongCard
                    key={s.id}
                    song={s}
                    list={selectedArtist.songs}
                    onSelectSong={openSongDetail}
                    onLike={handleLike}
                    isLiked={likedIds.includes(s.id)}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="pt-8 border-t border-blue-100 dark:border-slate-800/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-bold text-slate-700 dark:text-slate-300">
              CHOICY MUSIC — More Than Music. An Entire Entertainment Ecosystem.
            </p>
            <p>Nigeria • Africa • International | Powered by React, Tailwind & Django REST Framework</p>
          </footer>
        </main>
      </div>

      <PlayerBar
        onLike={handleLike}
        isLiked={likedIds.includes(usePlayer().currentTrack?.id)}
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
