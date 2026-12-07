import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  BookOpen,
  Check,
  Coins,
  Crown,
  Dices,
  HelpCircle,
  Home,
  Landmark,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  computeNetWorth,
  computeTileRent,
  DEFAULT_BOT_NAMES,
  getLevelLabel,
  getTileGridPosition,
  HIKAYAT_CARDS,
  MONOPOLY_GROUPS,
  MONOPOLY_TILES,
  ownsFullGroup,
  PASS_START_BONUS,
  QUIZ_DISCOUNT_RATE,
  REZEKI_CARDS,
  SEMADI_BAIL,
  STARTING_COINS,
  TAX_AMOUNT,
  TOKEN_PRESETS,
} from '../data/monopoly';
import type { MonopolyCard, MonopolyTile, TokenPreset } from '../data/monopoly';
import { QUESTIONS } from '../data/questions';
import type { CoreCategoryId, QuizQuestion } from '../types/game';
import {
  playCelebrationSound,
  playCoinSound,
  playCorrectSound,
  playDiceRollSound,
  playStepSound,
  playSummarySound,
  playTapSound,
  playWrongSound,
} from '../utils/sound';
import { BatikDivider, BatikParangOverlay, OrnateFrame } from './BatikPatterns';
import {
  DanceCategoryIcon,
  FoodCategoryIcon,
  InstrumentsCategoryIcon,
  NusantaraCrestIcon,
} from './CategoryIcons';

interface MonopolyViewProps {
  onAwardXp: (amount: number, discoveredQuestionId?: string) => void;
  onFinishMatch: (humanWon: boolean, bonusXp: number) => void;
  onGoHome: () => void;
  celebrationActive: boolean;
}

type MatchPhase = 'SETUP' | 'PLAYING' | 'GAME_OVER';
type GameMode = 'vs_bot' | 'local';
type TurnStage = 'READY' | 'ROLLING' | 'MOVING' | 'PROMPT';

interface MonopolyPlayer {
  id: string;
  name: string;
  isBot: boolean;
  token: TokenPreset;
  position: number; // 0..19
  coins: number;
  semadiTurns: number; // 0 = free, 1..2 = resting in Semadi
  bankrupt: boolean;
}

interface OwnershipDeed {
  ownerId: string;
  level: number; // 0 = Wilayah, 1 = Sanggar, 2 = Keraton
}

interface QuizPromptState {
  question: QuizQuestion;
  shuffledOptions: string[];
  selectedOption: string | null;
  isCorrect: boolean | null;
}

type ActivePrompt =
  | {
      kind: 'buy';
      tile: MonopolyTile;
      discountUnlocked: boolean;
      quizAttempted: boolean;
      quiz?: QuizPromptState;
    }
  | {
      kind: 'upgrade';
      tile: MonopolyTile;
      currentLevel: number;
    }
  | {
      kind: 'card';
      card: MonopolyCard;
    }
  | {
      kind: 'pendopo_quiz';
      tile: MonopolyTile;
      quiz: QuizPromptState;
    }
  | {
      kind: 'semadi_choice';
      quiz?: QuizPromptState;
    }
  | {
      kind: 'notice';
      title: string;
      message: string;
      accent: 'gold' | 'crimson' | 'emerald';
    };

interface LogEntry {
  id: number;
  text: string;
  tone: 'neutral' | 'good' | 'warn';
}

function TokenGlyph({ id, className = 'h-3 w-3' }: { id: TokenPreset['id']; className?: string }) {
  switch (id) {
    case 'gunungan':
      return <NusantaraCrestIcon className={className} />;
    case 'mahkota':
      return <DanceCategoryIcon className={className} />;
    case 'angklung':
      return <InstrumentsCategoryIcon className={className} />;
    case 'tumpeng':
      return <FoodCategoryIcon className={className} />;
  }
}

const PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DiceFace({ value, rolling }: { value: number; rolling: boolean }) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <motion.div
      animate={
        rolling
          ? { rotate: [0, -14, 16, -10, 8, 0], scale: [1, 1.09, 0.96, 1.06, 1] }
          : { rotate: 0, scale: 1 }
      }
      transition={{ duration: 0.42, repeat: rolling ? Infinity : 0 }}
      className="grid h-10 w-10 grid-cols-3 grid-rows-3 gap-[2px] rounded-xl border-2 border-[#D9A441] bg-[#F7F1E3] p-1.5 shadow-[0_6px_14px_-4px_rgba(0,0,0,0.65)] sm:h-12 sm:w-12 sm:p-2"
      aria-label={`Dadu ${value}`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`m-auto block h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
            pips.includes(idx)
              ? value === 1 || value === 6
                ? 'bg-[#8F1D2C]'
                : 'bg-[#0B162C]'
              : 'bg-transparent'
          }`}
        />
      ))}
    </motion.div>
  );
}

function pickRandomQuestion(category?: CoreCategoryId): QuizPromptState {
  const pool = category ? QUESTIONS.filter((q) => q.category === category) : QUESTIONS;
  const source = pool.length > 0 ? pool : QUESTIONS;
  const question = source[Math.floor(Math.random() * source.length)];
  const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
  return {
    question,
    shuffledOptions,
    selectedOption: null,
    isCorrect: null,
  };
}

function pickRandomCard(deck: 'rezeki' | 'hikayat'): MonopolyCard {
  const list = deck === 'rezeki' ? REZEKI_CARDS : HIKAYAT_CARDS;
  return list[Math.floor(Math.random() * list.length)];
}

export function MonopolyView({
  onAwardXp,
  onFinishMatch,
  onGoHome,
  celebrationActive,
}: MonopolyViewProps) {
  // ---- Setup configuration ----
  const [phase, setPhase] = useState<MatchPhase>('SETUP');
  const [gameMode, setGameMode] = useState<GameMode>('vs_bot');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(2);
  const [maxRounds, setMaxRounds] = useState<number | null>(12); // 12 = cepat, null = klasik
  const [customNames, setCustomNames] = useState<string[]>([
    'Kamu',
    'Pemain 2',
    'Pemain 3',
    'Pemain 4',
  ]);

  // ---- Active match state ----
  const [players, setPlayers] = useState<MonopolyPlayer[]>([]);
  const [ownership, setOwnership] = useState<Record<number, OwnershipDeed>>({});
  const [potCoins, setPotCoins] = useState<number>(100);
  const [turnIndex, setTurnIndex] = useState<number>(0);
  const [round, setRound] = useState<number>(1);
  const [dice, setDice] = useState<[number, number]>([3, 4]);
  const [stage, setStage] = useState<TurnStage>('READY');
  const [consecutiveDoubles, setConsecutiveDoubles] = useState<number>(0);
  const [pendingExtraTurn, setPendingExtraTurn] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<ActivePrompt | null>(null);
  const [inspectedTile, setInspectedTile] = useState<MonopolyTile | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [matchBonusXp, setMatchBonusXp] = useState(0);
  const [sessionQuizXp, setSessionQuizXp] = useState(0);

  // Sync refs for safe async animation callbacks (no stale closures)
  const playersRef = useRef<MonopolyPlayer[]>(players);
  const ownershipRef = useRef<Record<number, OwnershipDeed>>(ownership);
  const potRef = useRef<number>(potCoins);
  const turnIndexRef = useRef<number>(turnIndex);
  const roundRef = useRef<number>(round);
  const maxRoundsRef = useRef<number | null>(maxRounds);
  const pendingExtraTurnRef = useRef<boolean>(pendingExtraTurn);
  const phaseRef = useRef<MatchPhase>(phase);
  const logCounterRef = useRef<number>(1);
  const timeoutsRef = useRef<number[]>([]);
  const matchEndedReportedRef = useRef<boolean>(false);
  const applyCardEffectRef = useRef<(playerIdx: number, card: MonopolyCard) => void>(() => {});

  useEffect(() => {
    playersRef.current = players;
  }, [players]);
  useEffect(() => {
    ownershipRef.current = ownership;
  }, [ownership]);
  useEffect(() => {
    potRef.current = potCoins;
  }, [potCoins]);
  useEffect(() => {
    turnIndexRef.current = turnIndex;
  }, [turnIndex]);
  useEffect(() => {
    roundRef.current = round;
  }, [round]);
  useEffect(() => {
    maxRoundsRef.current = maxRounds;
  }, [maxRounds]);
  useEffect(() => {
    pendingExtraTurnRef.current = pendingExtraTurn;
  }, [pendingExtraTurn]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearAllTimers = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const addLog = useCallback((text: string, tone: LogEntry['tone'] = 'neutral') => {
    const id = logCounterRef.current++;
    setLogs((prev) => [{ id, text, tone }, ...prev].slice(0, 12));
  }, []);

  const triggerGameOver = useCallback(
    (finalPlayers: MonopolyPlayer[], finalOwnership: Record<number, OwnershipDeed>) => {
      if (matchEndedReportedRef.current) return;
      matchEndedReportedRef.current = true;
      clearAllTimers();
      setPrompt(null);
      setStage('READY');
      setPhase('GAME_OVER');
      phaseRef.current = 'GAME_OVER';

      const ranked = [...finalPlayers].sort((a, b) => {
        if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
        return (
          computeNetWorth(b.id, b.coins, finalOwnership) -
          computeNetWorth(a.id, a.coins, finalOwnership)
        );
      });
      const winner = ranked[0];
      const humanWon = Boolean(winner && !winner.isBot);
      const reward = humanWon ? 60 : 30;
      setMatchBonusXp(reward);
      playSummarySound(humanWon);
      onFinishMatch(humanWon, reward);
    },
    [clearAllTimers, onFinishMatch],
  );

  const commitPlayersAndCheckBankruptcy = useCallback(
    (
      nextPlayers: MonopolyPlayer[],
      nextOwnership: Record<number, OwnershipDeed>,
      nextPot: number,
    ): { ended: boolean; players: MonopolyPlayer[]; ownership: Record<number, OwnershipDeed> } => {
      let updatedOwnership = { ...nextOwnership };
      const updatedPlayers = nextPlayers.map((p) => {
        if (!p.bankrupt && p.coins < 0) {
          addLog(`${p.name} kehabisan koin dan dinyatakan bangkrut! Wilayahnya kembali bebas.`, 'warn');
          for (const key of Object.keys(updatedOwnership)) {
            const tileId = Number(key);
            if (updatedOwnership[tileId]?.ownerId === p.id) {
              delete updatedOwnership[tileId];
            }
          }
          return { ...p, coins: 0, bankrupt: true };
        }
        return p;
      });

      playersRef.current = updatedPlayers;
      ownershipRef.current = updatedOwnership;
      potRef.current = nextPot;
      setPlayers(updatedPlayers);
      setOwnership(updatedOwnership);
      setPotCoins(nextPot);

      const alive = updatedPlayers.filter((p) => !p.bankrupt);
      if (alive.length <= 1) {
        triggerGameOver(updatedPlayers, updatedOwnership);
        return { ended: true, players: updatedPlayers, ownership: updatedOwnership };
      }
      return { ended: false, players: updatedPlayers, ownership: updatedOwnership };
    },
    [addLog, triggerGameOver],
  );

  const advanceTurn = useCallback(
    (overrideExtra = false) => {
      if (phaseRef.current !== 'PLAYING') return;
      const list = playersRef.current;
      const alive = list.filter((p) => !p.bankrupt);
      if (alive.length <= 1) {
        triggerGameOver(list, ownershipRef.current);
        return;
      }

      const curIdx = turnIndexRef.current;
      const curPlayer = list[curIdx];

      if (!overrideExtra && pendingExtraTurnRef.current && curPlayer && !curPlayer.bankrupt && curPlayer.semadiTurns === 0) {
        pendingExtraTurnRef.current = false;
        setPendingExtraTurn(false);
        setPrompt(null);
        setStage('READY');
        addLog(`Dadu kembar! ${curPlayer.name} mendapat kesempatan lempar lagi.`, 'good');
        return;
      }

      pendingExtraTurnRef.current = false;
      setPendingExtraTurn(false);
      setConsecutiveDoubles(0);

      let nextIdx = (curIdx + 1) % list.length;
      let wrapped = nextIdx <= curIdx;
      let safety = 0;
      while (list[nextIdx]?.bankrupt && safety < list.length) {
        const prev = nextIdx;
        nextIdx = (nextIdx + 1) % list.length;
        if (nextIdx <= prev) wrapped = true;
        safety++;
      }

      if (wrapped) {
        const nextRound = roundRef.current + 1;
        if (maxRoundsRef.current !== null && nextRound > maxRoundsRef.current) {
          addLog(`Putaran ke-${maxRoundsRef.current} selesai! Menghitung total kekayaan...`, 'good');
          triggerGameOver(list, ownershipRef.current);
          return;
        }
        roundRef.current = nextRound;
        setRound(nextRound);
      }

      turnIndexRef.current = nextIdx;
      setTurnIndex(nextIdx);
      setPrompt(null);
      setStage('READY');
    },
    [addLog, triggerGameOver],
  );

  // Resolve landing on a tile after token finishes moving
  const resolveTileLanding = useCallback(
    (playerIdx: number, tileId: number) => {
      if (phaseRef.current !== 'PLAYING') return;
      const list = [...playersRef.current];
      const player = list[playerIdx];
      if (!player || player.bankrupt) {
        advanceTurn(true);
        return;
      }

      const tile = MONOPOLY_TILES[tileId];
      const deeds = { ...ownershipRef.current };
      let pot = potRef.current;

      // 1) START corner
      if (tile.type === 'start') {
        addLog(`${player.name} tiba tepat di Sunda Kelapa (Mulai).`, 'good');
        scheduleTimeout(() => advanceTurn(), player.isBot ? 650 : 450);
        return;
      }

      // 2) TAX tile
      if (tile.type === 'tax') {
        const updated = list.map((p, i) =>
          i === playerIdx ? { ...p, coins: p.coins - TAX_AMOUNT } : p,
        );
        pot += TAX_AMOUNT;
        playWrongSound();
        addLog(
          `${player.name} menyetor ${TAX_AMOUNT} Koin Upeti Pelabuhan ke Kas Nusantara.`,
          'warn',
        );
        const res = commitPlayersAndCheckBankruptcy(updated, deeds, pot);
        if (res.ended) return;

        if (player.isBot) {
          scheduleTimeout(() => advanceTurn(), 750);
        } else {
          setStage('PROMPT');
          setPrompt({
            kind: 'notice',
            title: 'Upeti Pelabuhan',
            message: `Kamu menyetor ${TAX_AMOUNT} Koin ke Kas Nusantara (kini ${pot} Koin).`,
            accent: 'crimson',
          });
        }
        return;
      }

      // 3) BALAI GOTONG ROYONG (Free Parking + Pot)
      if (tile.type === 'balai') {
        const reward = Math.max(50, pot);
        const nextPot = 50; // seed small base pot for next visitor
        const updated = list.map((p, i) =>
          i === playerIdx ? { ...p, coins: p.coins + reward } : p,
        );
        playCoinSound();
        addLog(
          `${player.name} singgah di Balai Gotong Royong & menerima +${reward} Koin dari Kas!`,
          'good',
        );
        commitPlayersAndCheckBankruptcy(updated, deeds, nextPot);

        if (player.isBot) {
          scheduleTimeout(() => advanceTurn(), 750);
        } else {
          setStage('PROMPT');
          setPrompt({
            kind: 'notice',
            title: 'Balai Gotong Royong',
            message: `Berkah kebersamaan! Kamu menerima seluruh Kas Nusantara sebesar +${reward} Koin.`,
            accent: 'emerald',
          });
        }
        return;
      }

      // 4) SEMADI (just visiting)
      if (tile.type === 'semadi') {
        addLog(`${player.name} sekadar singgah menikmati sejuknya Semadi Gunung.`, 'neutral');
        scheduleTimeout(() => advanceTurn(), 600);
        return;
      }

      // 5) GO TO SEMADI
      if (tile.type === 'goto_semadi') {
        const updated = list.map((p, i) =>
          i === playerIdx ? { ...p, position: 5, semadiTurns: 2 } : p,
        );
        pendingExtraTurnRef.current = false;
        setPendingExtraTurn(false);
        playWrongSound();
        addLog(`${player.name} terkena evaluasi badai dan masuk Semadi Gunung (2 giliran).`, 'warn');
        commitPlayersAndCheckBankruptcy(updated, deeds, pot);

        if (player.isBot) {
          scheduleTimeout(() => advanceTurn(true), 800);
        } else {
          setStage('PROMPT');
          setPrompt({
            kind: 'notice',
            title: 'Menuju Semadi Gunung',
            message:
              'Badai muson menahan kapalmu. Pada giliran berikutnya kamu bisa bebas gratis dengan menjawab 1 kuis budaya, membayar 80 Koin, atau melempar dadu kembar.',
            accent: 'crimson',
          });
        }
        return;
      }

      // 6) REZEKI / HIKAYAT CARD
      if (tile.type === 'rezeki' || tile.type === 'hikayat') {
        const card = pickRandomCard(tile.type);
        playTapSound();
        if (player.isBot) {
          addLog(`${player.name} membuka kartu "${card.title}".`, 'neutral');
          scheduleTimeout(() => applyCardEffectRef.current(playerIdx, card), 700);
        } else {
          setStage('PROMPT');
          setPrompt({ kind: 'card', card });
        }
        return;
      }

      // 7) PENDOPO KUIS
      if (tile.type === 'quiz') {
        if (player.isBot) {
          // Bot answers with ~62% cultural accuracy
          const botCorrect = Math.random() < 0.62;
          if (botCorrect) {
            const updated = list.map((p, i) => (i === playerIdx ? { ...p, coins: p.coins + 120 } : p));
            playCoinSound();
            addLog(`${player.name} menjawab benar di Pendopo Kuis (+120 Koin)!`, 'good');
            commitPlayersAndCheckBankruptcy(updated, deeds, pot);
          } else {
            const updated = list.map((p, i) => (i === playerIdx ? { ...p, coins: p.coins - 40 } : p));
            pot += 40;
            playWrongSound();
            addLog(`${player.name} keliru di Pendopo Kuis (-40 Koin ke Kas).`, 'warn');
            const res = commitPlayersAndCheckBankruptcy(updated, deeds, pot);
            if (res.ended) return;
          }
          scheduleTimeout(() => advanceTurn(), 800);
        } else {
          setStage('PROMPT');
          setPrompt({
            kind: 'pendopo_quiz',
            tile,
            quiz: pickRandomQuestion(),
          });
        }
        return;
      }

      // 8) PROPERTY TILE
      if (tile.type === 'property' && tile.price) {
        const deed = deeds[tile.id];

        // 8a) Unowned property
        if (!deed) {
          if (player.isBot) {
            // Smart bot buys if it keeps a comfortable coin reserve (>= 80 coins)
            if (player.coins >= tile.price + 60 || (player.coins >= tile.price && Math.random() < 0.45)) {
              const updated = list.map((p, i) =>
                i === playerIdx ? { ...p, coins: p.coins - tile.price! } : p,
              );
              deeds[tile.id] = { ownerId: player.id, level: 0 };
              playCoinSound();
              addLog(`${player.name} membeli wilayah ${tile.shortName} (${tile.price} Koin).`, 'good');
              commitPlayersAndCheckBankruptcy(updated, deeds, pot);
            } else {
              addLog(`${player.name} melewatkan pembelian ${tile.shortName}.`, 'neutral');
            }
            scheduleTimeout(() => advanceTurn(), 750);
          } else {
            setStage('PROMPT');
            setPrompt({
              kind: 'buy',
              tile,
              discountUnlocked: false,
              quizAttempted: false,
            });
          }
          return;
        }

        // 8b) Owned by current player -> offer upgrade up to Level 2 (Keraton Agung)
        if (deed.ownerId === player.id) {
          const upgradeCost = tile.upgradeCost ?? 80;
          if (deed.level < 2 && player.coins >= upgradeCost) {
            if (player.isBot) {
              if (player.coins >= upgradeCost + 140) {
                const updated = list.map((p, i) =>
                  i === playerIdx ? { ...p, coins: p.coins - upgradeCost } : p,
                );
                const nextLvl = deed.level + 1;
                deeds[tile.id] = { ownerId: player.id, level: nextLvl };
                playCoinSound();
                addLog(
                  `${player.name} membangun ${getLevelLabel(nextLvl)} di ${tile.shortName} (${upgradeCost} Koin).`,
                  'good',
                );
                commitPlayersAndCheckBankruptcy(updated, deeds, pot);
              } else {
                addLog(`${player.name} singgah di wilayah sendiri (${tile.shortName}).`, 'neutral');
              }
              scheduleTimeout(() => advanceTurn(), 700);
            } else {
              setStage('PROMPT');
              setPrompt({
                kind: 'upgrade',
                tile,
                currentLevel: deed.level,
              });
            }
          } else {
            addLog(`${player.name} singgah di wilayah sendiri (${tile.shortName}).`, 'neutral');
            scheduleTimeout(() => advanceTurn(), 550);
          }
          return;
        }

        // 8c) Owned by another player -> pay rent!
        const ownerIdx = list.findIndex((p) => p.id === deed.ownerId);
        const owner = ownerIdx >= 0 ? list[ownerIdx] : null;
        if (!owner || owner.bankrupt) {
          scheduleTimeout(() => advanceTurn(), 450);
          return;
        }

        const rent = computeTileRent(tile, deeds);
        const isMono = ownsFullGroup(tile, owner.id, deeds);
        const actualPaid = Math.min(player.coins, rent);
        const updated = list.map((p, i) => {
          if (i === playerIdx) return { ...p, coins: p.coins - rent };
          if (i === ownerIdx) return { ...p, coins: p.coins + Math.max(0, actualPaid) };
          return p;
        });

        playWrongSound();
        addLog(
          `${player.name} membayar sewa ${rent} Koin ke ${owner.name} di ${tile.shortName}${
            isMono ? ' (Monopoli 1,5×!)' : ''
          }.`,
          'warn',
        );
        const res = commitPlayersAndCheckBankruptcy(updated, deeds, pot);
        if (res.ended) return;

        if (player.isBot) {
          scheduleTimeout(() => advanceTurn(), 800);
        } else {
          setStage('PROMPT');
          setPrompt({
            kind: 'notice',
            title: `Singgah di ${tile.name}`,
            message: `Kamu membayar sewa ${rent} Koin kepada ${owner.name} (${getLevelLabel(
              deed.level,
            )}${isMono ? ' · Bonus Monopoli 1,5×' : ''}).`,
            accent: 'crimson',
          });
        }
      }
    },
    [addLog, advanceTurn, commitPlayersAndCheckBankruptcy, scheduleTimeout],
  );

  // Animate token walking step-by-step around the board
  const walkSteps = useCallback(
    (playerIdx: number, totalSteps: number, collectStartBonus = true) => {
      if (phaseRef.current !== 'PLAYING') return;
      setStage('MOVING');
      let walked = 0;

      const stepOnce = () => {
        if (phaseRef.current !== 'PLAYING') return;
        walked++;
        const list = [...playersRef.current];
        const p = list[playerIdx];
        if (!p || p.bankrupt) return;

        const nextPos = (p.position + 1) % MONOPOLY_TILES.length;
        let bonusCoins = 0;
        if (collectStartBonus && nextPos === 0) {
          bonusCoins = PASS_START_BONUS;
          playCoinSound();
          addLog(`${p.name} melewati Sunda Kelapa (+${PASS_START_BONUS} Koin)!`, 'good');
          if (!p.isBot) {
            onAwardXp(5);
            setSessionQuizXp((prev) => prev + 5);
          }
        } else {
          playStepSound(walked - 1);
        }

        const updated = list.map((item, idx) =>
          idx === playerIdx ? { ...item, position: nextPos, coins: item.coins + bonusCoins } : item,
        );
        playersRef.current = updated;
        setPlayers(updated);

        if (walked < totalSteps) {
          scheduleTimeout(stepOnce, 135);
        } else {
          scheduleTimeout(() => resolveTileLanding(playerIdx, nextPos), 220);
        }
      };

      scheduleTimeout(stepOnce, 120);
    },
    [addLog, onAwardXp, resolveTileLanding, scheduleTimeout],
  );

  const applyCardEffect = useCallback(
    (playerIdx: number, card: MonopolyCard) => {
      if (phaseRef.current !== 'PLAYING') return;
      const list = [...playersRef.current];
      const player = list[playerIdx];
      if (!player || player.bankrupt) {
        advanceTurn(true);
        return;
      }
      const deeds = { ...ownershipRef.current };
      let pot = potRef.current;

      setPrompt(null);

      switch (card.effect.kind) {
        case 'coins': {
          const amt = card.effect.amount;
          const updated = list.map((p, i) => (i === playerIdx ? { ...p, coins: p.coins + amt } : p));
          if (amt < 0 && card.effect.toPotIfNegative) {
            pot += Math.abs(amt);
          }
          if (amt >= 0) playCoinSound();
          else playWrongSound();
          addLog(
            `${player.name} · ${card.title}: ${amt >= 0 ? `+${amt}` : amt} Koin.`,
            amt >= 0 ? 'good' : 'warn',
          );
          const res = commitPlayersAndCheckBankruptcy(updated, deeds, pot);
          if (!res.ended) scheduleTimeout(() => advanceTurn(), 450);
          break;
        }
        case 'xp_and_coins': {
          const { coins, xp } = card.effect;
          const updated = list.map((p, i) =>
            i === playerIdx ? { ...p, coins: p.coins + coins } : p,
          );
          playCoinSound();
          if (!player.isBot) {
            onAwardXp(xp);
            setSessionQuizXp((prev) => prev + xp);
          }
          addLog(
            `${player.name} · ${card.title}: +${coins} Koin${!player.isBot ? ` & +${xp} XP` : ''}!`,
            'good',
          );
          commitPlayersAndCheckBankruptcy(updated, deeds, pot);
          scheduleTimeout(() => advanceTurn(), 450);
          break;
        }
        case 'collect_each': {
          const amt = card.effect.amount;
          let collected = 0;
          const updated = list.map((p, i) => {
            if (i === playerIdx || p.bankrupt) return p;
            const share = Math.min(p.coins, amt);
            collected += Math.max(0, share);
            return { ...p, coins: p.coins - amt };
          });
          updated[playerIdx] = {
            ...updated[playerIdx],
            coins: updated[playerIdx].coins + collected,
          };
          playCoinSound();
          addLog(
            `${player.name} · ${card.title}: menerima total +${collected} Koin dari pemain lain.`,
            'good',
          );
          const res = commitPlayersAndCheckBankruptcy(updated, deeds, pot);
          if (!res.ended) scheduleTimeout(() => advanceTurn(), 450);
          break;
        }
        case 'move': {
          const target = card.effect.targetTileId;
          const steps =
            target === player.position
              ? MONOPOLY_TILES.length
              : (target - player.position + MONOPOLY_TILES.length) % MONOPOLY_TILES.length;
          addLog(`${player.name} berlayar menuju ${MONOPOLY_TILES[target].shortName}!`, 'good');
          walkSteps(playerIdx, steps, card.effect.collectStartBonus);
          break;
        }
        case 'move_rel': {
          addLog(`${player.name} melangkah maju ${card.effect.steps} petak!`, 'good');
          walkSteps(playerIdx, card.effect.steps, true);
          break;
        }
        case 'semadi': {
          const updated = list.map((p, i) =>
            i === playerIdx ? { ...p, position: 5, semadiTurns: 2 } : p,
          );
          pendingExtraTurnRef.current = false;
          setPendingExtraTurn(false);
          playWrongSound();
          addLog(`${player.name} menuju Semadi Gunung untuk beristirahat.`, 'warn');
          commitPlayersAndCheckBankruptcy(updated, deeds, pot);
          scheduleTimeout(() => advanceTurn(true), 500);
          break;
        }
      }
    },
    [addLog, advanceTurn, commitPlayersAndCheckBankruptcy, onAwardXp, scheduleTimeout, walkSteps],
  );

  useEffect(() => {
    applyCardEffectRef.current = applyCardEffect;
  }, [applyCardEffect]);

  // Execute a dice roll for the active player
  const handleRollDice = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || stage !== 'READY') return;
    const curIdx = turnIndexRef.current;
    const player = playersRef.current[curIdx];
    if (!player || player.bankrupt) return;

    // If human player is in Semadi, open choice modal first
    if (player.semadiTurns > 0 && !player.isBot) {
      playTapSound();
      setStage('PROMPT');
      setPrompt({ kind: 'semadi_choice' });
      return;
    }

    setStage('ROLLING');
    playDiceRollSound();

    // Quick visual dice tumble frames
    let ticks = 0;
    const tumble = () => {
      if (phaseRef.current !== 'PLAYING') return;
      ticks++;
      const r1 = 1 + Math.floor(Math.random() * 6);
      const r2 = 1 + Math.floor(Math.random() * 6);
      setDice([r1, r2]);
      if (ticks < 6) {
        scheduleTimeout(tumble, 75);
      } else {
        const finalD1 = 1 + Math.floor(Math.random() * 6);
        const finalD2 = 1 + Math.floor(Math.random() * 6);
        setDice([finalD1, finalD2]);
        const isDouble = finalD1 === finalD2;
        const total = finalD1 + finalD2;

        // Bot escaping Semadi check
        if (player.semadiTurns > 0) {
          if (isDouble) {
            const updated = playersRef.current.map((p, i) =>
              i === curIdx ? { ...p, semadiTurns: 0 } : p,
            );
            playersRef.current = updated;
            setPlayers(updated);
            addLog(`${player.name} melempar kembar (${finalD1}+${finalD2}) dan bebas dari Semadi!`, 'good');
            walkSteps(curIdx, total, true);
          } else if (player.coins >= SEMADI_BAIL + 160) {
            const updated = playersRef.current.map((p, i) =>
              i === curIdx ? { ...p, semadiTurns: 0, coins: p.coins - SEMADI_BAIL } : p,
            );
            const nextPot = potRef.current + SEMADI_BAIL;
            commitPlayersAndCheckBankruptcy(updated, ownershipRef.current, nextPot);
            addLog(`${player.name} membayar ${SEMADI_BAIL} Koin untuk bebas dari Semadi.`, 'neutral');
            walkSteps(curIdx, total, true);
          } else {
            const remain = Math.max(0, player.semadiTurns - 1);
            const updated = playersRef.current.map((p, i) =>
              i === curIdx ? { ...p, semadiTurns: remain } : p,
            );
            playersRef.current = updated;
            setPlayers(updated);
            addLog(
              `${player.name} melempar ${finalD1}+${finalD2}, masih bersemadi (${
                remain === 0 ? 'bebas giliran depan' : `sisa ${remain} giliran`
              }).`,
              'neutral',
            );
            scheduleTimeout(() => advanceTurn(true), 700);
          }
          return;
        }

        // Normal roll
        if (isDouble && consecutiveDoubles < 1) {
          setConsecutiveDoubles((prev) => prev + 1);
          pendingExtraTurnRef.current = true;
          setPendingExtraTurn(true);
        } else {
          pendingExtraTurnRef.current = false;
          setPendingExtraTurn(false);
        }

        addLog(
          `${player.name} melempar dadu ${finalD1} + ${finalD2} = ${total} langkah.`,
          'neutral',
        );
        walkSteps(curIdx, total, true);
      }
    };

    scheduleTimeout(tumble, 70);
  }, [
    addLog,
    advanceTurn,
    commitPlayersAndCheckBankruptcy,
    consecutiveDoubles,
    scheduleTimeout,
    stage,
    walkSteps,
  ]);

  // Automatic bot turn driver (zero deadlocks, realistic human pace)
  useEffect(() => {
    if (phase !== 'PLAYING' || stage !== 'READY' || showQuitConfirm || celebrationActive) return;
    const active = players[turnIndex];
    if (!active || active.bankrupt || !active.isBot) return;

    const timerId = scheduleTimeout(() => {
      handleRollDice();
    }, 680);

    return () => window.clearTimeout(timerId);
  }, [celebrationActive, handleRollDice, phase, players, scheduleTimeout, showQuitConfirm, stage, turnIndex]);

  // Start a brand-new Monopoly match
  const startMatch = useCallback(() => {
    clearAllTimers();
    playTapSound();
    matchEndedReportedRef.current = false;
    logCounterRef.current = 1;

    const created: MonopolyPlayer[] = Array.from({ length: playerCount }).map((_, idx) => {
      const isBot = gameMode === 'vs_bot' && idx > 0;
      const trimmed = (customNames[idx] ?? '').trim();
      const name = isBot
        ? `${DEFAULT_BOT_NAMES[idx - 1]} (Bot)`
        : trimmed || (idx === 0 ? 'Kamu' : `Pemain ${idx + 1}`);
      return {
        id: `p-${idx}`,
        name,
        isBot,
        token: TOKEN_PRESETS[idx],
        position: 0,
        coins: STARTING_COINS,
        semadiTurns: 0,
        bankrupt: false,
      };
    });

    playersRef.current = created;
    ownershipRef.current = {};
    potRef.current = 100;
    turnIndexRef.current = 0;
    roundRef.current = 1;
    pendingExtraTurnRef.current = false;
    phaseRef.current = 'PLAYING';

    setPlayers(created);
    setOwnership({});
    setPotCoins(100);
    setTurnIndex(0);
    setRound(1);
    setDice([3, 4]);
    setStage('READY');
    setConsecutiveDoubles(0);
    setPendingExtraTurn(false);
    setPrompt(null);
    setInspectedTile(null);
    setShowQuitConfirm(false);
    setMatchBonusXp(0);
    setSessionQuizXp(0);
    setLogs([
      {
        id: 0,
        text: `Permainan dimulai! ${created[0].name} mendapat giliran pertama dari Sunda Kelapa.`,
        tone: 'good',
      },
    ]);
    setPhase('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearAllTimers, customNames, gameMode, playerCount]);

  // ---- Interactive Human Prompt Handlers ----
  const handleBuyProperty = (tile: MonopolyTile, discounted: boolean) => {
    if (!tile.price) return;
    const cost = discounted ? Math.round(tile.price * (1 - QUIZ_DISCOUNT_RATE)) : tile.price;
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];
    if (!cur || cur.coins < cost) return;

    const updated = playersRef.current.map((p, i) =>
      i === curIdx ? { ...p, coins: p.coins - cost } : p,
    );
    const nextDeeds: Record<number, OwnershipDeed> = {
      ...ownershipRef.current,
      [tile.id]: { ownerId: cur.id, level: 0 },
    };

    const completedMono = ownsFullGroup(tile, cur.id, nextDeeds);
    if (completedMono) playCelebrationSound();
    else playCoinSound();

    addLog(
      `${cur.name} membeli ${tile.shortName} seharga ${cost} Koin${
        discounted ? ' (Diskon Kuis 30%!)' : ''
      }${completedMono ? ' — MONOPOLI KELOMPOK!' : ''}.`,
      'good',
    );
    commitPlayersAndCheckBankruptcy(updated, nextDeeds, potRef.current);
    setPrompt(null);
    scheduleTimeout(() => advanceTurn(), 260);
  };

  const handleStartBuyDiscountQuiz = (tile: MonopolyTile) => {
    playTapSound();
    setPrompt({
      kind: 'buy',
      tile,
      discountUnlocked: false,
      quizAttempted: false,
      quiz: pickRandomQuestion(tile.quizCategory),
    });
  };

  const handleAnswerBuyQuiz = (option: string) => {
    if (!prompt || prompt.kind !== 'buy' || !prompt.quiz || prompt.quiz.selectedOption) return;
    const isCorrect = option === prompt.quiz.question.correctAnswer;
    if (isCorrect) {
      playCorrectSound(2);
      onAwardXp(15, prompt.quiz.question.id);
      setSessionQuizXp((prev) => prev + 15);
      addLog(
        `${playersRef.current[turnIndexRef.current]?.name} menjawab benar & meraih diskon 30% + 15 XP!`,
        'good',
      );
    } else {
      playWrongSound();
      onAwardXp(0, prompt.quiz.question.id);
    }
    setPrompt({
      ...prompt,
      discountUnlocked: isCorrect,
      quizAttempted: true,
      quiz: { ...prompt.quiz, selectedOption: option, isCorrect },
    });
  };

  const handleUpgradeProperty = (tile: MonopolyTile) => {
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];
    const deed = ownershipRef.current[tile.id];
    const cost = tile.upgradeCost ?? 80;
    if (!cur || !deed || deed.level >= 2 || cur.coins < cost) return;

    const nextLvl = deed.level + 1;
    const updated = playersRef.current.map((p, i) =>
      i === curIdx ? { ...p, coins: p.coins - cost } : p,
    );
    const nextDeeds: Record<number, OwnershipDeed> = {
      ...ownershipRef.current,
      [tile.id]: { ownerId: cur.id, level: nextLvl },
    };
    playCoinSound();
    addLog(
      `${cur.name} membangun ${getLevelLabel(nextLvl)} di ${tile.shortName} (${cost} Koin).`,
      'good',
    );
    commitPlayersAndCheckBankruptcy(updated, nextDeeds, potRef.current);
    setPrompt(null);
    scheduleTimeout(() => advanceTurn(), 260);
  };

  const handleAnswerPendopoQuiz = (option: string) => {
    if (!prompt || prompt.kind !== 'pendopo_quiz' || prompt.quiz.selectedOption) return;
    const isCorrect = option === prompt.quiz.question.correctAnswer;
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];

    if (isCorrect) {
      playCorrectSound(3);
      onAwardXp(20, prompt.quiz.question.id);
      setSessionQuizXp((prev) => prev + 20);
      const updated = playersRef.current.map((p, i) =>
        i === curIdx ? { ...p, coins: p.coins + 120 } : p,
      );
      commitPlayersAndCheckBankruptcy(updated, ownershipRef.current, potRef.current);
      addLog(`${cur?.name} menang di Pendopo Kuis (+120 Koin & +20 XP)!`, 'good');
    } else {
      playWrongSound();
      onAwardXp(0, prompt.quiz.question.id);
      const updated = playersRef.current.map((p, i) =>
        i === curIdx ? { ...p, coins: p.coins - 40 } : p,
      );
      const nextPot = potRef.current + 40;
      addLog(`${cur?.name} keliru di Pendopo Kuis (-40 Koin ke Kas Nusantara).`, 'warn');
      const res = commitPlayersAndCheckBankruptcy(updated, ownershipRef.current, nextPot);
      if (res.ended) return;
    }

    setPrompt({
      ...prompt,
      quiz: { ...prompt.quiz, selectedOption: option, isCorrect },
    });
  };

  const handleSemadiPayBail = () => {
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];
    if (!cur || cur.coins < SEMADI_BAIL) return;

    playCoinSound();
    const updated = playersRef.current.map((p, i) =>
      i === curIdx ? { ...p, coins: p.coins - SEMADI_BAIL, semadiTurns: 0 } : p,
    );
    commitPlayersAndCheckBankruptcy(updated, ownershipRef.current, potRef.current + SEMADI_BAIL);
    addLog(`${cur.name} membayar ${SEMADI_BAIL} Koin dan bebas dari Semadi Gunung!`, 'good');
    setPrompt(null);
    setStage('READY');
  };

  const handleSemadiRollTry = () => {
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];
    if (!cur) return;

    setPrompt(null);
    setStage('ROLLING');
    playDiceRollSound();

    scheduleTimeout(() => {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      setDice([d1, d2]);
      if (d1 === d2) {
        const updated = playersRef.current.map((p, i) =>
          i === curIdx ? { ...p, semadiTurns: 0 } : p,
        );
        playersRef.current = updated;
        setPlayers(updated);
        playCorrectSound(2);
        addLog(`${cur.name} melempar kembar (${d1}+${d2}) dan langsung bebas!`, 'good');
        walkSteps(curIdx, d1 + d2, true);
      } else {
        const remain = Math.max(0, cur.semadiTurns - 1);
        const updated = playersRef.current.map((p, i) =>
          i === curIdx ? { ...p, semadiTurns: remain } : p,
        );
        playersRef.current = updated;
        setPlayers(updated);
        addLog(
          `${cur.name} melempar ${d1}+${d2}, belum kembar (${
            remain === 0 ? 'bebas giliran depan' : `sisa ${remain} giliran`
          }).`,
          'neutral',
        );
        scheduleTimeout(() => advanceTurn(true), 600);
      }
    }, 450);
  };

  const handleAnswerSemadiQuiz = (option: string) => {
    if (!prompt || prompt.kind !== 'semadi_choice' || !prompt.quiz || prompt.quiz.selectedOption)
      return;
    const isCorrect = option === prompt.quiz.question.correctAnswer;
    const curIdx = turnIndexRef.current;
    const cur = playersRef.current[curIdx];

    if (isCorrect) {
      playCorrectSound(3);
      onAwardXp(15, prompt.quiz.question.id);
      setSessionQuizXp((prev) => prev + 15);
      const updated = playersRef.current.map((p, i) =>
        i === curIdx ? { ...p, semadiTurns: 0 } : p,
      );
      playersRef.current = updated;
      setPlayers(updated);
      addLog(`${cur?.name} menjawab benar & bebas gratis dari Semadi (+15 XP)!`, 'good');
    } else {
      playWrongSound();
      onAwardXp(0, prompt.quiz.question.id);
      const remain = Math.max(0, (cur?.semadiTurns ?? 1) - 1);
      const updated = playersRef.current.map((p, i) =>
        i === curIdx ? { ...p, semadiTurns: remain } : p,
      );
      playersRef.current = updated;
      setPlayers(updated);
      addLog(`${cur?.name} masih perlu bersemadi 1 giliran lagi.`, 'warn');
    }

    setPrompt({
      kind: 'semadi_choice',
      quiz: { ...prompt.quiz, selectedOption: option, isCorrect },
    });
  };

  const rankedPlayers = useMemo(() => {
    return [...players].sort((a, b) => {
      if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
      return computeNetWorth(b.id, b.coins, ownership) - computeNetWorth(a.id, a.coins, ownership);
    });
  }, [ownership, players]);

  const activePlayer = players[turnIndex] ?? null;

  // ========================== SETUP SCREEN ==========================
  if (phase === 'SETUP') {
    return (
      <div className="mx-auto max-w-4xl space-y-7 px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-14">
        <OrnateFrame variant="gold" showParang innerClassName="p-6 sm:p-9 space-y-7">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F0CA75]/65 bg-gradient-to-b from-[#9E2132] to-[#6E1321] text-[#F0CA75] shadow-lg">
              <Dices className="h-7 w-7" />
            </div>
            <p className="pt-1 text-xs font-medium text-[#F0CA75]">
              Permainan Papan Budaya · 20 Petak Nusantara
            </p>
            <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
              Monopoli Nusantara
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#E3DAC8]">
              Berlayar dari Sunda Kelapa ke Aceh, Yogyakarta, Bali, hingga Papua. Bangun Sanggar
              Budaya & Keraton Agung, serta jawab kuis untuk mendapat <strong>diskon 30%</strong>{' '}
              saat membeli wilayah!
            </p>
          </div>

          <BatikDivider />

          {/* Mode, Player Count & Round Length */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Mode Bermain */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#F0CA75]">Mode Bermain</p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setGameMode('vs_bot');
                  }}
                  className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    gameMode === 'vs_bot'
                      ? 'border-[#F0CA75] bg-[#D9A441]/20 text-[#F7F1E3]'
                      : 'border-[#D9A441]/25 bg-[#0B162C]/70 text-[#D3CAB8] hover:border-[#D9A441]/55'
                  }`}
                >
                  <Bot className="h-4 w-4 shrink-0 text-[#F0CA75]" />
                  <div>
                    <p>Solo Lawan Bot</p>
                    <p className="font-normal text-[11px] text-[#9C9484]">Bot berjalan otomatis</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setGameMode('local');
                  }}
                  className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    gameMode === 'local'
                      ? 'border-[#F0CA75] bg-[#D9A441]/20 text-[#F7F1E3]'
                      : 'border-[#D9A441]/25 bg-[#0B162C]/70 text-[#D3CAB8] hover:border-[#D9A441]/55'
                  }`}
                >
                  <Users className="h-4 w-4 shrink-0 text-[#F0CA75]" />
                  <div>
                    <p>Main Bersama (Lokal)</p>
                    <p className="font-normal text-[11px] text-[#9C9484]">Bergantian di 1 layar</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Jumlah Pemain */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#F0CA75]">Jumlah Pemain</p>
              <div className="grid grid-cols-3 gap-2">
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setPlayerCount(cnt);
                    }}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition-colors ${
                      playerCount === cnt
                        ? 'border-[#F0CA75] bg-[#D9A441] text-[#0B162C]'
                        : 'border-[#D9A441]/25 bg-[#0B162C]/70 text-[#D3CAB8] hover:border-[#D9A441]/55'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#9C9484]">
                Modal awal: <strong className="text-[#F0CA75]">{STARTING_COINS} Koin</strong> per
                pemain.
              </p>
            </div>

            {/* Durasi Permainan */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#F0CA75]">Durasi Pertandingan</p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setMaxRounds(12);
                  }}
                  className={`min-h-[48px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                    maxRounds === 12
                      ? 'border-[#F0CA75] bg-[#D9A441]/20 text-[#F7F1E3]'
                      : 'border-[#D9A441]/25 bg-[#0B162C]/70 text-[#D3CAB8] hover:border-[#D9A441]/55'
                  }`}
                >
                  <p>Cepat (12 Putaran)</p>
                  <p className="font-normal text-[11px] text-[#9C9484]">
                    Menang lewat kekayaan tertinggi
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setMaxRounds(null);
                  }}
                  className={`min-h-[48px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                    maxRounds === null
                      ? 'border-[#F0CA75] bg-[#D9A441]/20 text-[#F7F1E3]'
                      : 'border-[#D9A441]/25 bg-[#0B162C]/70 text-[#D3CAB8] hover:border-[#D9A441]/55'
                  }`}
                >
                  <p>Klasik (Sampai Bangkrut)</p>
                  <p className="font-normal text-[11px] text-[#9C9484]">
                    Bertahan hingga tersisa 1 juara
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Daftar Pion & Nama Pemain */}
          <div className="space-y-2.5 rounded-xl border border-[#D9A441]/25 bg-[#0B162C]/65 p-4">
            <p className="text-xs font-semibold text-[#F0CA75]">Pion & Nama Pemain</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Array.from({ length: playerCount }).map((_, idx) => {
                const token = TOKEN_PRESETS[idx];
                const isBot = gameMode === 'vs_bot' && idx > 0;
                return (
                  <div
                    key={token.id}
                    className="flex items-center gap-3 rounded-xl border border-[#D9A441]/20 bg-[#11203D]/90 px-3 py-2"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-2 ${token.bgClass} ${token.ringClass} ${token.textClass}`}
                    >
                      <TokenGlyph id={token.id} className="h-4 w-4" />
                    </span>
                    {isBot ? (
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#F7F1E3]">
                          {DEFAULT_BOT_NAMES[idx - 1]}
                        </p>
                        <p className="text-[11px] text-[#9C9484]">Lawan Bot Otomatis</p>
                      </div>
                    ) : (
                      <input
                        type="text"
                        maxLength={14}
                        value={customNames[idx]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomNames((prev) => prev.map((n, i) => (i === idx ? val : n)));
                        }}
                        aria-label={`Nama pemain ${idx + 1}`}
                        placeholder={idx === 0 ? 'Kamu' : `Pemain ${idx + 1}`}
                        className="min-h-[38px] w-full bg-transparent text-sm font-semibold text-[#F7F1E3] placeholder-[#7E899E] focus:outline-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Start CTA */}
          <div className="flex flex-col items-center gap-3 pt-1">
            <button
              type="button"
              onClick={startMatch}
              className="inline-flex min-h-[52px] w-full max-w-sm items-center justify-center gap-2.5 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#9E2132] to-[#731422] px-7 py-3.5 text-sm font-bold text-[#F7F1E3] whitespace-nowrap shadow-[0_12px_28px_-8px_rgba(143,29,44,0.85)] transition-all duration-150 hover:from-[#B2263A] hover:to-[#821827] active:scale-[0.985]"
            >
              <Dices className="h-5 w-5 text-[#F0CA75]" />
              <span>Mulai Monopoli Nusantara</span>
            </button>
            <p className="text-xs text-[#D3CAB8]">
              Hadiah selesai: +30 XP (+60 XP jika menang) · +2 lencana khusus
            </p>
          </div>
        </OrnateFrame>

        {/* Ringkasan Aturan Singkat */}
        <section className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div className="rounded-2xl border border-[#D9A441]/20 bg-[#11203D]/80 p-4">
            <h2 className="font-display text-base font-bold text-[#F0CA75]">
              Diskon Kuis 30%
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#D3CAB8]">
              Saat mendarat di kota kosong, jawab 1 soal budaya untuk membeli lebih murah 30% plus
              bonus +15 XP!
            </p>
          </div>
          <div className="rounded-2xl border border-[#D9A441]/20 bg-[#11203D]/80 p-4">
            <h2 className="font-display text-base font-bold text-[#F0CA75]">
              Sanggar & Keraton
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#D3CAB8]">
              Tingkatkan wilayahmu hingga 2 bintang (Keraton Agung). Kuasai 1 warna penuh untuk
              sewa 1,5×!
            </p>
          </div>
          <div className="rounded-2xl border border-[#D9A441]/20 bg-[#11203D]/80 p-4">
            <h2 className="font-display text-base font-bold text-[#F0CA75]">
              Balai Gotong Royong
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#D3CAB8]">
              Semua pajak & denda masuk ke Kas Nusantara. Pemain yang mendarat di Balai berhak
              mengambil semuanya.
            </p>
          </div>
        </section>
      </div>
    );
  }

  // ========================== GAME OVER SCREEN ==========================
  if (phase === 'GAME_OVER') {
    const winner = rankedPlayers[0];
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <OrnateFrame variant="gold" showParang innerClassName="p-6 sm:p-9 space-y-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F0CA75] bg-gradient-to-b from-[#9E2132] to-[#560F1A] text-[#F0CA75] shadow-[0_0_28px_-4px_rgba(240,202,117,0.5)]">
              <Trophy className="h-8 w-8" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#F0CA75]">
                Monopoli Nusantara · Permainan Selesai
              </p>
              <h1 className="font-display text-3xl font-bold text-[#F7F1E3] sm:text-4xl">
                {winner?.name} Menjadi Juara!
              </h1>
              <p className="text-sm text-[#E3DAC8] tabular-nums">
                Total XP didapat: <strong className="text-[#F0CA75]">+{matchBonusXp + sessionQuizXp} XP</strong>{' '}
                ({matchBonusXp} hadiah selesai
                {sessionQuizXp > 0 ? ` + ${sessionQuizXp} kuis & perjalanan` : ''})
              </p>
            </div>

            <BatikDivider />

            {/* Final Standings */}
            <div className="space-y-2.5 text-left">
              {rankedPlayers.map((p, idx) => {
                const netWorth = computeNetWorth(p.id, p.coins, ownership);
                const ownedCount = Object.values(ownership).filter((d) => d.ownerId === p.id).length;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                      idx === 0
                        ? 'border-[#F0CA75]/75 bg-[#0B162C]/85'
                        : 'border-[#D9A441]/25 bg-[#0B162C]/55'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 font-display text-lg font-bold text-[#F0CA75] tabular-nums">
                        #{idx + 1}
                      </span>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${p.token.bgClass} ${p.token.textClass}`}
                      >
                        <TokenGlyph id={p.token.id} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#F7F1E3]">
                          {p.name}
                          {idx === 0 && (
                            <Crown className="ml-1.5 inline h-3.5 w-3.5 text-[#F0CA75]" />
                          )}
                        </p>
                        <p className="text-xs text-[#9C9484] tabular-nums">
                          {p.bankrupt
                            ? 'Bangkrut'
                            : `${p.coins} Koin · ${ownedCount} wilayah`}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className="font-display text-lg font-bold text-[#F0CA75]">
                        {p.bankrupt ? '0' : netWorth.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[10px] text-[#9C9484]">Total Aset</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={startMatch}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-6 py-3 text-sm font-bold text-[#0B162C] whitespace-nowrap transition-all hover:from-[#ECC064] hover:to-[#C89435]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Main Lagi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setPhase('SETUP');
                }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#D9A441]/40 bg-[#11203D] px-6 py-3 text-sm font-semibold text-[#F7F1E3] whitespace-nowrap hover:border-[#F0CA75]"
              >
                <Home className="h-4 w-4 text-[#D9A441]" />
                <span>Ubah Pengaturan</span>
              </button>
            </div>
          </OrnateFrame>
        </motion.div>
      </div>
    );
  }

  // ========================== ACTIVE BOARD ARENA ==========================
  const isHumanTurnReady =
    activePlayer !== null && !activePlayer.isBot && !activePlayer.bankrupt && stage === 'READY';

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 pt-4 pb-24 sm:px-6 sm:pt-6 md:pb-12 lg:px-8">
      {/* Compact Top Match Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-[#F7F1E3] sm:text-2xl">
            Monopoli Nusantara
          </h1>
          <p className="text-xs text-[#D3CAB8] tabular-nums">
            Putaran {round}
            {maxRounds !== null ? ` / ${maxRounds}` : ' (Klasik)'} · Kas Nusantara{' '}
            <strong className="text-[#F0CA75]">{potCoins} Koin</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQuitConfirm(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#D9A441]/30 bg-[#11203D] px-3.5 py-2 text-xs font-semibold text-[#D3CAB8] whitespace-nowrap transition-colors hover:border-[#F0CA75]/65 hover:text-[#F7F1E3]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D9A441]" />
            <span>Selesai / Ulang</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Player Strip (< lg) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden">
        {players.map((p, idx) => {
          const isTurn = idx === turnIndex && !p.bankrupt;
          const owned = Object.values(ownership).filter((d) => d.ownerId === p.id).length;
          return (
            <div
              key={p.id}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-all ${
                p.bankrupt
                  ? 'border-[#243C66]/50 bg-[#0B162C]/40 opacity-45'
                  : isTurn
                    ? 'border-[#F0CA75] bg-[#172B4F] shadow-[0_0_16px_-4px_rgba(240,202,117,0.45)]'
                    : 'border-[#D9A441]/25 bg-[#11203D]/90'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${p.token.bgClass} ${p.token.textClass}`}
              >
                <TokenGlyph id={p.token.id} className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#F7F1E3]">{p.name}</p>
                <p className="text-[11px] text-[#F0CA75] tabular-nums">
                  {p.bankrupt ? 'Bangkrut' : `${p.coins} · ${owned} kota`}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Split: 6×6 Board (Left) + Player Standings & Log (Right on Desktop) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* 6×6 SQUARE BATIK MONOPOLY BOARD */}
        <div className="lg:col-span-8">
          <div className="relative mx-auto aspect-square w-full max-w-[680px] overflow-hidden rounded-2xl border-2 border-[#D9A441]/60 bg-[#0B162C] p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] sm:p-2.5">
            <div className="grid h-full w-full grid-cols-6 grid-rows-6 gap-1 sm:gap-1.5">
              {/* 20 Perimeter Tiles */}
              {MONOPOLY_TILES.map((tile) => {
                const pos = getTileGridPosition(tile.id);
                const deed = ownership[tile.id];
                const owner = deed ? players.find((p) => p.id === deed.ownerId) : null;
                const playersHere = players.filter((p) => !p.bankrupt && p.position === tile.id);
                const isActiveTile = activePlayer && !activePlayer.bankrupt && activePlayer.position === tile.id;
                const groupMeta = tile.group ? MONOPOLY_GROUPS[tile.group] : null;
                const isCorner =
                  tile.id === 0 || tile.id === 5 || tile.id === 10 || tile.id === 15;

                const cornerStyle =
                  tile.type === 'start'
                    ? 'bg-gradient-to-br from-[#7A1624] to-[#3B0C16] border-[#F0CA75]/65'
                    : tile.type === 'balai'
                      ? 'bg-gradient-to-br from-[#144B3A] to-[#0C2B22] border-[#6EE7B7]/45'
                      : tile.type === 'semadi'
                        ? 'bg-gradient-to-br from-[#1D2F54] to-[#0D1A33] border-[#D9A441]/45'
                        : tile.type === 'goto_semadi'
                          ? 'bg-gradient-to-br from-[#5B1826] to-[#260B13] border-[#FDA4AF]/45'
                          : 'bg-[#11203D] border-[#D9A441]/28 hover:border-[#F0CA75]/70';

                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setInspectedTile(tile);
                    }}
                    style={{ gridRow: pos.row, gridColumn: pos.col }}
                    aria-label={`${tile.name}${owner ? `, milik ${owner.name}` : ''}`}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-lg border text-center transition-all duration-150 ${cornerStyle} ${
                      isActiveTile ? 'ring-2 ring-[#F0CA75] ring-offset-1 ring-offset-[#0B162C]' : ''
                    }`}
                  >
                    {/* Top Region Color Band */}
                    {groupMeta ? (
                      <div
                        className={`flex h-2.5 w-full shrink-0 items-center justify-center gap-0.5 sm:h-3.5 ${groupMeta.barClass}`}
                      >
                        {deed && deed.level > 0 && (
                          <span className="flex items-center gap-[1px] text-[#F7F1E3]">
                            {Array.from({ length: deed.level }).map((_, i) => (
                              <Star key={i} className="h-2 w-2 fill-[#F0CA75] text-[#F0CA75] sm:h-2.5 sm:w-2.5" />
                            ))}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="h-1 w-full shrink-0" />
                    )}

                    {/* Center Tile Label */}
                    <div className="flex flex-1 flex-col items-center justify-center px-0.5 leading-none">
                      {!isCorner && tile.type === 'rezeki' && (
                        <Sparkles className="mb-0.5 h-3 w-3 text-[#F0CA75] sm:h-3.5 sm:w-3.5" />
                      )}
                      {!isCorner && tile.type === 'hikayat' && (
                        <ScrollText className="mb-0.5 h-3 w-3 text-[#7DD3FC] sm:h-3.5 sm:w-3.5" />
                      )}
                      {!isCorner && tile.type === 'quiz' && (
                        <HelpCircle className="mb-0.5 h-3 w-3 text-[#6EE7B7] sm:h-3.5 sm:w-3.5" />
                      )}
                      {!isCorner && tile.type === 'tax' && (
                        <Coins className="mb-0.5 h-3 w-3 text-[#FDA4AF] sm:h-3.5 sm:w-3.5" />
                      )}
                      {tile.type === 'balai' && (
                        <Landmark className="mb-0.5 h-3 w-3 text-[#6EE7B7] sm:h-4 sm:w-4" />
                      )}
                      <span
                        className={`w-full truncate font-semibold tracking-tight ${
                          isCorner
                            ? 'font-display text-[9px] text-[#F0CA75] sm:text-xs'
                            : 'text-[9px] text-[#F7F1E3] sm:text-[11px]'
                        }`}
                      >
                        {tile.shortName}
                      </span>
                      <span className="mt-0.5 hidden w-full truncate text-[9px] text-[#C9C2B2] sm:block">
                        {tile.type === 'property' && deed
                          ? `Sewa ${computeTileRent(tile, ownership)}`
                          : tile.subtitle}
                      </span>
                    </div>

                    {/* Bottom Price / Owner Strip */}
                    <div className="flex h-3.5 w-full shrink-0 items-center justify-center border-t border-white/10 bg-[#0B162C]/70 px-0.5 sm:h-4">
                      {tile.type === 'property' ? (
                        owner ? (
                          <span className="flex items-center gap-1 truncate text-[8px] font-bold sm:text-[9px]">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: owner.token.colorHex }}
                            />
                            <span className="hidden truncate text-[#F7F1E3] sm:inline">
                              {owner.name.replace(' (Bot)', '')}
                            </span>
                            <span className="text-[#F0CA75] tabular-nums sm:hidden">
                              {computeTileRent(tile, ownership)}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[8px] font-semibold text-[#F0CA75] tabular-nums sm:text-[9px]">
                            {tile.price}
                          </span>
                        )
                      ) : (
                        <span className="truncate text-[7px] text-[#D3CAB8] tabular-nums sm:text-[8px]">
                          {tile.type === 'start'
                            ? '+200'
                            : tile.type === 'tax'
                              ? '-100'
                              : tile.type === 'balai'
                                ? `${potCoins}`
                                : tile.type === 'quiz'
                                  ? '+120'
                                  : tile.type === 'semadi'
                                    ? 'Aman'
                                    : tile.type === 'goto_semadi'
                                      ? '→ 5'
                                      : 'Kartu'}
                        </span>
                      )}
                    </div>

                    {/* Player Tokens Currently on This Tile */}
                    {playersHere.length > 0 && (
                      <div className="pointer-events-none absolute inset-0 flex flex-wrap items-center justify-center gap-0.5 bg-[#0B162C]/20 p-0.5">
                        {playersHere.map((p) => (
                          <motion.span
                            key={p.id}
                            layout
                            initial={{ scale: 0.75 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                            className={`flex h-4 w-4 items-center justify-center rounded-full border border-white/80 shadow-md sm:h-6 sm:w-6 ${p.token.bgClass} ${p.token.textClass}`}
                          >
                            <TokenGlyph id={p.token.id} className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                          </motion.span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}

              {/* Central 4×4 Batik Pendopo Arena */}
              <div
                style={{ gridRow: '2 / 6', gridColumn: '2 / 6' }}
                className="relative flex flex-col items-center justify-between overflow-hidden rounded-xl border border-[#D9A441]/35 bg-gradient-to-br from-[#122344] via-[#0E1C37] to-[#1A1328] p-3 text-center sm:p-6"
              >
                <BatikParangOverlay opacityClass="opacity-[0.07]" />

                {/* Top Center: Kas Nusantara & Title */}
                <div className="relative z-10 space-y-0.5">
                  <p className="font-display text-xs font-bold tracking-wide text-[#F0CA75] sm:text-lg">
                    Pendopo Nusantara
                  </p>
                  <p className="text-[10px] text-[#D3CAB8] tabular-nums sm:text-xs">
                    Kas Balai: <strong className="text-[#6EE7B7]">{potCoins} Koin</strong>
                  </p>
                </div>

                {/* Middle: Active Turn + Animated Dual Dice */}
                <div className="relative z-10 flex flex-col items-center gap-2 sm:gap-3.5">
                  {activePlayer && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#F7F1E3] sm:text-sm">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full sm:h-6 sm:w-6 ${activePlayer.token.bgClass} ${activePlayer.token.textClass}`}
                      >
                        <TokenGlyph id={activePlayer.token.id} className="h-3 w-3" />
                      </span>
                      <span className="max-w-[140px] truncate sm:max-w-none">
                        Giliran {activePlayer.name}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2.5 sm:gap-4">
                    <DiceFace value={dice[0]} rolling={stage === 'ROLLING'} />
                    <DiceFace value={dice[1]} rolling={stage === 'ROLLING'} />
                  </div>

                  <p className="text-[10px] text-[#D3CAB8] tabular-nums sm:text-xs">
                    {stage === 'ROLLING'
                      ? 'Mengocok dadu...'
                      : stage === 'MOVING'
                        ? 'Pion melangkah...'
                        : activePlayer?.isBot
                          ? `${activePlayer.name} sedang berpikir...`
                          : activePlayer && activePlayer.semadiTurns > 0
                            ? `Dalam Semadi (${activePlayer.semadiTurns} giliran)`
                            : `Jumlah: ${dice[0] + dice[1]}${
                                dice[0] === dice[1] ? ' (Kembar!)' : ''
                              }`}
                  </p>
                </div>

                {/* Desktop / Tablet Roll Button inside Pendopo */}
                <div className="relative z-10 hidden w-full max-w-[210px] sm:block">
                  <button
                    type="button"
                    disabled={!isHumanTurnReady}
                    onClick={handleRollDice}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#9E2132] to-[#731422] px-5 py-2.5 text-sm font-bold text-[#F7F1E3] whitespace-nowrap shadow-[0_10px_22px_-8px_rgba(143,29,44,0.85)] transition-all duration-150 hover:from-[#B2263A] hover:to-[#821827] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Dices className="h-4 w-4 text-[#F0CA75]" />
                    <span>
                      {activePlayer && activePlayer.semadiTurns > 0 && !activePlayer.isBot
                        ? 'Opsi Bebas Semadi'
                        : 'Lempar Dadu'}
                    </span>
                  </button>
                </div>

                <p className="relative z-10 text-[9px] text-[#9C9484] sm:hidden">
                  Ketuk petak untuk detail
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Thumb-Zone Primary Action Button (< sm) */}
          <div className="mt-3 sm:hidden">
            <button
              type="button"
              disabled={!isHumanTurnReady}
              onClick={handleRollDice}
              className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#9E2132] to-[#731422] px-6 py-3.5 text-sm font-bold text-[#F7F1E3] whitespace-nowrap shadow-[0_10px_24px_-6px_rgba(143,29,44,0.85)] transition-transform active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Dices className="h-5 w-5 text-[#F0CA75]" />
              <span>
                {activePlayer?.isBot
                  ? `Menunggu ${activePlayer.name}...`
                  : stage === 'MOVING'
                    ? 'Pion sedang melangkah...'
                    : activePlayer && activePlayer.semadiTurns > 0
                      ? 'Pilih Opsi Bebas Semadi'
                      : `Lempar Dadu · ${activePlayer?.name ?? ''}`}
              </span>
            </button>
          </div>
        </div>

        {/* Side Column: Player Cards & Event Log */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Desktop Player Standings */}
          <OrnateFrame variant="indigo" innerClassName="hidden p-4 space-y-3 lg:block">
            <div className="flex items-center justify-between border-b border-[#D9A441]/20 pb-2.5">
              <h2 className="font-display text-base font-bold text-[#F7F1E3]">Para Pemain</h2>
              <span className="text-[11px] text-[#9C9484] tabular-nums">
                XP Kuis: +{sessionQuizXp}
              </span>
            </div>

            <div className="space-y-2.5">
              {players.map((p, idx) => {
                const isTurn = idx === turnIndex && !p.bankrupt;
                const netWorth = computeNetWorth(p.id, p.coins, ownership);
                const ownedTiles = MONOPOLY_TILES.filter((t) => ownership[t.id]?.ownerId === p.id);

                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-3 transition-all ${
                      p.bankrupt
                        ? 'border-[#243C66]/40 bg-[#0B162C]/40 opacity-45'
                        : isTurn
                          ? 'border-[#F0CA75] bg-[#172B4F]'
                          : 'border-[#D9A441]/20 bg-[#0B162C]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${p.token.bgClass} ${p.token.textClass}`}
                        >
                          <TokenGlyph id={p.token.id} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[#F7F1E3]">
                            <span className="truncate">{p.name}</span>
                            {p.isBot ? (
                              <Bot className="h-3.5 w-3.5 shrink-0 text-[#9C9484]" />
                            ) : (
                              <User className="h-3.5 w-3.5 shrink-0 text-[#F0CA75]" />
                            )}
                          </p>
                          <p className="text-[11px] text-[#9C9484]">
                            {p.bankrupt
                              ? 'Bangkrut'
                              : p.semadiTurns > 0
                                ? `Semadi (${p.semadiTurns} giliran)`
                                : MONOPOLY_TILES[p.position].shortName}
                            {isTurn && ' · Giliran'}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right tabular-nums">
                        <p className="font-display text-base font-bold text-[#F0CA75]">
                          {p.coins.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[10px] text-[#9C9484]">
                          Aset {netWorth.toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>

                    {ownedTiles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1 border-t border-[#D9A441]/15 pt-2">
                        {ownedTiles.map((t) => {
                          const groupMeta = t.group ? MONOPOLY_GROUPS[t.group] : null;
                          const lvl = ownership[t.id]?.level ?? 0;
                          return (
                            <span
                              key={t.id}
                              className="inline-flex items-center gap-1 text-[10px] text-[#D3CAB8]"
                            >
                              <span
                                className={`h-2 w-2 rounded-sm ${groupMeta?.barClass ?? 'bg-[#D9A441]'}`}
                              />
                              <span>
                                {t.shortName}
                                {lvl > 0 ? '★'.repeat(lvl) : ''}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </OrnateFrame>

          {/* Latest Event Feed */}
          <div className="rounded-2xl border border-[#D9A441]/25 bg-[#11203D]/90 p-4 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#F0CA75]">Catatan Perjalanan</h2>
            <ul className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs leading-relaxed">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className={
                    entry.tone === 'good'
                      ? 'text-[#A7F3D0]'
                      : entry.tone === 'warn'
                        ? 'text-[#FECDD3]'
                        : 'text-[#D3CAB8]'
                  }
                >
                  {entry.text}
                </li>
              ))}
            </ul>
            <p className="border-t border-[#D9A441]/15 pt-2 text-[11px] text-[#9C9484]">
              Tip: Klik petak mana pun di papan untuk melihat info sewa & fakta budayanya.
            </p>
          </div>
        </aside>
      </div>

      {/* ========================== INTERACTIVE TURN MODALS ========================== */}
      <AnimatePresence>
        {prompt && activePlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060D1B]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto"
            >
              {/* 1) BUY PROPERTY PROMPT (with optional -30% Cultural Quiz!) */}
              {prompt.kind === 'buy' && prompt.tile.price && (
                <OrnateFrame variant="gold" innerClassName="p-5 sm:p-6 space-y-4">
                  {prompt.tile.group && (
                    <div
                      className={`-mx-1 h-2 rounded-full ${MONOPOLY_GROUPS[prompt.tile.group].barClass}`}
                    />
                  )}

                  {prompt.quiz ? (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#F0CA75]">
                          Kuis Diskon 30% · {prompt.tile.shortName}
                        </p>
                        <h2 className="font-display text-lg leading-snug font-bold text-[#F7F1E3]">
                          {prompt.quiz.question.question}
                        </h2>
                      </div>

                      <div className="space-y-2">
                        {prompt.quiz.shuffledOptions.map((opt) => {
                          const answered = prompt.quiz!.selectedOption !== null;
                          const isCorrectOpt = opt === prompt.quiz!.question.correctAnswer;
                          const isSelected = opt === prompt.quiz!.selectedOption;
                          let cls =
                            'border-[#D9A441]/30 bg-[#0B162C]/85 text-[#F7F1E3] hover:border-[#F0CA75]';
                          if (answered) {
                            if (isCorrectOpt)
                              cls = 'border-[#34D399] bg-[#10382E] text-[#ECFDF5]';
                            else if (isSelected)
                              cls = 'border-[#F43F5E] bg-[#471320] text-[#FFF1F2]';
                            else cls = 'border-[#243C66]/40 bg-[#0B162C]/40 text-[#7E899E] opacity-60';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={answered}
                              onClick={() => handleAnswerBuyQuiz(opt)}
                              className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrectOpt && <Check className="h-4 w-4 shrink-0 text-[#6EE7B7]" />}
                              {answered && isSelected && !isCorrectOpt && (
                                <X className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {prompt.quiz.selectedOption && (
                        <div className="space-y-3 border-t border-[#D9A441]/20 pt-3">
                          <p
                            className={`text-xs font-semibold ${
                              prompt.quiz.isCorrect ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'
                            }`}
                          >
                            {prompt.quiz.isCorrect
                              ? 'Benar! Diskon 30% aktif & +15 XP ditambahkan.'
                              : `Kurang tepat. Jawaban: ${prompt.quiz.question.correctAnswer}.`}
                          </p>
                          <p className="text-xs leading-relaxed text-[#D3CAB8]">
                            {prompt.quiz.question.funFact}
                          </p>
                          <button
                            type="button"
                            onClick={() => setPrompt({ ...prompt, quiz: undefined })}
                            className="min-h-[46px] w-full rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064]"
                          >
                            Lanjut ke Pembelian
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <p className="text-xs text-[#F0CA75]">
                          Wilayah Tersedia ·{' '}
                          {prompt.tile.group ? MONOPOLY_GROUPS[prompt.tile.group].name : 'Nusantara'}
                        </p>
                        <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                          {prompt.tile.name}
                        </h2>
                        <p className="text-xs leading-relaxed text-[#D3CAB8]">
                          {prompt.tile.trivia}
                        </p>
                      </div>

                      {prompt.tile.rents && (
                        <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#D9A441]/20 bg-[#0B162C]/70 p-3 text-center text-xs tabular-nums">
                          <div>
                            <p className="text-[10px] text-[#9C9484]">Sewa Dasar</p>
                            <p className="font-bold text-[#F7F1E3]">{prompt.tile.rents[0]}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#9C9484]">Sanggar ★</p>
                            <p className="font-bold text-[#F0CA75]">{prompt.tile.rents[1]}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#9C9484]">Keraton ★★</p>
                            <p className="font-bold text-[#F0CA75]">{prompt.tile.rents[2]}</p>
                          </div>
                        </div>
                      )}

                      {(() => {
                        const finalPrice = prompt.discountUnlocked
                          ? Math.round(prompt.tile.price! * (1 - QUIZ_DISCOUNT_RATE))
                          : prompt.tile.price!;
                        const canAfford = activePlayer.coins >= finalPrice;

                        return (
                          <div className="space-y-2.5 pt-1">
                            <div className="flex items-baseline justify-between text-xs tabular-nums">
                              <span className="text-[#9C9484]">
                                Koinmu: <strong className="text-[#F7F1E3]">{activePlayer.coins}</strong>
                              </span>
                              <span>
                                {prompt.discountUnlocked && (
                                  <span className="mr-1.5 text-[#9C9484] line-through">
                                    {prompt.tile.price}
                                  </span>
                                )}
                                <strong className="font-display text-lg text-[#F0CA75]">
                                  {finalPrice} Koin
                                </strong>
                              </span>
                            </div>

                            {!prompt.quizAttempted && (
                              <button
                                type="button"
                                onClick={() => handleStartBuyDiscountQuiz(prompt.tile)}
                                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#6EE7B7]/55 bg-[#10382E] px-4 py-2.5 text-xs font-bold text-[#ECFDF5] hover:bg-[#154A3D]"
                              >
                                <BookOpen className="h-4 w-4 text-[#6EE7B7]" />
                                <span>Jawab Kuis Budaya (Diskon 30% + 15 XP)</span>
                              </button>
                            )}

                            <div className="grid grid-cols-2 gap-2.5">
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() =>
                                  handleBuyProperty(prompt.tile, prompt.discountUnlocked)
                                }
                                className="min-h-[48px] rounded-xl border border-[#F0CA75]/80 bg-gradient-to-b from-[#D9A441] to-[#B8872E] px-4 py-2.5 text-sm font-bold text-[#0B162C] hover:from-[#ECC064] hover:to-[#C89435] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {canAfford ? 'Beli Wilayah' : 'Koin Kurang'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  playTapSound();
                                  addLog(
                                    `${activePlayer.name} melewatkan pembelian ${prompt.tile.shortName}.`,
                                    'neutral',
                                  );
                                  setPrompt(null);
                                  advanceTurn();
                                }}
                                className="min-h-[48px] rounded-xl border border-[#D9A441]/30 bg-[#172B4F] px-4 py-2.5 text-sm font-semibold text-[#F7F1E3] hover:bg-[#1E3661]"
                              >
                                Lewati
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </OrnateFrame>
              )}

              {/* 2) UPGRADE PROPERTY PROMPT */}
              {prompt.kind === 'upgrade' && prompt.tile.rents && (
                <OrnateFrame variant="gold" innerClassName="p-6 space-y-4 text-center">
                  <p className="text-xs font-semibold text-[#F0CA75]">
                    Tingkatkan Warisan · {prompt.tile.shortName}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                    Bangun {getLevelLabel(prompt.currentLevel + 1)}?
                  </h2>
                  <p className="text-sm text-[#D3CAB8] tabular-nums">
                    Sewa meningkat dari{' '}
                    <strong className="text-[#F7F1E3]">
                      {prompt.tile.rents[prompt.currentLevel]}
                    </strong>{' '}
                    menjadi{' '}
                    <strong className="text-[#F0CA75]">
                      {prompt.tile.rents[prompt.currentLevel + 1]} Koin
                    </strong>
                    !
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleUpgradeProperty(prompt.tile)}
                      className="min-h-[48px] rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] tabular-nums hover:bg-[#ECC064]"
                    >
                      Bangun ({prompt.tile.upgradeCost} Koin)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playTapSound();
                        setPrompt(null);
                        advanceTurn();
                      }}
                      className="min-h-[48px] rounded-xl border border-[#D9A441]/30 bg-[#172B4F] px-4 py-2.5 text-sm font-semibold text-[#F7F1E3]"
                    >
                      Nanti Saja
                    </button>
                  </div>
                </OrnateFrame>
              )}

              {/* 3) REZEKI / HIKAYAT CARD PROMPT */}
              {prompt.kind === 'card' && (
                <OrnateFrame
                  variant={prompt.card.deck === 'rezeki' ? 'gold' : 'crimson'}
                  showParang
                  innerClassName="p-6 space-y-4 text-center"
                >
                  <p className="text-xs font-semibold text-[#F0CA75]">
                    {prompt.card.deck === 'rezeki' ? 'Kartu Dana Desa' : 'Kartu Hikayat'}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                    {prompt.card.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#E3DAC8]">
                    {prompt.card.description}
                  </p>
                  <p className="font-display text-lg font-bold text-[#F0CA75] tabular-nums">
                    {prompt.card.effect.kind === 'coins'
                      ? `${prompt.card.effect.amount >= 0 ? '+' : ''}${prompt.card.effect.amount} Koin`
                      : prompt.card.effect.kind === 'xp_and_coins'
                        ? `+${prompt.card.effect.coins} Koin · +${prompt.card.effect.xp} XP`
                        : prompt.card.effect.kind === 'collect_each'
                          ? `+${prompt.card.effect.amount} Koin dari tiap lawan`
                          : prompt.card.effect.kind === 'move'
                            ? `Berlayar ke ${MONOPOLY_TILES[prompt.card.effect.targetTileId].shortName}`
                            : prompt.card.effect.kind === 'move_rel'
                              ? `Maju ${prompt.card.effect.steps} petak`
                              : 'Menuju Semadi Gunung'}
                  </p>
                  <button
                    type="button"
                    onClick={() => applyCardEffect(turnIndexRef.current, prompt.card)}
                    className="min-h-[48px] w-full rounded-xl bg-[#D9A441] px-5 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064]"
                  >
                    Jalankan Kartu
                  </button>
                </OrnateFrame>
              )}

              {/* 4) PENDOPO KUIS PROMPT */}
              {prompt.kind === 'pendopo_quiz' && (
                <OrnateFrame variant="gold" innerClassName="p-5 sm:p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#6EE7B7]">
                      Pendopo Kuis · Benar +120 Koin & +20 XP
                    </p>
                    <h2 className="font-display text-lg leading-snug font-bold text-[#F7F1E3]">
                      {prompt.quiz.question.question}
                    </h2>
                  </div>

                  <div className="space-y-2">
                    {prompt.quiz.shuffledOptions.map((opt) => {
                      const answered = prompt.quiz.selectedOption !== null;
                      const isCorrectOpt = opt === prompt.quiz.question.correctAnswer;
                      const isSelected = opt === prompt.quiz.selectedOption;
                      let cls =
                        'border-[#D9A441]/30 bg-[#0B162C]/85 text-[#F7F1E3] hover:border-[#F0CA75]';
                      if (answered) {
                        if (isCorrectOpt) cls = 'border-[#34D399] bg-[#10382E] text-[#ECFDF5]';
                        else if (isSelected) cls = 'border-[#F43F5E] bg-[#471320] text-[#FFF1F2]';
                        else cls = 'border-[#243C66]/40 bg-[#0B162C]/40 text-[#7E899E] opacity-60';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answered}
                          onClick={() => handleAnswerPendopoQuiz(opt)}
                          className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${cls}`}
                        >
                          <span>{opt}</span>
                          {answered && isCorrectOpt && <Check className="h-4 w-4 shrink-0 text-[#6EE7B7]" />}
                          {answered && isSelected && !isCorrectOpt && (
                            <X className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {prompt.quiz.selectedOption && (
                    <div className="space-y-3 border-t border-[#D9A441]/20 pt-3">
                      <p
                        className={`text-xs font-semibold ${
                          prompt.quiz.isCorrect ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'
                        }`}
                      >
                        {prompt.quiz.isCorrect
                          ? 'Hebat! +120 Koin & +20 XP diterima!'
                          : 'Keliru. -40 Koin disetor ke Kas Nusantara.'}
                      </p>
                      <p className="text-xs leading-relaxed text-[#D3CAB8]">
                        {prompt.quiz.question.funFact}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPrompt(null);
                          advanceTurn();
                        }}
                        className="min-h-[46px] w-full rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064]"
                      >
                        Lanjutkan
                      </button>
                    </div>
                  )}
                </OrnateFrame>
              )}

              {/* 5) SEMADI ESCAPE CHOICE */}
              {prompt.kind === 'semadi_choice' && (
                <OrnateFrame variant="indigo" innerClassName="p-5 sm:p-6 space-y-4">
                  {prompt.quiz ? (
                    <div className="space-y-4">
                      <p className="text-xs font-semibold text-[#F0CA75]">
                        Kuis Bebas Semadi · Jawab benar untuk langsung berlayar!
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#F7F1E3]">
                        {prompt.quiz.question.question}
                      </h2>
                      <div className="space-y-2">
                        {prompt.quiz.shuffledOptions.map((opt) => {
                          const answered = prompt.quiz!.selectedOption !== null;
                          const isCorrectOpt = opt === prompt.quiz!.question.correctAnswer;
                          const isSelected = opt === prompt.quiz!.selectedOption;
                          let cls =
                            'border-[#D9A441]/30 bg-[#0B162C]/85 text-[#F7F1E3] hover:border-[#F0CA75]';
                          if (answered) {
                            if (isCorrectOpt) cls = 'border-[#34D399] bg-[#10382E] text-[#ECFDF5]';
                            else if (isSelected) cls = 'border-[#F43F5E] bg-[#471320] text-[#FFF1F2]';
                            else cls = 'border-[#243C66]/40 bg-[#0B162C]/40 text-[#7E899E] opacity-60';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={answered}
                              onClick={() => handleAnswerSemadiQuiz(opt)}
                              className={`min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium sm:text-sm ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {prompt.quiz.selectedOption && (
                        <button
                          type="button"
                          onClick={() => {
                            const freed = Boolean(prompt.quiz?.isCorrect);
                            setPrompt(null);
                            if (freed) setStage('READY');
                            else advanceTurn(true);
                          }}
                          className="min-h-[46px] w-full rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C]"
                        >
                          {prompt.quiz.isCorrect ? 'Bebas! Lempar Dadu' : 'Tunggu Giliran Berikutnya'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 text-center">
                      <p className="text-xs font-semibold text-[#F0CA75]">
                        Semadi Gunung · Sisa {activePlayer.semadiTurns} giliran
                      </p>
                      <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                        Pilih Cara Keluar
                      </h2>
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setPrompt({ kind: 'semadi_choice', quiz: pickRandomQuestion() })
                          }
                          className="min-h-[48px] w-full rounded-xl border border-[#6EE7B7]/60 bg-[#10382E] px-4 py-2.5 text-sm font-bold text-[#ECFDF5] hover:bg-[#154A3D]"
                        >
                          Jawab 1 Kuis Budaya (Gratis!)
                        </button>
                        <button
                          type="button"
                          disabled={activePlayer.coins < SEMADI_BAIL}
                          onClick={handleSemadiPayBail}
                          className="min-h-[48px] w-full rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064] disabled:opacity-40"
                        >
                          Bayar Tebusan ({SEMADI_BAIL} Koin)
                        </button>
                        <button
                          type="button"
                          onClick={handleSemadiRollTry}
                          className="min-h-[48px] w-full rounded-xl border border-[#D9A441]/30 bg-[#172B4F] px-4 py-2.5 text-sm font-semibold text-[#F7F1E3]"
                        >
                          Coba Lempar Dadu Kembar
                        </button>
                      </div>
                    </div>
                  )}
                </OrnateFrame>
              )}

              {/* 6) SIMPLE NOTICE PROMPT */}
              {prompt.kind === 'notice' && (
                <OrnateFrame
                  variant={prompt.accent === 'crimson' ? 'crimson' : 'gold'}
                  showParang={prompt.accent === 'crimson'}
                  innerClassName="p-6 space-y-4 text-center"
                >
                  <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">{prompt.title}</h2>
                  <p className="text-sm leading-relaxed text-[#E3DAC8]">{prompt.message}</p>
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setPrompt(null);
                      advanceTurn();
                    }}
                    className="min-h-[48px] w-full rounded-xl bg-[#D9A441] px-5 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064]"
                  >
                    Lanjutkan
                  </button>
                </OrnateFrame>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TILE INSPECTOR POPUP */}
      <AnimatePresence>
        {inspectedTile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedTile(null)}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              <OrnateFrame variant="indigo" innerClassName="p-5 space-y-3.5">
                {inspectedTile.group && (
                  <div
                    className={`h-2 rounded-full ${MONOPOLY_GROUPS[inspectedTile.group].barClass}`}
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#F0CA75]">
                      Petak #{inspectedTile.id}
                      {inspectedTile.group
                        ? ` · ${MONOPOLY_GROUPS[inspectedTile.group].name}`
                        : ''}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#F7F1E3]">
                      {inspectedTile.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedTile(null)}
                    aria-label="Tutup detail petak"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9A441]/25 text-[#D3CAB8] hover:text-[#F7F1E3]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-[#D3CAB8]">{inspectedTile.trivia}</p>

                {inspectedTile.type === 'property' && inspectedTile.rents && (
                  <div className="space-y-2 rounded-xl border border-[#D9A441]/20 bg-[#0B162C]/70 p-3 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-[#9C9484]">Harga Beli</span>
                      <span className="font-bold text-[#F0CA75]">{inspectedTile.price} Koin</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9C9484]">Biaya Bangun Sanggar/Keraton</span>
                      <span className="text-[#F7F1E3]">{inspectedTile.upgradeCost} Koin</span>
                    </div>
                    <div className="flex justify-between border-t border-[#D9A441]/15 pt-1.5">
                      <span className="text-[#9C9484]">Sewa (Dasar / ★ / ★★)</span>
                      <span className="font-semibold text-[#F7F1E3]">
                        {inspectedTile.rents.join(' / ')}
                      </span>
                    </div>
                    {(() => {
                      const deed = ownership[inspectedTile.id];
                      const owner = deed ? players.find((p) => p.id === deed.ownerId) : null;
                      return (
                        <div className="flex justify-between border-t border-[#D9A441]/15 pt-1.5">
                          <span className="text-[#9C9484]">Pemilik</span>
                          <span className="font-semibold text-[#6EE7B7]">
                            {owner
                              ? `${owner.name} (${getLevelLabel(deed.level)})`
                              : 'Belum dimiliki'}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </OrnateFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QUIT / RESTART CONFIRMATION MODAL */}
      <AnimatePresence>
        {showQuitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <OrnateFrame variant="indigo" className="w-full max-w-sm" innerClassName="p-6 space-y-4 text-center">
              <h2 className="font-display text-2xl font-bold text-[#F7F1E3]">
                Akhiri Permainan?
              </h2>
              <p className="text-sm text-[#D3CAB8]">
                Kamu bisa langsung mengakhiri dan menghitung pemenang sekarang, mengulang baru,
                atau kembali ke beranda.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowQuitConfirm(false);
                    triggerGameOver(playersRef.current, ownershipRef.current);
                  }}
                  className="min-h-[46px] w-full rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-[#0B162C] hover:bg-[#ECC064]"
                >
                  Hitung Pemenang Sekarang
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllTimers();
                      setShowQuitConfirm(false);
                      setPhase('SETUP');
                    }}
                    className="min-h-[44px] rounded-xl border border-[#D9A441]/35 bg-[#172B4F] px-3 py-2 text-xs font-semibold text-[#F7F1E3]"
                  >
                    Pengaturan Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAllTimers();
                      setShowQuitConfirm(false);
                      onGoHome();
                    }}
                    className="min-h-[44px] rounded-xl border border-[#D9A441]/25 bg-[#0B162C] px-3 py-2 text-xs font-semibold text-[#D3CAB8] hover:text-[#F7F1E3]"
                  >
                    Ke Beranda
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuitConfirm(false)}
                  className="min-h-[40px] w-full text-xs font-medium text-[#9C9484] hover:text-[#F7F1E3]"
                >
                  Batal & Lanjut Main
                </button>
              </div>
            </OrnateFrame>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
