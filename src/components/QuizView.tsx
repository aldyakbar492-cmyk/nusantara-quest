import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Flame,
  Heart,
  MapPin,
  Music,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SECONDS_PER_QUESTION, STARTING_LIVES } from '../data/questions';
import type { AnswerOutcome, QuizCategoryId, SessionQuestion } from '../types/game';
import {
  calculateAnswerXp,
  getCategoryDisplayName,
  getComboMultiplier,
} from '../utils/progression';
import {
  playCorrectSound,
  playTapSound,
  playTickSound,
  playWrongSound,
} from '../utils/sound';
import { OrnateFrame } from './BatikPatterns';
import { CategoryIcon } from './CategoryIcons';

interface QuizViewProps {
  categoryId: QuizCategoryId;
  questions: SessionQuestion[];
  onRecordAnswer: (outcome: AnswerOutcome) => void;
  onFinishSession: (outcomes: AnswerOutcome[], livesRemaining: number, endedByLives: boolean) => void;
  onExitToHome: () => void;
  celebrationActive: boolean;
  pianoMusicEnabled: boolean;
  onTogglePianoMusic: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const DIFFICULTY_LABELS = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
} as const;

export function QuizView({
  categoryId,
  questions,
  onRecordAnswer,
  onFinishSession,
  onExitToHome,
  celebrationActive,
  pianoMusicEnabled,
  onTogglePianoMusic,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [streak, setStreak] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(SECONDS_PER_QUESTION * 1000);
  const [currentOutcome, setCurrentOutcome] = useState<AnswerOutcome | null>(null);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);
  const [shakeCard, setShakeCard] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const lastTickSecondRef = useRef<number>(SECONDS_PER_QUESTION);
  const lockedRef = useRef<boolean>(false);
  const factSectionRef = useRef<HTMLDivElement | null>(null);

  const currentQuestion = questions[currentIndex];
  const isAnswered = currentOutcome !== null;
  const totalQuestions = questions.length;
  const isLastStep = currentIndex >= totalQuestions - 1 || lives <= 0;

  // Submit answer (selectedOption === null means timeout)
  const submitAnswer = useCallback(
    (selectedOption: string | null, remainingMs: number) => {
      if (lockedRef.current || !currentQuestion) return;
      lockedRef.current = true;

      const isTimeout = selectedOption === null;
      const isCorrect = !isTimeout && selectedOption === currentQuestion.correctAnswer;
      const secondsRemaining = Math.max(0, Math.ceil(remainingMs / 1000));
      const nextStreak = isCorrect ? streak + 1 : 0;
      const xpBreakdown = calculateAnswerXp(isCorrect, secondsRemaining, nextStreak);

      const outcome: AnswerOutcome = {
        question: currentQuestion,
        selectedOption,
        isCorrect,
        isTimeout,
        secondsRemaining,
        ...xpBreakdown,
        streakAfter: nextStreak,
      };

      setCurrentOutcome(outcome);
      setOutcomes((prev) => [...prev, outcome]);
      setStreak(nextStreak);

      if (isCorrect) {
        playCorrectSound(nextStreak);
      } else {
        playWrongSound();
        setLives((prev) => Math.max(0, prev - 1));
        setShakeCard(true);
        window.setTimeout(() => setShakeCard(false), 380);
      }

      onRecordAnswer(outcome);
    },
    [currentQuestion, onRecordAnswer, streak],
  );

  // Smooth 15-second countdown timer per question
  useEffect(() => {
    if (isAnswered || showExitConfirm || celebrationActive) return;

    const intervalMs = 50;
    const timer = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        const next = Math.max(0, prev - intervalMs);
        const secCeil = Math.ceil(next / 1000);

        if (secCeil !== lastTickSecondRef.current && secCeil > 0 && secCeil <= 5) {
          lastTickSecondRef.current = secCeil;
          playTickSound(secCeil <= 3);
        }

        if (next <= 0) {
          window.clearInterval(timer);
          submitAnswer(null, 0);
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isAnswered, showExitConfirm, celebrationActive, submitAnswer]);

  // Gently scroll fun-fact into view on compact mobile screens once revealed
  useEffect(() => {
    if (currentOutcome && factSectionRef.current) {
      const el = factSectionRef.current;
      const timeout = window.setTimeout(() => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > window.innerHeight - 12) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 120);
      return () => window.clearTimeout(timeout);
    }
  }, [currentOutcome]);

  const handleNext = useCallback(() => {
    if (!currentOutcome || celebrationActive) return;
    playTapSound();

    if (lives <= 0) {
      onFinishSession(outcomes, 0, true);
      return;
    }

    if (currentIndex >= totalQuestions - 1) {
      onFinishSession(outcomes, lives, false);
      return;
    }

    lockedRef.current = false;
    lastTickSecondRef.current = SECONDS_PER_QUESTION;
    setCurrentOutcome(null);
    setTimeLeftMs(SECONDS_PER_QUESTION * 1000);
    setCurrentIndex((prev) => prev + 1);
  }, [
    celebrationActive,
    currentIndex,
    currentOutcome,
    lives,
    onFinishSession,
    outcomes,
    totalQuestions,
  ]);

  // Keyboard shortcuts (1-4 to answer, Enter/Space to advance, Esc to pause/exit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (celebrationActive) return;
      if (e.key === 'Escape') {
        setShowExitConfirm((prev) => !prev);
        return;
      }
      if (showExitConfirm) return;

      if (!isAnswered && currentQuestion) {
        const keyNum = Number(e.key);
        if (keyNum >= 1 && keyNum <= 4) {
          const opt = currentQuestion.shuffledOptions[keyNum - 1];
          if (opt) {
            e.preventDefault();
            submitAnswer(opt, timeLeftMs);
          }
        }
      } else if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    celebrationActive,
    currentQuestion,
    handleNext,
    isAnswered,
    showExitConfirm,
    submitAnswer,
    timeLeftMs,
  ]);

  if (!currentQuestion) return null;

  const secondsDisplay = Math.ceil(timeLeftMs / 1000);
  const timerRatio = Math.max(0, Math.min(1, timeLeftMs / (SECONDS_PER_QUESTION * 1000)));
  const isUrgent = !isAnswered && secondsDisplay <= 5;
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - timerRatio);
  const activeMultiplier = getComboMultiplier(streak);
  const sessionXpSoFar = outcomes.reduce((sum, o) => sum + o.totalXpGained, 0);

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-3xl flex-col px-4 pt-4 pb-8 sm:px-6 sm:pt-6">
      {/* Compact Unobtrusive Quiz HUD */}
      <header className="space-y-3 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowExitConfirm(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D9A441]/25 bg-[#11203D]/90 px-3 py-2 text-xs font-medium text-[#D3CAB8] whitespace-nowrap transition-colors hover:border-[#D9A441]/55 hover:text-[#F7F1E3]"
            >
              <ArrowLeft className="h-4 w-4 text-[#D9A441]" />
              <span>Keluar</span>
            </button>
            <button
              type="button"
              onClick={onTogglePianoMusic}
              aria-label={pianoMusicEnabled ? 'Matikan musik piano' : 'Aktifkan musik piano'}
              title={pianoMusicEnabled ? 'Musik piano aktif' : 'Musik piano mati'}
              className={`inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg border transition-colors ${
                pianoMusicEnabled
                  ? 'border-[#D9A441]/45 bg-[#11203D]/90 text-[#F0CA75] hover:border-[#F0CA75]'
                  : 'border-[#243C66] bg-[#0D1A33]/90 text-[#7E899E] hover:text-[#D3CAB8]'
              }`}
            >
              {pianoMusicEnabled ? (
                <Music className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Center Category & Question Counter */}
          <div className="flex min-w-0 items-center gap-2 text-center">
            <CategoryIcon category={categoryId} className="hidden h-4 w-4 shrink-0 text-[#D9A441] sm:block" />
            <span className="truncate text-sm font-semibold text-[#F7F1E3]">
              {getCategoryDisplayName(categoryId)}
            </span>
            <span className="text-xs text-[#9C9484]" aria-hidden="true">
              ·
            </span>
            <span className="shrink-0 text-xs font-semibold text-[#F0CA75] tabular-nums">
              {currentIndex + 1}/{totalQuestions}
            </span>
          </div>

          {/* 3 Player Lives (Hearts + explicit numeric count) */}
          <div
            className="flex min-h-[44px] items-center gap-1.5 px-1"
            aria-label={`${lives} dari ${STARTING_LIVES} nyawa tersisa`}
          >
            <div className="flex items-center gap-1">
              {Array.from({ length: STARTING_LIVES }).map((_, idx) => {
                const active = idx < lives;
                return (
                  <Heart
                    key={idx}
                    className={`h-5 w-5 transition-all duration-200 ${
                      active
                        ? 'scale-100 fill-[#D6364B] text-[#F59EA9]'
                        : 'scale-90 fill-transparent text-[#46597D]'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-semibold text-[#D3CAB8] tabular-nums">
              {lives}/{STARTING_LIVES}
            </span>
          </div>
        </div>

        {/* 10-Segment Question Progress Strip */}
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${totalQuestions}, minmax(0, 1fr))` }}
          aria-label={`Pertanyaan ${currentIndex + 1} dari ${totalQuestions}`}
        >
          {questions.map((q, idx) => {
            const past = outcomes[idx];
            let barClass = 'bg-[#1C3057]';
            if (past) {
              barClass = past.isCorrect ? 'bg-[#2AA876]' : 'bg-[#C83246]';
            } else if (idx === currentIndex) {
              barClass = 'bg-[#F0CA75]';
            }
            return (
              <div
                key={q.id}
                className={`h-1.5 rounded-full transition-colors duration-200 ${barClass}`}
              />
            );
          })}
        </div>

        {/* Sub-HUD: Session XP & Active Combo Multiplier */}
        <div className="flex items-center justify-between text-xs text-[#D3CAB8] tabular-nums">
          <span>
            XP Sesi: <strong className="font-semibold text-[#F0CA75]">+{sessionXpSoFar}</strong>
          </span>
          <div className="flex items-center gap-2">
            {streak >= 2 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#F0CA75]">
                <Flame className="h-3.5 w-3.5 fill-[#D9A441] text-[#F0CA75]" />
                <span>
                  {streak} Beruntun · {activeMultiplier}× XP
                </span>
              </span>
            ) : (
              <span className="text-[#9C9484]">
                Kombo: {activeMultiplier}× · Beruntun {streak}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Quiz Arena */}
      <main className="flex flex-1 flex-col gap-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={shakeCard ? 'animate-shake' : ''}
          >
            <OrnateFrame
              variant="indigo"
              innerClassName="p-5 sm:p-8 space-y-6"
            >
              {/* Card Top Row: Unboxed Origin Metadata + 15s Circular Countdown Timer */}
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#F0CA75]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{currentQuestion.region}</span>
                    <span className="text-[#9C9484]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#D3CAB8]">
                      {DIFFICULTY_LABELS[currentQuestion.difficulty]}
                    </span>
                  </div>
                  <p className="text-xs text-[#9C9484]">
                    Pertanyaan {currentIndex + 1} dari {totalQuestions}
                    {categoryId === 'mixed'
                      ? ` · ${getCategoryDisplayName(currentQuestion.category)}`
                      : ''}
                  </p>
                </div>

                {/* Circular SVG Countdown Timer */}
                <div
                  className="relative flex shrink-0 items-center justify-center"
                  role="timer"
                  aria-live="off"
                  aria-label={`Tersisa ${secondsDisplay} detik`}
                >
                  <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      stroke="#1D325A"
                      strokeWidth="4"
                      fill="#0B162C"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      stroke={
                        isAnswered
                          ? currentOutcome.isCorrect
                            ? '#2AA876'
                            : '#C83246'
                          : isUrgent
                            ? '#E04458'
                            : '#D9A441'
                      }
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`text-sm leading-none font-bold tabular-nums ${
                        isUrgent ? 'text-[#FDA4AF]' : 'text-[#F7F1E3]'
                      }`}
                    >
                      {secondsDisplay}s
                    </span>
                  </div>
                </div>
              </div>

              {/* Thin horizontal timer bar for immediate peripheral readability */}
              <div className="h-1 w-full overflow-hidden rounded-full bg-[#0B162C]">
                <div
                  className={`h-full origin-left rounded-full transition-colors duration-150 ${
                    isUrgent ? 'bg-[#E04458]' : 'bg-[#D9A441]'
                  }`}
                  style={{ transform: `scaleX(${timerRatio})` }}
                />
              </div>

              {/* Question Headline */}
              <h1 className="font-display text-xl leading-snug font-bold text-[#F7F1E3] sm:text-2xl sm:leading-snug">
                {currentQuestion.question}
              </h1>

              {/* 4 Thumb-Friendly Answer Choices */}
              <div className="grid grid-cols-1 gap-3 pt-1">
                {currentQuestion.shuffledOptions.map((option, idx) => {
                  const isCorrectOption = option === currentQuestion.correctAnswer;
                  const isSelected = currentOutcome?.selectedOption === option;

                  let buttonClasses =
                    'border-[#D9A441]/25 bg-[#0D1A33]/90 text-[#F7F1E3] hover:border-[#F0CA75]/75 hover:bg-[#172B4F] active:scale-[0.99]';
                  let letterClasses =
                    'border-[#D9A441]/40 bg-[#11203D] text-[#F0CA75]';
                  let stateLabel: string | null = null;

                  if (isAnswered) {
                    if (isCorrectOption) {
                      buttonClasses =
                        'border-[#34D399]/80 bg-[#10382E] text-[#ECFDF5]';
                      letterClasses =
                        'border-[#34D399] bg-[#1F8A65] text-white';
                      stateLabel = 'Benar';
                    } else if (isSelected && !isCorrectOption) {
                      buttonClasses =
                        'border-[#F43F5E]/80 bg-[#471320] text-[#FFF1F2]';
                      letterClasses =
                        'border-[#FB7185] bg-[#C83246] text-white';
                      stateLabel = 'Pilihanmu';
                    } else {
                      buttonClasses =
                        'border-[#243C66]/50 bg-[#0B162C]/55 text-[#8792A6] opacity-65';
                      letterClasses =
                        'border-[#243C66] bg-[#0B162C] text-[#6D7991]';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => submitAnswer(option, timeLeftMs)}
                      className={`group flex min-h-[58px] w-full items-center justify-between gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 ${buttonClasses} disabled:cursor-default`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-colors ${letterClasses}`}
                        >
                          {isAnswered && isCorrectOption ? (
                            <Check className="h-4 w-4" strokeWidth={2.6} />
                          ) : isAnswered && isSelected ? (
                            <X className="h-4 w-4" strokeWidth={2.6} />
                          ) : (
                            OPTION_LETTERS[idx]
                          )}
                        </span>
                        <span className="text-sm leading-snug font-medium sm:text-[15px]">
                          {option}
                        </span>
                      </div>

                      {stateLabel && (
                        <span
                          className={`shrink-0 text-xs font-semibold whitespace-nowrap ${
                            isCorrectOption ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'
                          }`}
                        >
                          {stateLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </OrnateFrame>
          </motion.div>
        </AnimatePresence>

        {/* Educational Cultural Fun Fact Card — revealed after EVERY answer */}
        <AnimatePresence>
          {currentOutcome && (
            <motion.div
              ref={factSectionRef}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              <OrnateFrame
                variant={currentOutcome.isCorrect ? 'gold' : 'crimson'}
                showParang={!currentOutcome.isCorrect}
                innerClassName="p-5 sm:p-6 space-y-4"
              >
                {/* Feedback Banner & XP Breakdown */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A441]/25 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        currentOutcome.isCorrect
                          ? 'bg-[#1F8A65] text-white'
                          : 'bg-[#8F1D2C] text-[#FDA4AF] border border-[#FDA4AF]/40'
                      }`}
                    >
                      {currentOutcome.isCorrect ? (
                        <Check className="h-4 w-4" strokeWidth={2.8} />
                      ) : currentOutcome.isTimeout ? (
                        <Clock className="h-4 w-4" />
                      ) : (
                        <X className="h-4 w-4" strokeWidth={2.8} />
                      )}
                    </span>
                    <div>
                      <p className="font-display text-lg leading-tight font-bold text-[#F7F1E3]">
                        {currentOutcome.isCorrect
                          ? currentOutcome.streakAfter >= 3
                            ? `Hebat! ${currentOutcome.streakAfter} berturut-turut`
                            : 'Jawaban Benar'
                          : currentOutcome.isTimeout
                            ? 'Waktu Habis'
                            : 'Kurang Tepat'}
                      </p>
                      <p className="text-xs text-[#D3CAB8]">
                        {currentOutcome.isCorrect
                          ? `${currentOutcome.baseXp} dasar + ${currentOutcome.speedBonus} bonus cepat${
                              currentOutcome.multiplier > 1
                                ? ` × ${currentOutcome.multiplier}× kombo`
                                : ''
                            }`
                          : lives === 0
                            ? 'Nyawa habis · Catatan budaya terakhir terbuka'
                            : `1 nyawa berkurang · ${lives} tersisa`}
                      </p>
                    </div>
                  </div>

                  {currentOutcome.isCorrect && (
                    <div className="text-right tabular-nums">
                      <span className="font-display text-2xl font-bold text-[#F0CA75]">
                        +{currentOutcome.totalXpGained}
                      </span>
                      <span className="ml-1 text-xs font-semibold text-[#F0CA75]">XP</span>
                    </div>
                  )}
                </div>

                {/* Fun Fact Educational Copy */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#F0CA75]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Fakta Budaya · {currentQuestion.culturalTerm}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#F7F1E3]/95 sm:text-[15px]">
                    {currentQuestion.funFact}
                  </p>
                </div>

                {/* Thumb-friendly Continue Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/75 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap shadow-[0_8px_22px_-6px_rgba(217,164,65,0.45)] transition-all duration-150 hover:from-[#ECC064] hover:to-[#C89435] active:scale-[0.985]"
                  >
                    <span>
                      {lives <= 0
                        ? 'Lihat Hasil'
                        : isLastStep
                          ? 'Selesaikan Kuis'
                          : 'Pertanyaan Berikutnya'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </OrnateFrame>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet desktop keyboard hint */}
        <p className="mt-auto hidden pt-2 text-center text-xs text-[#7E899E] md:block">
          Tombol 1–4 untuk memilih · Enter untuk lanjut · Esc untuk jeda
        </p>
      </main>

      {/* Safe In-App Exit Confirmation Modal (no window.confirm) */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-sm"
            >
              <OrnateFrame variant="indigo" innerClassName="p-6 space-y-5 text-center">
                <div className="space-y-2">
                  <h2
                    id="exit-dialog-title"
                    className="font-display text-2xl font-bold text-[#F7F1E3]"
                  >
                    Keluar dari Kuis?
                  </h2>
                  <p className="text-sm leading-relaxed text-[#D3CAB8]">
                    Waktu sedang dijeda. XP dari soal yang sudah dijawab tetap tersimpan, namun
                    sesi 10 soal ini akan diakhiri.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShowExitConfirm(false)}
                    className="min-h-[46px] rounded-xl border border-[#F0CA75]/65 bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] whitespace-nowrap transition-colors hover:bg-[#EBC063]"
                  >
                    Lanjutkan
                  </button>
                  <button
                    type="button"
                    onClick={onExitToHome}
                    className="min-h-[46px] rounded-xl border border-[#D9A441]/30 bg-[#172B4F] px-4 py-2.5 text-sm font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors hover:bg-[#8F1D2C]"
                  >
                    Keluar Kuis
                  </button>
                </div>
              </OrnateFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
