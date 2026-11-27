import React, { useEffect, useRef, useState } from 'react';
import {
  Captions,
  Headphones,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EditorialImage } from '../components/EditorialImage';
import { formatDuration, formatEditorialDate } from '../utils/formatters';
import type { MultimediaItem } from '../types/editorial';

export function MultimediaPage() {
  const { multimedia, playAudioItem, audioState, togglePlayPause } = useApp();

  const videos = multimedia.filter((m) => m.mediaType === 'video');
  const audios = multimedia.filter((m) => m.mediaType === 'audio');

  const [selectedVideo, setSelectedVideo] = useState<MultimediaItem | null>(videos[0] || null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoSpeed, setVideoSpeed] = useState(1);
  const [videoMuted, setVideoMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'video' | 'audio'>('all');

  const videoAudioRef = useRef<HTMLAudioElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedVideo) return;
    const audio = new Audio(selectedVideo.audioUrl);
    audio.playbackRate = videoSpeed;
    audio.muted = videoMuted;
    videoAudioRef.current = audio;

    const onTime = () => setVideoTime(audio.currentTime);
    const onEnd = () => setVideoPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
    };
  }, [selectedVideo?.id]);

  useEffect(() => {
    if (videoAudioRef.current) {
      videoAudioRef.current.playbackRate = videoSpeed;
    }
  }, [videoSpeed]);

  useEffect(() => {
    if (videoAudioRef.current) {
      videoAudioRef.current.muted = videoMuted;
    }
  }, [videoMuted]);

  const toggleVideoPlay = () => {
    const audio = videoAudioRef.current;
    if (!audio) return;
    if (videoPlaying) {
      audio.pause();
      setVideoPlaying(false);
    } else {
      audio.play().catch(() => {});
      setVideoPlaying(true);
    }
  };

  const seekVideo = (val: number) => {
    if (videoAudioRef.current) {
      videoAudioRef.current.currentTime = val;
    }
    setVideoTime(val);
  };

  const handleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const activeCaption = selectedVideo?.captions.find(
    (c) => videoTime >= c.startSec && videoTime <= c.endSec
  );

  const maxVidSec = selectedVideo ? 20 : 20;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
          Audio &amp; Visual Journalism
        </span>
        <h1 className="mt-2 font-serif-editorial text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          Video Reports, Documentaries &amp; Podcasts
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          Explore Meridian’s visual explainers, field documentaries, and audio news briefings. Audio
          episodes continue playing in the persistent bar as you browse other sections.
        </p>

        <div className="mt-5 flex gap-2">
          {(['all', 'video', 'audio'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                filterType === tab
                  ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                  : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
              }`}
            >
              {tab === 'all' ? 'All Media' : tab === 'video' ? 'Video Reports' : 'Podcasts & Audio'}
            </button>
          ))}
        </div>
      </header>

      {/* Featured Custom Video Player */}
      {selectedVideo && (filterType === 'all' || filterType === 'video') && (
        <section aria-label="Featured Video Player" className="mt-8 border-b border-[#DCD7CC] dark:border-[#2C3647] pb-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div
                ref={playerContainerRef}
                className="relative overflow-hidden border border-[#DCD7CC] dark:border-[#2C3647] bg-[#11161F]"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <img
                    src={selectedVideo.thumbnail}
                    alt={selectedVideo.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-1000 ${
                      videoPlaying ? 'scale-105' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

                  <div className="absolute left-4 top-4 flex items-center gap-2 text-xs font-mono-tabular text-white/85">
                    <span className="bg-[#D65031] px-2 py-0.5 text-[11px] font-semibold uppercase">
                      {selectedVideo.format}
                    </span>
                    <span>{selectedVideo.collection}</span>
                  </div>

                  {showCaptions && activeCaption && (
                    <div className="absolute inset-x-6 bottom-16 flex justify-center">
                      <p className="bg-black/80 px-4 py-1.5 text-center text-xs sm:text-sm text-white max-w-xl">
                        {activeCaption.text}
                      </p>
                    </div>
                  )}

                  {/* Custom Video Control Bar */}
                  <div className="absolute inset-x-0 bottom-0 bg-black/80 px-4 py-3 text-white">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleVideoPlay}
                        aria-label={videoPlaying ? 'Pause video' : 'Play video'}
                        className="inline-flex h-8 w-8 items-center justify-center bg-[#D65031] text-white cursor-pointer"
                      >
                        {videoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                      </button>

                      <span className="font-mono-tabular text-xs w-10">
                        {formatDuration(videoTime)}
                      </span>
                      <input
                        type="range"
                        aria-label="Video playback progress"
                        min={0}
                        max={maxVidSec}
                        step={0.5}
                        value={Math.min(videoTime, maxVidSec)}
                        onChange={(e) => seekVideo(Number(e.target.value))}
                        className="h-1 flex-1 accent-[#E56848] cursor-pointer"
                      />
                      <span className="font-mono-tabular text-xs w-10 text-right">
                        {formatDuration(maxVidSec)}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setVideoSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : s === 1.5 ? 0.75 : 1))
                        }
                        aria-label="Playback speed"
                        className="px-2 py-1 font-mono-tabular text-xs border border-white/25 hover:border-white cursor-pointer"
                      >
                        {videoSpeed}x
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowCaptions((c) => !c)}
                        aria-label="Toggle captions"
                        className={`p-1.5 cursor-pointer ${showCaptions ? 'text-[#E56848]' : 'text-white/70'}`}
                      >
                        <Captions className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setVideoMuted((m) => !m)}
                        aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                        className="p-1.5 text-white/85 hover:text-white cursor-pointer"
                      >
                        {videoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={handleFullscreen}
                        aria-label="Toggle fullscreen"
                        className="p-1.5 text-white/85 hover:text-white cursor-pointer"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                  {selectedVideo.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  {selectedVideo.description}
                </p>
                <p className="mt-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                  {selectedVideo.hostOrProducer} · {formatEditorialDate(selectedVideo.publishedAt)}
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                Video Queue &amp; Transcript
              </h3>
              <div className="divide-y divide-[#DCD7CC] dark:divide-[#2C3647] border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27]">
                {videos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVideoPlaying(false);
                      setVideoTime(0);
                      setSelectedVideo(v);
                    }}
                    className={`block w-full p-4 text-left transition-colors cursor-pointer ${
                      v.id === selectedVideo.id ? 'bg-[#E9E6DF]/60 dark:bg-[#212936]' : ''
                    }`}
                  >
                    <div className="text-[11px] font-mono-tabular text-[#D65031] dark:text-[#E56848]">
                      {v.format} · {v.durationLabel}
                    </div>
                    <div className="mt-1 font-serif-editorial text-base font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                      {v.title}
                    </div>
                  </button>
                ))}
              </div>
              <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#4A5260] dark:text-[#A6B0BF]">
                  Broadcast Transcript Excerpt
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  {selectedVideo.transcriptExcerpt}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Podcasts & Audio Briefings */}
      {(filterType === 'all' || filterType === 'audio') && (
        <section aria-label="Podcasts and audio briefings" className="mt-10">
          <h2 className="mb-6 font-serif-editorial text-2xl sm:text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
            Podcasts &amp; Audio News Briefings
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {audios.map((ep) => {
              const isCurrent = audioState.item?.id === ep.id;
              const playingThis = isCurrent && audioState.isPlaying;
              return (
                <article
                  key={ep.id}
                  className="grid gap-5 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <EditorialImage src={ep.thumbnail} alt={ep.title} aspect="4/3" />
                  </div>
                  <div className="sm:col-span-8 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                        <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
                          {ep.collection}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{ep.durationLabel}</span>
                      </div>
                      <h3 className="mt-1.5 font-serif-editorial text-xl font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                        {ep.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                        {ep.description}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                        {ep.hostOrProducer}
                      </span>
                      <button
                        type="button"
                        onClick={() => (isCurrent ? togglePlayPause() : playAudioItem(ep))}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
                      >
                        {playingThis ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pause Episode</span>
                          </>
                        ) : (
                          <>
                            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isCurrent ? 'Resume Episode' : 'Listen Now'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
