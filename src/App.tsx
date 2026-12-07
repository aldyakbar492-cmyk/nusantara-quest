import { useCallback, useEffect, useRef, useState } from 'react';
import { AlmanacView } from './components/AlmanacView';
import { BadgesView } from './components/BadgesView';
import { BatikKawungBackdrop } from './components/BatikPatterns';
import { CelebrationModal } from './components/CelebrationModal';
import { HomeView } from './components/HomeView';
import { MonopolyView } from './components/MonopolyView';
import { QuizView } from './components/QuizView';
import { StoriesView } from './components/StoriesView';
import { SummaryView } from './components/SummaryView';
import { TopNav } from './components/TopNav';
import { BADGES } from './data/badges';
import { buildQuizSession, QUESTIONS, QUESTIONS_PER_SESSION, STARTING_LIVES } from './data/questions';
import { STORIES } from './data/stories';
import type {
  AnswerOutcome,
  BadgeDefinition,
  CelebrationItem,
  CulturalStory,
  PlayerProgress,
  QuizCategoryId,
  QuizSummaryData,
  ScreenView,
  SessionQuestion,
} from './types/game';
import {
  clearProgress,
  evaluateNewBadges,
  getLevelInfo,
  loadProgress,
  saveProgress,
} from './utils/progression';
import {
  pausePianoMusic,
  playCelebrationSound,
  playCorrectSound,
  playSummarySound,
  playTapSound,
  setMusicDucked,
  setMusicVolume,
  setPianoMusicEnabled,
  setSoundEnabled,
  startPianoMusic,
  subscribePianoPlayback,
  unlockAudioOnGesture,
} from './utils/sound';

/**
 * Unlocks all newly satisfied badges in a loop so bonus XP can also trigger level-based badges cleanly.
 */
function applyBadgeUnlocks(base: PlayerProgress): {
  updated: PlayerProgress;
  unlocked: BadgeDefinition[];
  bonusXpTotal: number;
} {
  let working: PlayerProgress = {
    ...base,
    unlockedBadges: { ...base.unlockedBadges },
  };
  const unlocked: BadgeDefinition[] = [];
  let bonusXpTotal = 0;

  let guard = 0;
  while (guard < 5) {
    guard++;
    const fresh = evaluateNewBadges(working);
    if (fresh.length === 0) break;

    const nowIso = new Date().toISOString();
    let roundBonus = 0;
    for (const badge of fresh) {
      working.unlockedBadges[badge.id] = nowIso;
      roundBonus += badge.bonusXp;
      unlocked.push(badge);
    }
    bonusXpTotal += roundBonus;
    working = { ...working, xp: working.xp + roundBonus };
  }

  return { updated: working, unlocked, bonusXpTotal };
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef<PlayerProgress>(progress);

  const [view, setView] = useState<ScreenView>('HOME');
  const [activeCategory, setActiveCategory] = useState<QuizCategoryId>('food');
  const [sessionQuestions, setSessionQuestions] = useState<SessionQuestion[]>([]);
  const [sessionKey, setSessionKey] = useState(0);
  const [summaryData, setSummaryData] = useState<QuizSummaryData | null>(null);
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationItem[]>([]);
  const [isPianoPlaying, setIsPianoPlaying] = useState(false);
  const [initialStoryId, setInitialStoryId] = useState<string | null>(null);

  // Per-session tracking refs for exact summary math
  const sessionStartLevelRef = useRef<number>(1);
  const sessionBadgesRef = useRef<BadgeDefinition[]>([]);
  const sessionBadgeXpRef = useRef<number>(0);

  // Keep Web Audio SFX, ambient piano music, and volume synced with persisted preference
  useEffect(() => {
    setSoundEnabled(progress.soundEnabled);
  }, [progress.soundEnabled]);

  useEffect(() => {
    setMusicVolume(progress.musicVolume);
  }, [progress.musicVolume]);

  useEffect(() => {
    setPianoMusicEnabled(progress.pianoMusicEnabled);
  }, [progress.pianoMusicEnabled]);

  // Gently lower ambient piano volume during active quiz so answer chords stand out
  useEffect(() => {
    setMusicDucked(view === 'PLAYING');
  }, [view]);

  // Unlock AudioContext on first user gesture & pause cleanly when switching browser tabs
  useEffect(() => {
    const unsubscribe = subscribePianoPlayback(setIsPianoPlaying);

    const handleFirstGesture = () => {
      unlockAudioOnGesture();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    const handleVisibility = () => {
      if (document.hidden) {
        pausePianoMusic();
      } else if (progressRef.current.pianoMusicEnabled) {
        startPianoMusic();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      document.removeEventListener('visibilitychange', handleVisibility);
      pausePianoMusic();
    };
  }, []);

  const commitProgress = useCallback((next: PlayerProgress) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const handleToggleSound = useCallback(() => {
    const cur = progressRef.current;
    const nextEnabled = !cur.soundEnabled;
    setSoundEnabled(nextEnabled);
    commitProgress({ ...cur, soundEnabled: nextEnabled });
    if (nextEnabled) {
      playTapSound();
    }
  }, [commitProgress]);

  const handleTogglePianoMusic = useCallback(() => {
    const cur = progressRef.current;
    const nextEnabled = !cur.pianoMusicEnabled;
    setPianoMusicEnabled(nextEnabled);
    commitProgress({ ...cur, pianoMusicEnabled: nextEnabled });
  }, [commitProgress]);

  const handleChangeMusicVolume = useCallback(
    (volume: number) => {
      const clamped = Math.max(0, Math.min(1, volume));
      setMusicVolume(clamped);
      commitProgress({ ...progressRef.current, musicVolume: clamped });
    },
    [commitProgress],
  );

  const handleNavigate = useCallback((nextView: ScreenView) => {
    playTapSound();
    if (nextView === 'STORIES') {
      setInitialStoryId(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenStory = useCallback((storyId: string) => {
    playTapSound();
    setInitialStoryId(storyId);
    setView('STORIES');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCompleteStory = useCallback(
    (story: CulturalStory) => {
      const cur = progressRef.current;
      if (cur.completedStoryIds.includes(story.id)) return;

      const levelBefore = getLevelInfo(cur.xp).level;
      const draft: PlayerProgress = {
        ...cur,
        xp: cur.xp + story.xpReward,
        completedStoryIds: [...cur.completedStoryIds, story.id],
      };

      const { updated, unlocked } = applyBadgeUnlocks(draft);
      const levelAfterInfo = getLevelInfo(updated.xp);
      commitProgress(updated);

      const queued: CelebrationItem[] = unlocked.map((badge) => ({ kind: 'badge', badge }));
      if (levelAfterInfo.level > levelBefore) {
        queued.push({
          kind: 'levelup',
          level: levelAfterInfo.level,
          rankTitle: levelAfterInfo.title,
          indonesianRank: levelAfterInfo.indonesianTitle,
        });
      }

      if (queued.length > 0) {
        playCelebrationSound();
        setCelebrationQueue((prev) => [...prev, ...queued]);
      } else {
        playCorrectSound(4);
      }
    },
    [commitProgress],
  );

  const handleAwardMonopolyXp = useCallback(
    (amount: number, discoveredQuestionId?: string) => {
      const cur = progressRef.current;
      const levelBefore = getLevelInfo(cur.xp).level;
      const discovered =
        discoveredQuestionId && !cur.discoveredQuestionIds.includes(discoveredQuestionId)
          ? [...cur.discoveredQuestionIds, discoveredQuestionId]
          : cur.discoveredQuestionIds;

      const draft: PlayerProgress = {
        ...cur,
        xp: cur.xp + Math.max(0, amount),
        discoveredQuestionIds: discovered,
      };

      const { updated, unlocked } = applyBadgeUnlocks(draft);
      const levelAfterInfo = getLevelInfo(updated.xp);
      commitProgress(updated);

      const queued: CelebrationItem[] = unlocked.map((badge) => ({ kind: 'badge', badge }));
      if (levelAfterInfo.level > levelBefore) {
        queued.push({
          kind: 'levelup',
          level: levelAfterInfo.level,
          rankTitle: levelAfterInfo.title,
          indonesianRank: levelAfterInfo.indonesianTitle,
        });
      }

      if (queued.length > 0) {
        window.setTimeout(() => {
          playCelebrationSound();
          setCelebrationQueue((prev) => [...prev, ...queued]);
        }, 280);
      }
    },
    [commitProgress],
  );

  const handleFinishMonopolyMatch = useCallback(
    (humanWon: boolean, bonusXp: number) => {
      const cur = progressRef.current;
      const levelBefore = getLevelInfo(cur.xp).level;

      const draft: PlayerProgress = {
        ...cur,
        xp: cur.xp + Math.max(0, bonusXp),
        monopolyPlayed: cur.monopolyPlayed + 1,
        monopolyWins: cur.monopolyWins + (humanWon ? 1 : 0),
      };

      const { updated, unlocked } = applyBadgeUnlocks(draft);
      const levelAfterInfo = getLevelInfo(updated.xp);
      commitProgress(updated);

      const queued: CelebrationItem[] = unlocked.map((badge) => ({ kind: 'badge', badge }));
      if (levelAfterInfo.level > levelBefore) {
        queued.push({
          kind: 'levelup',
          level: levelAfterInfo.level,
          rankTitle: levelAfterInfo.title,
          indonesianRank: levelAfterInfo.indonesianTitle,
        });
      }

      if (queued.length > 0) {
        playCelebrationSound();
        setCelebrationQueue((prev) => [...prev, ...queued]);
      } else {
        playSummarySound(humanWon);
      }
    },
    [commitProgress],
  );

  const handleStartQuiz = useCallback((categoryId: QuizCategoryId) => {
    playTapSound();
    const freshQuestions = buildQuizSession(categoryId);
    sessionStartLevelRef.current = getLevelInfo(progressRef.current.xp).level;
    sessionBadgesRef.current = [];
    sessionBadgeXpRef.current = 0;

    setActiveCategory(categoryId);
    setSessionQuestions(freshQuestions);
    setSessionKey((k) => k + 1);
    setSummaryData(null);
    setView('PLAYING');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleRecordAnswer = useCallback(
    (outcome: AnswerOutcome) => {
      const cur = progressRef.current;
      const levelBefore = getLevelInfo(cur.xp).level;

      const discovered = cur.discoveredQuestionIds.includes(outcome.question.id)
        ? cur.discoveredQuestionIds
        : [...cur.discoveredQuestionIds, outcome.question.id];

      const draft: PlayerProgress = {
        ...cur,
        xp: cur.xp + outcome.totalXpGained,
        totalAnswered: cur.totalAnswered + 1,
        totalCorrect: cur.totalCorrect + (outcome.isCorrect ? 1 : 0),
        bestStreak: Math.max(cur.bestStreak, outcome.streakAfter),
        fastAnswers:
          cur.fastAnswers + (outcome.isCorrect && outcome.secondsRemaining >= 12 ? 1 : 0),
        discoveredQuestionIds: discovered,
      };

      const { updated, unlocked, bonusXpTotal } = applyBadgeUnlocks(draft);
      const levelAfterInfo = getLevelInfo(updated.xp);

      commitProgress(updated);

      if (unlocked.length > 0) {
        sessionBadgesRef.current = [...sessionBadgesRef.current, ...unlocked];
        sessionBadgeXpRef.current += bonusXpTotal;
      }

      const queued: CelebrationItem[] = unlocked.map((badge) => ({ kind: 'badge', badge }));
      if (levelAfterInfo.level > levelBefore) {
        queued.push({
          kind: 'levelup',
          level: levelAfterInfo.level,
          rankTitle: levelAfterInfo.title,
          indonesianRank: levelAfterInfo.indonesianTitle,
        });
      }

      if (queued.length > 0) {
        window.setTimeout(() => {
          playCelebrationSound();
          setCelebrationQueue((prev) => [...prev, ...queued]);
        }, 320);
      }
    },
    [commitProgress],
  );

  const handleFinishSession = useCallback(
    (outcomes: AnswerOutcome[], livesRemaining: number, endedByLives: boolean) => {
      const cur = progressRef.current;
      const levelBeforeFinish = getLevelInfo(cur.xp).level;

      const correctCount = outcomes.filter((o) => o.isCorrect).length;
      const maxStreakInRun = outcomes.reduce((max, o) => Math.max(max, o.streakAfter), 0);
      const xpEarnedFromAnswers = outcomes.reduce((sum, o) => sum + o.totalXpGained, 0);
      const completionBonusXp = !endedByLives ? 30 + livesRemaining * 10 : 10;
      const isPerfectRun =
        !endedByLives &&
        correctCount === QUESTIONS_PER_SESSION &&
        livesRemaining === STARTING_LIVES;

      const updatedCategories = { ...cur.categories };
      let mixedPlayed = cur.mixedPlayed;
      let mixedBestScore = cur.mixedBestScore;

      if (activeCategory === 'mixed') {
        mixedPlayed += 1;
        mixedBestScore = Math.max(mixedBestScore, correctCount);
      } else {
        const prevCat = cur.categories[activeCategory];
        updatedCategories[activeCategory] = {
          played: prevCat.played + 1,
          bestScore: Math.max(prevCat.bestScore, correctCount),
          totalCorrect: prevCat.totalCorrect + correctCount,
        };
      }

      const draft: PlayerProgress = {
        ...cur,
        xp: cur.xp + completionBonusXp,
        quizzesCompleted: cur.quizzesCompleted + 1,
        perfectRuns: cur.perfectRuns + (isPerfectRun ? 1 : 0),
        categories: updatedCategories,
        mixedPlayed,
        mixedBestScore,
      };

      const { updated, unlocked, bonusXpTotal } = applyBadgeUnlocks(draft);
      const levelAfterInfo = getLevelInfo(updated.xp);

      commitProgress(updated);

      const allRunBadges = [...sessionBadgesRef.current, ...unlocked];
      const allRunBadgeXp = sessionBadgeXpRef.current + bonusXpTotal;

      setSummaryData({
        categoryId: activeCategory,
        endedByLives,
        outcomes,
        correctCount,
        totalQuestions: sessionQuestions.length || QUESTIONS_PER_SESSION,
        livesRemaining,
        maxStreakInRun,
        xpEarnedFromAnswers,
        completionBonusXp,
        badgeBonusXp: allRunBadgeXp,
        totalXpEarned: xpEarnedFromAnswers + completionBonusXp + allRunBadgeXp,
        previousLevel: sessionStartLevelRef.current,
        newLevel: levelAfterInfo.level,
        newlyUnlockedBadges: allRunBadges,
      });

      setView('SUMMARY');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const queued: CelebrationItem[] = unlocked.map((badge) => ({ kind: 'badge', badge }));
      if (levelAfterInfo.level > levelBeforeFinish) {
        queued.push({
          kind: 'levelup',
          level: levelAfterInfo.level,
          rankTitle: levelAfterInfo.title,
          indonesianRank: levelAfterInfo.indonesianTitle,
        });
      }

      if (queued.length > 0) {
        playCelebrationSound();
        setCelebrationQueue((prev) => [...prev, ...queued]);
      } else {
        playSummarySound(!endedByLives && correctCount >= 5);
      }
    },
    [activeCategory, commitProgress, sessionQuestions.length],
  );

  const handleDismissCelebration = useCallback(() => {
    playTapSound();
    setCelebrationQueue((prev) => prev.slice(1));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = clearProgress();
    const withAudioPrefs: PlayerProgress = {
      ...fresh,
      soundEnabled: progressRef.current.soundEnabled,
      pianoMusicEnabled: progressRef.current.pianoMusicEnabled,
      musicVolume: progressRef.current.musicVolume,
    };
    commitProgress(withAudioPrefs);
    setSummaryData(null);
    setCelebrationQueue([]);
  }, [commitProgress]);

  const currentCelebration = celebrationQueue[0] ?? null;

  return (
    <div className="relative min-h-[100dvh] bg-[#0B162C] text-[#F7F1E3]">
      {/* Subtle low-opacity repeating Batik Kawung SVG texture */}
      <BatikKawungBackdrop />

      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <TopNav
          currentView={view}
          onNavigate={handleNavigate}
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSound}
          pianoMusicEnabled={progress.pianoMusicEnabled}
          isPianoPlaying={isPianoPlaying}
          onTogglePianoMusic={handleTogglePianoMusic}
          musicVolume={progress.musicVolume}
          onChangeMusicVolume={handleChangeMusicVolume}
          unlockedBadgeCount={Object.keys(progress.unlockedBadges).length}
          totalBadgeCount={BADGES.length}
          discoveredFactCount={progress.discoveredQuestionIds.length}
          totalFactCount={QUESTIONS.length}
          completedStoryCount={progress.completedStoryIds.length}
          totalStoryCount={STORIES.length}
        />

        <div className="flex-1">
          {view === 'HOME' && (
            <HomeView
              progress={progress}
              onStartQuiz={handleStartQuiz}
              onNavigate={handleNavigate}
              onOpenStory={handleOpenStory}
            />
          )}

          {view === 'MONOPOLY' && (
            <MonopolyView
              onAwardXp={handleAwardMonopolyXp}
              onFinishMatch={handleFinishMonopolyMatch}
              onGoHome={() => handleNavigate('HOME')}
              celebrationActive={currentCelebration !== null}
            />
          )}

          {view === 'STORIES' && (
            <StoriesView
              progress={progress}
              onCompleteStory={handleCompleteStory}
              onStartQuiz={handleStartQuiz}
              initialStoryId={initialStoryId}
              onClearInitialStory={() => setInitialStoryId(null)}
            />
          )}

          {view === 'PLAYING' && (
            <QuizView
              key={sessionKey}
              categoryId={activeCategory}
              questions={sessionQuestions}
              onRecordAnswer={handleRecordAnswer}
              onFinishSession={handleFinishSession}
              onExitToHome={() => handleNavigate('HOME')}
              celebrationActive={currentCelebration !== null}
              pianoMusicEnabled={progress.pianoMusicEnabled}
              onTogglePianoMusic={handleTogglePianoMusic}
            />
          )}

          {view === 'SUMMARY' && summaryData && (
            <SummaryView
              summary={summaryData}
              progress={progress}
              onPlayAgain={() => handleStartQuiz(activeCategory)}
              onGoHome={() => handleNavigate('HOME')}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'BADGES' && (
            <BadgesView progress={progress} onResetProgress={handleResetProgress} />
          )}

          {view === 'ALMANAC' && (
            <AlmanacView progress={progress} onStartQuiz={handleStartQuiz} />
          )}
        </div>

        {/* Quiet Footer (hidden during active quiz play) */}
        {view !== 'PLAYING' && (
          <footer className="hidden border-t border-[#D9A441]/15 py-6 text-center text-xs text-[#7E899E] md:block">
            Nusantara Quest · Warisan Budaya Indonesia · Progres tersimpan otomatis di browser
          </footer>
        )}
      </div>

      {/* Celebratory Badge & Level-Up Pop-Up Modal */}
      <CelebrationModal
        item={currentCelebration}
        remainingCount={celebrationQueue.length}
        onDismiss={handleDismissCelebration}
      />
    </div>
  );
}
