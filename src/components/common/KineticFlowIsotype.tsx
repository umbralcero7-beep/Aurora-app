import React from 'react';

interface KineticFlowIsotypeProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

export const KineticFlowIsotype: React.FC<KineticFlowIsotypeProps> = ({
  size = 40,
  className = '',
  glow = true
}) => {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transform transition-transform hover:scale-105"
      >
        <defs>
          <linearGradient id="auroraGrad1" x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor="#D9784D" />
            <stop offset="50%" stopColor="#5D8AA8" />
            <stop offset="100%" stopColor="#0E4D82" />
          </linearGradient>
          <linearGradient id="auroraGrad2" x1="90%" y1="10%" x2="10%" y2="90%">
            <stop offset="0%" stopColor="#EBE6D8" />
            <stop offset="60%" stopColor="#5D8AA8" />
            <stop offset="100%" stopColor="#D9784D" />
          </linearGradient>
          {glow && (
            <filter id="auroraGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#D9784D" floodOpacity="0.35" />
            </filter>
          )}
        </defs>

        {/* Outer Kinetic Ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="url(#auroraGrad1)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="180 50"
          filter={glow ? 'url(#auroraGlow)' : undefined}
        />

        {/* Wave / Intertwined Continuous Flow Arm 1 (Hands/Energy Loop) */}
        <path
          d="M26 44C26 32 36 22 48 22C62 22 74 34 74 48C74 58 66 66 56 66C44 66 38 56 38 48C38 42 43 38 48 38C53 38 57 42 57 47"
          stroke="#D9784D"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Wave / Intertwined Continuous Flow Arm 2 */}
        <path
          d="M74 56C74 68 64 78 52 78C38 78 26 66 26 52C26 42 34 34 44 34C56 34 62 44 62 52C62 58 57 62 52 62C47 62 43 58 43 53"
          stroke="#5D8AA8"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Dynamic Center Flow Core Dot */}
        <circle cx="50" cy="50" r="4.5" fill="#EBE6D8" stroke="#0E4D82" strokeWidth="2" />
      </svg>
    </div>
  );
};

export const AuroraBrandLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  showOSBadge?: boolean;
  isMobileOnly?: boolean;
}> = ({
  size = 'md',
  showTagline = true,
  showOSBadge = true,
  isMobileOnly = false
}) => {
  const iconSize = size === 'sm' ? 28 : size === 'md' ? 38 : 50;
  const textSize = size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl md:text-2xl' : 'text-2xl md:text-3xl';

  if (isMobileOnly) {
    return (
      <div className="flex items-center gap-2 select-none">
        <KineticFlowIsotype size={28} glow={false} />
        <span className="font-['Outfit',sans-serif] font-black lowercase tracking-[0.2em] text-white text-lg leading-none">
          aurora
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 md:gap-3 select-none">
      <KineticFlowIsotype size={iconSize} />
      <div className="flex flex-col">
        <div className="flex items-center">
          <span className={`font-['Outfit',sans-serif] font-black lowercase tracking-[0.22em] text-white ${textSize}`}>
            aurora
          </span>
          {showOSBadge && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[#D9784D] text-white hidden md:inline-block">
              OS
            </span>
          )}
        </div>
        {/* Organic Underline Curve in Accent Beige */}
        <svg viewBox="0 0 120 8" className="w-20 md:w-24 h-1.5 md:h-2 -mt-0.5" fill="none">
          <path
            d="M2 4C30 7 70 1 118 4"
            stroke="#CBBBA0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
