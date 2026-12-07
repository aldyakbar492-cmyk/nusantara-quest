export type CoreCategoryId = 'food' | 'clothing' | 'instruments' | 'dance';
export type QuizCategoryId = CoreCategoryId | 'mixed';

export type ScreenView =
  | 'HOME'
  | 'MONOPOLY'
  | 'STORIES'
  | 'PLAYING'
  | 'SUMMARY'
  | 'BADGES'
  | 'ALMANAC';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  category: CoreCategoryId;
  region: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
  culturalTerm: string;
  funFact: string;
}

export interface SessionQuestion extends QuizQuestion {
  shuffledOptions: string[];
}

export interface CategoryMeta {
  id: CoreCategoryId;
  name: string;
  indonesianName: string;
  shortDesc: string;
  regionsHint: string;
  imagePath: string;
  imageAlt: string;
  accentGradient: string;
}

export interface CulturalStory {
  id: string;
  chapterNumber: string;
  title: string;
  regionLabel: string;
  heritageLabel: string;
  quote: string;
  paragraphs: string[];
  culturalLesson: string;
  keyTerms: Array<{ term: string; meaning: string }>;
  linkedCategory: QuizCategoryId;
  xpReward: number;
  readMinutes: number;
  imagePath: string;
  imageAlt: string;
}

export type BadgeIconKind =
  | 'footstep'
  | 'spice'
  | 'batik'
  | 'gong'
  | 'crown'
  | 'flame'
  | 'phoenix'
  | 'star'
  | 'bolt'
  | 'compass'
  | 'scroll'
  | 'artisan';

export interface BadgeDefinition {
  id: string;
  name: string;
  indonesianTitle: string;
  description: string;
  requirementLabel: string;
  bonusXp: number;
  icon: BadgeIconKind;
  tier: 'bronze' | 'silver' | 'gold';
}

export interface CategoryRecord {
  played: number;
  bestScore: number; // out of 10
  totalCorrect: number;
}

export interface PlayerProgress {
  xp: number;
  quizzesCompleted: number;
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  fastAnswers: number; // answered correctly with >= 12s remaining
  perfectRuns: number; // 10/10 with 3 lives left
  categories: Record<CoreCategoryId, CategoryRecord>;
  mixedPlayed: number;
  mixedBestScore: number;
  unlockedBadges: Record<string, string>; // badgeId -> ISO timestamp
  discoveredQuestionIds: string[];
  completedStoryIds: string[];
  monopolyPlayed: number;
  monopolyWins: number;
  soundEnabled: boolean;
  pianoMusicEnabled: boolean;
  musicVolume: number; // 0 to 1
}

export interface AnswerOutcome {
  question: SessionQuestion;
  selectedOption: string | null; // null when timed out
  isCorrect: boolean;
  isTimeout: boolean;
  secondsRemaining: number;
  baseXp: number;
  speedBonus: number;
  multiplier: number;
  totalXpGained: number;
  streakAfter: number;
}

export interface QuizSummaryData {
  categoryId: QuizCategoryId;
  endedByLives: boolean;
  outcomes: AnswerOutcome[];
  correctCount: number;
  totalQuestions: number;
  livesRemaining: number;
  maxStreakInRun: number;
  xpEarnedFromAnswers: number;
  completionBonusXp: number;
  badgeBonusXp: number;
  totalXpEarned: number;
  previousLevel: number;
  newLevel: number;
  newlyUnlockedBadges: BadgeDefinition[];
}

export type CelebrationItem =
  | { kind: 'badge'; badge: BadgeDefinition }
  | { kind: 'levelup'; level: number; rankTitle: string; indonesianRank: string };
