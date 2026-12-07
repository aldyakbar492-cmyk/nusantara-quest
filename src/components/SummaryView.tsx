import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Home, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { PlayerProgress, QuizSummaryData, ScreenView } from '../types/game';
import { getCategoryDisplayName, getLevelInfo } from '../utils/progression';
import { BatikDivider, OrnateFrame } from './BatikPatterns';
import { BadgeMedallion, CategoryIcon } from './CategoryIcons';

interface SummaryViewProps {
  summary: QuizSummaryData;
  progress: PlayerProgress;
  onPlayAgain: () => void;
  onGoHome: () => void;
  onNavigate: (view: ScreenView) => void;
}

export function SummaryView({
  summary,
  progress,
  onPlayAgain,
  onGoHome,
  onNavigate,
}: SummaryViewProps) {
  const [showReview, setShowReview] = useState(false);
  const rank = getLevelInfo(progress.xp);
  const leveledUp = summary.newLevel > summary.previousLevel;
  const accuracy =
    summary.outcomes.length > 0
      ? Math.round((summary.correctCount / summary.outcomes.length) * 100)
      : 0;

  const heading = summary.endedByLives
    ? 'Nyawa Habis'
    : summary.correctCount === 10
      ? 'Penguasaan Sempurna'
      : summary.correctCount >= 8
        ? 'Perjalanan Gemilang'
        : summary.correctCount >= 5
          ? 'Penjelajah Andal'
          : 'Terus Jelajahi';

  const subtitle = summary.endedByLives
    ? `Kamu berhasil membuka ${summary.outcomes.length} kisah budaya sebelum nyawa terakhirmu habis.`
    : summary.correctCount === 10
      ? 'Seluruh pertanyaan berhasil dijawab tepat lintas Nusantara.'
      : `Kamu telah menyelesaikan sesi kuis ${getCategoryDisplayName(summary.categoryId)}.`;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-14">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <OrnateFrame
          variant={summary.endedByLives ? 'crimson' : 'gold'}
          showParang
          innerClassName="p-6 sm:p-9 space-y-7"
        >
          {/* Header & Score Anchor */}
          <div className="flex flex-col items-center space-y-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F0CA75]/65 bg-[#0B162C]/85 text-[#F0CA75]">
              <CategoryIcon category={summary.categoryId} className="h-7 w-7" />
            </div>

            <p className="text-xs font-medium text-[#F0CA75]">
              {getCategoryDisplayName(summary.categoryId)} · Kuis Selesai
            </p>
            <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
              {heading}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#E3DAC8]">{subtitle}</p>

            {/* Primary Score Display */}
            <div className="pt-2">
              <div className="inline-flex items-baseline gap-2 font-display tabular-nums">
                <span className="text-5xl font-bold text-[#F0CA75] sm:text-6xl">
                  {summary.correctCount}
                </span>
                <span className="text-2xl text-[#D3CAB8]">/ {summary.totalQuestions}</span>
              </div>
              <p className="mt-1 text-xs text-[#D3CAB8] tabular-nums">
                Akurasi {accuracy}% · Beruntun terbaik {summary.maxStreakInRun} · Sisa{' '}
                {summary.livesRemaining} nyawa
              </p>
            </div>
          </div>

          <BatikDivider />

          {/* XP Breakdown Grid */}
          <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#D3CAB8]">XP Jawaban</p>
              <p className="mt-1 font-display text-xl font-bold text-[#F7F1E3] tabular-nums">
                +{summary.xpEarnedFromAnswers}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#D3CAB8]">Bonus Selesai</p>
              <p className="mt-1 font-display text-xl font-bold text-[#F7F1E3] tabular-nums">
                +{summary.completionBonusXp}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#D3CAB8]">Bonus Lencana</p>
              <p className="mt-1 font-display text-xl font-bold text-[#F7F1E3] tabular-nums">
                +{summary.badgeBonusXp}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#F0CA75]">Total Didapat</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#F0CA75] tabular-nums">
                +{summary.totalXpEarned} XP
              </p>
            </div>
          </div>

          {/* Updated Player Level Bar */}
          <div className="space-y-2.5 rounded-xl border border-[#D9A441]/25 bg-[#0B162C]/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-lg font-bold text-[#F7F1E3] tabular-nums">
                  Level {rank.level}
                </span>
                <span className="text-sm text-[#F0CA75]">
                  {rank.title} · {rank.indonesianTitle}
                </span>
                {leveledUp && (
                  <span className="text-xs font-semibold text-[#6EE7B7]">
                    (Naik dari Lv. {summary.previousLevel}!)
                  </span>
                )}
              </div>
              <span className="text-xs text-[#D3CAB8] tabular-nums">
                {rank.xpIntoLevel} / {rank.xpNeededForLevel} XP
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full border border-[#D9A441]/30 bg-[#0B162C]">
              <div
                className="relative h-full origin-left overflow-hidden rounded-full bg-gradient-to-r from-[#B8872E] via-[#D9A441] to-[#F3D282] transition-transform duration-700 ease-out"
                style={{ transform: `scaleX(${Math.max(0.03, rank.progressPercent / 100)})` }}
              >
                <div className="animate-gold-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
            </div>
          </div>

          {/* Newly Unlocked Badges in this Session */}
          {summary.newlyUnlockedBadges.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#F0CA75]">
                  Lencana Baru Terbuka ({summary.newlyUnlockedBadges.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('BADGES')}
                  className="text-xs font-medium text-[#D3CAB8] hover:text-[#F0CA75] hover:underline"
                >
                  Lihat semua lencana
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {summary.newlyUnlockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3.5 rounded-xl border border-[#F0CA75]/45 bg-[#0B162C]/75 p-3.5"
                  >
                    <BadgeMedallion icon={badge.icon} tier={badge.tier} unlocked size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#F7F1E3]">{badge.name}</p>
                      <p className="text-xs text-[#F0CA75] tabular-nums">+{badge.bonusXp} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/75 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap transition-all duration-150 hover:from-[#ECC064] hover:to-[#C89435] active:scale-[0.985]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Main Lagi</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#D9A441]/40 bg-[#11203D] px-6 py-3 text-sm font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors duration-150 hover:border-[#F0CA75]/70 hover:bg-[#172B4F] active:scale-[0.985]"
            >
              <Home className="h-4 w-4 text-[#D9A441]" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        </OrnateFrame>
      </motion.div>

      {/* Expandable Round Review & Fun Facts */}
      <section className="rounded-2xl border border-[#D9A441]/25 bg-[#11203D]/90">
        <button
          type="button"
          onClick={() => setShowReview((prev) => !prev)}
          className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#172B4F]/60"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[#F7F1E3]">
              Tinjau Pertanyaan & Fakta Budaya
            </h2>
            <p className="text-xs text-[#9C9484] tabular-nums">
              {summary.outcomes.length} soal dijawab pada sesi ini
            </p>
          </div>
          {showReview ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-[#D9A441]" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-[#D9A441]" />
          )}
        </button>

        {showReview && (
          <div className="divide-y divide-[#D9A441]/15 border-t border-[#D9A441]/20 px-5">
            {summary.outcomes.map((item, idx) => (
              <div key={item.question.id} className="space-y-2 py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#F7F1E3]">
                    <span className="mr-1.5 text-[#D9A441] tabular-nums">{idx + 1}.</span>
                    {item.question.question}
                  </p>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                      item.isCorrect ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>+{item.totalXpGained} XP</span>
                      </>
                    ) : (
                      <>
                        <X className="h-3.5 w-3.5" />
                        <span>{item.isTimeout ? 'Waktu habis' : 'Keliru'}</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="text-xs text-[#D3CAB8]">
                  Jawaban:{' '}
                  <strong className="font-semibold text-[#F0CA75]">
                    {item.question.correctAnswer}
                  </strong>
                  {!item.isCorrect && item.selectedOption && (
                    <span className="text-[#9C9484]"> · Pilihanmu: {item.selectedOption}</span>
                  )}
                </p>
                <p className="text-xs leading-relaxed text-[#C2B9A8]">{item.question.funFact}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
