import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Play,
  Quote,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { STORIES } from '../data/stories';
import type { CulturalStory, PlayerProgress, QuizCategoryId } from '../types/game';
import { getCategoryDisplayName } from '../utils/progression';
import { playTapSound } from '../utils/sound';
import { BatikDivider, BatikParangOverlay, OrnateFrame } from './BatikPatterns';
import { CategoryIcon } from './CategoryIcons';

interface StoriesViewProps {
  progress: PlayerProgress;
  onCompleteStory: (story: CulturalStory) => void;
  onStartQuiz: (categoryId: QuizCategoryId) => void;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
}

type ReaderMode = 'slides' | 'full';

function StoryArtwork({
  story,
  className = 'aspect-[16/9]',
  priorityHover = false,
}: {
  story: CulturalStory;
  className?: string;
  priorityHover?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [story.imagePath]);

  return (
    <div className={`relative w-full overflow-hidden bg-[#0D1A33] ${className}`}>
      {!failed ? (
        <img
          src={story.imagePath}
          alt={story.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover object-center ${
            priorityHover ? 'transition-transform duration-500 ease-out group-hover:scale-105' : ''
          }`}
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#6E1321] via-[#11203D] to-[#0B162C] text-[#D9A441]/70">
          <BatikParangOverlay opacityClass="opacity-15" />
          <CategoryIcon category={story.linkedCategory} className="h-12 w-12" />
        </div>
      )}
    </div>
  );
}

export function StoriesView({
  progress,
  onCompleteStory,
  onStartQuiz,
  initialStoryId = null,
  onClearInitialStory,
}: StoriesViewProps) {
  const [activeStoryId, setActiveStoryId] = useState<string | null>(initialStoryId);
  const [slideIndex, setSlideIndex] = useState(0);
  const [readerMode, setReaderMode] = useState<ReaderMode>('slides');
  const [justClaimedId, setJustClaimedId] = useState<string | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialStoryId) {
      setActiveStoryId(initialStoryId);
      setSlideIndex(0);
      onClearInitialStory?.();
    }
  }, [initialStoryId, onClearInitialStory]);

  const completedSet = new Set(progress.completedStoryIds);
  const totalCompleted = STORIES.filter((s) => completedSet.has(s.id)).length;
  const activeStoryIndex = activeStoryId
    ? STORIES.findIndex((s) => s.id === activeStoryId)
    : -1;
  const activeStory = activeStoryIndex >= 0 ? STORIES[activeStoryIndex] : null;
  const nextStory =
    activeStoryIndex >= 0 && activeStoryIndex < STORIES.length - 1
      ? STORIES[activeStoryIndex + 1]
      : null;

  // Slides per story: 0 = Cover & Epigraph, 1..N = Narrative paragraphs, last = Nilai & Refleksi
  const totalSlides = activeStory ? activeStory.paragraphs.length + 2 : 0;
  const isLastSlide = activeStory !== null && slideIndex >= totalSlides - 1;
  const isAlreadyCompleted = activeStory ? completedSet.has(activeStory.id) : false;

  const openStory = useCallback((storyId: string) => {
    playTapSound();
    setActiveStoryId(storyId);
    setSlideIndex(0);
    setJustClaimedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeReader = useCallback(() => {
    playTapSound();
    setActiveStoryId(null);
    setSlideIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToSlide = useCallback(
    (next: number) => {
      if (!activeStory) return;
      const clamped = Math.max(0, Math.min(totalSlides - 1, next));
      if (clamped !== slideIndex) {
        playTapSound();
        setSlideIndex(clamped);
      }
    },
    [activeStory, slideIndex, totalSlides],
  );

  const handleClaimComplete = useCallback(
    (story: CulturalStory) => {
      if (completedSet.has(story.id)) return;
      onCompleteStory(story);
      setJustClaimedId(story.id);
    },
    [completedSet, onCompleteStory],
  );

  // Keyboard navigation in slide reader mode
  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeReader();
      } else if (readerMode === 'slides') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(slideIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(slideIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStory, closeReader, goToSlide, readerMode, slideIndex]);

  // =================== IMMERSIVE STORY READER VIEW ===================
  if (activeStory) {
    return (
      <div className="mx-auto max-w-3xl space-y-5 px-4 pt-5 pb-24 sm:px-6 sm:pt-8 md:pb-14">
        {/* Top Reader Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeReader}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D9A441]/30 bg-[#11203D] px-3.5 py-2 text-xs font-medium text-[#F7F1E3] whitespace-nowrap transition-colors hover:border-[#F0CA75]/70 hover:bg-[#172B4F]"
          >
            <ArrowLeft className="h-4 w-4 text-[#D9A441]" />
            <span>Semua Kisah</span>
          </button>

          {/* Reading Mode Segmented Switch (Slide Story vs Baca Penuh) */}
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9A441]/25 bg-[#11203D] p-1"
            role="tablist"
            aria-label="Mode baca cerita"
          >
            <button
              type="button"
              role="tab"
              aria-selected={readerMode === 'slides'}
              onClick={() => {
                playTapSound();
                setReaderMode('slides');
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                readerMode === 'slides'
                  ? 'bg-[#D9A441] text-[#0B162C]'
                  : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
              }`}
            >
              Mode Story
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={readerMode === 'full'}
              onClick={() => {
                playTapSound();
                setReaderMode('full');
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                readerMode === 'full'
                  ? 'bg-[#D9A441] text-[#0B162C]'
                  : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
              }`}
            >
              Baca Penuh
            </button>
          </div>
        </div>

        {/* READER BODY */}
        {readerMode === 'slides' ? (
          <div
            className="space-y-4"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const delta = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (delta < -45) goToSlide(slideIndex + 1);
              if (delta > 45) goToSlide(slideIndex - 1);
            }}
          >
            {/* Segmented Story Progress Bar */}
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))` }}
              aria-label={`Bagian ${slideIndex + 1} dari ${totalSlides}`}
            >
              {Array.from({ length: totalSlides }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Buka bagian ${idx + 1}`}
                  className="py-2"
                >
                  <div
                    className={`h-1.5 w-full rounded-full transition-colors duration-200 ${
                      idx <= slideIndex ? 'bg-[#F0CA75]' : 'bg-[#1D325A]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <OrnateFrame variant="gold" innerClassName="overflow-hidden">
              {/* Persistent subtle artwork header on reading slides, tall panoramic on cover */}
              <div className="relative">
                <StoryArtwork
                  story={activeStory}
                  className={
                    slideIndex === 0
                      ? 'aspect-[16/10] sm:aspect-[16/9]'
                      : 'aspect-[16/7] sm:aspect-[16/6]'
                  }
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#101F3C] via-[#101F3C]/45 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute right-5 bottom-3 left-5 flex items-center justify-between gap-2 text-xs text-[#F0CA75] sm:right-8 sm:left-8">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      Kisah {activeStory.chapterNumber} · {activeStory.regionLabel}
                    </span>
                  </span>
                  <span className="text-[#D3CAB8] tabular-nums">
                    {slideIndex + 1} / {totalSlides}
                  </span>
                </div>
              </div>

              {/* Animated Slide Content */}
              <div className="min-h-[260px] p-6 sm:min-h-[280px] sm:p-9">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeStory.id}-slide-${slideIndex}`}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    {slideIndex === 0 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-xs font-medium text-[#D9A441]">
                          {activeStory.heritageLabel} · {activeStory.readMinutes} menit baca
                        </p>
                        <h1 className="font-display text-3xl leading-tight font-bold text-[#F7F1E3] sm:text-4xl">
                          {activeStory.title}
                        </h1>
                        <BatikDivider className="max-w-xs py-1" />
                        <blockquote className="flex items-start gap-3 pt-1 font-display text-lg leading-relaxed italic text-[#F0CA75] sm:text-xl">
                          <Quote className="mt-1 h-5 w-5 shrink-0 text-[#D9A441]/60" />
                          <span>“{activeStory.quote}”</span>
                        </blockquote>
                      </div>
                    )}

                    {slideIndex >= 1 && slideIndex <= activeStory.paragraphs.length && (
                      <div className="space-y-4">
                        <p className="text-xs font-medium text-[#D9A441]">
                          {activeStory.title} · Bagian {slideIndex} dari{' '}
                          {activeStory.paragraphs.length}
                        </p>
                        <p className="text-[16px] leading-[1.85] text-[#F7F1E3]/95 sm:text-[17px]">
                          {activeStory.paragraphs[slideIndex - 1]}
                        </p>
                      </div>
                    )}

                    {isLastSlide && (
                      <div className="space-y-5">
                        <div className="space-y-2">
                          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0CA75]">
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Makna & Warisan Budaya</span>
                          </p>
                          <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                            {activeStory.heritageLabel}
                          </h2>
                          <p className="text-sm leading-relaxed text-[#E3DAC8] sm:text-[15px]">
                            {activeStory.culturalLesson}
                          </p>
                        </div>

                        {/* Istilah Budaya */}
                        <div className="grid grid-cols-1 gap-3 border-t border-[#D9A441]/20 pt-4 sm:grid-cols-2">
                          {activeStory.keyTerms.map((item) => (
                            <div
                              key={item.term}
                              className="rounded-xl border border-[#D9A441]/25 bg-[#0B162C]/65 p-3.5"
                            >
                              <p className="text-xs font-bold text-[#F0CA75]">{item.term}</p>
                              <p className="mt-1 text-xs leading-relaxed text-[#D3CAB8]">
                                {item.meaning}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Claim XP & Actions */}
                        <div className="space-y-3 border-t border-[#D9A441]/20 pt-4">
                          {!isAlreadyCompleted ? (
                            <button
                              type="button"
                              onClick={() => handleClaimComplete(activeStory)}
                              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap shadow-[0_8px_22px_-6px_rgba(217,164,65,0.45)] transition-all duration-150 hover:from-[#ECC064] hover:to-[#C89435] active:scale-[0.985]"
                            >
                              <Check className="h-4 w-4" strokeWidth={2.6} />
                              <span>Tandai Selesai · Klaim +{activeStory.xpReward} XP</span>
                            </button>
                          ) : (
                            <div className="flex items-center justify-center gap-2 rounded-xl border border-[#34D399]/40 bg-[#10382E]/70 px-4 py-3 text-xs font-semibold text-[#6EE7B7]">
                              <Check className="h-4 w-4" />
                              <span>
                                {justClaimedId === activeStory.id
                                  ? `Kisah selesai! +${activeStory.xpReward} XP telah ditambahkan.`
                                  : 'Kisah ini sudah selesai kamu baca.'}
                              </span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={() => onStartQuiz(activeStory.linkedCategory)}
                              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/55 bg-gradient-to-b from-[#9E2132] to-[#731422] px-5 py-2.5 text-xs font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors hover:from-[#B2263A] hover:to-[#821827]"
                            >
                              <Play className="h-3.5 w-3.5 fill-current text-[#F0CA75]" />
                              <span>
                                Kuis {getCategoryDisplayName(activeStory.linkedCategory)}
                              </span>
                            </button>

                            {nextStory ? (
                              <button
                                type="button"
                                onClick={() => openStory(nextStory.id)}
                                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D9A441]/35 bg-[#11203D] px-5 py-2.5 text-xs font-semibold text-[#F0CA75] whitespace-nowrap transition-colors hover:border-[#F0CA75]/75 hover:bg-[#172B4F]"
                              >
                                <span className="truncate">
                                  Lanjut: Kisah {nextStory.chapterNumber}
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={closeReader}
                                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D9A441]/35 bg-[#11203D] px-5 py-2.5 text-xs font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors hover:border-[#F0CA75]/75 hover:bg-[#172B4F]"
                              >
                                <span>Kembali ke Daftar Kisah</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Slide Prev / Next Controls */}
              <div className="flex items-center justify-between gap-3 border-t border-[#D9A441]/20 bg-[#0B162C]/55 px-5 py-3.5 sm:px-8">
                <button
                  type="button"
                  disabled={slideIndex === 0}
                  onClick={() => goToSlide(slideIndex - 1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D9A441]/30 bg-[#11203D] px-4 py-2 text-xs font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors hover:border-[#F0CA75]/65 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4 text-[#D9A441]" />
                  <span>Sebelumnya</span>
                </button>

                <span className="hidden text-xs text-[#9C9484] sm:inline">
                  Geser atau tekan tombol panah ← →
                </span>

                {!isLastSlide ? (
                  <button
                    type="button"
                    onClick={() => goToSlide(slideIndex + 1)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#F0CA75]/75 bg-[#D9A441] px-5 py-2 text-xs font-bold text-[#0B162C] whitespace-nowrap transition-colors hover:bg-[#ECC064]"
                  >
                    <span>{slideIndex === 0 ? 'Mulai Baca' : 'Berikutnya'}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeReader}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D9A441]/35 bg-[#11203D] px-4 py-2 text-xs font-semibold text-[#F0CA75] whitespace-nowrap transition-colors hover:border-[#F0CA75]"
                  >
                    <span>Daftar Kisah</span>
                  </button>
                )}
              </div>
            </OrnateFrame>
          </div>
        ) : (
          /* FULL-PAGE EDITORIAL READING MODE */
          <OrnateFrame variant="gold" innerClassName="overflow-hidden">
            <div className="relative">
              <StoryArtwork story={activeStory} className="aspect-[16/9]" />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#101F3C] via-[#101F3C]/40 to-transparent"
                aria-hidden="true"
              />
            </div>

            <article className="space-y-6 p-6 sm:p-10">
              <header className="space-y-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F0CA75]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>
                    Kisah {activeStory.chapterNumber} · {activeStory.regionLabel} ·{' '}
                    {activeStory.heritageLabel}
                  </span>
                </p>
                <h1 className="font-display text-3xl leading-tight font-bold text-[#F7F1E3] sm:text-4xl">
                  {activeStory.title}
                </h1>
                <blockquote className="font-display text-lg leading-relaxed italic text-[#F0CA75]">
                  “{activeStory.quote}”
                </blockquote>
              </header>

              <BatikDivider />

              <div className="space-y-5 text-[16px] leading-[1.85] text-[#F7F1E3]/95 sm:text-[17px]">
                {activeStory.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="space-y-4 rounded-xl border border-[#D9A441]/25 bg-[#0B162C]/70 p-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0CA75]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Makna & Warisan Budaya</span>
                </p>
                <p className="text-sm leading-relaxed text-[#E3DAC8]">
                  {activeStory.culturalLesson}
                </p>
                <div className="grid grid-cols-1 gap-3 border-t border-[#D9A441]/15 pt-3 sm:grid-cols-2">
                  {activeStory.keyTerms.map((item) => (
                    <div key={item.term}>
                      <p className="text-xs font-bold text-[#F0CA75]">{item.term}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#C2B9A8]">
                        {item.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {!isAlreadyCompleted ? (
                  <button
                    type="button"
                    onClick={() => handleClaimComplete(activeStory)}
                    className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap transition-all hover:from-[#ECC064] hover:to-[#C89435]"
                  >
                    <Check className="h-4 w-4" strokeWidth={2.6} />
                    <span>Tandai Selesai · Klaim +{activeStory.xpReward} XP</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-[#34D399]/40 bg-[#10382E]/70 px-4 py-3 text-xs font-semibold text-[#6EE7B7]">
                    <Check className="h-4 w-4" />
                    <span>Kisah ini sudah selesai kamu baca.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onStartQuiz(activeStory.linkedCategory)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/55 bg-gradient-to-b from-[#9E2132] to-[#731422] px-5 py-2.5 text-xs font-semibold text-[#F7F1E3] whitespace-nowrap transition-colors hover:from-[#B2263A] hover:to-[#821827]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-[#F0CA75]" />
                    <span>Kuis {getCategoryDisplayName(activeStory.linkedCategory)}</span>
                  </button>
                  {nextStory && (
                    <button
                      type="button"
                      onClick={() => openStory(nextStory.id)}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D9A441]/35 bg-[#11203D] px-5 py-2.5 text-xs font-semibold text-[#F0CA75] whitespace-nowrap transition-colors hover:border-[#F0CA75]/75 hover:bg-[#172B4F]"
                    >
                      <span className="truncate">
                        Kisah Berikutnya ({nextStory.chapterNumber})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          </OrnateFrame>
        )}
      </div>
    );
  }

  // =================== STORY GALLERY LIST VIEW ===================
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
      {/* Ornate Header Banner */}
      <OrnateFrame variant="indigo" showParang innerClassName="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#D9A441]">Cerita Perjalanan</p>
            <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
              Kisah Warisan Nusantara
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#D3CAB8]">
              Lima cerita pendek menyentuh dari Aceh hingga Bali tentang kekompakan, kesabaran,
              keadilan, dan kebersamaan di balik tradisi Indonesia. Selesaikan tiap kisah untuk
              meraih bonus XP dan lencana.
            </p>
          </div>

          <div className="min-w-[190px] space-y-2 border-t border-[#D9A441]/20 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <p className="text-xs text-[#9C9484]">Progres Bacaan</p>
            <p className="font-display text-3xl font-bold text-[#F0CA75] tabular-nums">
              {totalCompleted}
              <span className="font-sans text-base font-normal text-[#9C9484]">
                {' '}
                / {STORIES.length} kisah
              </span>
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B162C]">
              <div
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#B8872E] to-[#F0CA75] transition-transform duration-300"
                style={{
                  transform: `scaleX(${Math.max(0.03, totalCompleted / STORIES.length)})`,
                }}
              />
            </div>
          </div>
        </div>
      </OrnateFrame>

      {/* Featured Story 01 (Wide 2-column split on desktop) */}
      {(() => {
        const first = STORIES[0];
        const isDone = completedSet.has(first.id);
        return (
          <motion.button
            type="button"
            onClick={() => openStory(first.id)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="group grid w-full grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#D9A441]/40 bg-[#11203D] text-left transition-all duration-200 hover:border-[#F0CA75]/80 hover:bg-[#15284A] lg:grid-cols-12"
          >
            <div className="relative lg:col-span-7">
              <StoryArtwork story={first} className="aspect-[16/9] lg:h-full lg:aspect-auto" priorityHover />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B162C]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#11203D]/60"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col justify-between gap-5 p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#F0CA75]">
                  {first.chapterNumber}. {first.regionLabel} · {first.heritageLabel}
                </p>
                <h2 className="font-display text-2xl leading-snug font-bold text-[#F7F1E3] sm:text-3xl">
                  {first.title}
                </h2>
                <p className="font-display text-base leading-relaxed italic text-[#F0CA75]/95">
                  “{first.quote}”
                </p>
                <p className="line-clamp-3 text-sm leading-relaxed text-[#D3CAB8]">
                  {first.paragraphs[0]}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#D9A441]/20 pt-4 text-xs">
                {isDone ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#6EE7B7]">
                    <Check className="h-3.5 w-3.5" />
                    <span>Selesai dibaca</span>
                  </span>
                ) : (
                  <span className="text-[#9C9484] tabular-nums">
                    +{first.xpReward} XP · {first.readMinutes} mnt baca
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F0CA75]">
                  <span>{isDone ? 'Baca Ulang' : 'Baca Kisah'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </motion.button>
        );
      })()}

      {/* Remaining 4 Stories in Balanced 2x2 Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {STORIES.slice(1).map((story, idx) => {
          const isDone = completedSet.has(story.id);
          return (
            <motion.button
              key={story.id}
              type="button"
              onClick={() => openStory(story.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 * (idx + 1), ease: [0.16, 1, 0.3, 1] }}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D9A441]/30 bg-[#11203D] text-left transition-all duration-200 hover:border-[#F0CA75]/75 hover:bg-[#15284A] active:scale-[0.99]"
            >
              <div className="relative">
                <StoryArtwork story={story} className="aspect-[16/9]" priorityHover />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#11203D] via-[#0B162C]/35 to-transparent"
                  aria-hidden="true"
                />
                <p className="absolute bottom-3 left-5 text-xs font-medium text-[#F0CA75]">
                  {story.chapterNumber}. {story.regionLabel} · {story.heritageLabel}
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl leading-snug font-bold text-[#F7F1E3]">
                    {story.title}
                  </h2>
                  <p className="font-display text-sm leading-relaxed italic text-[#F0CA75]/90">
                    “{story.quote}”
                  </p>
                  <p className="line-clamp-3 text-sm leading-relaxed text-[#D3CAB8]">
                    {story.paragraphs[0]}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#D9A441]/15 pt-3.5 text-xs">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#6EE7B7]">
                      <Check className="h-3.5 w-3.5" />
                      <span>Selesai dibaca</span>
                    </span>
                  ) : (
                    <span className="text-[#9C9484] tabular-nums">
                      +{story.xpReward} XP · {story.readMinutes} mnt baca
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F0CA75]">
                    <span>{isDone ? 'Baca Ulang' : 'Baca Kisah'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
