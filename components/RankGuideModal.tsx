import React, { useEffect, useState, useCallback } from 'react';
import { Difficulty } from '../types';
import {
  RANKS,
  MAX_RANK_INDEX_BY_DIFFICULTY,
  MAX_MISTAKES_FOR_MAX_RANK,
  RANK_XP_THRESHOLDS,
} from '../data/gameData';
import {
  X,
  Trophy,
  Lock,
  CheckCircle2,
  Coffee,
  Brain,
  Flame,
  Skull,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Compass,
  Zap,
} from 'lucide-react';

interface RankGuideModalProps {
  currentDifficulty: Difficulty;
  currentRankIndex: number;
  currentScore: number;
  onClose: () => void;
  onSelectDifficulty: (difficulty: Difficulty) => void;
}

interface RankShowcaseMeta {
  division: string;
  epithet: string;
  trait: string;
  lore: string;
  auraGradient: string;
  accentBorder: string;
}

const RANK_SHOWCASE_DATA: RankShowcaseMeta[] = [
  {
    division: 'Foundation',
    epithet: 'First Spark',
    trait: 'Steady Discipline',
    lore: 'Every master begins at the threshold. Bronze marks the first commitment to pattern recognition, calm scanning, and clean opening moves.',
    auraGradient: 'from-amber-600/30 via-amber-900/15 to-slate-950',
    accentBorder: 'border-amber-500/35',
  },
  {
    division: 'Foundation',
    epithet: 'Tempered Edge',
    trait: 'Measured Pace',
    lore: 'Confidence forged through early victories. Mistakes begin to fade as candidate elimination turns from guesswork into rhythm.',
    auraGradient: 'from-slate-300/25 via-slate-600/15 to-slate-950',
    accentBorder: 'border-slate-300/35',
  },
  {
    division: 'Foundation',
    epithet: 'Solar Resolve',
    trait: 'Clean Streaks',
    lore: 'Momentum catches fire. Gold warriors spot cross-house intersections faster and chain answers together with minimal hesitation.',
    auraGradient: 'from-yellow-400/25 via-amber-700/15 to-slate-950',
    accentBorder: 'border-yellow-400/35',
  },
  {
    division: 'Vanguard',
    epithet: 'Frost Precision',
    trait: 'Cold Logic',
    lore: 'Crystal-clear deduction under pressure. Platinum players stay composed across dense mid-game clusters and hidden pairs.',
    auraGradient: 'from-cyan-400/25 via-sky-800/15 to-slate-950',
    accentBorder: 'border-cyan-400/35',
  },
  {
    division: 'Vanguard',
    epithet: 'Bloodline Surge',
    trait: 'Relentless Drive',
    lore: 'Intensity awakens. Crimson signifies the leap from casual solver to fierce tactician who refuses to yield to complex boards.',
    auraGradient: 'from-red-500/30 via-rose-900/15 to-slate-950',
    accentBorder: 'border-red-500/35',
  },
  {
    division: 'Awakened',
    epithet: 'Prismatic Awakening',
    trait: 'Explosive Focus',
    lore: 'Latent potential shatters its limits. Iridescent channels raw clarity in the eye of the storm, turning chaotic grids into decisive breakthroughs.',
    auraGradient: 'from-pink-500/30 via-fuchsia-900/15 to-slate-950',
    accentBorder: 'border-pink-400/40',
  },
  {
    division: 'Awakened',
    epithet: 'Thunder Ascendant',
    trait: 'Relentless Aura',
    lore: 'Power beyond ordinary tiers. Champion carries electric command over high-tempo chains and sustains peak accuracy deep into the match.',
    auraGradient: 'from-sky-400/30 via-blue-900/15 to-slate-950',
    accentBorder: 'border-sky-400/40',
  },
  {
    division: 'Apex',
    epithet: 'Azure Sovereign',
    trait: 'Board Control',
    lore: 'Authority carved through mastery. Grand Champion reads entire quadrants at a glance and dictates the pace of every column and box.',
    auraGradient: 'from-blue-500/30 via-indigo-900/15 to-slate-950',
    accentBorder: 'border-blue-400/40',
  },
  {
    division: 'Apex',
    epithet: 'Mythic Echo',
    trait: 'Flawless Proof',
    lore: 'The summit of Easy mode and gateway to true renown. Legend proves you can conquer an entire grid with unwavering consistency.',
    auraGradient: 'from-purple-500/30 via-violet-900/15 to-slate-950',
    accentBorder: 'border-purple-400/40',
  },
  {
    division: 'Transcendent',
    epithet: 'Tactical Mind',
    trait: 'Zero Wasted Moves',
    lore: 'Calm amidst high-stakes deduction. Master solvers see forced chains three steps ahead and turn subtle clues into instant certainty.',
    auraGradient: 'from-indigo-500/30 via-slate-900/20 to-slate-950',
    accentBorder: 'border-indigo-400/40',
  },
  {
    division: 'Transcendent',
    epithet: 'Astral Architect',
    trait: 'Deep Deduction',
    lore: 'Precision elevated to an art form. Grand Master balances speed with surgical accuracy even when the board yields almost nothing for free.',
    auraGradient: 'from-indigo-400/30 via-violet-900/20 to-slate-950',
    accentBorder: 'border-indigo-300/40',
  },
  {
    division: 'Mythic',
    epithet: 'Spartan Overdrive',
    trait: 'Unbreakable Will',
    lore: 'Armored in violet lightning and forged for impossible odds. Super Iridescent stands unshaken through Medium’s peak and into the deepest tiers.',
    auraGradient: 'from-fuchsia-500/30 via-violet-900/20 to-slate-950',
    accentBorder: 'border-fuchsia-400/45',
  },
  {
    division: 'Mythic',
    epithet: 'Singularity Edge',
    trait: 'Void Clarity',
    lore: 'Where noise collapses into pure structure. Purple Void bends every stray possibility inward until only the true solution remains.',
    auraGradient: 'from-violet-500/35 via-purple-950/25 to-slate-950',
    accentBorder: 'border-violet-400/45',
  },
  {
    division: 'Divine',
    epithet: 'Celestial Ki',
    trait: 'Immense Composure',
    lore: 'The crown of Hard difficulty. Reaching God Level demands razor-sharp discipline across punishing boards with almost no margin for error.',
    auraGradient: 'from-sky-300/30 via-cyan-900/20 to-slate-950',
    accentBorder: 'border-sky-300/45',
  },
  {
    division: 'Divine',
    epithet: 'Drums of Dawn',
    trait: 'Unbound Flow',
    lore: 'Pure joy in motion. Warrior of Liberation dances effortlessly through Legendary chaos, turning daunting puzzles into effortless expression.',
    auraGradient: 'from-orange-500/30 via-amber-900/20 to-slate-950',
    accentBorder: 'border-orange-400/45',
  },
  {
    division: 'Absolute',
    epithet: 'Autonomous Mastery',
    trait: 'Transcendent Instinct',
    lore: 'The pinnacle of all sixteen ranks. Ultra Instinct belongs solely to masters who conquer Legendary or Insane boards without a single hint.',
    auraGradient: 'from-slate-200/30 via-sky-900/20 to-slate-950',
    accentBorder: 'border-slate-200/50',
  },
];

const DIFFICULTIES = Object.values(Difficulty);

const DIFFICULTY_META: Record<
  Difficulty,
  {
    icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
    tagline: string;
    tabActive: string;
    tabInactive: string;
    badgeBg: string;
    accentText: string;
    cardRing: string;
    spotlightBg: string;
    ctaBtn: string;
  }
> = {
  [Difficulty.EASY]: {
    icon: Coffee,
    tagline: 'Relax & Chill',
    tabActive: 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/20',
    tabInactive: 'bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:bg-teal-50/60',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
    accentText: 'text-teal-700',
    cardRing: 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25',
    spotlightBg: 'from-teal-900 via-emerald-900 to-slate-900 border-teal-500/40',
    ctaBtn: 'bg-teal-500 hover:bg-teal-400 text-slate-950',
  },
  [Difficulty.MEDIUM]: {
    icon: Brain,
    tagline: 'Brain Workout',
    tabActive: 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20',
    tabInactive: 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50/60',
    badgeBg: 'bg-blue-100 text-blue-800 border-blue-200',
    accentText: 'text-blue-700',
    cardRing: 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/25',
    spotlightBg: 'from-blue-950 via-indigo-900 to-slate-900 border-blue-500/40',
    ctaBtn: 'bg-blue-500 hover:bg-blue-400 text-white',
  },
  [Difficulty.HARD]: {
    icon: Flame,
    tagline: 'Challenge',
    tabActive: 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20',
    tabInactive: 'bg-white text-slate-600 border-slate-200 hover:border-orange-300 hover:bg-orange-50/60',
    badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
    accentText: 'text-orange-700',
    cardRing: 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/25',
    spotlightBg: 'from-orange-950 via-amber-900 to-slate-900 border-orange-500/40',
    ctaBtn: 'bg-orange-500 hover:bg-orange-400 text-slate-950',
  },
  [Difficulty.LEGENDARY]: {
    icon: Trophy,
    tagline: 'Master Class',
    tabActive: 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20',
    tabInactive: 'bg-white text-slate-600 border-slate-200 hover:border-purple-300 hover:bg-purple-50/60',
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-200',
    accentText: 'text-purple-700',
    cardRing: 'border-purple-500 bg-purple-50/70 ring-2 ring-purple-500/25',
    spotlightBg: 'from-purple-950 via-violet-900 to-slate-900 border-purple-500/40',
    ctaBtn: 'bg-purple-500 hover:bg-purple-400 text-white',
  },
  [Difficulty.INSANE]: {
    icon: Skull,
    tagline: 'Good Luck',
    tabActive: 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20',
    tabInactive: 'bg-white text-slate-600 border-slate-200 hover:border-rose-300 hover:bg-rose-50/60',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
    accentText: 'text-rose-700',
    cardRing: 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/25',
    spotlightBg: 'from-rose-950 via-red-900 to-slate-900 border-rose-500/40',
    ctaBtn: 'bg-rose-500 hover:bg-rose-400 text-white',
  },
};

const getMinDifficultyForRank = (rankIndex: number): Difficulty => {
  for (const diff of DIFFICULTIES) {
    if (rankIndex <= MAX_RANK_INDEX_BY_DIFFICULTY[diff]) {
      return diff;
    }
  }
  return Difficulty.INSANE;
};

const RankGuideModal: React.FC<RankGuideModalProps> = ({
  currentDifficulty,
  currentRankIndex,
  currentScore,
  onClose,
  onSelectDifficulty,
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(currentDifficulty);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [inspectedRankIndex, setInspectedRankIndex] = useState<number | null>(null);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 42 });

  const openRankCard = useCallback((idx: number) => {
    setInspectedRankIndex(idx);
    setIsImageZoomed(false);
    setZoomOrigin({ x: 50, y: 42 });
  }, []);

  const stepInspectedRank = useCallback((delta: number) => {
    setInspectedRankIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + RANKS.length) % RANKS.length;
    });
    setIsImageZoomed(false);
    setZoomOrigin({ x: 50, y: 42 });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (isImageZoomed) {
          setIsImageZoomed(false);
          return;
        }
        if (inspectedRankIndex !== null) {
          setInspectedRankIndex(null);
          return;
        }
        onClose();
        return;
      }

      if (inspectedRankIndex !== null) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepInspectedRank(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepInspectedRank(-1);
        } else if (e.key === 'z' || e.key === 'Z') {
          setIsImageZoomed((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedRankIndex, isImageZoomed, onClose, stepInspectedRank]);

  const meta = DIFFICULTY_META[selectedDifficulty];
  const SelectedIcon = meta.icon;
  const maxRankIndex = MAX_RANK_INDEX_BY_DIFFICULTY[selectedDifficulty];
  const maxRank = RANKS[maxRankIndex];
  const maxAllowedMistakes = MAX_MISTAKES_FOR_MAX_RANK[selectedDifficulty];
  const thresholds = RANK_XP_THRESHOLDS[selectedDifficulty];

  const unlockedRanks = RANKS.slice(0, maxRankIndex + 1);
  const lockedRanks = RANKS.slice(maxRankIndex + 1);
  const isViewingCurrentDifficulty = selectedDifficulty === currentDifficulty;
  const isHigherThanCurrent =
    DIFFICULTIES.indexOf(selectedDifficulty) > DIFFICULTIES.indexOf(currentDifficulty);

  const handleImgError = (idx: number) => {
    setFailedImages((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  };

  const handleArtworkPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isImageZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const inspectedRank = inspectedRankIndex !== null ? RANKS[inspectedRankIndex] : null;
  const inspectedLore =
    inspectedRankIndex !== null
      ? RANK_SHOWCASE_DATA[inspectedRankIndex] ?? RANK_SHOWCASE_DATA[0]
      : null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[90] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-guide-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-sm shrink-0">
              <Trophy size={20} />
            </div>
            <div>
              <h2
                id="rank-guide-title"
                className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-slate-900 leading-tight"
              >
                Rank Ladder by Difficulty
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Select any rank card to open its full presentation &amp; zoom artwork
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rank guide"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Difficulty Selector Tabs */}
        <div className="px-4 py-3 bg-slate-100/80 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 shrink-0">
          {DIFFICULTIES.map((diff) => {
            const diffMeta = DIFFICULTY_META[diff];
            const DiffIcon = diffMeta.icon;
            const diffMaxIdx = MAX_RANK_INDEX_BY_DIFFICULTY[diff];
            const diffMaxRank = RANKS[diffMaxIdx];
            const isSelected = diff === selectedDifficulty;
            const isCurrent = diff === currentDifficulty;

            return (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`relative flex flex-col items-start p-2.5 rounded-xl border text-left transition-all duration-150 ${
                  isSelected ? diffMeta.tabActive : diffMeta.tabInactive
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-1.5">
                    <DiffIcon size={14} strokeWidth={2.5} />
                    <span className="text-xs font-black uppercase tracking-wide">{diff}</span>
                  </div>
                  {isCurrent && (
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/25 text-white'
                          : 'bg-slate-200/90 text-slate-700'
                      }`}
                    >
                      Now
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] font-bold leading-tight truncate w-full ${
                    isSelected ? 'text-white/95' : 'text-slate-700'
                  }`}
                >
                  {diffMaxIdx + 1}/16 • {diffMaxRank.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-slate-50/40">
          {/* Selected Difficulty Peak Spotlight */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => openRankCard(maxRankIndex)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openRankCard(maxRankIndex);
              }
            }}
            className={`group rounded-2xl p-4 sm:p-5 bg-gradient-to-br ${meta.spotlightBg} border text-white shadow-lg flex flex-col sm:flex-row items-center gap-4 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-white/50`}
          >
            <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-xl overflow-hidden border border-white/25 bg-slate-950/60 shadow-xl shrink-0 flex items-center justify-center relative">
              {!failedImages[maxRankIndex] ? (
                <img
                  src={maxRank.img}
                  alt={maxRank.name}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => handleImgError(maxRankIndex)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <Trophy size={32} className={maxRank.color} />
              )}
              <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white bg-slate-950/75 px-2 py-1 rounded-md">
                  <ZoomIn size={12} />
                  Zoom
                </span>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-white/15 text-white/90">
                  <SelectedIcon size={12} />
                  {selectedDifficulty} Peak Rank
                </span>
                <span className="text-[11px] font-mono font-bold text-white/75 tabular-nums">
                  Rank {maxRankIndex + 1} of {RANKS.length}
                </span>
              </div>

              <h3 className={`font-display text-2xl sm:text-3xl font-black uppercase tracking-wide ${maxRank.color}`}>
                {maxRank.name}
              </h3>

              <p className="text-xs sm:text-sm text-slate-200/90 mt-1 flex items-center justify-center sm:justify-start gap-1.5">
                <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
                <span>
                  Final Rank Rule: Solve the full board with{' '}
                  <strong className="text-white">0 hints</strong> &amp;{' '}
                  <strong className="text-white">
                    {maxAllowedMistakes === 0
                      ? '0 mistakes (perfect)'
                      : `≤ ${maxAllowedMistakes} ${maxAllowedMistakes === 1 ? 'mistake' : 'mistakes'}`}
                  </strong>
                  .
                </span>
              </p>
            </div>

            {!isViewingCurrentDifficulty && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                  onSelectDifficulty(selectedDifficulty);
                }}
                className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-md transition-all active:scale-95 flex items-center gap-1.5 shrink-0 ${meta.ctaBtn}`}
              >
                <span>{isHigherThanCurrent ? `Challenge ${selectedDifficulty}` : `Play ${selectedDifficulty}`}</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>

          {/* Unlockable Ranks Grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles size={14} className={meta.accentText} />
                Available Ranks in {selectedDifficulty} ({unlockedRanks.length} of {RANKS.length})
              </h4>
              {isViewingCurrentDifficulty && (
                <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                  Your Score: {currentScore.toLocaleString()} XP
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedRanks.map((rank, idx) => {
                const isPeak = idx === maxRankIndex;
                const isCurrent = isViewingCurrentDifficulty && idx === currentRankIndex;
                const isAlreadyUnlocked = isViewingCurrentDifficulty && idx < currentRankIndex;
                const xpNeeded = idx === 0 ? 0 : idx < maxRankIndex ? thresholds[idx - 1] : null;

                return (
                  <button
                    key={rank.name}
                    type="button"
                    onClick={() => openRankCard(idx)}
                    className={`group flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
                      isCurrent
                        ? meta.cardRing
                        : isPeak
                          ? 'bg-amber-50/50 border-amber-300/90 hover:border-amber-400'
                          : 'bg-white border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-14 h-11 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center relative">
                      {!failedImages[idx] ? (
                        <img
                          src={rank.img}
                          alt={rank.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => handleImgError(idx)}
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <Trophy size={18} className={rank.lightColor} />
                      )}
                      <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition-colors flex items-center justify-center">
                        <ZoomIn
                          size={14}
                          className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow"
                        />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums">
                          #{idx + 1}
                        </span>
                        <span
                          className={`font-display text-sm font-black uppercase tracking-wide truncate ${rank.lightColor}`}
                        >
                          {rank.name}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 font-medium mt-0.5 tabular-nums">
                        {idx === 0 ? (
                          <span>Starting Rank • 0 XP</span>
                        ) : xpNeeded !== null ? (
                          <span>
                            Requires <strong className="text-slate-700">{xpNeeded.toLocaleString()} XP</strong>
                          </span>
                        ) : (
                          <span>
                            Complete board ({maxAllowedMistakes === 0 ? '0 errors' : `≤ ${maxAllowedMistakes} err`}, 0 hints)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {isCurrent ? (
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${meta.badgeBg}`}
                        >
                          Current
                        </span>
                      ) : isAlreadyUnlocked ? (
                        <CheckCircle2 size={16} className="text-emerald-500" aria-label="Unlocked" />
                      ) : isPeak ? (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                          Peak
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Locked Elite Ranks Preview */}
          {lockedRanks.length > 0 && (
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Lock size={14} className="text-slate-400" />
                  Unlock in Higher Difficulties ({lockedRanks.length} more)
                </h4>
                <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                  Click any rank to view its showcase card
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {lockedRanks.map((rank, offset) => {
                  const idx = maxRankIndex + 1 + offset;
                  const requiredDiff = getMinDifficultyForRank(idx);
                  const reqMeta = DIFFICULTY_META[requiredDiff];

                  return (
                    <button
                      key={rank.name}
                      type="button"
                      onClick={() => openRankCard(idx)}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-100/70 hover:bg-white hover:border-slate-400 hover:-translate-y-0.5 hover:shadow-sm transition-all text-left group"
                    >
                      <div className="w-12 h-10 rounded-lg overflow-hidden border border-slate-300 bg-slate-200 shrink-0 relative flex items-center justify-center">
                        {!failedImages[idx] ? (
                          <img
                            src={rank.img}
                            alt={rank.name}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => handleImgError(idx)}
                            className="w-full h-full object-cover opacity-60 grayscale-[35%] group-hover:opacity-95 group-hover:grayscale-0 transition-all"
                          />
                        ) : (
                          <Lock size={15} className="text-slate-500" />
                        )}
                        <div className="absolute inset-0 bg-slate-900/25 flex items-center justify-center group-hover:bg-slate-900/10 transition-colors">
                          <Lock size={12} className="text-white drop-shadow group-hover:opacity-0 transition-opacity" />
                          <ZoomIn
                            size={13}
                            className="text-white drop-shadow absolute opacity-0 group-hover:opacity-100 transition-opacity"
                          />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums">
                            #{idx + 1}
                          </span>
                          <span className="font-display text-sm font-black uppercase tracking-wide text-slate-700 truncate">
                            {rank.name}
                          </span>
                        </div>
                        <span className={`text-[11px] font-bold ${reqMeta.accentText}`}>
                          Requires {requiredDiff}
                          {requiredDiff === Difficulty.LEGENDARY ? ' or Insane' : '+'}
                        </span>
                      </div>

                      <ArrowRight
                        size={15}
                        className="text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rank Presentation Card & Artwork Zoom Overlay */}
      {inspectedRankIndex !== null && inspectedRank && inspectedLore && (() => {
        const idx = inspectedRankIndex;
        const isAvailableInSelected = idx <= maxRankIndex;
        const isPeakInSelected = idx === maxRankIndex;
        const isCurrent = isViewingCurrentDifficulty && idx === currentRankIndex;
        const isUnlockedNow =
          isViewingCurrentDifficulty && isAvailableInSelected && idx <= currentRankIndex;
        const xpRequired =
          idx === 0
            ? 0
            : idx < maxRankIndex
              ? thresholds[idx - 1]
              : isPeakInSelected
                ? thresholds[maxRankIndex - 2] ?? null
                : null;
        const minRequiredDiff = getMinDifficultyForRank(idx);
        const minDiffMeta = DIFFICULTY_META[minRequiredDiff];
        const eligibleDifficulties = DIFFICULTIES.filter(
          (diff) => idx <= MAX_RANK_INDEX_BY_DIFFICULTY[diff]
        );
        const xpDelta =
          isViewingCurrentDifficulty && idx > 0 && idx < maxRankIndex && xpRequired !== null
            ? Math.max(0, xpRequired - currentScore)
            : 0;
        const xpPct =
          isViewingCurrentDifficulty && idx > 0 && idx < maxRankIndex && xpRequired && xpRequired > 0
            ? Math.min(100, Math.round((currentScore / xpRequired) * 100))
            : isUnlockedNow
              ? 100
              : 0;

        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setInspectedRankIndex(null);
            }}
            className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-rankcard-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rank-showcase-title"
          >
            <div
              key={idx}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-3xl max-h-[92vh] bg-slate-950 text-white rounded-2xl border ${inspectedLore.accentBorder} shadow-2xl overflow-hidden flex flex-col animate-rankcard-reveal`}
            >
              {/* Single entrance light sweep */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent z-20 animate-rankcard-sheen"
              />

              {/* Top Close Button */}
              <button
                type="button"
                onClick={() => setInspectedRankIndex(null)}
                aria-label="Close rank presentation card"
                className="absolute top-3.5 right-3.5 z-30 p-2 rounded-lg bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-white/10 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
                {/* Left Column: Zoomable Rank Artwork Stage */}
                <div
                  className={`relative bg-gradient-to-br ${inspectedLore.auraGradient} p-4 sm:p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3 pr-8 md:pr-0">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-300 tabular-nums">
                      Rank #{idx + 1} / {RANKS.length} · {inspectedLore.division}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsImageZoomed((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-slate-100 border border-white/15 transition-colors"
                    >
                      {isImageZoomed ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                      <span>{isImageZoomed ? 'Reset Zoom' : 'Zoom 2.1x'}</span>
                    </button>
                  </div>

                  <div className="flex-1 w-full flex items-center justify-center min-h-[220px] sm:min-h-[280px] md:min-h-[370px]">
                    <button
                      type="button"
                      onClick={() => setIsImageZoomed((prev) => !prev)}
                      onPointerMove={handleArtworkPointerMove}
                      aria-label={
                        isImageZoomed
                          ? `Zoom out ${inspectedRank.name} artwork`
                          : `Zoom in ${inspectedRank.name} artwork`
                      }
                      className={`relative block w-fit max-w-full mx-auto rounded-xl overflow-hidden border border-white/25 shadow-2xl focus:outline-none focus:ring-2 focus:ring-white/40 ${
                        isImageZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                      }`}
                    >
                      {!failedImages[idx] ? (
                        <img
                          src={inspectedRank.img}
                          alt={inspectedRank.name}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => handleImgError(idx)}
                          style={{
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                            transform: isImageZoomed ? 'scale(2.15)' : 'scale(1)',
                          }}
                          className="block w-auto h-auto max-w-full max-h-[300px] sm:max-h-[360px] md:max-h-[395px] transition-transform duration-300 ease-out select-none"
                        />
                      ) : (
                        <div className="w-56 h-56 bg-slate-950/90 flex flex-col items-center justify-center gap-2 text-slate-400">
                          <Trophy size={48} className={inspectedRank.color} />
                          <span className="text-xs font-medium">Artwork unavailable</span>
                        </div>
                      )}
                    </button>
                  </div>

                  <p className="mt-2.5 text-[11px] text-slate-400 text-center">
                    {isImageZoomed
                      ? 'Move pointer over the card to inspect details · Click to reset'
                      : 'Click artwork to zoom in and inspect details'}
                  </p>
                </div>

                {/* Right Column: Rank Identity, Lore & Gameplay Data */}
                <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    {/* Rank Title & Epithet */}
                    <div className="pr-8">
                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                        {inspectedLore.epithet} ·{' '}
                        {inspectedRank.orientation === 'vertical' ? 'Portrait Card' : 'Landscape Card'}
                      </p>
                      <h3
                        id="rank-showcase-title"
                        className={`font-display text-2xl sm:text-3xl font-black uppercase tracking-wide mt-1 leading-tight ${inspectedRank.color}`}
                      >
                        {inspectedRank.name}
                      </h3>
                    </div>

                    {/* Lore */}
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {inspectedLore.lore}
                    </p>

                    {/* Structured Rank Data */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <Zap size={13} className="text-amber-400" />
                          <span>{selectedDifficulty} Requirement</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-white tabular-nums">
                          {!isAvailableInSelected ? (
                            <span className="text-slate-300">
                              Locked in {selectedDifficulty}
                            </span>
                          ) : idx === 0 ? (
                            <span>Starting Rank · 0 XP</span>
                          ) : isPeakInSelected ? (
                            <span>
                              0 hints &amp;{' '}
                              {maxAllowedMistakes === 0
                                ? '0 mistakes'
                                : `≤ ${maxAllowedMistakes} ${maxAllowedMistakes === 1 ? 'mistake' : 'mistakes'}`}
                            </span>
                          ) : xpRequired !== null ? (
                            <span>{xpRequired.toLocaleString()} XP</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <Compass size={13} className="text-sky-400" />
                          <span>Signature Trait</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-white">
                          {inspectedLore.trait}
                        </div>
                      </div>
                    </div>

                    {/* Live Progress or Unlock Path */}
                    <div className="rounded-xl bg-slate-900/80 border border-white/10 p-3.5 space-y-2">
                      {!isAvailableInSelected ? (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                              <Lock size={13} className="text-amber-400" />
                              Unlock Path
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Available starting in{' '}
                              <strong className="text-white">{minRequiredDiff}</strong>
                              {minRequiredDiff === Difficulty.LEGENDARY ? ' & Insane' : ' and higher'}.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDifficulty(minRequiredDiff);
                              setIsImageZoomed(false);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors shrink-0 ${minDiffMeta.ctaBtn}`}
                          >
                            View {minRequiredDiff}
                          </button>
                        </div>
                      ) : isPeakInSelected ? (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                            <ShieldCheck size={14} />
                            {isCurrent
                              ? 'Peak Rank Achieved'
                              : `${selectedDifficulty} Peak Completion Rule`}
                          </p>
                          <p className="text-xs text-slate-300 mt-1">
                            Unlocks upon completing the entire {selectedDifficulty} board with 0 hints and{' '}
                            {maxAllowedMistakes === 0
                              ? 'zero mistakes'
                              : `at most ${maxAllowedMistakes} ${maxAllowedMistakes === 1 ? 'mistake' : 'mistakes'}`}
                            {xpRequired !== null
                              ? ` (after surpassing ${xpRequired.toLocaleString()} XP).`
                              : '.'}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                              {isCurrent ? (
                                <>
                                  <Sparkles size={13} className="text-amber-400" />
                                  Current Rank in {currentDifficulty}
                                </>
                              ) : isUnlockedNow ? (
                                <>
                                  <CheckCircle2 size={13} className="text-emerald-400" />
                                  Unlocked in {currentDifficulty}
                                </>
                              ) : (
                                <>
                                  <Trophy size={13} className="text-slate-400" />
                                  {selectedDifficulty} Progression
                                </>
                              )}
                            </span>
                            {isViewingCurrentDifficulty && xpRequired !== null && idx > 0 && (
                              <span className="font-mono text-[11px] font-bold text-slate-300 tabular-nums">
                                {xpDelta === 0
                                  ? `${xpRequired.toLocaleString()} XP reached`
                                  : `${xpDelta.toLocaleString()} XP to go`}
                              </span>
                            )}
                          </div>
                          {isViewingCurrentDifficulty && idx > 0 && (
                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-2">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                                style={{ width: `${xpPct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <p className="text-[11px] text-slate-400 pt-1 border-t border-white/10">
                        Attainable in:{' '}
                        <span className="text-slate-200 font-semibold">
                          {eligibleDifficulties.join(' · ')}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Card Navigation Footer */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => stepInspectedRank(-1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-white/10 transition-colors"
                    >
                      <ChevronLeft size={15} />
                      <span>Previous</span>
                    </button>

                    <span className="text-xs font-mono font-bold text-slate-400 tabular-nums">
                      {idx + 1} / {RANKS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => stepInspectedRank(1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-white/10 transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default RankGuideModal;
