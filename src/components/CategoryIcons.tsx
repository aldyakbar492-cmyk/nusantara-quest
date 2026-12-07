import type { BadgeIconKind, CoreCategoryId, QuizCategoryId } from '../types/game';

interface IconProps {
  className?: string;
}

/**
 * Brand emblem inspired by the Javanese Gunungan / Kawung diamond crest.
 */
export function NusantaraCrestIcon({ className = 'w-7 h-7' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M18 3C18 3 28 11.5 29.5 20.5C30.4 25.8 26.2 30.5 18 32.5C9.8 30.5 5.6 25.8 6.5 20.5C8 11.5 18 3 18 3Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M18 9L22.5 18L18 26.5L13.5 18L18 9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <circle cx="18" cy="18" r="2.2" fill="currentColor" />
      <path d="M11 24.5C13.5 26 22.5 26 25 24.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom icon for FOOD (Kuliner): Traditional Nasi Tumpeng cone on ornate brass platter with fragrant steam.
 */
export function FoodCategoryIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {/* Tumpeng rice cone */}
      <path
        d="M14 5L21 19H7L14 5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.16"
      />
      {/* Banana leaf crown cap */}
      <path d="M11.6 9.8C13 10.6 15 10.6 16.4 9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Garnish arcs on platter */}
      <circle cx="6.2" cy="18.2" r="1.4" fill="currentColor" />
      <circle cx="21.8" cy="18.2" r="1.4" fill="currentColor" />
      {/* Brass tampah platter */}
      <path d="M3.5 19.5H24.5L22.2 22.5H5.8L3.5 19.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Subtle aroma curls */}
      <path d="M8.5 8.5C7.7 7.2 8.9 6.2 8.2 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M19.5 8.5C20.3 7.2 19.1 6.2 19.8 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom icon for CLOTHING (Busana): Batik Kawung cloth rosette emblem with crisp woven diamond frame.
 */
export function ClothingCategoryIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="20"
        height="20"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.12"
      />
      {/* 4-petal Kawung motif */}
      <ellipse cx="14" cy="9.5" rx="2.3" ry="3.7" stroke="currentColor" strokeWidth="1.35" />
      <ellipse cx="14" cy="18.5" rx="2.3" ry="3.7" stroke="currentColor" strokeWidth="1.35" />
      <ellipse cx="9.5" cy="14" rx="3.7" ry="2.3" stroke="currentColor" strokeWidth="1.35" />
      <ellipse cx="18.5" cy="14" rx="3.7" ry="2.3" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="14" cy="14" r="1.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Custom icon for INSTRUMENTS (Alat Musik): Sundanese suspended bamboo Angklung silhouette.
 */
export function InstrumentsCategoryIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {/* Frame rails */}
      <path d="M5 7.5H23" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4.5 21.5H23.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M7.5 6V23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20.5 6V23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Tall & short bamboo resonator tubes */}
      <path
        d="M11 21.5V10.5L13.5 8.5V21.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path
        d="M15.5 21.5V13.5L18 11.8V21.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M10.5 16.5H18.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Custom icon for DANCE (Tari): Ornate classical Balinese/Javanese golden dancer crown (Gelungan / Siger).
 */
export function DanceCategoryIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M5 20.5C5.5 16.5 7 13 9.5 11.5L11.2 14L14 6.5L16.8 14L18.5 11.5C21 13 22.5 16.5 23 20.5H5Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M4.5 22.5H23.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="14" cy="4.2" r="1.25" fill="currentColor" />
      <circle cx="14" cy="16.5" r="1.35" fill="currentColor" />
      <circle cx="9.8" cy="18" r="1" fill="currentColor" />
      <circle cx="18.2" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

/**
 * Mixed Nusantara icon: Compass star referencing the archipelago.
 */
export function MixedCategoryIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
      <path
        d="M14 4L16.7 11.3L24 14L16.7 16.7L14 24L11.3 16.7L4 14L11.3 11.3L14 4Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <circle cx="14" cy="14" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function CategoryIcon({
  category,
  className = 'w-6 h-6',
}: {
  category: QuizCategoryId;
  className?: string;
}) {
  switch (category) {
    case 'food':
      return <FoodCategoryIcon className={className} />;
    case 'clothing':
      return <ClothingCategoryIcon className={className} />;
    case 'instruments':
      return <InstrumentsCategoryIcon className={className} />;
    case 'dance':
      return <DanceCategoryIcon className={className} />;
    case 'mixed':
      return <MixedCategoryIcon className={className} />;
  }
}

export function CoreCategoryFallbackPattern({ category }: { category: CoreCategoryId }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#172B4F] via-[#11203D] to-[#6E1321]/70 text-[#D9A441]/70">
      <CategoryIcon category={category} className="h-12 w-12" />
    </div>
  );
}

/**
 * Custom heritage badge medallion SVG for unlockable achievements.
 */
export function BadgeMedallion({
  icon,
  tier,
  unlocked,
  size = 'md',
}: {
  icon: BadgeIconKind;
  tier: 'bronze' | 'silver' | 'gold';
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg' ? 'h-24 w-24' : size === 'sm' ? 'h-12 w-12' : 'h-16 w-16';
  const iconClass =
    size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';

  const ringStyles = !unlocked
    ? 'border-[#2E4670] bg-[#0D1A33] text-[#5B6E91]'
    : tier === 'gold'
      ? 'border-[#F0CA75] bg-gradient-to-br from-[#8F1D2C] via-[#5E111E] to-[#2B0C18] text-[#F5D98E] shadow-[0_0_24px_-4px_rgba(217,164,65,0.48)]'
      : tier === 'silver'
        ? 'border-[#D9A441] bg-gradient-to-br from-[#1C335C] via-[#122342] to-[#0B162C] text-[#F0CA75] shadow-[0_0_18px_-4px_rgba(217,164,65,0.3)]'
        : 'border-[#B8872E] bg-gradient-to-br from-[#2B2433] via-[#191F38] to-[#0E182E] text-[#E6B862]';

  const renderGlyph = () => {
    switch (icon) {
      case 'spice':
        return <FoodCategoryIcon className={iconClass} />;
      case 'batik':
        return <ClothingCategoryIcon className={iconClass} />;
      case 'gong':
        return <InstrumentsCategoryIcon className={iconClass} />;
      case 'crown':
        return <DanceCategoryIcon className={iconClass} />;
      case 'compass':
        return <MixedCategoryIcon className={iconClass} />;
      case 'footstep':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14 4L18.5 11.5L26 14L18.5 16.5L14 24L9.5 16.5L2 14L9.5 11.5L14 4Z" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.18" />
            <circle cx="14" cy="14" r="2.2" fill="currentColor" />
          </svg>
        );
      case 'bolt':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M15.5 3.5L6.5 15.5H13.5L12.5 24.5L21.5 12.5H14.5L15.5 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2" />
          </svg>
        );
      case 'flame':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14.5 3.5C14.5 3.5 21 8.8 21 15.2C21 19.7 17.9 23.5 14 23.5C10.1 23.5 7 19.7 7 15.2C7 12.6 8.2 10.3 9.7 8.8C9.7 10.5 10.7 11.4 11.6 11.6C11.1 8.5 12.6 5.5 14.5 3.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2" />
            <path d="M14 20.5C15.8 20.5 16.8 18.9 16.8 17.1C16.8 15.2 14.5 13 14.5 13C14.5 13 11.8 15.3 11.8 17.4C11.8 19.2 12.7 20.5 14 20.5Z" fill="currentColor" fillOpacity="0.55" />
          </svg>
        );
      case 'phoenix':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14 4L16.2 10L23.5 8.5L18.5 14.5L22.5 21.5L14 18L5.5 21.5L9.5 14.5L4.5 8.5L11.8 10L14 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="currentColor" fillOpacity="0.22" />
            <circle cx="14" cy="13.5" r="2" fill="currentColor" />
          </svg>
        );
      case 'scroll':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M8 6.5H20.5C21.8 6.5 22.8 7.5 22.8 8.8V10.5H19.5V20.2C19.5 21.5 18.5 22.5 17.2 22.5H7.2C6 22.5 5 21.5 5 20.2V18.5H8V6.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fill="currentColor" fillOpacity="0.16" />
            <path d="M11 11.5H16.5M11 15H16.5M11 18.5H14.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          </svg>
        );
      case 'artisan':
        return <NusantaraCrestIcon className={iconClass} />;
      case 'star':
        return (
          <svg className={iconClass} viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14 3.5L16.9 10.1L24 10.8L18.6 15.5L20.2 22.5L14 18.8L7.8 22.5L9.4 15.5L4 10.8L11.1 10.1L14 3.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="currentColor" fillOpacity="0.24" />
          </svg>
        );
    }
  };

  return (
    <div className={`relative flex shrink-0 items-center justify-center rounded-full border-2 ${ringStyles} ${sizeClass}`}>
      {/* Inner dashed filigree ring */}
      <div
        className={`pointer-events-none absolute inset-[4px] rounded-full border border-dashed ${
          unlocked ? 'border-[#F0CA75]/55' : 'border-[#2E4670]/50'
        }`}
        aria-hidden="true"
      />
      {renderGlyph()}
    </div>
  );
}
