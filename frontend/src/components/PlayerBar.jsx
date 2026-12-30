import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, VolumeX, ListMusic, Maximize2, Minimize2, Heart, Download, X, Music
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { FALLBACK_COVER, formatDuration, handleImgError } from '../api';

export default function PlayerBar({ onLike, isLiked, onDownload, onSelectSong }) {
  const {
    currentTrack, queue, isPlaying, currentTime, duration,
    volume, isMuted, shuffle, repeat, showQueue, showFullPlayer,
    setVolume, setIsMuted, setShuffle, setRepeat, setShowQueue, setShowFullPlayer,
    playTrack, togglePlay, playNext, playPrev, seekTo
  } = usePlayer();

  if (!currentTrack) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const cycleRepeat = () => {
    setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off');
  };

  return (
    <>
      {/* Full-Screen Immersive Now Playing + Lyrics Modal */}
      {showFullPlayer && (
        <div className="fixed inset-0 z-50 bg-gradient-to-br from-blue-950 via-[#050811] to-slate-950 text-white flex flex-col p-6 sm:p-10 overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
              <Music className="w-4 h-4" /> Choicy Now Playing
            </div>
            <button
              onClick={() => setShowFullPlayer(false)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>

          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center my-auto">
            <div className="flex flex-col items-center text-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-3xl overflow-hidden shadow-2xl shadow-blue-500/30 ring-1 ring-white/20 mb-6">
                <img
                  src={currentTrack.cover_url || FALLBACK_COVER}
                  onError={handleImgError}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">{currentTrack.title}</h2>
              <p className="text-blue-300 font-medium mt-1">{currentTrack.artist_name || currentTrack.composer}</p>

              <div className="w-full max-w-md mt-6">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-5 mt-5">
                <button onClick={() => setShuffle(!shuffle)} className={`p-2 rounded-full ${shuffle ? 'text-blue-400' : 'text-slate-400'}`}>
                  <Shuffle className="w-5 h-5" />
                </button>
                <button onClick={playPrev} className="p-2 text-white hover:text-blue-400 transition">
                  <SkipBack className="w-7 h-7 fill-current" />
                </button>
                <button
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center shadow-xl shadow-blue-600/40 transition cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
                </button>
                <button onClick={playNext} className="p-2 text-white hover:text-blue-400 transition">
                  <SkipForward className="w-7 h-7 fill-current" />
                </button>
                <button onClick={cycleRepeat} className={`p-2 rounded-full ${repeat !== 'off' ? 'text-blue-400' : 'text-slate-400'}`}>
                  {repeat === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-white/5 border border-white/10 p-6 sm:p-8 max-h-[65vh] overflow-y-auto backdrop-blur-md">
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400 mb-4">Lyrics & Story</h3>
              <pre className="whitespace-pre-wrap font-sans text-base sm:text-lg leading-relaxed text-slate-100">
                {currentTrack.lyrics_text || currentTrack.lyrics || 'Lyrics are not available for this track yet.'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Queue Drawer */}
      {showQueue && (
        <div className="fixed bottom-24 right-4 z-40 w-80 max-h-96 rounded-2xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-blue-900/40 shadow-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <span className="font-bold text-sm text-slate-900 dark:text-white">Up Next ({queue.length})</span>
            <button onClick={() => setShowQueue(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {queue.map((item) => (
              <button
                key={item.id}
                onClick={() => playTrack(item)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-blue-50 dark:hover:bg-slate-800/60 transition ${
                  currentTrack?.id === item.id ? 'bg-blue-50/80 dark:bg-blue-950/40' : ''
                }`}
              >
                <img
                  src={item.cover_url || FALLBACK_COVER}
                  onError={handleImgError}
                  alt={item.title}
                  className="w-9 h-9 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{item.artist_name || item.composer}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Persistent Docked Player Bar (sits above mobile bottom nav on small screens) */}
      <div className="fixed bottom-16 lg:bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#080D1A]/95 backdrop-blur-2xl border-t border-blue-100 dark:border-blue-900/40 shadow-[0_-10px_35px_rgba(37,99,235,0.14)] px-3 sm:px-6 py-2.5">
        {/* Top thin progress bar for mobile */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-100 dark:bg-slate-800 sm:hidden">
          <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${progress}%` }} />
        </div>

        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Track Info */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 sm:flex-none sm:w-1/3">
            <img
              onClick={() => onSelectSong && !currentTrack.isHymn && onSelectSong(currentTrack)}
              src={currentTrack.cover_url || FALLBACK_COVER}
              onError={handleImgError}
              alt={currentTrack.title}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover shadow-md ring-1 ring-blue-500/20 cursor-pointer shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p
                  onClick={() => onSelectSong && !currentTrack.isHymn && onSelectSong(currentTrack)}
                  className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate cursor-pointer hover:text-blue-600 dark:hover:text-cyan-400"
                >
                  {currentTrack.title}
                </p>
                {isPlaying && (
                  <div className="hidden sm:flex items-end gap-0.5 h-3">
                    <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-1" />
                    <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-2" />
                    <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-3" />
                    <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-4" />
                  </div>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentTrack.artist_name || currentTrack.composer}
              </p>
            </div>
            {!currentTrack.isHymn && onLike && (
              <button
                onClick={() => onLike(currentTrack)}
                className={`hidden md:inline-flex p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 ${
                  isLiked ? 'text-blue-600 dark:text-cyan-400' : 'text-slate-400'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {/* Center: Controls & Seek */}
          <div className="flex flex-col items-center shrink-0 sm:w-full sm:max-w-md">
            <div className="flex items-center gap-2 sm:gap-5">
              <button
                onClick={() => setShuffle(!shuffle)}
                className={`hidden sm:inline-flex p-1.5 rounded-full transition ${
                  shuffle ? 'text-blue-600 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Shuffle className="w-4 h-4" />
              </button>
              <button onClick={playPrev} className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition">
                <SkipBack className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>
              <button
                onClick={togglePlay}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white flex items-center justify-center shadow-lg shadow-blue-600/35 transition cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />}
              </button>
              <button onClick={playNext} className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition">
                <SkipForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>
              <button
                onClick={cycleRepeat}
                className={`hidden sm:inline-flex p-1.5 rounded-full transition ${
                  repeat !== 'off' ? 'text-blue-600 dark:text-cyan-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 w-full mt-1">
              <span className="text-[11px] text-slate-400 w-9 text-right">{formatDuration(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="w-full h-1.5 accent-blue-600 cursor-pointer"
              />
              <span className="text-[11px] text-slate-400 w-9">{formatDuration(duration)}</span>
            </div>
          </div>

          {/* Right: Download, Queue, Volume, Expand */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0 sm:w-1/3">
            {currentTrack.is_download_authorized && onDownload && (
              <button
                onClick={() => onDownload(currentTrack)}
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-cyan-400 text-xs font-bold hover:bg-blue-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Download</span>
              </button>
            )}
            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`hidden sm:inline-flex p-2 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 ${
                showQueue ? 'text-blue-600 dark:text-cyan-400' : 'text-slate-500'
              }`}
            >
              <ListMusic className="w-4 h-4" />
            </button>
            <div className="hidden lg:flex items-center gap-1.5">
              <button onClick={() => setIsMuted(!isMuted)} className="p-1.5 text-slate-500 hover:text-blue-600">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setIsMuted(false);
                  setVolume(Number(e.target.value));
                }}
                className="w-20 h-1 accent-blue-600 cursor-pointer"
              />
            </div>
            <button
              onClick={() => setShowFullPlayer(true)}
              className="p-2 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
              title="Full Player & Lyrics"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
