import { useState } from 'react';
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
  const [stageTab, setStageTab] = useState('lyrics');

  if (!currentTrack) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const cycleRepeat = () => {
    setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off');
  };

  return (
    <>
      {/* Full-Screen Immersive 3D Now Playing + Lyrics Modal */}
      {showFullPlayer && (
        <div className="fixed inset-0 z-50 bg-[#040711] text-white flex flex-col p-4 sm:p-8 overflow-y-auto page-3d-enter">
          {/* Dynamic Live Video + Motion Backdrop */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <img
              src={currentTrack.cover_url || FALLBACK_COVER}
              onError={handleImgError}
              alt=""
              className="w-full h-full object-cover opacity-30 blur-2xl animate-ken-burns"
            />
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen"
              src={currentTrack.video_url || 'https://www.w3schools.com/html/mov_bbb.mp4'}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#060E24]/80 via-[#040711]/85 to-[#081530]/90" />
            <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-600/25 blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-cyan-500/25 blur-3xl animate-pulse" />
          </div>

          <div className="relative z-10 flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-extrabold uppercase tracking-widest text-cyan-300">
              <Music className="w-3.5 h-3.5" /> Choicy 3D Stage
            </div>
            <button
              onClick={() => setShowFullPlayer(false)}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md transition cursor-pointer"
              title="Minimize"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>

          <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
            {/* Left: 3D Cover + Controls */}
            <div className="lg:col-span-6 flex flex-col items-center text-center">
              <div className="relative mb-6 flex items-center justify-center">
                <div
                  className={`hidden sm:flex items-center justify-center absolute -right-12 w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-gradient-to-br from-slate-900 via-slate-800 to-black border-4 border-blue-500/30 shadow-2xl ${
                    isPlaying ? 'animate-vinyl' : ''
                  }`}
                >
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-cyan-400 border-4 border-slate-950 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-slate-950" />
                  </div>
                </div>

                <div className="relative w-52 h-52 sm:w-64 sm:h-64 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(37,99,235,0.5)] ring-2 ring-cyan-400/40 animate-3d-cover bg-slate-900">
                  <img
                    src={currentTrack.cover_url || FALLBACK_COVER}
                    onError={handleImgError}
                    alt={currentTrack.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 via-transparent to-cyan-400/20 pointer-events-none" />
                </div>
              </div>

              {isPlaying && (
                <div className="flex items-end gap-1 h-4 mb-2">
                  <span className="w-1 h-full bg-cyan-400 rounded-full eq-bar-1" />
                  <span className="w-1 h-full bg-blue-500 rounded-full eq-bar-2" />
                  <span className="w-1 h-full bg-cyan-300 rounded-full eq-bar-3" />
                  <span className="w-1 h-full bg-blue-400 rounded-full eq-bar-4" />
                  <span className="w-1 h-full bg-cyan-400 rounded-full eq-bar-2" />
                </div>
              )}

              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{currentTrack.title}</h2>
              <p className="text-cyan-300 font-bold text-sm mt-0.5">{currentTrack.artist_name || currentTrack.composer}</p>

              {/* Custom Glowing Seek Bar */}
              <div className="w-full max-w-md mt-4">
                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    seekTo(pct * (duration || 1));
                  }}
                  className="relative h-2 w-full rounded-full bg-white/15 cursor-pointer overflow-hidden group"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1.5 font-semibold">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4 sm:gap-6 mt-3">
                <button onClick={() => setShuffle(!shuffle)} className={`p-2 rounded-full transition cursor-pointer ${shuffle ? 'text-cyan-400 bg-white/10' : 'text-slate-400 hover:text-white'}`}>
                  <Shuffle className="w-5 h-5" />
                </button>
                <button onClick={playPrev} className="p-2 text-white hover:text-cyan-400 transition cursor-pointer">
                  <SkipBack className="w-6 h-6 fill-current" />
                </button>
                <button
                  onClick={togglePlay}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 flex items-center justify-center shadow-[0_0_30px_rgba(37,99,235,0.6)] transition hover:scale-105 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
                </button>
                <button onClick={playNext} className="p-2 text-white hover:text-cyan-400 transition cursor-pointer">
                  <SkipForward className="w-6 h-6 fill-current" />
                </button>
                <button onClick={cycleRepeat} className={`p-2 rounded-full transition cursor-pointer ${repeat !== 'off' ? 'text-cyan-400 bg-white/10' : 'text-slate-400 hover:text-white'}`}>
                  {repeat === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
                </button>
              </div>

              {/* Action Pills */}
              <div className="flex items-center gap-2.5 mt-4">
                {!currentTrack.isHymn && onLike && (
                  <button
                    onClick={() => onLike(currentTrack)}
                    className={`px-4 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer ${
                      isLiked ? 'bg-blue-600/30 border-cyan-400 text-cyan-300' : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} /> {isLiked ? 'Saved' : 'Save'}
                  </button>
                )}
                {currentTrack.is_download_authorized && onDownload && (
                  <button
                    onClick={() => onDownload(currentTrack)}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-300" /> Download
                  </button>
                )}
              </div>
            </div>

            {/* Right: Glassmorphic Tabbed Lyrics & Up Next Queue */}
            <div className="lg:col-span-6 rounded-3xl bg-white/[0.06] border border-white/15 p-5 sm:p-7 h-[420px] sm:h-[460px] flex flex-col backdrop-blur-2xl shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
                <div className="inline-flex gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                  <button
                    onClick={() => setStageTab('lyrics')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      stageTab === 'lyrics' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Lyrics & Story
                  </button>
                  <button
                    onClick={() => setStageTab('queue')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      stageTab === 'queue' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Up Next ({queue.length})
                  </button>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Hi-Fi Audio</span>
              </div>

              {stageTab === 'lyrics' ? (
                <div className="overflow-y-auto flex-1 pr-2">
                  <pre className="whitespace-pre-wrap font-sans text-base sm:text-lg leading-relaxed text-slate-100">
                    {currentTrack.lyrics_text || currentTrack.lyrics || 'Lyrics are not available for this track yet.'}
                  </pre>
                </div>
              ) : (
                <div className="overflow-y-auto flex-1 space-y-2 pr-1">
                  {queue.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => playTrack(item)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition cursor-pointer ${
                        currentTrack?.id === item.id ? 'bg-blue-600/30 border border-cyan-400/40' : 'hover:bg-white/10'
                      }`}
                    >
                      <img src={item.cover_url || FALLBACK_COVER} onError={handleImgError} alt={item.title} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{item.title}</p>
                        <p className="text-xs text-slate-400 truncate">{item.artist_name || item.composer}</p>
                      </div>
                      <Play className="w-4 h-4 text-cyan-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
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
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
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
          <div className="flex flex-col items-center shrink-0 sm:w-[38%] sm:max-w-md">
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
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0 sm:flex-1">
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
