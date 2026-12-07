import { useState } from 'react';
import { ArrowRight, Dices, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { BADGES } from '../data/badges';
import { CATEGORIES, HERO_BANNER_IMAGE } from '../data/categories';
import { QUESTIONS, QUESTIONS_PER_SESSION, SECONDS_PER_QUESTION, STARTING_LIVES } from '../data/questions';
import { STORIES } from '../data/stories';
import type { CategoryMeta, PlayerProgress, QuizCategoryId, ScreenView } from '../types/game';
import { getLevelInfo } from '../utils/progression';
import { BatikDivider, BatikParangOverlay, OrnateFrame } from './BatikPatterns';
import { CategoryIcon, CoreCategoryFallbackPattern, NusantaraCrestIcon } from './CategoryIcons';

interface HomeViewProps {
  progress: PlayerProgress;
  onStartQuiz: (categoryId: QuizCategoryId) => void;
  onNavigate: (view: ScreenView) => void;
  onOpenStory: (storyId: string) => void;
}

function CategoryCard({
  category,
  bestScore,
  played,
  discoveredInCat,
  totalInCat,
  onSelect,
  index,
}: {
  category: CategoryMeta;
  bestScore: number;
  played: number;
  discoveredInCat: number;
  totalInCat: number;
  onSelect: () => void;
  index: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.04 * index, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#D9A441]/30 bg-[#11203D] text-left transition-all duration-200 hover:border-[#F0CA75]/75 hover:bg-[#15284A] active:scale-[0.985]"
    >
      {/* Top gold micro-corner indicator on hover */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D1A33]">
        {!imgFailed ? (
          <img
            src={category.imagePath}
            alt={category.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <CoreCategoryFallbackPattern category={category.id} />
        )}
        {/* Measured scrim for crisp WCAG contrast */}
        <div
          className={`absolute inset-0 bg-gradient-to-t ${category.accentGradient}`}
          aria-hidden="true"
        />

        {/* Custom Heritage SVG Icon inset at bottom-left of artwork */}
        <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F0CA75]/55 bg-[#0B162C]/85 text-[#F0CA75] backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
            <CategoryIcon category={category.id} className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-xl leading-tight font-bold text-[#F7F1E3]">
              {category.name}
            </h3>
            <p className="text-xs text-[#F0CA75]/90">{category.indonesianName}</p>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="space-y-2">
          <p className="text-sm leading-relaxed text-[#D3CAB8]">{category.shortDesc}</p>
          <p className="text-xs text-[#9C9484]">{category.regionsHint}</p>
        </div>

        <div className="space-y-3">
          {/* Thin mastery bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#9C9484] tabular-nums">
              <span>{played > 0 ? `Terbaik ${bestScore}/10` : 'Belum dimainkan'}</span>
              <span>
                {discoveredInCat}/{totalInCat} fakta
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B162C]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B8872E] to-[#F0CA75] transition-transform duration-300 origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.02, bestScore / QUESTIONS_PER_SESSION)})`,
                  opacity: played > 0 ? 1 : 0.2,
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#D9A441]/15 pt-3 text-sm font-semibold text-[#F0CA75]">
            <span className="whitespace-nowrap">Mulai Kuis</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    </motion.button>
  );
}

export function HomeView({ progress, onStartQuiz, onNavigate, onOpenStory }: HomeViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const rank = getLevelInfo(progress.xp);
  const unlockedCount = Object.keys(progress.unlockedBadges).length;
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-5 pb-24 sm:px-6 sm:pt-8 md:pb-12 lg:space-y-10 lg:px-8">
      {/* Top Hero Split: Panoramic Nusantara Banner + Ornate Player Level Card */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Dominant Hero Visual Anchor */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-2xl border border-[#D9A441]/40 bg-[#11203D] sm:min-h-[340px] lg:col-span-7"
        >
          {!heroFailed ? (
            <img
              src={HERO_BANNER_IMAGE}
              alt="Ilustrasi senja panorama stupa Candi Borobudur dan pura meru Bali di bawah langit bermotif batik emas"
              referrerPolicy="no-referrer"
              onError={() => setHeroFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#6E1321] via-[#11203D] to-[#0B162C]">
              <BatikParangOverlay opacityClass="opacity-15" />
            </div>
          )}

          {/* Measured contrast scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B162C] via-[#0B162C]/65 to-[#0B162C]/25"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col gap-4 p-6 sm:p-8">
            <p className="text-xs font-medium text-[#F0CA75]">
              Kuis Budaya Indonesia · {QUESTIONS.length} Kisah Terkurasi
            </p>
            <h1 className="max-w-xl font-display text-3xl leading-[1.12] font-bold tracking-tight text-[#F7F1E3] sm:text-4xl lg:text-[2.65rem]">
              Jelajahi Warisan Budaya Hidup Nusantara
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-[#E3DAC8] sm:text-[15px]">
              Uji wawasanmu tentang hidangan daerah, wastra batik tulis, dentang gamelan perunggu,
              dan tarian klasik dari berbagai penjuru kepulauan Indonesia.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onStartQuiz('mixed')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-[#F0CA75]/65 bg-gradient-to-b from-[#9E2132] to-[#731422] px-6 py-3 text-sm font-semibold text-[#F7F1E3] whitespace-nowrap shadow-[0_10px_25px_-8px_rgba(143,29,44,0.8)] transition-all duration-150 hover:from-[#B2263A] hover:to-[#821827] active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-current text-[#F0CA75]" />
                <span>Main Campuran Nusantara</span>
              </button>
              <span className="text-xs text-[#D3CAB8] tabular-nums">
                {QUESTIONS_PER_SESSION} soal · {SECONDS_PER_QUESTION} dtk/soal · {STARTING_LIVES}{' '}
                nyawa
              </span>
            </div>
          </div>
        </motion.div>

        {/* Ornate Player Level & XP Bar Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <OrnateFrame
            variant="indigo"
            className="h-full"
            innerClassName="flex h-full flex-col justify-between gap-6 p-6 sm:p-7"
          >
            {/* Level Header */}
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#F0CA75]/70 bg-gradient-to-b from-[#8F1D2C] to-[#560F1A] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.6)]">
                <span className="text-[10px] font-medium text-[#F0CA75]/90">Level</span>
                <span className="font-display text-2xl leading-none font-bold text-[#F7F1E3] tabular-nums">
                  {rank.level}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#D9A441]">Peringkat Budaya</p>
                <h2 className="truncate font-display text-2xl font-bold text-[#F7F1E3]">
                  {rank.title}
                </h2>
                <p className="text-xs italic text-[#D3CAB8]">{rank.indonesianTitle}</p>
              </div>
              <NusantaraCrestIcon className="hidden h-8 w-8 shrink-0 text-[#D9A441]/35 sm:block" />
            </div>

            {/* XP Progress Bar */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F0CA75] tabular-nums">
                  {progress.xp.toLocaleString('id-ID')} Total XP
                </span>
                <span className="text-[#D3CAB8] tabular-nums">
                  {rank.xpIntoLevel} / {rank.xpNeededForLevel} XP ke Level {rank.level + 1}
                </span>
              </div>

              <div
                className="relative h-3.5 w-full overflow-hidden rounded-full border border-[#D9A441]/35 bg-[#0B162C]"
                role="progressbar"
                aria-valuenow={rank.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progres pengalaman level pemain"
              >
                <div
                  className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#B8872E] via-[#D9A441] to-[#F3D282] transition-transform duration-500 ease-out origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0.03, rank.progressPercent / 100)})`,
                  }}
                >
                  <div className="animate-gold-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                </div>
              </div>

              <p className="text-xs text-[#9C9484]">
                Jawab benar berturut-turut untuk membuka pengganda hingga <strong className="font-semibold text-[#F0CA75]">kombo 3× XP</strong>.
              </p>
            </div>

            {/* Clean Hairline-Divided Player Metrics (Zero static pill enclosures) */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#D9A441]/20 pt-5 sm:grid-cols-4 lg:grid-cols-2">
              <div>
                <p className="text-xs text-[#9C9484]">Rekor Beruntun</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#F7F1E3] tabular-nums">
                  {progress.bestStreak}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9C9484]">Akurasi</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#F7F1E3] tabular-nums">
                  {progress.totalAnswered > 0 ? `${accuracy}%` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9C9484]">Kuis Selesai</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-[#F7F1E3] tabular-nums">
                  {progress.quizzesCompleted}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#9C9484]">Lencana Diraih</p>
                <button
                  type="button"
                  onClick={() => onNavigate('BADGES')}
                  className="mt-0.5 inline-flex items-baseline gap-1 font-display text-2xl font-bold text-[#F0CA75] tabular-nums hover:underline"
                >
                  <span>{unlockedCount}</span>
                  <span className="font-sans text-sm font-normal text-[#9C9484]">
                    /{BADGES.length}
                  </span>
                </button>
              </div>
            </div>
          </OrnateFrame>
        </motion.div>
      </section>

      <BatikDivider />

      {/* Quiz Mode: Four Cultural Categories */}
      <section aria-labelledby="categories-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#D9A441]">Mode Kuis</p>
            <h2
              id="categories-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F7F1E3] sm:text-3xl"
            >
              Pilih Kategori Budaya
            </h2>
          </div>
          <p className="text-sm text-[#D3CAB8]">
            10 soal acak · Fakta budaya menarik terbuka setelah setiap jawaban
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category, idx) => {
            const catRecord = progress.categories[category.id];
            const catQuestions = QUESTIONS.filter((q) => q.category === category.id);
            const discoveredInCat = catQuestions.filter((q) =>
              progress.discoveredQuestionIds.includes(q.id),
            ).length;

            return (
              <CategoryCard
                key={category.id}
                category={category}
                bestScore={catRecord.bestScore}
                played={catRecord.played}
                discoveredInCat={discoveredInCat}
                totalInCat={catQuestions.length}
                onSelect={() => onStartQuiz(category.id)}
                index={idx}
              />
            );
          })}
        </div>
      </section>

      {/* Monopoli Nusantara Board Game Invitation */}
      <section aria-labelledby="monopoly-teaser-heading">
        <OrnateFrame variant="gold" showParang innerClassName="p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F0CA75]/65 bg-gradient-to-b from-[#8F1D2C] to-[#5A0E19] text-[#F0CA75] shadow-[0_8px_18px_-6px_rgba(0,0,0,0.55)]">
                <Dices className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#F0CA75]">Permainan Papan Interaktif</p>
                <h2
                  id="monopoly-teaser-heading"
                  className="font-display text-2xl font-bold text-[#F7F1E3]"
                >
                  Monopoli Nusantara
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-[#E3DAC8]">
                  Kelilingi 20 petak ikonik dari Aceh hingga Raja Ampat, bangun Sanggar dan Keraton
                  Agung, serta jawab kuis budaya untuk diskon pembelian 30% dan bonus XP.
                </p>
                <p className="text-xs text-[#D3CAB8] tabular-nums">
                  20 Petak · Solo vs Bot / 2–4 Lokal · Diskon Kuis 30%
                  {progress.monopolyPlayed > 0 &&
                    ` · ${progress.monopolyWins} menang / ${progress.monopolyPlayed} main`}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('MONOPOLY')}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/75 bg-[#0B162C] px-5 py-3 text-sm font-semibold text-[#F0CA75] whitespace-nowrap transition-all duration-150 hover:bg-[#172B4F] hover:text-[#F7F1E3] active:scale-[0.98] md:w-auto"
              >
                <Dices className="h-4 w-4" />
                <span>Main Monopoli</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </OrnateFrame>
      </section>

      {/* Curated Cultural Journey Stories Showcase */}
      <section aria-labelledby="stories-teaser-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#D9A441]">Cerita Perjalanan</p>
            <h2
              id="stories-teaser-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F7F1E3]"
            >
              Kisah Warisan Nusantara
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('STORIES')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F0CA75] whitespace-nowrap hover:underline"
          >
            <span>
              Lihat Semua ({progress.completedStoryIds.length}/{STORIES.length})
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <OrnateFrame variant="crimson" showParang innerClassName="p-4 sm:p-5">
          <div className="divide-y divide-[#D9A441]/20">
            {STORIES.map((story) => {
              const isDone = progress.completedStoryIds.includes(story.id);
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onOpenStory(story.id)}
                  className="group flex min-h-[60px] w-full items-center justify-between gap-4 py-3 text-left transition-colors first:pt-1 last:pb-1 hover:opacity-95"
                >
                  <div className="flex min-w-0 items-baseline gap-3.5">
                    <span className="shrink-0 font-display text-lg font-bold text-[#F0CA75] tabular-nums">
                      {story.chapterNumber}.
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-[#F7F1E3] group-hover:text-[#F0CA75] sm:text-lg">
                        {story.title}
                      </p>
                      <p className="truncate text-xs text-[#E3DAC8]/85">
                        {story.regionLabel} · “{story.quote}”
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                    <span className={isDone ? 'text-[#6EE7B7]' : 'text-[#F0CA75] tabular-nums'}>
                      {isDone ? 'Selesai' : `+${story.xpReward} XP`}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#F0CA75] transition-transform duration-150 group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </OrnateFrame>
      </section>

      {/* Secondary Quiet Almanac & How-to-Play Strip */}
      <section className="grid grid-cols-1 gap-5 border-t border-[#D9A441]/20 pt-7 md:grid-cols-3 md:gap-8">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">Ritme 15 Detik</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#D3CAB8]">
            Jawab sigap sebelum lingkaran emas habis. Setiap detik yang tersisa memberi tambahan
            bonus XP ke skormu.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
            Beruntun & Pengganda
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#D3CAB8]">
            Rangkai 3, 5, 7, atau 10 jawaban benar berturut-turut untuk menaikkan kombo dari 1,5×
            hingga 3× XP.
          </p>
        </div>
        <div className="flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
              Pustaka Budaya
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#D3CAB8]">
              Setiap soal membuka catatan budaya permanen yang tersimpan di browsermu (
              <span className="font-medium text-[#F0CA75] tabular-nums">
                {progress.discoveredQuestionIds.length}/{QUESTIONS.length}
              </span>{' '}
              terkumpul).
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('ALMANAC')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F0CA75] hover:underline"
            >
              <span>Buka Pustaka</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
