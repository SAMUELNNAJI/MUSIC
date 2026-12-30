import { Play, Pause, Heart, Download, BadgeCheck, Sparkles } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { FALLBACK_COVER, formatNumber, handleImgError } from '../api';

export default function SongCard({ song, list = [], onSelectSong, onLike, isLiked, onDownload }) {
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const active = currentTrack?.id === song.id && !currentTrack?.isHymn;

  return (
    <div
      onClick={() => onSelectSong && onSelectSong(song)}
      className={`group relative rounded-3xl p-3 transition-all duration-300 cursor-pointer border backdrop-blur-md ${
        active
          ? 'bg-gradient-to-b from-blue-50 to-white dark:from-blue-950/60 dark:to-[#0D1322] border-blue-500 shadow-xl shadow-blue-600/20'
          : 'bg-white/90 dark:bg-[#0D1322]/90 border-blue-100/80 dark:border-slate-800/80 hover:border-blue-400 dark:hover:border-blue-500/60 hover:shadow-2xl hover:shadow-blue-600/15 hover:-translate-y-1'
      }`}
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-blue-100 dark:bg-slate-800 mb-3 shadow-md">
        <img
          src={song.cover_url || FALLBACK_COVER}
          onError={handleImgError}
          alt={song.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-slate-950/10 to-transparent opacity-40 group-hover:opacity-80 transition-opacity" />

        {song.is_sponsored && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg">
            <Sparkles className="w-2.5 h-2.5" /> SPONSORED
          </span>
        )}
        {song.is_gospel && !song.is_sponsored && (
          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white/90 dark:bg-slate-900/90 text-blue-700 dark:text-cyan-300 backdrop-blur-md shadow">
            GOSPEL
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            playTrack(song, list);
          }}
          className={`absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white flex items-center justify-center shadow-xl shadow-blue-600/40 transition-all duration-300 cursor-pointer ${
            active ? 'opacity-100 scale-100' : 'opacity-95 sm:opacity-0 sm:translate-y-2 sm:scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100'
          }`}
          title={active && isPlaying ? 'Pause' : 'Play'}
        >
          {active && isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>
      </div>

      <div className="space-y-1 px-0.5">
        <div className="flex items-center justify-between gap-1.5">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white truncate">{song.title}</h3>
          {active && isPlaying && (
            <div className="flex items-end gap-0.5 h-3.5 shrink-0">
              <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-1" />
              <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-2" />
              <span className="w-0.5 h-full bg-blue-600 dark:bg-cyan-400 rounded-full eq-bar-3" />
            </div>
          )}
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
          <span className="truncate">{song.artist_name}</span>
          {song.artist_verified && <BadgeCheck className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />}
        </p>

        <div className="pt-1.5 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
          <span className="font-semibold text-blue-600/80 dark:text-blue-400/80">{formatNumber(song.streams_count)} plays</span>
          <div className="flex items-center gap-1">
            {onLike && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLike(song);
                }}
                className={`p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 transition ${
                  isLiked ? 'text-blue-600 dark:text-cyan-400' : 'text-slate-400'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            )}
            {song.is_download_authorized && onDownload && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDownload(song);
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
