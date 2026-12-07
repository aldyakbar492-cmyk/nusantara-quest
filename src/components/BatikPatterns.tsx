import React from 'react';

/**
 * Full-viewport subtle repeating Batik Kawung SVG background texture.
 * Traditional four-petal palm fruit motif in antique gold at low opacity on deep indigo.
 */
export function BatikKawungBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle radial atmospheric depth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(143,29,44,0.18)_0%,rgba(11,22,44,0)_55%),radial-gradient(ellipse_at_bottom_right,rgba(217,164,65,0.08)_0%,rgba(11,22,44,0)_50%)]" />

      {/* Repeating Kawung SVG motif */}
      <svg className="h-full w-full opacity-[0.065]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="batik-kawung-pattern"
            x="0"
            y="0"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            {/* Primary 4-petal Kawung rosette centered at 40,40 */}
            <g stroke="#D9A441" strokeWidth="1.05" fill="none">
              <ellipse cx="40" cy="22" rx="8.5" ry="15" />
              <ellipse cx="40" cy="58" rx="8.5" ry="15" />
              <ellipse cx="22" cy="40" rx="15" ry="8.5" />
              <ellipse cx="58" cy="40" rx="15" ry="8.5" />
              {/* Interlocking diagonal petals */}
              <ellipse cx="0" cy="0" rx="11" ry="11" strokeOpacity="0.65" />
              <ellipse cx="80" cy="0" rx="11" ry="11" strokeOpacity="0.65" />
              <ellipse cx="0" cy="80" rx="11" ry="11" strokeOpacity="0.65" />
              <ellipse cx="80" cy="80" rx="11" ry="11" strokeOpacity="0.65" />
            </g>
            {/* Traditional inner seed dots (isen-isen) */}
            <g fill="#EFC66B" fillOpacity="0.7">
              <circle cx="40" cy="40" r="2.2" />
              <circle cx="40" cy="19" r="1.2" />
              <circle cx="40" cy="61" r="1.2" />
              <circle cx="19" cy="40" r="1.2" />
              <circle cx="61" cy="40" r="1.2" />
              <circle cx="0" cy="40" r="1.4" />
              <circle cx="80" cy="40" r="1.4" />
              <circle cx="40" cy="0" r="1.4" />
              <circle cx="40" cy="80" r="1.4" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#batik-kawung-pattern)" />
      </svg>
    </div>
  );
}

/**
 * Subtle repeating Batik Parang diagonal wave motif overlay for crimson/gold cards.
 */
export function BatikParangOverlay({ opacityClass = 'opacity-[0.09]' }: { opacityClass?: string }) {
  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${opacityClass}`}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="batik-parang-pattern"
          x="0"
          y="0"
          width="56"
          height="56"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(42)"
        >
          <path
            d="M0 14 C10 4, 18 24, 28 14 C38 4, 46 24, 56 14"
            stroke="#F0CA75"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M0 42 C10 32, 18 52, 28 42 C38 32, 46 52, 56 42"
            stroke="#F0CA75"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Mlinjon diamond dots between parang waves */}
          <path d="M14 25 L17 28 L14 31 L11 28 Z" fill="#F0CA75" fillOpacity="0.65" />
          <path d="M42 25 L45 28 L42 31 L39 28 Z" fill="#F0CA75" fillOpacity="0.65" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#batik-parang-pattern)" />
    </svg>
  );
}

/**
 * Symmetrical Javanese prada-gold filigree corner bracket ornament.
 */
function GoldCorner({ className }: { className: string }) {
  return (
    <svg
      className={`pointer-events-none absolute h-7 w-7 text-[#D9A441] ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 28V7C2 4.23858 4.23858 2 7 2H28"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6 21V9.5C6 7.567 7.567 6 9.5 6H21"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.7"
        strokeLinecap="round"
      />
      <path d="M10 10L13 10L10 13Z" fill="currentColor" fillOpacity="0.85" />
      <circle cx="6" cy="24" r="1.2" fill="currentColor" />
      <circle cx="24" cy="6" r="1.2" fill="currentColor" />
    </svg>
  );
}

interface OrnateFrameProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  variant?: 'indigo' | 'crimson' | 'gold';
  showParang?: boolean;
}

/**
 * Ornate gold-trimmed frame for quiz cards, fun-fact cards, summary cards, and badge pop-ups.
 */
export function OrnateFrame({
  children,
  className = '',
  innerClassName = '',
  variant = 'indigo',
  showParang = false,
}: OrnateFrameProps) {
  const surfaceClasses =
    variant === 'crimson'
      ? 'bg-gradient-to-br from-[#6E1321] via-[#530E1A] to-[#270A16] border-[#D9A441]/55'
      : variant === 'gold'
        ? 'bg-gradient-to-b from-[#162749] via-[#101F3C] to-[#0D1A33] border-[#EFC66B]/70 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.75)]'
        : 'bg-[#11203D]/95 border-[#D9A441]/35 shadow-[0_14px_38px_-14px_rgba(3,8,20,0.7)]';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${surfaceClasses} ${className}`}
    >
      {showParang && <BatikParangOverlay />}

      {/* Subtle inner double hairline */}
      <div
        className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-[#D9A441]/18"
        aria-hidden="true"
      />

      {/* Four ornate prada-gold filigree corners */}
      <GoldCorner className="left-1.5 top-1.5" />
      <GoldCorner className="right-1.5 top-1.5 rotate-90" />
      <GoldCorner className="bottom-1.5 right-1.5 rotate-180" />
      <GoldCorner className="bottom-1.5 left-1.5 -rotate-90" />

      <div className={`relative z-10 ${innerClassName}`}>{children}</div>
    </div>
  );
}

/**
 * Subtle horizontal Indonesian diamond divider with hairline gold rules.
 */
export function BatikDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D9A441]/45 to-[#D9A441]/60" />
      <svg className="h-3.5 w-8 text-[#D9A441]" viewBox="0 0 36 14" fill="none">
        <path d="M18 1L23 7L18 13L13 7L18 1Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.22" />
        <circle cx="18" cy="7" r="1.5" fill="currentColor" />
        <path d="M7 4L10 7L7 10L4 7L7 4Z" fill="currentColor" fillOpacity="0.6" />
        <path d="M29 4L32 7L29 10L26 7L29 4Z" fill="currentColor" fillOpacity="0.6" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D9A441]/45 to-[#D9A441]/60" />
    </div>
  );
}
