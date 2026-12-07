import { useState } from 'react';
import { ArrowRight, Lock, MapPin } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { QUESTIONS } from '../data/questions';
import type { CoreCategoryId, PlayerProgress, QuizCategoryId } from '../types/game';
import { OrnateFrame } from './BatikPatterns';
import { CategoryIcon } from './CategoryIcons';

interface AlmanacViewProps {
  progress: PlayerProgress;
  onStartQuiz: (categoryId: QuizCategoryId) => void;
}

type AlmanacFilter = 'all' | CoreCategoryId;

export function AlmanacView({ progress, onStartQuiz }: AlmanacViewProps) {
  const [filter, setFilter] = useState<AlmanacFilter>('all');

  const discoveredSet = new Set(progress.discoveredQuestionIds);
  const filtered =
    filter === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.category === filter);
  const discoveredInView = filtered.filter((q) => discoveredSet.has(q.id)).length;
  const totalDiscovered = progress.discoveredQuestionIds.length;

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
      {/* Header Banner */}
      <OrnateFrame variant="indigo" innerClassName="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#D9A441]">Pustaka Nusantara</p>
            <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
              Almanak Budaya
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#D3CAB8]">
              Setiap soal yang kamu temui dalam kuis otomatis membuka catatan budayanya secara
              permanen di sini untuk dipelajari kembali.
            </p>
          </div>

          <div className="min-w-[180px] space-y-2 border-t border-[#D9A441]/20 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <p className="text-xs text-[#9C9484]">Progres Koleksi</p>
            <p className="font-display text-3xl font-bold text-[#F0CA75] tabular-nums">
              {totalDiscovered}
              <span className="font-sans text-base font-normal text-[#9C9484]">
                {' '}
                / {QUESTIONS.length}
              </span>
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B162C]">
              <div
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#B8872E] to-[#F0CA75] transition-transform duration-300"
                style={{
                  transform: `scaleX(${Math.max(0.02, totalDiscovered / QUESTIONS.length)})`,
                }}
              />
            </div>
          </div>
        </div>
      </OrnateFrame>

      {/* Interactive Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 rounded-xl border border-[#D9A441]/25 bg-[#11203D] p-1"
          role="tablist"
          aria-label="Saring catatan budaya berdasarkan kategori"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              filter === 'all'
                ? 'bg-[#D9A441] text-[#0B162C]'
                : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
            }`}
          >
            Semua
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={filter === cat.id}
              onClick={() => setFilter(cat.id)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === cat.id
                  ? 'bg-[#D9A441] text-[#0B162C]'
                  : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onStartQuiz(filter === 'all' ? 'mixed' : filter)}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#F0CA75] hover:underline"
        >
          <span>
            Temukan lainnya di {filter === 'all' ? 'Campuran Nusantara' : CATEGORY_MAP[filter].name}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="text-xs text-[#9C9484] tabular-nums">
        Menampilkan {discoveredInView} terbuka dari {filtered.length} catatan budaya
      </p>

      {/* Facts Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((q) => {
          const isUnlocked = discoveredSet.has(q.id);
          const catMeta = CATEGORY_MAP[q.category];

          return (
            <article
              key={q.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-colors ${
                isUnlocked
                  ? 'border-[#D9A441]/40 bg-[#11203D]'
                  : 'border-[#243C66]/70 bg-[#0D1A33]/75'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#9C9484]">
                  <span className="inline-flex items-center gap-1.5 text-[#D9A441]">
                    <CategoryIcon category={q.category} className="h-3.5 w-3.5" />
                    <span>{catMeta.name}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#9C9484]">
                    <MapPin className="h-3 w-3" />
                    <span>{q.region}</span>
                  </span>
                </div>

                {isUnlocked ? (
                  <>
                    <h2 className="font-display text-xl font-bold text-[#F7F1E3]">
                      {q.culturalTerm}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#D3CAB8]">{q.funFact}</p>
                  </>
                ) : (
                  <div className="space-y-2 py-4">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#7F8EA8]">
                      <Lock className="h-4 w-4" />
                      <span>Entri Belum Terbuka</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#6B7A96]">
                      Mainkan kuis {catMeta.name} untuk menemukan tradisi dari {q.region} dan
                      membuka kisahnya.
                    </p>
                  </div>
                )}
              </div>

              {isUnlocked && (
                <p className="border-t border-[#D9A441]/15 pt-3 text-xs text-[#9C9484]">
                  Jawaban kunci:{' '}
                  <span className="font-medium text-[#F0CA75]">{q.correctAnswer}</span>
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
