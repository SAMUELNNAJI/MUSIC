import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../api';

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // 'off' | 'all' | 'one'
  const [showQueue, setShowQueue] = useState(false);
  const [showFullPlayer, setShowFullPlayer] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (repeat === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        playNext();
      }
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
    };
  });

  const playTrack = (track, list = null) => {
    if (!track) return;
    if (list && Array.isArray(list) && list.length > 0) {
      setQueue(list);
    } else if (!queue.some((q) => q.id === track.id)) {
      setQueue((prev) => [track, ...prev]);
    }

    const src = track.playable_audio_url || track.audio_url;
    if (currentTrack?.id === track.id) {
      togglePlay();
      return;
    }

    setCurrentTrack(track);
    if (src) {
      audioRef.current.src = src;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
    if (track.id && !track.isHymn) {
      apiFetch(`/songs/${track.id}/play/`, { method: 'POST' }).catch(() => {});
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const playNext = () => {
    if (!queue.length || !currentTrack) return;
    if (shuffle) {
      const next = queue[Math.floor(Math.random() * queue.length)];
      playTrack(next);
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx >= 0 && idx + 1 < queue.length) {
      playTrack(queue[idx + 1]);
    } else if (repeat === 'all' && queue.length > 0) {
      playTrack(queue[0]);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrev = () => {
    if (!queue.length || !currentTrack) return;
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx > 0) {
      playTrack(queue[idx - 1]);
    } else {
      playTrack(queue[queue.length - 1]);
    }
  };

  const seekTo = (time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const addToQueue = (track) => {
    setQueue((prev) => (prev.some((t) => t.id === track.id) ? prev : [...prev, track]));
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        shuffle,
        repeat,
        showQueue,
        showFullPlayer,
        setVolume,
        setIsMuted,
        setShuffle,
        setRepeat,
        setShowQueue,
        setShowFullPlayer,
        playTrack,
        togglePlay,
        playNext,
        playPrev,
        seekTo,
        addToQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
