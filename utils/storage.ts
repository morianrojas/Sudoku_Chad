import { AppSettings, Board, Difficulty, GameState, UndoHistoryEntry } from '../types';

const SESSION_STORAGE_KEY = 'gigachad_sudoku_session_v1';
const PROFILE_STORAGE_KEY = 'gigachad_sudoku_profile_v1';

export interface SavedSessionData {
  gameState: GameState;
  elapsedSeconds: number;
  completionTime: number;
  inMenu: boolean;
  isNotesMode: boolean;
  quoteTracker: {
    currentPackageIndex: number;
    availableQuotes: string[];
  };
  savedAt: number;
}

export interface SavedProfileData {
  lastCompletedRankIndex?: number | null;
  lastCompletedRankDate?: string | null;
  highestCompletedRankIndex?: number | null;
  settings: AppSettings;
  gifList: string[];
  soundList: string[];
  knownDefaultGifs?: string[];
  knownDefaultSounds?: string[];
  disabledGifs: string[];
  disabledSounds: string[];
  lastPlayedGif: string;
  lastPlayedSound: string;
  rankUpGifs?: string[];
  rankUpSounds?: string[];
  rankUpSpecialSounds?: string[];
  errorQuoteTracker?: {
    remainingQuotes: string[];
    lastQuote: string;
  };
}

const VALID_DIFFICULTIES = new Set<string>(Object.values(Difficulty));

const isValidBoard = (board: unknown): board is Board => {
  if (!Array.isArray(board) || board.length !== 9) return false;
  return board.every(
    (row) =>
      Array.isArray(row) &&
      row.length === 9 &&
      row.every(
        (cell) =>
          cell !== null &&
          typeof cell === 'object' &&
          ('value' in cell) &&
          (cell.value === null || (typeof cell.value === 'number' && cell.value >= 1 && cell.value <= 9)) &&
          typeof cell.isInitial === 'boolean'
      )
  );
};

const isValidSolution = (solution: unknown): solution is number[][] => {
  if (!Array.isArray(solution) || solution.length !== 9) return false;
  return solution.every(
    (row) =>
      Array.isArray(row) &&
      row.length === 9 &&
      row.every((n) => typeof n === 'number' && n >= 1 && n <= 9)
  );
};

const sanitizeHistoryEntry = (item: unknown, fallbackRankIndex: number): UndoHistoryEntry | null => {
  if (isValidBoard(item)) {
    return {
      board: item,
      xpDelta: 0,
      hitGained: 0,
      prevStreak: 0,
      prevRankIndex: fallbackRankIndex,
      prevOperationsCount: 0,
      hadMistake: false,
    };
  }
  if (item && typeof item === 'object') {
    const entry = item as Partial<UndoHistoryEntry>;
    if (isValidBoard(entry.board)) {
      const legacyGain = typeof entry.xpGained === 'number' && entry.xpGained >= 0 ? entry.xpGained : 0;
      const xpDelta = typeof entry.xpDelta === 'number' ? entry.xpDelta : legacyGain;
      return {
        board: entry.board,
        xpDelta,
        xpGained: legacyGain,
        hitGained: typeof entry.hitGained === 'number' && entry.hitGained >= 0 ? entry.hitGained : 0,
        scoredCellKey: typeof entry.scoredCellKey === 'string' ? entry.scoredCellKey : undefined,
        addedContaminationKey:
          typeof entry.addedContaminationKey === 'string' ? entry.addedContaminationKey : undefined,
        prevStreak: typeof entry.prevStreak === 'number' && entry.prevStreak >= 0 ? entry.prevStreak : 0,
        prevRankIndex:
          typeof entry.prevRankIndex === 'number' && entry.prevRankIndex >= 0
            ? entry.prevRankIndex
            : fallbackRankIndex,
        prevOperationsCount:
          typeof entry.prevOperationsCount === 'number' && entry.prevOperationsCount >= 0
            ? entry.prevOperationsCount
            : 0,
        prevConsecutiveMistakes:
          typeof entry.prevConsecutiveMistakes === 'number' && entry.prevConsecutiveMistakes >= 0
            ? entry.prevConsecutiveMistakes
            : undefined,
        errorRewardAdded: Boolean(entry.errorRewardAdded),
        hadMistake: Boolean(entry.hadMistake),
      };
    }
  }
  return null;
};

export const loadSavedSession = (): SavedSessionData | null => {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSessionData>;
    if (!parsed || !parsed.gameState) return null;

    const gs = parsed.gameState;
    if (
      !isValidBoard(gs.board) ||
      !isValidSolution(gs.solution) ||
      !VALID_DIFFICULTIES.has(gs.difficulty) ||
      typeof gs.score !== 'number' ||
      typeof gs.rankIndex !== 'number'
    ) {
      return null;
    }

    const sanitizedRankIndex = Math.max(0, gs.rankIndex);
    const derivedScoredCells: string[] = [];
    if (!Array.isArray(gs.scoredCells)) {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const cell = gs.board[r][c];
          if (!cell.isInitial && cell.value === gs.solution[r][c]) {
            derivedScoredCells.push(`${r}-${c}`);
          }
        }
      }
    }

    const sanitizedGameState: GameState = {
      board: gs.board,
      solution: gs.solution,
      difficulty: gs.difficulty,
      mistakes: typeof gs.mistakes === 'number' ? gs.mistakes : 0,
      hits: typeof gs.hits === 'number' ? gs.hits : 0,
      score: gs.score,
      currentStreak: typeof gs.currentStreak === 'number' ? gs.currentStreak : 0,
      rankIndex: sanitizedRankIndex,
      rankProgress: typeof gs.rankProgress === 'number' ? gs.rankProgress : 0,
      sessionMistakes: typeof gs.sessionMistakes === 'number' ? gs.sessionMistakes : 0,
      consecutiveMistakes: typeof gs.consecutiveMistakes === 'number' ? gs.consecutiveMistakes : 0,
      errorRewardCount: typeof gs.errorRewardCount === 'number' ? gs.errorRewardCount : 0,
      undoCount: typeof gs.undoCount === 'number' ? gs.undoCount : 0,
      totalEmptyCells: typeof gs.totalEmptyCells === 'number' ? gs.totalEmptyCells : 40,
      contaminatedBlockNumbers: Array.isArray(gs.contaminatedBlockNumbers)
        ? gs.contaminatedBlockNumbers
        : [],
      scoredCells: Array.isArray(gs.scoredCells)
        ? gs.scoredCells.filter((k): k is string => typeof k === 'string')
        : derivedScoredCells,
      operationsCount: typeof gs.operationsCount === 'number' ? gs.operationsCount : 0,
      isComplete: Boolean(gs.isComplete),
      history: Array.isArray(gs.history)
        ? gs.history
            .map((item) => sanitizeHistoryEntry(item, sanitizedRankIndex))
            .filter((entry): entry is UndoHistoryEntry => entry !== null)
        : [],
      activityLog: Array.isArray(gs.activityLog) ? gs.activityLog : [],
      hintsRemaining: typeof gs.hintsRemaining === 'number' ? gs.hintsRemaining : 3,
    };

    return {
      gameState: sanitizedGameState,
      elapsedSeconds:
        typeof parsed.elapsedSeconds === 'number' && parsed.elapsedSeconds >= 0
          ? Math.floor(parsed.elapsedSeconds)
          : 0,
      completionTime:
        typeof parsed.completionTime === 'number' && parsed.completionTime >= 0
          ? Math.floor(parsed.completionTime)
          : 0,
      inMenu: typeof parsed.inMenu === 'boolean' ? parsed.inMenu : false,
      isNotesMode: Boolean(parsed.isNotesMode),
      quoteTracker:
        parsed.quoteTracker &&
        typeof parsed.quoteTracker.currentPackageIndex === 'number' &&
        Array.isArray(parsed.quoteTracker.availableQuotes)
          ? parsed.quoteTracker
          : { currentPackageIndex: 0, availableQuotes: [] },
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
};

export const saveSessionData = (data: SavedSessionData): void => {
  try {
    const compactData: SavedSessionData = {
      ...data,
      gameState: {
        ...data.gameState,
        // Keep last 25 undo snapshots to ensure localStorage stays well under quota
        history: data.gameState.history.slice(-25),
        activityLog: data.gameState.activityLog.slice(-50),
      },
    };
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(compactData));
  } catch {
    // Retry without undo history if storage quota is tight
    try {
      const minimalData: SavedSessionData = {
        ...data,
        gameState: {
          ...data.gameState,
          history: [],
          activityLog: data.gameState.activityLog.slice(-15),
        },
      };
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(minimalData));
    } catch {
      // Ignore storage failures (e.g. private browsing restrictions)
    }
  }
};

export const loadSavedProfile = (): Partial<SavedProfileData> | null => {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedProfileData>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const saveProfileData = (data: SavedProfileData): void => {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage failures
  }
};
