export type Clef = 'treble' | 'bass';

export type SolfegeNote = 'Do' | 'Re' | 'Mi' | 'Fa' | 'Sol' | 'La' | 'Si';
export type LetterNote = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export interface NoteDefinition {
  id: string;
  name: SolfegeNote;
  letter: LetterNote;
  octave: number;
  pitch: string; // e.g. "C4", "G4"
  frequency: number; // Hz
  lineIndex: number; // Stave position: 0 = middle line (B4 in treble), positive = up, negative = down
  clef: Clef;
  descriptionTr: string;
  isLedgerLine?: boolean;
}

export type DurationType = 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth';

export interface DurationDefinition {
  type: DurationType;
  nameTr: string;
  englishName: string;
  beats: number; // 4, 2, 1, 0.5, 0.25
  subdivisionRatio: number; // relative to whole
  symbolDesc: string;
  visualNote: string;
  audioDurationSec: number;
  descriptionTr: string;
}

export interface RhythmBeat {
  duration: DurationType;
  beats: number; // e.g. 1 beat, 0.5 beat
  isRest?: boolean;
  targetTimeMs: number; // timestamp in millisecond from pattern start
}

export interface RhythmPattern {
  id: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  timeSignature: '4/4' | '3/4' | '2/4';
  bpm: number;
  beats: RhythmBeat[];
  instructionTr: string;
}

export type GameMode = 'note-names' | 'note-durations' | 'rhythm-tap' | 'ear-training' | 'free-play';

export type MainTab = 'learn' | 'rhythm' | 'stats' | 'rewards';

export interface GameLevel {
  id: string;
  mode: GameMode;
  category: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  description: string;
  clef: Clef;
  unlocked: boolean;
  stars: number; // 0 to 3
  highScore: number;
  targetNotes?: string[];
  targetDurations?: DurationType[];
  rhythmPatternId?: string;
  earMode?: 'single-note' | 'interval';
  requiredXp?: number;
}

export interface UserStats {
  totalGames: number;
  totalCorrect: number;
  totalAnswered: number;
  accuracyRate: number; // percentage
  currentStreak: number;
  bestStreak: number;
  lastPlayedDate: string;
  averageReactionMs: number;
  rhythmTimingAccuracyMs: number; // average +/- deviation
  noteAccuracyMap: Record<string, { correct: number; total: number }>;
  recentSessions: Array<{
    id: string;
    date: string;
    mode: GameMode;
    score: number;
    accuracy: number;
    xpEarned: number;
  }>;
}

export interface RewardBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  xpReward: number;
  requirement: {
    type:
      | 'games_count'
      | 'streak_days'
      | 'accuracy_rate'
      | 'notes_mastered'
      | 'rhythm_perfect'
      | 'level_reach'
      | 'bass_complete'
      | 'ear_complete';
    target: number;
  };
  progress: number; // current value
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  stars: number;
  streak: number;
  isCurrentUser?: boolean;
  badgeCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  xp: number;
  level: number;
  stars: number;
  streak: number;
  stats: UserStats;
  unlockedLevelIds: string[];
  levelStars?: Record<string, number>;
  unlockedBadgeIds: string[];
  soundVolume: number; // 0 to 1
  isMuted: boolean;
  notationPreference: 'solfege' | 'letter'; // 'Do Re Mi' or 'C D E'
}

export interface GameResultPayload {
  mode: GameMode;
  levelId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
  averageReactionMs: number;
  starsEarned: number;
  xpEarned: number;
  notesAnswered?: Array<{ noteId: string; isCorrect: boolean; reactionMs: number }>;
  rhythmDeviationAverageMs?: number;
}
