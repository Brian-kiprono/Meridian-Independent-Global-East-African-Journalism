import React from 'react';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../utils/formatters';

export function AudioMiniPlayer() {
  const {
    audioState,
    togglePlayPause,
    seekAudio,
    setAudioRate,
    toggleAudioMute,
    closeAudioPlayer,
    navigate,
  } = useApp();

  if (!audioState.item) return null;

  const progressMax = Math.max(1, audioState.duration || audioState.item.durationSeconds);

  return (
    <aside
      aria-label="Audio Briefing Player"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#DCD7CC] dark:border-[#2C3647] bg-[#171D27] text-[#F2EFE9] shadow-2xl"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={audioState.isPlaying ? 'Pause audio' : 'Play audio'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-[#D65031] text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            {audioState.isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <div className="text-[11px] font-medium tracking-wider uppercase text-[#A6B0BF]">
              {audioState.item.collection} · {audioState.item.format}
            </div>
            <button
              type="button"
              onClick={() => navigate({ view: 'multimedia' })}
              className="max-w-xs sm:max-w-md truncate text-left text-sm font-semibold text-[#F2EFE9] hover:text-[#E56848] cursor-pointer"
            >
              {audioState.item.title}
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center gap-3 max-w-md">
          <span className="font-mono-tabular text-xs text-[#A6B0BF] w-10 text-right">
            {formatDuration(audioState.currentTime)}
          </span>
          <input
            type="range"
            aria-label="Seek audio position"
            min={0}
            max={progressMax}
            step={0.5}
            value={Math.min(audioState.currentTime, progressMax)}
            onChange={(e) => seekAudio(Number(e.target.value))}
            className="h-1.5 flex-1 accent-[#E56848] cursor-pointer"
          />
          <span className="font-mono-tabular text-xs text-[#A6B0BF] w-10">
            {formatDuration(progressMax)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setAudioRate(audioState.playbackRate === 1 ? 1.25 : audioState.playbackRate === 1.25 ? 1.5 : 1)
            }
            aria-label="Change playback speed"
            className="px-2.5 py-1.5 font-mono-tabular text-xs border border-[#2C3647] hover:border-[#F2EFE9] text-[#F2EFE9] cursor-pointer"
          >
            {audioState.playbackRate}x
          </button>
          <button
            type="button"
            onClick={toggleAudioMute}
            aria-label={audioState.muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-9 w-9 items-center justify-center text-[#A6B0BF] hover:text-white cursor-pointer"
          >
            {audioState.muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={closeAudioPlayer}
            aria-label="Close audio player"
            className="inline-flex h-9 w-9 items-center justify-center text-[#A6B0BF] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
