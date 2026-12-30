import { Play, Pause, Heart, Download, BadgeCheck, Sparkles } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { formatNumber } from '../api';

export default function SongCard({ song, list = [], onSelectSong, onLike, isLiked, onDownload }) {
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const active = currentTrack?.id === song.id && !currentTrack?.isHymn;

  return (
    <div
      onClick={() => onSelectSong && onSelectSong(song)}
      className={`group relative rounded-2xl p-3.5 transition-all duration-300 cursor-pointer border ${
        active
          ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-400 dark:border-blue-500/60 shadow-lg shadow-blue-500/15'
          : 'bg-white dark:bg-[#0D1322] border-slate-100 dark:border-slate-800/80 hover:border-blue-300 dark:hover:border-blue-600/50 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-0.5'
      }`}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden bg-blue-100 dark:bg-slate-800 mb-3">
        <img
          src={song.cover_url || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80'}
          alt={song.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {song.is_sponsored && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/90 text-white backdrop-blur-sm shadow">
            <Sparkles className="w-2.5 h-2.5" /> SPONSORED
          </span>
        )}
        {song.is_gospel && !song.is_sponsored && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 dark:bg-slate-900/90 text-blue-700 dark:text-blue-300 backdrop-blur-sm">
            GOSPEL
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            playTrack(song, list);
          }}
          className={`absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-xl shadow-blue-600/40 transition-all duration-300 cursor-pointer ${
            active ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100'
          }`}
          title={active && isPlaying ? 'Pause' : 'Play'}
        >
          {active && isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-1">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{song.title}</h3>
          {active && isPlaying && (
            <div className="flex items-end gap-0.5 h-3.5 shrink-0">
              <span className="w-0.5 h-full bg-blue-600 dark:bg-blue-400 rounded-full eq-bar-1" />
              <span className="w-0.5 h-full bg-blue-600 dark:bg-blue-400 rounded-full eq-bar-2" />
              <span className="w-0.5 h-full bg-blue-600 dark:bg-blue-400 rounded-full eq-bar-3" />
            </div>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
          <span>{song.artist_name}</span>
          {song.artist_verified && <BadgeCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
        </p>

        <div className="pt-1.5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
          <span>{formatNumber(song.streams_count)} plays</span>
          <div className="flex items-center gap-1.5">
            {onLike && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLike(song);
                }}
                className={`p-1 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 transition ${
                  isLiked ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                }`}
                title="Like"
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
                className="p-1 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                title="Authorised Download"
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
