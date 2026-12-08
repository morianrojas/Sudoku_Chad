import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GENKIDAMA_RANK_UP_GIFS, RANKS } from '../data/gameData';
import { AlertTriangle, Crown, FastForward, Flame, ShieldAlert, Sparkles, Sun, VolumeX, Zap } from 'lucide-react';

interface RewardOverlayProps {
  gifUrl: string;
  mediaSrc?: string;
  quote: string;
  xp: number;
  totalXp?: number;
  rankIndex?: number;
  isPerfectMastery?: boolean;
  isTrainingCompletion?: boolean;
  isErrorPenalty?: boolean;
  isSurrenderPenalty?: boolean;
  surrenderReason?: 'new-game' | 'undo';
  isGenkidama?: boolean;
  isMediaReady?: boolean;
  onMediaReady?: () => void;
  rewardDurationMs: number;
  showTimerBar?: boolean;
  enableSound?: boolean;
  volumePercent?: number;
  onClose: () => void;
}

const isVideoMedia = (url: string): boolean => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

const RewardVideo: React.FC<{
  src: string;
  fallbackSrc?: string;
  className: string;
  enableSound: boolean;
  volumePercent: number;
  loop?: boolean;
  onVideoEnded?: () => void;
  onReady?: () => void;
}> = ({ src, fallbackSrc, className, enableSound, volumePercent, loop = true, onVideoEnded, onReady }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeSrc, setActiveSrc] = useState(src);
  const [isAutoMuted, setIsAutoMuted] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
  }, [src]);

  // Keep volume and user sound preference synchronized without restarting playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, volumePercent / 100));
    if (!enableSound) {
      video.muted = true;
      setIsAutoMuted(false);
    } else if (!isAutoMuted) {
      video.muted = false;
    }
  }, [enableSound, volumePercent, isAutoMuted]);

  // Trigger playback cleanly on mount / src change, guarded against React StrictMode double-invoke
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    setIsAutoMuted(false);
    video.volume = Math.max(0, Math.min(1, volumePercent / 100));
    video.defaultMuted = !enableSound;
    video.muted = !enableSound;
    if (video.currentTime > 0) {
      video.currentTime = 0;
    }

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((err: unknown) => {
        if (cancelled) return;
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'AbortError') return;

        if (enableSound) {
          video.muted = true;
          setIsAutoMuted(true);
          video.play().catch(() => {});
        }
      });
    }

    return () => {
      cancelled = true;
      video.pause();
    };
  }, [activeSrc]);

  // If browser autoplay policy blocked unmuted playback, unmute automatically on next interaction
  useEffect(() => {
    if (!isAutoMuted || !enableSound) return;
    const unlockSound = () => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = false;
      video.volume = Math.max(0, Math.min(1, volumePercent / 100));
      setIsAutoMuted(false);
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlockSound, { once: true });
    window.addEventListener('keydown', unlockSound, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockSound);
      window.removeEventListener('keydown', unlockSound);
    };
  }, [isAutoMuted, enableSound, volumePercent]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 2 && video.videoWidth > 0) {
      onReady?.();
    }
  }, [activeSrc, onReady]);

  const handleVideoFrameReady = useCallback(() => {
    const video = videoRef.current;
    if (video && video.videoWidth > 0) {
      onReady?.();
    }
  }, [onReady]);

  const handleVideoError = useCallback(() => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    onReady?.();
  }, [fallbackSrc, activeSrc, onReady]);

  return (
    <div className="relative">
      <video
        ref={videoRef}
        src={activeSrc}
        loop={loop}
        playsInline
        preload="auto"
        onLoadedData={handleVideoFrameReady}
        onCanPlay={handleVideoFrameReady}
        onError={handleVideoError}
        onEnded={onVideoEnded}
        className={className}
      />
      {isAutoMuted && enableSound && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const video = videoRef.current;
            if (!video) return;
            video.muted = false;
            video.volume = Math.max(0, Math.min(1, volumePercent / 100));
            setIsAutoMuted(false);
            if (video.paused) {
              video.play().catch(() => {});
            }
          }}
          className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-900 border border-cyan-300/60 text-cyan-200 text-xs font-bold shadow-lg backdrop-blur-sm transition-all cursor-pointer"
        >
          <VolumeX size={14} className="text-amber-300" />
          <span>Activar audio</span>
        </button>
      )}
    </div>
  );
};

const PendingMediaSpinner: React.FC<{ show: boolean }> = ({ show }) =>
  show ? (
    <div
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center anim-delayed-spinner"
      aria-hidden="true"
    >
      <div className="w-10 h-10 rounded-full border-2 border-cyan-400/30 border-t-cyan-300 animate-spin" />
    </div>
  ) : null;

const RewardMediaStage: React.FC<{
  gifUrl: string;
  fallbackSrc?: string;
  isVideo?: boolean;
  alt: string;
  className: string;
  enableSound: boolean;
  volumePercent: number;
  loop?: boolean;
  onVideoEnded?: () => void;
  onMediaReady: () => void;
}> = ({
  gifUrl,
  fallbackSrc,
  isVideo: isVideoProp,
  alt,
  className,
  enableSound,
  volumePercent,
  loop = true,
  onVideoEnded,
  onMediaReady,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isVideo = isVideoProp ?? isVideoMedia(gifUrl);

  useEffect(() => {
    if (!gifUrl) {
      onMediaReady();
      return;
    }
    if (!isVideo && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      onMediaReady();
    }
  }, [gifUrl, isVideo, onMediaReady]);

  if (!gifUrl) return null;

  return (
    <div className="relative">
      {isVideo ? (
        <RewardVideo
          src={gifUrl}
          fallbackSrc={fallbackSrc}
          enableSound={enableSound}
          volumePercent={volumePercent}
          loop={loop}
          onVideoEnded={onVideoEnded}
          onReady={onMediaReady}
          className={className}
        />
      ) : (
        <img
          ref={imgRef}
          src={gifUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          decoding="async"
          loading="eager"
          onLoad={onMediaReady}
          onError={onMediaReady}
          className={className}
        />
      )}
    </div>
  );
};

type NormalRewardPresetId =
  | 'titan-surge'
  | 'war-glitch'
  | 'monolith-flip'
  | 'blitz-strike'
  | 'anvil-stamp'
  | 'valhalla-mist';

const PRESET_IDS: NormalRewardPresetId[] = [
  'titan-surge',
  'war-glitch',
  'monolith-flip',
  'blitz-strike',
  'anvil-stamp',
  'valhalla-mist',
];

let presetBag: NormalRewardPresetId[] = [];
let lastPresetId: NormalRewardPresetId | null = null;

function popNextRewardPreset(): NormalRewardPresetId {
  if (presetBag.length === 0) {
    const nextBag = [...PRESET_IDS];
    for (let i = nextBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nextBag[i], nextBag[j]] = [nextBag[j], nextBag[i]];
    }
    // Since we pop() from the end, swap last element with index 0 if it matches previous preset
    if (nextBag.length > 1 && nextBag[nextBag.length - 1] === lastPresetId) {
      [nextBag[0], nextBag[nextBag.length - 1]] = [nextBag[nextBag.length - 1], nextBag[0]];
    }
    presetBag = nextBag;
  }
  const picked = presetBag.pop()!;
  lastPresetId = picked;
  return picked;
}

type ParticleVariant =
  | 'embers'
  | 'hud-bars'
  | 'diamonds'
  | 'slashes'
  | 'radial-burst'
  | 'cinders';

interface PresetTheme {
  textEntryClass: string;
  textIdleClass: string;
  gifEntryClass: string;
  gifIdleClass: string;
  titleGradient: string;
  titleGlow: string;
  gifFrameClass: string;
  xpCardClass: string;
  xpBadgeColor: string;
  countdownClass: string;
  spotlightStyle: string;
  particleVariant: ParticleVariant;
}

const PRESET_THEMES: Record<NormalRewardPresetId, PresetTheme> = {
  'titan-surge': {
    textEntryClass: 'anim-text-titan-surge',
    textIdleClass: 'anim-idle-levitate',
    gifEntryClass: 'anim-gif-surge-zoom',
    gifIdleClass: 'anim-idle-levitate',
    titleGradient: 'from-amber-300 via-orange-400 to-yellow-100',
    titleGlow: 'drop-shadow-[0_0_22px_rgba(245,158,11,0.55)]',
    gifFrameClass: 'border-amber-400/70 shadow-[0_0_38px_rgba(245,158,11,0.38)]',
    xpCardClass: 'border-amber-400/45 bg-slate-900/85 shadow-[0_0_26px_rgba(245,158,11,0.28)]',
    xpBadgeColor: 'text-amber-300',
    countdownClass: 'from-amber-400 via-orange-500 to-yellow-300',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(245,158,11,0.18), rgba(234,88,12,0.08) 42%, transparent 72%)',
    particleVariant: 'embers',
  },
  'war-glitch': {
    textEntryClass: 'anim-text-war-glitch',
    textIdleClass: 'anim-idle-glitch',
    gifEntryClass: 'anim-gif-war-glitch',
    gifIdleClass: '',
    titleGradient: 'from-slate-100 via-sky-400 to-red-500',
    titleGlow: 'drop-shadow-[0_0_20px_rgba(56,189,248,0.5)]',
    gifFrameClass: 'border-sky-400/70 shadow-[0_0_36px_rgba(56,189,248,0.35),0_0_60px_rgba(239,68,68,0.2)]',
    xpCardClass: 'border-sky-400/45 bg-slate-900/85 shadow-[0_0_24px_rgba(56,189,248,0.25)]',
    xpBadgeColor: 'text-sky-300',
    countdownClass: 'from-sky-400 via-slate-200 to-red-500',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.16), rgba(239,68,68,0.1) 42%, transparent 72%)',
    particleVariant: 'hud-bars',
  },
  'monolith-flip': {
    textEntryClass: 'anim-text-monolith-flip',
    textIdleClass: 'anim-idle-tilt',
    gifEntryClass: 'anim-gif-monolith-turn',
    gifIdleClass: '',
    titleGradient: 'from-slate-100 via-amber-300 to-orange-400',
    titleGlow: 'drop-shadow-[0_0_20px_rgba(251,191,36,0.45)]',
    gifFrameClass: 'border-slate-200/70 shadow-[0_0_38px_rgba(226,232,240,0.28),0_0_64px_rgba(245,158,11,0.25)]',
    xpCardClass: 'border-slate-300/45 bg-slate-900/85 shadow-[0_0_24px_rgba(226,232,240,0.2)]',
    xpBadgeColor: 'text-amber-200',
    countdownClass: 'from-slate-200 via-amber-400 to-orange-500',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(226,232,240,0.15), rgba(245,158,11,0.1) 42%, transparent 72%)',
    particleVariant: 'diamonds',
  },
  'blitz-strike': {
    textEntryClass: 'anim-text-blitz-left',
    textIdleClass: 'anim-idle-sway',
    gifEntryClass: 'anim-gif-blitz-right',
    gifIdleClass: '',
    titleGradient: 'from-red-500 via-amber-400 to-slate-100',
    titleGlow: 'drop-shadow-[0_0_22px_rgba(239,68,68,0.55)]',
    gifFrameClass: 'border-red-500/75 shadow-[0_0_40px_rgba(239,68,68,0.38)]',
    xpCardClass: 'border-red-500/50 bg-slate-900/85 shadow-[0_0_26px_rgba(239,68,68,0.28)]',
    xpBadgeColor: 'text-red-300',
    countdownClass: 'from-red-500 via-amber-400 to-white',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(239,68,68,0.2), rgba(245,158,11,0.08) 42%, transparent 72%)',
    particleVariant: 'slashes',
  },
  'anvil-stamp': {
    textEntryClass: 'anim-text-anvil-stamp',
    textIdleClass: 'anim-idle-pulse-tilt',
    gifEntryClass: 'anim-gif-recoil',
    gifIdleClass: '',
    titleGradient: 'from-yellow-300 via-orange-500 to-red-500',
    titleGlow: 'drop-shadow-[0_0_24px_rgba(249,115,22,0.55)]',
    gifFrameClass: 'border-orange-400/75 shadow-[0_0_42px_rgba(249,115,22,0.38)]',
    xpCardClass: 'border-orange-400/50 bg-slate-900/85 shadow-[0_0_26px_rgba(249,115,22,0.3)]',
    xpBadgeColor: 'text-orange-300',
    countdownClass: 'from-yellow-400 via-orange-500 to-red-600',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(249,115,22,0.22), rgba(220,38,38,0.1) 42%, transparent 72%)',
    particleVariant: 'radial-burst',
  },
  'valhalla-mist': {
    textEntryClass: 'anim-text-valhalla-rise',
    textIdleClass: 'anim-idle-levitate',
    gifEntryClass: 'anim-gif-pendulum',
    gifIdleClass: 'anim-idle-levitate',
    titleGradient: 'from-violet-300 via-slate-100 to-sky-300',
    titleGlow: 'drop-shadow-[0_0_22px_rgba(168,85,247,0.48)]',
    gifFrameClass: 'border-violet-400/65 shadow-[0_0_38px_rgba(168,85,247,0.32),0_0_58px_rgba(56,189,248,0.22)]',
    xpCardClass: 'border-violet-400/45 bg-slate-900/85 shadow-[0_0_24px_rgba(168,85,247,0.25)]',
    xpBadgeColor: 'text-violet-300',
    countdownClass: 'from-violet-400 via-slate-200 to-sky-400',
    spotlightStyle:
      'radial-gradient(circle at 50% 45%, rgba(168,85,247,0.18), rgba(56,189,248,0.1) 44%, transparent 74%)',
    particleVariant: 'cinders',
  },
};

// 16 deterministic ember drift points (negative delays so embers are already moving on frame 0)
const EMBER_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${6 + ((i * 6.1) % 88)}%`,
  top: `${24 + ((i * 13) % 68)}%`,
  x1: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 6)}px`,
  y1: `${-20 - (i % 3) * 10}px`,
  x2: `${(i % 2 === 0 ? -1 : 1) * (16 + (i % 5) * 5)}px`,
  y2: `${-46 - (i % 4) * 10}px`,
  x3: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8)}px`,
  y3: `${-78 - (i % 3) * 14}px`,
  duration: `${2.2 + (i % 5) * 0.35}s`,
  delay: `${-((i % 6) * 0.34)}s`,
  color:
    i % 3 === 0
      ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.95)]'
      : i % 3 === 1
        ? 'bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.9)]'
        : 'bg-yellow-200 shadow-[0_0_10px_rgba(254,240,138,0.9)]',
}));

// 16 tactical HUD glitch bars
const HUD_BAR_PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const reverse = i % 2 === 1;
  return {
    id: i,
    top: `${6 + ((i * 5.8) % 88)}%`,
    width: `${28 + (i % 4) * 18}px`,
    gx0: reverse ? '106vw' : '-14vw',
    gx1: reverse ? '68vw' : '22vw',
    gx2: reverse ? '28vw' : '64vw',
    gx3: reverse ? '-18vw' : '108vw',
    duration: `${1.1 + (i % 5) * 0.12}s`,
    delay: `${-((i % 6) * 0.18)}s`,
    color:
      i % 3 === 0
        ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]'
        : i % 3 === 1
          ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]'
          : 'bg-slate-100 shadow-[0_0_8px_rgba(241,245,249,0.85)]',
  };
});

// 16 diamond steel glints
const DIAMOND_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${7 + ((i * 6) % 86)}%`,
  top: `${8 + ((i * 11.5) % 84)}%`,
  duration: `${1.5 + (i % 5) * 0.28}s`,
  delay: `${-((i % 7) * 0.22)}s`,
  color:
    i % 3 === 0
      ? 'bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.9)]'
      : i % 3 === 1
        ? 'bg-slate-100 shadow-[0_0_12px_rgba(241,245,249,0.9)]'
        : 'bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.85)]',
}));

// 16 diagonal speed slashes (-18deg bottom-left to top-right)
const SLASH_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${-14 + (i % 4) * 8}%`,
  top: `${16 + ((i * 5.2) % 76)}%`,
  width: `${56 + (i % 4) * 24}px`,
  duration: `${1.05 + (i % 4) * 0.14}s`,
  delay: `${-((i % 6) * 0.17)}s`,
  color:
    i % 3 === 0
      ? 'bg-gradient-to-r from-transparent via-red-500 to-amber-300'
      : i % 3 === 1
        ? 'bg-gradient-to-r from-transparent via-amber-400 to-white'
        : 'bg-gradient-to-r from-transparent via-orange-500 to-red-400',
}));

// 16 radial shrapnel sparks from center (50%, 50%) — tight burst stagger (first wave immediate)
const BURST_PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const angleRad = (i / 16) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
  const dist = 210 + (i % 3) * 85;
  return {
    id: i,
    bx: `${Math.round(Math.cos(angleRad) * dist)}px`,
    by: `${Math.round(Math.sin(angleRad) * dist)}px`,
    duration: `${1.25 + (i % 4) * 0.18}s`,
    delay: `${i < 8 ? 0 : -(0.45 + (i % 4) * 0.12)}s`,
    color:
      i % 3 === 0
        ? 'bg-yellow-300 shadow-[0_0_10px_rgba(253,224,71,0.95)]'
        : i % 3 === 1
          ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.95)]'
          : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.95)]',
  };
});

// 16 falling cinders from top with sinusoidal sway
const CINDER_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 6.2) % 90)}%`,
  sway: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 8)}px`,
  duration: `${2.8 + (i % 5) * 0.22}s`,
  delay: `${-((i % 6) * 0.45)}s`,
  color:
    i % 3 === 0
      ? 'bg-violet-300 shadow-[0_0_10px_rgba(196,181,253,0.9)]'
      : i % 3 === 1
        ? 'bg-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.9)]'
        : 'bg-slate-200 shadow-[0_0_10px_rgba(226,232,240,0.85)]',
}));

// 24 ascending sparks for Level-Up / Rank-Up (instant wave + mid-flight negative phase)
const RANKUP_ASCENDING_SPARKS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${3 + ((i * 4.1) % 94)}%`,
  width: `${4 + (i % 3)}px`,
  height: `${12 + (i % 4) * 2}px`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 7)}px`,
  duration: `${1.55 + (i % 6) * 0.18}s`,
  delay: `${-((i % 8) * 0.22)}s`,
  color:
    i % 4 === 0
      ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)]'
      : i % 4 === 1
        ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.95)]'
        : i % 4 === 2
          ? 'bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.9)]'
          : 'bg-slate-100 shadow-[0_0_10px_rgba(248,250,252,0.9)]',
}));

// Exclusive 32 Kamehameha cyan-azure & golden mastery energy sparks for Perfect Clear
const PERFECT_MASTERY_SPARKS = Array.from({ length: 32 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1;
  return {
    id: i,
    left: `${2 + ((i * 3.1) % 96)}%`,
    width: `${3 + (i % 4)}px`,
    height: `${14 + (i % 5) * 4}px`,
    driftA: `${dir * (16 + (i % 4) * 8)}px`,
    driftB: `${-dir * (12 + (i % 5) * 6)}px`,
    driftC: `${dir * (8 + (i % 3) * 7)}px`,
    duration: `${1.25 + (i % 6) * 0.16}s`,
    delay: `${-((i % 9) * 0.18)}s`,
    color:
      i % 4 === 0
        ? 'bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.98)]'
        : i % 4 === 1
          ? 'bg-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.98)]'
          : i % 4 === 2
            ? 'bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.95)]'
            : 'bg-white shadow-[0_0_14px_rgba(255,255,255,0.98)]',
  };
});

// Exclusive 28 Crimson-Lightning & Fury Ember sparks for 2-Consecutive-Mistakes Error Reward
const PENALTY_FURY_SPARKS = Array.from({ length: 28 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1;
  return {
    id: i,
    left: `${3 + ((i * 3.45) % 94)}%`,
    width: `${3 + (i % 3)}px`,
    height: `${14 + (i % 5) * 4}px`,
    rot: `${dir * (8 + (i % 4) * 5)}deg`,
    dx1: `${dir * (18 + (i % 4) * 9)}px`,
    dx2: `${-dir * (14 + (i % 5) * 7)}px`,
    dx3: `${dir * (10 + (i % 3) * 8)}px`,
    duration: `${1.05 + (i % 6) * 0.14}s`,
    delay: `${-((i % 8) * 0.16)}s`,
    color:
      i % 4 === 0
        ? 'bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.98)]'
        : i % 4 === 1
          ? 'bg-orange-400 shadow-[0_0_14px_rgba(251,146,60,0.96)]'
          : i % 4 === 2
            ? 'bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.95)]'
            : 'bg-rose-200 shadow-[0_0_12px_rgba(254,205,211,0.92)]',
  };
});

const parsePenaltyQuote = (raw: string): { speaker: string | null; text: string } => {
  const match = raw.match(/^([^:]+):\s*(«[\s\S]*»)$/);
  if (match) {
    return { speaker: match[1].trim(), text: match[2].trim() };
  }
  return { speaker: null, text: raw.startsWith('«') ? raw : `«${raw}»` };
};

// Exclusive 26 Retro 8-Bit Kame House Sunrise Pixel Sparks for Completion with Mistakes
const TRAINING_PIXEL_SPARKS = Array.from({ length: 26 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1;
  const size = 5 + (i % 3) * 2;
  return {
    id: i,
    left: `${4 + ((i * 3.7) % 92)}%`,
    size: `${size}px`,
    dx: `${dir * (12 + (i % 5) * 6)}px`,
    duration: `${1.8 + (i % 6) * 0.24}s`,
    delay: `${-((i % 7) * 0.28)}s`,
    color:
      i % 4 === 0
        ? 'bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.95)]'
        : i % 4 === 1
          ? 'bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.95)]'
          : i % 4 === 2
            ? 'bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.95)]'
            : 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.95)]',
  };
});

// Exclusive 30 Legendary Emerald & Lime Ki Sparks for Surrender / Repeated Undo
const SURRENDER_EMERALD_SPARKS = Array.from({ length: 30 }, (_, i) => {
  const dir = i % 2 === 0 ? 1 : -1;
  return {
    id: i,
    left: `${2.5 + ((i * 3.25) % 95)}%`,
    width: `${3 + (i % 4)}px`,
    height: `${15 + (i % 5) * 4}px`,
    dx1: `${dir * (16 + (i % 4) * 8)}px`,
    dx2: `${-dir * (14 + (i % 5) * 6)}px`,
    dx3: `${dir * (10 + (i % 3) * 7)}px`,
    duration: `${1.15 + (i % 6) * 0.16}s`,
    delay: `${-((i % 9) * 0.18)}s`,
    color:
      i % 4 === 0
        ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.98)]'
        : i % 4 === 1
          ? 'bg-lime-300 shadow-[0_0_14px_rgba(190,242,100,0.96)]'
          : i % 4 === 2
            ? 'bg-green-500 shadow-[0_0_14px_rgba(34,197,94,0.98)]'
            : 'bg-emerald-100 shadow-[0_0_12px_rgba(209,250,229,0.94)]',
  };
});

// Exclusive 26 Edge-to-Center Black-Hole Orbs + 28 Radial Inward Azure Ki Streaks for Genkidama
const GENKIDAMA_ENERGY_ORBS = Array.from({ length: 26 }, (_, i) => {
  const angleDeg = (i / 26) * 360 + ((i % 3) - 1) * 5;
  const radius = 44 + (i % 4) * 6;
  const size = 6 + (i % 4) * 2;
  const swirl = (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 5);
  return {
    id: i,
    angle: `${angleDeg.toFixed(1)}deg`,
    radius: `${radius}vmax`,
    swirl: `${swirl}deg`,
    size: `${size}px`,
    offset: `${-(size / 2)}px`,
    duration: `${1.8 + (i % 5) * 0.26}s`,
    delay: `${-((i % 9) * 0.24)}s`,
    color:
      i % 4 === 0
        ? 'bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.98)]'
        : i % 4 === 1
          ? 'bg-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.98)]'
          : i % 4 === 2
            ? 'bg-blue-400 shadow-[0_0_16px_rgba(96,165,250,0.96)]'
            : 'bg-white shadow-[0_0_14px_rgba(224,242,254,0.98)]',
  };
});

const GENKIDAMA_KI_SPARKS = Array.from({ length: 28 }, (_, i) => {
  const angleDeg = (i / 28) * 360 + 6.4;
  const radius = 48 + (i % 4) * 5.5;
  const width = 16 + (i % 4) * 4;
  const height = 2.5 + (i % 3) * 0.75;
  const swirl = (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 6);
  return {
    id: i,
    angle: `${angleDeg.toFixed(1)}deg`,
    radius: `${radius}vmax`,
    swirl: `${swirl}deg`,
    width: `${width}px`,
    height: `${height}px`,
    offsetX: `${-(width / 2)}px`,
    offsetY: `${-(height / 2)}px`,
    duration: `${1.45 + (i % 6) * 0.21}s`,
    delay: `${-((i % 10) * 0.2)}s`,
    color:
      i % 4 === 0
        ? 'bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.98)]'
        : i % 4 === 1
          ? 'bg-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.98)]'
          : i % 4 === 2
            ? 'bg-blue-500 shadow-[0_0_14px_rgba(59,130,246,0.95)]'
            : 'bg-sky-100 shadow-[0_0_12px_rgba(224,242,254,0.95)]',
  };
});

const NormalParticlesLayer: React.FC<{ variant: ParticleVariant }> = React.memo(({ variant }) => {
  switch (variant) {
    case 'embers':
      return (
        <>
          {EMBER_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute w-2 h-2 rounded-full anim-p-ember ${p.color}`}
              style={
                {
                  left: p.left,
                  top: p.top,
                  '--x1': p.x1,
                  '--y1': p.y1,
                  '--x2': p.x2,
                  '--y2': p.y2,
                  '--x3': p.x3,
                  '--y3': p.y3,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      );
    case 'hud-bars':
      return (
        <>
          {HUD_BAR_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute left-0 h-[3px] rounded-full anim-p-glitch ${p.color}`}
              style={
                {
                  top: p.top,
                  width: p.width,
                  '--gx0': p.gx0,
                  '--gx1': p.gx1,
                  '--gx2': p.gx2,
                  '--gx3': p.gx3,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      );
    case 'diamonds':
      return (
        <>
          {DIAMOND_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute w-2.5 h-2.5 rounded-[2px] anim-p-diamond ${p.color}`}
              style={{
                left: p.left,
                top: p.top,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            />
          ))}
        </>
      );
    case 'slashes':
      return (
        <>
          {SLASH_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute h-[3px] rounded-full anim-p-slash ${p.color}`}
              style={{
                left: p.left,
                top: p.top,
                width: p.width,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            />
          ))}
        </>
      );
    case 'radial-burst':
      return (
        <>
          {BURST_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm anim-p-burst ${p.color}`}
              style={
                {
                  '--bx': p.bx,
                  '--by': p.by,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      );
    case 'cinders':
    default:
      return (
        <>
          {CINDER_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`block absolute -top-5 w-2 h-2.5 rounded-sm anim-p-cinder ${p.color}`}
              style={
                {
                  left: p.left,
                  '--sway': p.sway,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      );
  }
});

NormalParticlesLayer.displayName = 'NormalParticlesLayer';

const RewardOverlay: React.FC<RewardOverlayProps> = React.memo(
  ({
    gifUrl,
    mediaSrc,
    quote,
    xp,
    totalXp,
    rankIndex,
    isPerfectMastery = false,
    isTrainingCompletion = false,
    isErrorPenalty = false,
    isSurrenderPenalty = false,
    surrenderReason = 'new-game',
    isGenkidama = false,
    isMediaReady: externalMediaReady,
    onMediaReady,
    rewardDurationMs,
    showTimerBar = false,
    enableSound = true,
    volumePercent = 60,
    onClose,
  }) => {
    const resolvedMediaSrc = mediaSrc || gifUrl;
    const fallbackMediaSrc = gifUrl !== resolvedMediaSrc ? gifUrl : undefined;
    const isCurrentVideo = isVideoMedia(gifUrl);
    const [internalMediaReady, setInternalMediaReady] = useState(!gifUrl);
    const isMediaReady = externalMediaReady ?? internalMediaReady;
    const handleMediaReady = useCallback(() => {
      setInternalMediaReady(true);
      onMediaReady?.();
    }, [onMediaReady]);

    useEffect(() => {
      setInternalMediaReady(!gifUrl && !isCurrentVideo);
    }, [gifUrl, isCurrentVideo]);

    const isRankUp = rankIndex !== undefined;
    const rankDef = isRankUp ? RANKS[rankIndex] : null;
    const isGenkidamaTheme = Boolean(
      isRankUp && rankDef && (isGenkidama || GENKIDAMA_RANK_UP_GIFS.includes(gifUrl))
    );
    const [crestImgFailed, setCrestImgFailed] = useState(false);
    const [activePreset] = useState<NormalRewardPresetId>(() =>
      isRankUp ||
      isPerfectMastery ||
      isTrainingCompletion ||
      isErrorPenalty ||
      isSurrenderPenalty
        ? 'titan-surge'
        : popNextRewardPreset()
    );

    useEffect(() => {
      setCrestImgFailed(false);
    }, [rankDef?.img]);

    const animInstanceKey = `${
      isSurrenderPenalty
        ? 'surrender-penalty'
        : isErrorPenalty
          ? 'error-penalty'
          : isPerfectMastery
            ? 'perfect-mastery'
            : isTrainingCompletion
              ? 'training-completion'
              : isGenkidamaTheme
                ? `genkidama-rank-${rankIndex}`
                : isRankUp
                  ? `rank-${rankIndex}`
                  : activePreset
    }-${gifUrl}-${xp}`;

    if (isSurrenderPenalty) {
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#020804]/95 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Surrender or repeated undo penalty notification"
        >
          {/* Exclusive Legendary Emerald Pillar & Toxic Shockwave Rings */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 52%, rgba(34,197,94,0.34), rgba(16,185,129,0.2) 40%, rgba(20,83,45,0.18) 64%, transparent 82%)',
              }}
            />
            <div
              className="absolute inset-y-0 w-44 sm:w-72 blur-2xl anim-surrender-beam"
              style={{
                background:
                  'linear-gradient(180deg, rgba(163,230,53,0.18) 0%, rgba(34,197,94,0.42) 50%, rgba(16,185,129,0.2) 100%)',
              }}
            />
            <div
              className={`w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-emerald-400/65 ${
                isMediaReady ? 'anim-surrender-ring-a' : 'opacity-0'
              }`}
            />
            <div
              className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-lime-300/50 ${
                isMediaReady ? 'anim-surrender-ring-b' : 'opacity-0'
              }`}
            />
          </div>

          {/* Layer 1: Exclusive 30 Legendary Emerald Energy Sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {SURRENDER_EMERALD_SPARKS.map((spark) => (
              <span
                key={spark.id}
                className={`block absolute -bottom-[4vh] rounded-full anim-surrender-spark ${spark.color}`}
                style={
                  {
                    left: spark.left,
                    width: spark.width,
                    height: spark.height,
                    '--sr-dx1': spark.dx1,
                    '--sr-dx2': spark.dx2,
                    '--sr-dx3': spark.dx3,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Judgment Badge & Quote */}
            <div
              key={`surrender-title-${animInstanceKey}`}
              className={`relative z-10 text-center max-w-2xl w-full px-3 mb-3 sm:mb-4 flex flex-col items-center ${
                isMediaReady ? 'anim-surrender-quote' : ''
              }`}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/55 text-emerald-200 text-[11px] font-black uppercase tracking-[0.22em] mb-2 shadow-[0_0_22px_rgba(34,197,94,0.34)]">
                <ShieldAlert size={13} className="text-lime-300" />
                <span>
                  {surrenderReason === 'undo'
                    ? 'CAMINO FÁCIL • ABUSO DE UNDO'
                    : 'CAMINO FÁCIL • PARTIDA ABANDONADA'}
                </span>
              </div>

              <p className="text-sm sm:text-lg font-extrabold italic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-emerald-100 via-lime-200 to-emerald-400 drop-shadow-[0_2px_14px_rgba(34,197,94,0.45)] max-w-xl">
                «{quote}»
              </p>
            </div>

            {/* Layer 3: Broly Legendary Collapse Video Stage */}
            <div
              key={`surrender-video-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-surrender-video-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-emerald-400/85 bg-slate-950 anim-surrender-frame">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Surrender Judgment"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  loop={false}
                  onVideoEnded={onClose}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[88vw] max-h-[44vh] sm:max-h-[48vh] w-auto h-auto object-contain"
                />
              </div>
            </div>

            {/* Layer 4: Status Pill + Continue */}
            <div
              key={`surrender-xp-${animInstanceKey}`}
              className="relative z-10 mt-3.5 sm:mt-5 flex flex-col items-center gap-3"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-xl bg-slate-950/90 border border-emerald-400/45 shadow-[0_0_24px_rgba(34,197,94,0.28)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                <span className="text-emerald-300">GUERRERO DE CLASE BAJA</span>
                {totalXp !== undefined && (
                  <>
                    <span className="text-slate-600">|</span>
                    <span className="text-lime-200">Total: {totalXp.toLocaleString()} XP</span>
                  </>
                )}
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-emerald-400/50 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Back to Board</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isErrorPenalty) {
      const parsedQuote = parsePenaltyQuote(quote);
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0d0204]/95 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Double mistake penalty notification"
        >
          {/* Exclusive Crimson Saiyan Fury Backdrop Aura & Lightning Energy Slashes */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(220,38,38,0.34), rgba(153,27,27,0.2) 42%, rgba(234,88,12,0.08) 64%, transparent 80%)',
              }}
            />
            <div className="absolute -rotate-12 w-[125vw] h-[3px] bg-gradient-to-r from-transparent via-red-400/90 to-transparent blur-[1px] top-[28%] anim-penalty-slash-a" />
            <div className="absolute rotate-6 w-[125vw] h-[2px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent blur-[1px] bottom-[26%] anim-penalty-slash-b" />
          </div>

          {/* Layer 1: Exclusive 28 Crimson Fury Sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {PENALTY_FURY_SPARKS.map((spark) => (
              <span
                key={spark.id}
                className={`block absolute -bottom-[4vh] rounded-full anim-penalty-spark ${spark.color}`}
                style={
                  {
                    left: spark.left,
                    width: spark.width,
                    height: spark.height,
                    '--pen-rot': spark.rot,
                    '--pen-dx1': spark.dx1,
                    '--pen-dx2': spark.dx2,
                    '--pen-dx3': spark.dx3,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          {/* Main Shaking Battle Stage */}
          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady
                ? 'opacity-100 pointer-events-auto anim-penalty-shake'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Warning Badge + Speaker / Rebuke Quote */}
            <div
              key={`penalty-title-${animInstanceKey}`}
              className={`text-center max-w-2xl w-full px-3 mb-3 sm:mb-4 flex flex-col items-center ${
                isMediaReady ? 'anim-penalty-quote' : ''
              }`}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/20 border border-red-400/55 text-red-200 text-[11px] font-black uppercase tracking-[0.22em] mb-2 shadow-[0_0_22px_rgba(239,68,68,0.35)]">
                <AlertTriangle size={13} className="text-amber-300" />
                <span>2 ERRORES SEGUIDOS • DESPERTAR DE IRA</span>
                <Zap size={13} className="text-red-400" />
              </div>

              {parsedQuote.speaker && (
                <span className="inline-block px-2.5 py-0.5 mb-1.5 rounded-md bg-amber-500/20 border border-amber-400/45 text-amber-300 text-[11px] font-black uppercase tracking-widest">
                  {parsedQuote.speaker}
                </span>
              )}

              <p className="text-sm sm:text-lg font-extrabold italic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-amber-200 to-red-300 drop-shadow-[0_2px_14px_rgba(239,68,68,0.45)] max-w-xl">
                {parsedQuote.text}
              </p>
            </div>

            {/* Layer 3: Saiyan Wrath Video Stage */}
            <div
              key={`penalty-video-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-penalty-video-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-red-500/85 bg-slate-950 anim-penalty-frame">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Double Mistake Penalty"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  loop={false}
                  onVideoEnded={onClose}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[88vw] max-h-[44vh] sm:max-h-[48vh] w-auto h-auto object-contain"
                />
              </div>
            </div>

            {/* Layer 4: Penalty Summary + Continue */}
            <div
              key={`penalty-xp-${animInstanceKey}`}
              className="relative z-10 mt-3.5 sm:mt-5 flex flex-col items-center gap-3"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-xl bg-slate-950/90 border border-red-500/45 shadow-[0_0_24px_rgba(239,68,68,0.28)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                <span className="text-red-400">
                  {xp < 0 ? `${xp} XP • STREAK LOST` : 'STREAK LOST'}
                </span>
                {totalXp !== undefined && (
                  <>
                    <span className="text-slate-600">|</span>
                    <span className="text-amber-200">Total: {totalXp.toLocaleString()} XP</span>
                  </>
                )}
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-red-400/50 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Back to Board</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isTrainingCompletion) {
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#041322]/95 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Kame House training completion reward"
        >
          {/* Exclusive Kame House Rising Sun & Ocean Rays Backdrop */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 56%, rgba(251,146,60,0.34), rgba(250,204,21,0.16) 36%, rgba(14,165,233,0.18) 62%, transparent 82%)',
              }}
            />
            <div
              className="w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full blur-2xl anim-training-sun"
              style={{
                background:
                  'radial-gradient(circle, rgba(253,224,71,0.36) 0%, rgba(249,115,22,0.24) 45%, transparent 72%)',
              }}
            />
            <div
              className="absolute w-[140vmax] h-[140vmax] opacity-[0.14] anim-training-rays"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.45) 0deg 10deg, transparent 10deg 25deg)',
              }}
            />
          </div>

          {/* Layer 1: Exclusive 26 Retro 8-Bit Pixel Sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {TRAINING_PIXEL_SPARKS.map((spark) => (
              <span
                key={spark.id}
                className={`block absolute -bottom-[4vh] rounded-[2px] anim-training-spark ${spark.color}`}
                style={
                  {
                    left: spark.left,
                    width: spark.size,
                    height: spark.size,
                    '--tr-dx': spark.dx,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Turtle School Header & Motto */}
            <div
              key={`training-title-${animInstanceKey}`}
              className={`relative z-10 text-center max-w-2xl w-full px-3 mb-3 sm:mb-4 flex flex-col items-center ${
                isMediaReady ? 'anim-training-title' : ''
              }`}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/20 border border-amber-300/55 text-amber-200 text-[11px] font-black uppercase tracking-[0.22em] mb-2 shadow-[0_0_20px_rgba(251,146,60,0.3)]">
                <Sun size={13} className="text-amber-300" />
                <span>KAME HOUSE • ENTRENAMIENTO COMPLETADO</span>
                {rankDef && (
                  <>
                    <span className="text-orange-300/60">•</span>
                    <span className="text-cyan-300">{rankDef.name}</span>
                  </>
                )}
              </div>

              <p className="text-sm sm:text-lg font-extrabold italic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-yellow-200 to-cyan-200 drop-shadow-[0_2px_12px_rgba(251,146,60,0.4)] max-w-xl">
                «{quote}»
              </p>
            </div>

            {/* Layer 3: Retro Beach Training Video Stage */}
            <div
              key={`training-video-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-training-video-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-amber-300/85 bg-slate-950 anim-training-frame">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Kame House Training Complete"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  loop={false}
                  onVideoEnded={onClose}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[88vw] max-h-[44vh] sm:max-h-[48vh] w-auto h-auto object-contain"
                />
              </div>
            </div>

            {/* Layer 4: XP Summary + Skip to Stats */}
            <div
              key={`training-xp-${animInstanceKey}`}
              className="relative z-10 mt-3.5 sm:mt-5 flex flex-col items-center gap-3"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-xl bg-slate-950/90 border border-amber-300/50 shadow-[0_0_24px_rgba(251,146,60,0.28)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                <span className="text-amber-300">
                  {xp > 0 ? `+${xp} XP` : 'BOARD COMPLETE'}
                </span>
                {totalXp !== undefined && (
                  <>
                    <span className="text-slate-600">|</span>
                    <span className="text-cyan-200">Total: {totalXp.toLocaleString()} XP</span>
                  </>
                )}
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-amber-300/50 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Skip to Stats</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isPerfectMastery) {
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/95 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Perfect completion master reward"
        >
          {/* Exclusive Kamehameha Cyan-Azure & Mastery Gold Radial Aura + Shockwave Rings */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.28), rgba(37,99,235,0.16) 42%, rgba(250,204,21,0.08) 60%, transparent 78%)',
              }}
            />
            <div
              className={`w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-cyan-300/65 ${
                isMediaReady ? 'anim-perfect-ring' : 'opacity-0'
              }`}
            />
            <div
              className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-amber-300/50 ${
                isMediaReady ? 'anim-perfect-ring-delayed' : 'opacity-0'
              }`}
            />
          </div>

          {/* Layer 1: Exclusive 32 Ascending Energy Sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {PERFECT_MASTERY_SPARKS.map((spark) => (
              <span
                key={spark.id}
                className={`block absolute -bottom-[4vh] rounded-full anim-perfect-spark ${spark.color}`}
                style={
                  {
                    left: spark.left,
                    width: spark.width,
                    height: spark.height,
                    '--p-drift-a': spark.driftA,
                    '--p-drift-b': spark.driftB,
                    '--p-drift-c': spark.driftC,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Master Header + Exclusive Quote */}
            <div
              key={`perfect-title-${animInstanceKey}`}
              className={`relative z-10 text-center max-w-2xl w-full px-3 mb-3 sm:mb-4 flex flex-col items-center ${
                isMediaReady ? 'anim-perfect-quote' : ''
              }`}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-300/45 text-cyan-200 text-[11px] font-black uppercase tracking-[0.24em] mb-2 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
                <Sparkles size={13} className="text-amber-300" />
                <span>PERFECT BOARD • ZERO MISTAKES</span>
                {rankDef && (
                  <>
                    <span className="text-cyan-400/60">•</span>
                    <span className="text-amber-300">{rankDef.name}</span>
                  </>
                )}
              </div>

              <p className="text-sm sm:text-lg font-bold italic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-cyan-100 via-white to-amber-200 drop-shadow-[0_2px_12px_rgba(56,189,248,0.35)] max-w-xl">
                «{quote}»
              </p>
            </div>

            {/* Layer 3: Master Roshi Exclusive Video Stage */}
            <div
              key={`perfect-video-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-rank-gif-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-cyan-300/80 bg-slate-950 anim-perfect-aura">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Perfect Mastery Reward"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  loop={false}
                  onVideoEnded={onClose}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[88vw] max-h-[44vh] sm:max-h-[48vh] w-auto h-auto object-contain"
                />
              </div>
            </div>

            {/* Layer 4: XP Summary + Continue / Skip to Stats */}
            <div
              key={`perfect-xp-${animInstanceKey}`}
              className="relative z-10 mt-3.5 sm:mt-5 flex flex-col items-center gap-3"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-xl bg-slate-900/90 border border-cyan-300/45 shadow-[0_0_24px_rgba(56,189,248,0.28)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                <span className="text-cyan-300">
                  {xp > 0 ? `+${xp} XP` : 'PERFECT CLEAR'}
                </span>
                {totalXp !== undefined && (
                  <>
                    <span className="text-slate-500">|</span>
                    <span className="text-amber-200">Total: {totalXp.toLocaleString()} XP</span>
                  </>
                )}
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-cyan-300/45 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Skip to Stats</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isGenkidamaTheme && rankDef) {
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#020817]/95 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Genkidama rank up reward notification"
        >
          {/* Exclusive Genkidama Celestial Azure Sphere, Beam & Shockwave Rings */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 46%, rgba(186,230,253,0.34) 0%, rgba(56,189,248,0.28) 26%, rgba(37,99,235,0.22) 48%, rgba(30,58,138,0.16) 68%, transparent 86%)',
              }}
            />
            <div
              className="absolute w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full blur-2xl anim-genkidama-core"
              style={{
                background:
                  'radial-gradient(circle, rgba(224,242,254,0.42) 0%, rgba(56,189,248,0.34) 38%, rgba(37,99,235,0.14) 68%, transparent 78%)',
              }}
            />
            <div
              className="absolute inset-y-0 w-44 sm:w-72 blur-2xl anim-genkidama-beam"
              style={{
                background:
                  'linear-gradient(180deg, rgba(125,211,252,0.14) 0%, rgba(56,189,248,0.34) 50%, rgba(37,99,235,0.18) 100%)',
              }}
            />
            <div
              className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-cyan-300/75 shadow-[0_0_24px_rgba(56,189,248,0.45)] ${
                isMediaReady ? 'anim-genkidama-ring-a' : 'opacity-0'
              }`}
            />
          </div>

          {/* Layer 1A: 26 Black-Hole Converging Spirit-Energy Orbs */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {GENKIDAMA_ENERGY_ORBS.map((orb) => (
              <span
                key={`gk-orb-${orb.id}`}
                className={`block absolute left-1/2 top-[48%] rounded-full anim-genkidama-orb ${orb.color}`}
                style={
                  {
                    width: orb.size,
                    height: orb.size,
                    marginLeft: orb.offset,
                    marginTop: orb.offset,
                    '--gk-angle': orb.angle,
                    '--gk-radius': orb.radius,
                    '--gk-swirl': orb.swirl,
                    animationDuration: orb.duration,
                    animationDelay: orb.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Layer 1B: 28 Edge-to-Center Black-Hole Absorbed Azure Ki Streaks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {GENKIDAMA_KI_SPARKS.map((spark) => (
              <span
                key={`gk-spark-${spark.id}`}
                className={`block absolute left-1/2 top-[48%] rounded-full anim-genkidama-spark ${spark.color}`}
                style={
                  {
                    width: spark.width,
                    height: spark.height,
                    marginLeft: spark.offsetX,
                    marginTop: spark.offsetY,
                    '--gk-angle': spark.angle,
                    '--gk-radius': spark.radius,
                    '--gk-swirl': spark.swirl,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Spirit-Bomb Rank Crest + Azure Ascension Title */}
            <div
              key={`genkidama-title-${animInstanceKey}`}
              className={`relative z-10 text-center max-w-3xl w-full px-2 mb-4 sm:mb-6 flex flex-col items-center ${
                isMediaReady ? 'anim-rank-text-entry' : ''
              }`}
            >
              <div className="anim-genkidama-text-idle flex flex-col items-center">
                <div className="relative mb-2.5 flex items-center justify-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-slate-950 p-0.5 border-2 border-cyan-300 shadow-[0_0_32px_rgba(56,189,248,0.68)] flex items-center justify-center">
                    {!crestImgFailed ? (
                      <img
                        src={rankDef.img}
                        alt={rankDef.name}
                        referrerPolicy="no-referrer"
                        onError={() => setCrestImgFailed(true)}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <Crown size={26} className="text-cyan-300" />
                    )}
                  </div>
                  <div
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-cyan-400 text-slate-950 border-2 border-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.8)] flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Crown size={14} strokeWidth={2.6} />
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black uppercase tracking-[0.28em] text-cyan-300 mb-1">
                  <Sparkles size={13} className="text-sky-200" />
                  <span>GENKIDAMA • RANK ASCENSION</span>
                  <Sparkles size={13} className="text-sky-200" />
                </span>
                <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-300 to-blue-500 leading-none">
                  {rankDef.name}
                </h2>
              </div>
            </div>

            {/* Layer 3: Genkidama GIF Stage */}
            <div
              key={`genkidama-gif-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-rank-gif-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-cyan-300/85 bg-slate-950 anim-genkidama-frame">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Genkidama Rank Up Reward"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[85vw] max-h-[48vh] w-auto h-auto object-contain"
                />
                {showTimerBar && (
                  <div className="w-full h-1.5 bg-slate-900 overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-600 ${
                        isMediaReady ? 'animate-reward-countdown' : 'opacity-60'
                      }`}
                      style={isMediaReady ? { animationDuration: `${rewardDurationMs}ms` } : undefined}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Layer 4: XP Summary Card + Skip */}
            <div
              key={`genkidama-xp-${animInstanceKey}`}
              className="relative z-10 mt-4 sm:mt-6 flex flex-col items-center gap-3.5"
            >
              <div className={isMediaReady ? 'anim-rank-text-entry' : ''}>
                <div className="anim-genkidama-text-idle inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-slate-950/90 border border-cyan-400/60 shadow-[0_0_26px_rgba(56,189,248,0.35)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                  <span className="text-cyan-300">
                    {xp > 0 ? `+${xp} XP` : 'BOARD COMPLETE'}
                  </span>
                  {totalXp !== undefined && (
                    <>
                      <span className="text-slate-600">|</span>
                      <span className="text-sky-100">
                        Total: {totalXp.toLocaleString()} XP
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-cyan-300/50 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Skip Reward</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isRankUp && rankDef) {
      return (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4 overflow-hidden anim-reward-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Rank up reward notification"
        >
          {/* Golden-Crimson Forge Radial Aura */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(245,158,11,0.24), rgba(185,28,28,0.16) 38%, transparent 72%)',
              }}
            />
            <div
              className={`w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-amber-400/60 ${
                isMediaReady ? 'anim-rank-shockwave' : 'opacity-0'
              }`}
            />
            <div
              className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border-2 border-red-500/45 ${
                isMediaReady ? 'anim-rank-shockwave-delayed' : 'opacity-0'
              }`}
            />
          </div>

          {/* Layer 1: 24 Ascending Energy Sparks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
            {RANKUP_ASCENDING_SPARKS.map((spark) => (
              <span
                key={spark.id}
                className={`block absolute -bottom-[4vh] rounded-full anim-rank-spark ${spark.color}`}
                style={
                  {
                    left: spark.left,
                    width: spark.width,
                    height: spark.height,
                    '--spark-drift': spark.drift,
                    animationDuration: spark.duration,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <PendingMediaSpinner show={!isMediaReady} />

          <div
            className={`relative z-10 w-full flex flex-col items-center justify-center ${
              isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Layer 2: Rank Crest + Impact Title */}
            <div
              key={`rank-title-${animInstanceKey}`}
              className={`relative z-10 text-center max-w-3xl w-full px-2 mb-4 sm:mb-6 flex flex-col items-center ${
                isMediaReady ? 'anim-rank-text-entry' : ''
              }`}
            >
              <div className="anim-rank-text-idle flex flex-col items-center">
                <div className="relative mb-2.5 flex items-center justify-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-slate-900 p-0.5 border-2 border-amber-400 shadow-[0_0_28px_rgba(245,158,11,0.5)] flex items-center justify-center">
                    {!crestImgFailed ? (
                      <img
                        src={rankDef.img}
                        alt={rankDef.name}
                        referrerPolicy="no-referrer"
                        onError={() => setCrestImgFailed(true)}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <Crown size={26} className="text-amber-400" />
                    )}
                  </div>
                  <div
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-slate-950 border-2 border-slate-950 shadow-md flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Crown size={14} strokeWidth={2.6} />
                  </div>
                </div>

                <span className="text-xs sm:text-sm font-black uppercase tracking-[0.28em] text-amber-300 mb-1">
                  RANK ASCENSION
                </span>
                <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-red-400 leading-none">
                  {rankDef.name}
                </h2>
              </div>
            </div>

            {/* Layer 3: Heroic 3D GIF Stage */}
            <div
              key={`rank-gif-${animInstanceKey}`}
              className={`relative z-10 ${isMediaReady ? 'anim-rank-gif-entry' : ''}`}
            >
              <div className="rounded-xl overflow-hidden border-2 border-amber-400/80 bg-slate-950 anim-rank-gif-pulse">
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Rank Up Reward"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[85vw] max-h-[48vh] w-auto h-auto object-contain"
                />
                {showTimerBar && (
                  <div className="w-full h-1.5 bg-slate-800 overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full bg-gradient-to-r from-amber-400 via-red-500 to-amber-300 ${
                        isMediaReady ? 'animate-reward-countdown' : 'opacity-60'
                      }`}
                      style={isMediaReady ? { animationDuration: `${rewardDurationMs}ms` } : undefined}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Layer 4: XP Summary Card + Skip */}
            <div
              key={`rank-xp-${animInstanceKey}`}
              className="relative z-10 mt-4 sm:mt-6 flex flex-col items-center gap-3.5"
            >
              <div className={isMediaReady ? 'anim-rank-text-entry' : ''}>
                <div className="anim-rank-text-idle inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-slate-900/90 border border-amber-400/55 shadow-[0_0_24px_rgba(245,158,11,0.3)] text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums">
                  <span className="text-amber-300">
                    {xp > 0 ? `+${xp} XP` : 'BOARD COMPLETE'}
                  </span>
                  {totalXp !== undefined && (
                    <>
                      <span className="text-slate-500">|</span>
                      <span className="text-slate-200">
                        Total: {totalXp.toLocaleString()} XP
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-amber-400/40 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                  isMediaReady ? 'anim-rank-btn' : ''
                }`}
              >
                <span>Skip Reward</span>
                <FastForward size={15} />
              </button>
            </div>
          </div>
        </div>
      );
    }

    const theme = PRESET_THEMES[activePreset];

    return (
      <div
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/90 p-4 overflow-hidden anim-reward-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Reward notification"
      >
        {/* Preset Atmospheric Spotlight */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: theme.spotlightStyle }}
          aria-hidden="true"
        />

        {/* Layer 1: 16 Synchronized Theme Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]" aria-hidden="true">
          <NormalParticlesLayer variant={theme.particleVariant} />
        </div>

        <PendingMediaSpinner show={!isMediaReady} />

        <div
          className={`relative z-10 w-full flex flex-col items-center justify-center ${
            isMediaReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Layer 2: Upper Motivational Title (Entry + Continuous Preset Loop) */}
          <div
            key={`normal-title-${animInstanceKey}`}
            className={`relative z-10 text-center max-w-3xl w-full px-3 mb-4 sm:mb-6 ${
              isMediaReady ? theme.textEntryClass : ''
            }`}
          >
            <div className={theme.textIdleClass}>
              <h2
                className={`text-3xl sm:text-5xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradient} ${theme.titleGlow} leading-tight`}
              >
                {quote}
              </h2>
            </div>
          </div>

          {/* Layer 3: Central GIF Stage */}
          <div
            key={`normal-gif-${animInstanceKey}`}
            className={`relative z-10 ${isMediaReady ? theme.gifEntryClass : ''}`}
          >
            <div className={theme.gifIdleClass}>
              <div className={`rounded-xl overflow-hidden border-2 bg-slate-950 ${theme.gifFrameClass}`}>
                <RewardMediaStage
                  gifUrl={resolvedMediaSrc}
                  fallbackSrc={fallbackMediaSrc}
                  isVideo={isCurrentVideo}
                  alt="Reward"
                  enableSound={enableSound}
                  volumePercent={volumePercent}
                  onMediaReady={handleMediaReady}
                  className="block max-w-[85vw] max-h-[50vh] w-auto h-auto object-contain"
                />
                {showTimerBar && (
                  <div className="w-full h-1.5 bg-slate-800 overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full bg-gradient-to-r ${theme.countdownClass} ${
                        isMediaReady ? 'animate-reward-countdown' : 'opacity-60'
                      }`}
                      style={isMediaReady ? { animationDuration: `${rewardDurationMs}ms` } : undefined}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Layer 4: Lower XP Card (Shares Active Preset Text Choreography) + Skip */}
          <div
            key={`normal-xp-${animInstanceKey}`}
            className="relative z-10 mt-4 sm:mt-6 flex flex-col items-center gap-3.5"
          >
            <div className={isMediaReady ? theme.textEntryClass : ''}>
              <div className={theme.textIdleClass}>
                <div
                  className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl border backdrop-blur-sm text-sm sm:text-base font-extrabold tracking-wide text-slate-100 tabular-nums ${theme.xpCardClass}`}
                >
                  <Flame size={17} className={`${theme.xpBadgeColor} shrink-0`} />
                  <span className={theme.xpBadgeColor}>
                    {xp > 0 ? `+${xp} XP` : 'BOARD COMPLETE'}
                  </span>
                  {totalXp !== undefined && (
                    <>
                      <span className="text-slate-500">|</span>
                      <span className="text-slate-200">
                        Total: {totalXp.toLocaleString()} XP
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`pointer-events-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest text-xs sm:text-sm border border-white/20 backdrop-blur-sm transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap ${
                isMediaReady ? 'anim-rank-btn' : ''
              }`}
            >
              <span>Skip Reward</span>
              <FastForward size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }
);

RewardOverlay.displayName = 'RewardOverlay';

export default RewardOverlay;
