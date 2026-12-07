import { useState } from 'react';
import { Lock, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { BADGES } from '../data/badges';
import type { PlayerProgress } from '../types/game';
import { getLevelInfo } from '../utils/progression';
import { BatikDivider, OrnateFrame } from './BatikPatterns';
import { BadgeMedallion } from './CategoryIcons';

interface BadgesViewProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
}

type BadgeFilter = 'all' | 'unlocked' | 'locked';

const TIER_LABELS = {
  bronze: 'Perunggu',
  silver: 'Perak',
  gold: 'Emas',
} as const;

function formatUnlockDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Terbuka';
  }
}

export function BadgesView({ progress, onResetProgress }: BadgesViewProps) {
  const [filter, setFilter] = useState<BadgeFilter>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedCount = Object.keys(progress.unlockedBadges).length;
  const totalBonusXpEarned = BADGES.reduce(
    (sum, b) => (progress.unlockedBadges[b.id] ? sum + b.bonusXp : sum),
    0,
  );
  const rank = getLevelInfo(progress.xp);

  const filteredBadges = BADGES.filter((b) => {
    const isUnlocked = Boolean(progress.unlockedBadges[b.id]);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-14 lg:px-8">
      {/* Header & Summary */}
      <OrnateFrame variant="indigo" innerClassName="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#D9A441]">Balai Warisan</p>
            <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
              Lencana Budaya
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#D3CAB8]">
              Raih medali perunggu, perak, dan emas dengan menguasai kategori budaya daerah,
              merangkai jawaban beruntun, serta mengumpulkan catatan Pustaka Nusantara.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 border-t border-[#D9A441]/20 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div>
              <p className="text-xs text-[#9C9484]">Terbuka</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#F0CA75] tabular-nums">
                {unlockedCount}/{BADGES.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9C9484]">Bonus XP</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#F7F1E3] tabular-nums">
                +{totalBonusXpEarned}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9C9484]">Peringkat</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#F7F1E3] tabular-nums">
                Lv. {rank.level}
              </p>
            </div>
          </div>
        </div>
      </OrnateFrame>

      {/* Interactive Segmented Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9A441]/25 bg-[#11203D] p-1"
          role="tablist"
          aria-label="Saring lencana"
        >
          {(
            [
              { id: 'all', label: `Semua (${BADGES.length})` },
              { id: 'unlocked', label: `Terbuka (${unlockedCount})` },
              { id: 'locked', label: `Terkunci (${BADGES.length - unlockedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-[#D9A441] text-[#0B162C]'
                    : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#9C9484]">Progres tersimpan otomatis di browsermu.</p>
      </div>

      {/* Badge Grid */}
      {filteredBadges.length === 0 ? (
        <div className="rounded-2xl border border-[#D9A441]/20 bg-[#11203D]/70 p-10 text-center">
          <p className="font-display text-xl font-semibold text-[#F7F1E3]">
            {filter === 'unlocked' ? 'Belum ada lencana terbuka' : 'Semua lencana telah diraih!'}
          </p>
          <p className="mt-1.5 text-sm text-[#D3CAB8]">
            {filter === 'unlocked'
              ? 'Selesaikan satu sesi kuis untuk meraih medali Langkah Pertama.'
              : 'Luar biasa! Kamu telah mengumpulkan seluruh lencana Nusantara Quest.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBadges.map((badge, idx) => {
            const unlockedAt = progress.unlockedBadges[badge.id];
            const unlocked = Boolean(unlockedAt);

            return (
              <motion.article
                key={badge.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.25) }}
                className={`flex items-start gap-4 rounded-2xl border p-5 transition-colors ${
                  unlocked
                    ? 'border-[#D9A441]/55 bg-[#11203D]'
                    : 'border-[#243C66]/80 bg-[#0E1B34]/80 opacity-85'
                }`}
              >
                <BadgeMedallion icon={badge.icon} tier={badge.tier} unlocked={unlocked} size="md" />

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-[#9C9484]">
                    <span className={`font-medium ${unlocked ? 'text-[#F0CA75]' : 'text-[#8492AA]'}`}>
                      {TIER_LABELS[badge.tier]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">+{badge.bonusXp} XP</span>
                  </div>

                  <h2 className="font-display text-lg leading-snug font-bold text-[#F7F1E3]">
                    {badge.name}
                  </h2>
                  <p className="text-xs italic text-[#D3CAB8]/85">{badge.indonesianTitle}</p>
                  <p className="pt-0.5 text-xs leading-relaxed text-[#C2B9A8]">
                    {badge.description}
                  </p>

                  <div className="flex items-center gap-1.5 border-t border-[#D9A441]/15 pt-2.5 text-xs">
                    {unlocked ? (
                      <span className="font-medium text-[#6EE7B7]">
                        Diraih {formatUnlockDate(unlockedAt)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#9C9484]">
                        <Lock className="h-3 w-3 shrink-0" />
                        <span>{badge.requirementLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <BatikDivider />

      {/* Local Storage Reset Utility with Inline Confirmation */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D9A441]/20 bg-[#11203D]/70 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-[#F7F1E3]">Penyimpanan Progres Lokal</h3>
          <p className="mt-0.5 text-xs text-[#9C9484]">
            Hapus seluruh XP, level, skor terbaik, lencana, dan koleksi fakta budaya yang tersimpan
            di browser ini.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#D9A441]/30 bg-[#0B162C] px-4 py-2 text-xs font-semibold text-[#D3CAB8] whitespace-nowrap transition-colors hover:border-[#F43F5E]/60 hover:text-[#FDA4AF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Progres</span>
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="min-h-[44px] rounded-xl border border-[#FB7185]/60 bg-[#8F1D2C] px-4 py-2 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-[#A82334]"
            >
              Konfirmasi Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] rounded-xl border border-[#D9A441]/30 bg-[#172B4F] px-3.5 py-2 text-xs font-medium text-[#F7F1E3] whitespace-nowrap hover:bg-[#1E3661]"
            >
              Batal
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
