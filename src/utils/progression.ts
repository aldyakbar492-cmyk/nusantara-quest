import { BADGES } from '../data/badges';
import type { BadgeDefinition, CoreCategoryId, PlayerProgress, QuizCategoryId } from '../types/game';

const STORAGE_KEY = 'nusantara_quest_progress_v1';

export interface RankInfo {
  level: number;
  title: string;
  indonesianTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpNeededForLevel: number;
  progressPercent: number;
}

const RANK_TITLES: Array<{ title: string; id: string }> = [
  { title: 'Pelancong', id: 'Tingkat Pemula' },
  { title: 'Penjelajah', id: 'Pengembara Pulau' },
  { title: 'Pecinta Budaya', id: 'Perawat Tradisi' },
  { title: 'Pengrajin', id: 'Perangkai Makna' },
  { title: 'Dalang Muda', id: 'Penutur Kisah' },
  { title: 'Empu', id: 'Ahli Warisan' },
  { title: 'Pujangga', id: 'Cendekia Budaya' },
  { title: 'Penjaga Nusantara', id: 'Wali Pusaka' },
  { title: 'Mahaguru Nusantara', id: 'Puncak Kearifan' },
];

// Progressive cumulative XP thresholds:
// L1: 0, L2: 180, L3: 410, L4: 690, L5: 1020, L6: 1400, ...
export function getCumulativeXpForLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += 180 + (l - 1) * 50;
  }
  return total;
}

export function getLevelInfo(totalXp: number): RankInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (safeXp >= getCumulativeXpForLevel(level + 1) && level < 50) {
    level++;
  }
  const currentLevelXp = getCumulativeXpForLevel(level);
  const nextLevelXp = getCumulativeXpForLevel(level + 1);
  const xpIntoLevel = safeXp - currentLevelXp;
  const xpNeededForLevel = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / xpNeededForLevel) * 100));

  const rankEntry = RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)];

  return {
    level,
    title: rankEntry.title,
    indonesianTitle: rankEntry.id,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpNeededForLevel,
    progressPercent,
  };
}

export function getComboMultiplier(streak: number): number {
  if (streak >= 10) return 3.0;
  if (streak >= 7) return 2.5;
  if (streak >= 5) return 2.0;
  if (streak >= 3) return 1.5;
  return 1.0;
}

export function calculateAnswerXp(
  isCorrect: boolean,
  secondsRemaining: number,
  streakAfter: number,
): { baseXp: number; speedBonus: number; multiplier: number; totalXpGained: number } {
  if (!isCorrect) {
    return { baseXp: 0, speedBonus: 0, multiplier: 1, totalXpGained: 0 };
  }
  const baseXp = 20;
  const speedBonus = Math.max(0, Math.min(15, Math.round(secondsRemaining)));
  const multiplier = getComboMultiplier(streakAfter);
  const totalXpGained = Math.round((baseXp + speedBonus) * multiplier);
  return { baseXp, speedBonus, multiplier, totalXpGained };
}

export function createDefaultProgress(): PlayerProgress {
  return {
    xp: 0,
    quizzesCompleted: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    bestStreak: 0,
    fastAnswers: 0,
    perfectRuns: 0,
    categories: {
      food: { played: 0, bestScore: 0, totalCorrect: 0 },
      clothing: { played: 0, bestScore: 0, totalCorrect: 0 },
      instruments: { played: 0, bestScore: 0, totalCorrect: 0 },
      dance: { played: 0, bestScore: 0, totalCorrect: 0 },
    },
    mixedPlayed: 0,
    mixedBestScore: 0,
    unlockedBadges: {},
    discoveredQuestionIds: [],
    completedStoryIds: [],
    monopolyPlayed: 0,
    monopolyWins: 0,
    soundEnabled: true,
    pianoMusicEnabled: true,
    musicVolume: 0.55,
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    const parsedVol =
      typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
        ? Math.max(0, Math.min(1, parsed.musicVolume))
        : defaults.musicVolume;
    return {
      ...defaults,
      ...parsed,
      categories: {
        food: { ...defaults.categories.food, ...parsed.categories?.food },
        clothing: { ...defaults.categories.clothing, ...parsed.categories?.clothing },
        instruments: { ...defaults.categories.instruments, ...parsed.categories?.instruments },
        dance: { ...defaults.categories.dance, ...parsed.categories?.dance },
      },
      unlockedBadges: parsed.unlockedBadges ?? {},
      discoveredQuestionIds: Array.isArray(parsed.discoveredQuestionIds)
        ? parsed.discoveredQuestionIds
        : [],
      completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      monopolyPlayed: typeof parsed.monopolyPlayed === 'number' ? parsed.monopolyPlayed : 0,
      monopolyWins: typeof parsed.monopolyWins === 'number' ? parsed.monopolyWins : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      pianoMusicEnabled:
        typeof parsed.pianoMusicEnabled === 'boolean' ? parsed.pianoMusicEnabled : true,
      musicVolume: parsedVol,
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearProgress(): PlayerProgress {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  return fresh;
}

export function evaluateNewBadges(progress: PlayerProgress): BadgeDefinition[] {
  const level = getLevelInfo(progress.xp).level;
  const allFourPlayed = (['food', 'clothing', 'instruments', 'dance'] as CoreCategoryId[]).every(
    (c) => progress.categories[c].played >= 1,
  );

  const checks: Record<string, boolean> = {
    first_footstep: progress.quizzesCompleted >= 1,
    lightning_mind: progress.fastAnswers >= 1,
    blazing_streak: progress.bestStreak >= 5,
    spice_connoisseur: progress.categories.food.bestScore >= 8,
    weaver_of_gold: progress.categories.clothing.bestScore >= 8,
    gamelan_maestro: progress.categories.instruments.bestScore >= 8,
    grace_of_stage: progress.categories.dance.bestScore >= 8,
    archipelago_wanderer: allFourPlayed,
    keeper_of_lore: progress.discoveredQuestionIds.length >= 24,
    rising_artisan: level >= 4,
    unbroken_heritage: progress.bestStreak >= 10,
    flawless_scholar: progress.perfectRuns >= 1,
    penikmat_kisah: progress.completedStoryIds.length >= 1,
    penutur_nusantara: progress.completedStoryIds.length >= 5,
    saudagar_nusantara: progress.monopolyPlayed >= 1,
    raja_niaga: progress.monopolyWins >= 1,
  };

  return BADGES.filter((b) => !progress.unlockedBadges[b.id] && checks[b.id]);
}

export function getCategoryDisplayName(categoryId: QuizCategoryId): string {
  switch (categoryId) {
    case 'food':
      return 'Kuliner';
    case 'clothing':
      return 'Busana';
    case 'instruments':
      return 'Alat Musik';
    case 'dance':
      return 'Tari';
    case 'mixed':
      return 'Campuran Nusantara';
  }
}
