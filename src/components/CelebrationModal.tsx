import type { CSSProperties } from 'react';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CelebrationItem } from '../types/game';
import { OrnateFrame } from './BatikPatterns';
import { BadgeMedallion, NusantaraCrestIcon } from './CategoryIcons';

interface CelebrationModalProps {
  item: CelebrationItem | null;
  remainingCount: number;
  onDismiss: () => void;
}

const TIER_LABELS = {
  bronze: 'Perunggu',
  silver: 'Perak',
  gold: 'Emas',
} as const;

const CONFETTI_PIECES = [
  { left: '8%', color: '#F0CA75', drift: '22px', spin: '240deg', delay: '0s', dur: '2.1s' },
  { left: '16%', color: '#C83246', drift: '-18px', spin: '-210deg', delay: '0.12s', dur: '2.4s' },
  { left: '25%', color: '#F7F1E3', drift: '14px', spin: '310deg', delay: '0.05s', dur: '2.2s' },
  { left: '34%', color: '#D9A441', drift: '-24px', spin: '180deg', delay: '0.18s', dur: '2.5s' },
  { left: '43%', color: '#F0CA75', drift: '19px', spin: '-280deg', delay: '0.08s', dur: '2.0s' },
  { left: '52%', color: '#C83246', drift: '-14px', spin: '260deg', delay: '0.15s', dur: '2.3s' },
  { left: '61%', color: '#F7F1E3', drift: '26px', spin: '-200deg', delay: '0.02s', dur: '2.2s' },
  { left: '70%', color: '#D9A441', drift: '-20px', spin: '300deg', delay: '0.1s', dur: '2.4s' },
  { left: '79%', color: '#F0CA75', drift: '15px', spin: '-240deg', delay: '0.2s', dur: '2.1s' },
  { left: '88%', color: '#C83246', drift: '-22px', spin: '220deg', delay: '0.07s', dur: '2.5s' },
  { left: '22%', color: '#D9A441', drift: '12px', spin: '290deg', delay: '0.28s', dur: '2.3s' },
  { left: '74%', color: '#F7F1E3', drift: '-16px', spin: '-250deg', delay: '0.25s', dur: '2.2s' },
];

export function CelebrationModal({
  item,
  remainingCount,
  onDismiss,
}: CelebrationModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onDismiss]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060D1B]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
        >
          <motion.div
            key={item.kind === 'badge' ? `badge-${item.badge.id}` : `lvl-${item.level}`}
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm"
          >
            <OrnateFrame
              variant={item.kind === 'levelup' ? 'crimson' : 'gold'}
              showParang
              innerClassName="relative overflow-hidden p-7 sm:p-8 text-center space-y-5"
            >
              {/* Confetti burst overlay using compositor transforms */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden" aria-hidden="true">
                {CONFETTI_PIECES.map((piece, idx) => (
                  <span
                    key={idx}
                    className="confetti-piece absolute top-0 h-2.5 w-1.5 rounded-[2px]"
                    style={
                      {
                        left: piece.left,
                        backgroundColor: piece.color,
                        '--drift-x': piece.drift,
                        '--spin-deg': piece.spin,
                        '--fall-delay': piece.delay,
                        '--fall-dur': piece.dur,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>

              {item.kind === 'badge' ? (
                <>
                  <p className="text-xs font-semibold text-[#F0CA75]">
                    Lencana Terbuka · Tingkat {TIER_LABELS[item.badge.tier]}
                  </p>

                  <div className="flex justify-center py-1">
                    <motion.div
                      initial={{ scale: 0.65, rotate: -12 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.06 }}
                    >
                      <BadgeMedallion
                        icon={item.badge.icon}
                        tier={item.badge.tier}
                        unlocked
                        size="lg"
                      />
                    </motion.div>
                  </div>

                  <div className="space-y-1.5">
                    <h2
                      id="celebration-title"
                      className="font-display text-2xl font-bold text-[#F7F1E3]"
                    >
                      {item.badge.name}
                    </h2>
                    <p className="text-xs italic text-[#F0CA75]/90">
                      {item.badge.indonesianTitle}
                    </p>
                    <p className="pt-1 text-sm leading-relaxed text-[#E3DAC8]">
                      {item.badge.description}
                    </p>
                  </div>

                  <p className="font-display text-lg font-bold text-[#F0CA75] tabular-nums">
                    +{item.badge.bonusXp} Bonus XP
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-[#F0CA75]">
                    Peringkat Budaya Baru Tercapai
                  </p>

                  <div className="flex justify-center py-1">
                    <motion.div
                      initial={{ scale: 0.65 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.05 }}
                      className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#F0CA75] bg-gradient-to-b from-[#172B4F] to-[#0B162C] shadow-[0_0_32px_-4px_rgba(240,202,117,0.55)]"
                    >
                      <NusantaraCrestIcon className="mb-0.5 h-5 w-5 text-[#F0CA75]" />
                      <span className="font-display text-3xl leading-none font-bold text-[#F7F1E3] tabular-nums">
                        {item.level}
                      </span>
                    </motion.div>
                  </div>

                  <div className="space-y-1.5">
                    <h2
                      id="celebration-title"
                      className="font-display text-3xl font-bold text-[#F7F1E3]"
                    >
                      Level {item.level}
                    </h2>
                    <p className="text-base font-semibold text-[#F0CA75]">
                      {item.rankTitle}
                    </p>
                    <p className="text-xs italic text-[#E3DAC8]">
                      {item.indonesianRank}
                    </p>
                    <p className="pt-1 text-sm leading-relaxed text-[#E3DAC8]">
                      Semangatmu mengenal dan melestarikan budaya Indonesia semakin bersinar di
                      seluruh Nusantara.
                    </p>
                  </div>
                </>
              )}

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={onDismiss}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap transition-all duration-150 hover:from-[#ECC064] hover:to-[#C89435] active:scale-[0.985]"
                >
                  {item.kind === 'badge' ? 'Ambil Lencana' : 'Lanjutkan Perjalanan'}
                </button>
                {remainingCount > 1 && (
                  <p className="text-xs text-[#D3CAB8] tabular-nums">
                    {remainingCount - 1} perayaan lagi menunggu
                  </p>
                )}
              </div>
            </OrnateFrame>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
