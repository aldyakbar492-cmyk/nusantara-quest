import { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, Compass, Dices, Music, ScrollText, Volume2, VolumeX } from 'lucide-react';
import type { ScreenView } from '../types/game';
import { playPreviewPianoNote } from '../utils/sound';
import { NusantaraCrestIcon } from './CategoryIcons';

interface TopNavProps {
  currentView: ScreenView;
  onNavigate: (view: ScreenView) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  pianoMusicEnabled: boolean;
  isPianoPlaying: boolean;
  onTogglePianoMusic: () => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
  unlockedBadgeCount: number;
  totalBadgeCount: number;
  discoveredFactCount: number;
  totalFactCount: number;
  completedStoryCount: number;
  totalStoryCount: number;
}

const MINI_PIANO_KEYS = [
  { label: 'Do', note: 'F', midi: 65 },
  { label: 'Re', note: 'G', midi: 67 },
  { label: 'Mi', note: 'A', midi: 69 },
  { label: 'Fa', note: 'Bb', midi: 70 },
  { label: 'Sol', note: 'C', midi: 72 },
  { label: 'La', note: 'D', midi: 74 },
  { label: 'Si', note: 'E', midi: 76 },
  { label: 'Do', note: 'F5', midi: 77 },
] as const;

export function TopNav({
  currentView,
  onNavigate,
  soundEnabled,
  onToggleSound,
  pianoMusicEnabled,
  isPianoPlaying,
  onTogglePianoMusic,
  musicVolume,
  onChangeMusicVolume,
  unlockedBadgeCount,
  totalBadgeCount,
  discoveredFactCount,
  totalFactCount,
  completedStoryCount,
  totalStoryCount,
}: TopNavProps) {
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [pressedMidi, setPressedMidi] = useState<number | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!audioMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setAudioMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAudioMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [audioMenuOpen]);

  const isPlaying = currentView === 'PLAYING';

  if (isPlaying) {
    return null;
  }

  const navItems: Array<{
    id: 'HOME' | 'MONOPOLY' | 'STORIES' | 'BADGES' | 'ALMANAC';
    label: string;
    detail: string;
    icon: typeof Compass;
  }> = [
    { id: 'HOME', label: 'Main', detail: '', icon: Compass },
    { id: 'MONOPOLY', label: 'Monopoli', detail: '', icon: Dices },
    {
      id: 'STORIES',
      label: 'Kisah',
      detail: `${completedStoryCount}/${totalStoryCount}`,
      icon: ScrollText,
    },
    {
      id: 'BADGES',
      label: 'Lencana',
      detail: `${unlockedBadgeCount}/${totalBadgeCount}`,
      icon: Award,
    },
    {
      id: 'ALMANAC',
      label: 'Pustaka',
      detail: `${discoveredFactCount}/${totalFactCount}`,
      icon: BookOpen,
    },
  ];

  const activeNav = currentView === 'SUMMARY' ? 'HOME' : currentView;
  const anyAudioActive = soundEnabled || pianoMusicEnabled;

  const handlePressKey = (midi: number) => {
    playPreviewPianoNote(midi);
    setPressedMidi(midi);
    window.setTimeout(() => {
      setPressedMidi((cur) => (cur === midi ? null : cur));
    }, 180);
  };

  return (
    <>
      {/* Top 3-zone header — naturally scrolls on mobile to preserve viewport height */}
      <header className="relative z-30 border-b border-[#D9A441]/20 bg-[#0B162C]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('HOME')}
            className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap transition-opacity hover:opacity-90"
          >
            <NusantaraCrestIcon className="h-7 w-7 text-[#D9A441]" />
            <span className="font-display text-xl font-bold tracking-tight text-[#F7F1E3]">
              Nusantara Quest
            </span>
          </button>

          {/* Zone 2: Desktop single-line text nav links */}
          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Navigasi utama"
          >
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#F0CA75]'
                      : 'text-[#D3CAB8] hover:text-[#F7F1E3]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.detail && (
                    <span className="ml-1.5 text-xs text-[#9C9484] tabular-nums">
                      {item.detail}
                    </span>
                  )}
                  <span
                    className={`absolute right-0 bottom-0 left-0 h-[2px] bg-[#D9A441] transition-transform duration-200 origin-center ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary Audio & Piano control popover */}
          <div ref={popoverRef} className="relative flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setAudioMenuOpen((prev) => !prev)}
              aria-expanded={audioMenuOpen}
              aria-haspopup="dialog"
              aria-label="Pengaturan suara dan musik piano"
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 active:scale-[0.98] ${
                audioMenuOpen
                  ? 'border-[#F0CA75]/80 bg-[#172B4F] text-[#F0CA75]'
                  : 'border-[#D9A441]/30 bg-[#11203D] text-[#F7F1E3] hover:border-[#D9A441]/60 hover:bg-[#172B4F]'
              }`}
            >
              {pianoMusicEnabled ? (
                <Music className="h-4 w-4 text-[#D9A441]" />
              ) : anyAudioActive ? (
                <Volume2 className="h-4 w-4 text-[#D9A441]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#9C9484]" />
              )}
              <span className="hidden sm:inline">
                {pianoMusicEnabled
                  ? isPianoPlaying
                    ? 'Piano Aktif'
                    : 'Piano Siap'
                  : soundEnabled
                    ? 'Efek Saja'
                    : 'Bisu'}
              </span>
            </button>

            {audioMenuOpen && (
              <div
                role="dialog"
                aria-label="Pengaturan Piano & Audio"
                className="absolute top-[calc(100%+10px)] right-0 z-50 w-72 rounded-2xl border border-[#D9A441]/50 bg-[#0F1E3A] p-4 shadow-[0_18px_45px_-10px_rgba(0,0,0,0.75)] sm:w-80"
              >
                <div className="space-y-4">
                  <div className="border-b border-[#D9A441]/20 pb-2.5">
                    <p className="font-display text-base font-bold text-[#F7F1E3]">
                      Audio Piano Nusantara
                    </p>
                    <p className="text-[11px] text-[#9C9484]">
                      Alunan piano akustik “Senja Nusantara”
                    </p>
                  </div>

                  {/* Toggle Musik Latar Piano */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F7F1E3]">Musik Latar Piano</p>
                      <p className="text-[11px] text-[#9C9484]">
                        {pianoMusicEnabled
                          ? isPianoPlaying
                            ? 'Sedang mengalun lembut'
                            : 'Menunggu sentuhan awal'
                          : 'Dimatikan'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onTogglePianoMusic}
                      className={`min-h-[36px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        pianoMusicEnabled
                          ? 'border-[#F0CA75]/70 bg-[#D9A441] text-[#0B162C]'
                          : 'border-[#D9A441]/30 bg-[#0B162C] text-[#D3CAB8] hover:text-[#F7F1E3]'
                      }`}
                    >
                      {pianoMusicEnabled ? 'Aktif' : 'Mati'}
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#D3CAB8] tabular-nums">
                      <label htmlFor="piano-volume-slider">Volume Musik</label>
                      <span>{Math.round(musicVolume * 100)}%</span>
                    </div>
                    <input
                      id="piano-volume-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(musicVolume * 100)}
                      disabled={!pianoMusicEnabled}
                      onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                      className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#0B162C] accent-[#D9A441] disabled:cursor-not-allowed disabled:opacity-45"
                    />
                  </div>

                  {/* Toggle Efek Suara Piano */}
                  <div className="flex items-center justify-between gap-3 border-t border-[#D9A441]/15 pt-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F7F1E3]">Efek Nada Jawaban</p>
                      <p className="text-[11px] text-[#9C9484]">
                        Akor piano saat tombol, benar & lencana
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className={`min-h-[36px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        soundEnabled
                          ? 'border-[#F0CA75]/70 bg-[#D9A441] text-[#0B162C]'
                          : 'border-[#D9A441]/30 bg-[#0B162C] text-[#D3CAB8] hover:text-[#F7F1E3]'
                      }`}
                    >
                      {soundEnabled ? 'Aktif' : 'Mati'}
                    </button>
                  </div>

                  {/* Interactive Mini 8-Key Acoustic Piano */}
                  <div className="space-y-2 border-t border-[#D9A441]/15 pt-3">
                    <p className="text-[11px] font-medium text-[#F0CA75]">
                      Coba Tuts Piano (Nada Dasar F)
                    </p>
                    <div className="grid grid-cols-8 gap-1">
                      {MINI_PIANO_KEYS.map((key) => {
                        const isDown = pressedMidi === key.midi;
                        return (
                          <button
                            key={key.midi}
                            type="button"
                            onClick={() => handlePressKey(key.midi)}
                            aria-label={`Mainkan nada piano ${key.label} (${key.note})`}
                            className={`flex h-14 flex-col items-center justify-end rounded-b-md border pb-1.5 text-[9px] font-semibold transition-transform duration-75 ${
                              isDown
                                ? 'translate-y-[2px] border-[#F0CA75] bg-[#F0CA75] text-[#0B162C]'
                                : 'border-[#D9A441]/45 bg-[#F7F1E3] text-[#0B162C] hover:bg-[#EFE4CC]'
                            }`}
                          >
                            <span>{key.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Tab Bar (60px height — under 10% of mobile viewport) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#D9A441]/25 bg-[#0B162C]/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="Navigasi ponsel"
      >
        <div className="mx-auto grid h-[58px] max-w-md grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 transition-colors duration-150 ${
                  isActive ? 'text-[#F0CA75]' : 'text-[#9C9484] hover:text-[#F7F1E3]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
