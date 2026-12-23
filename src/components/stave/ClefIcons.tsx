import React from 'react';
import { DurationType } from '../../types';

/**
 * Musically accurate, classically engraved Treble Clef (Sol Anahtarı / G-Clef).
 * Coordinate system: viewBox="0 0 100 220"
 * Designed so that when placed on a 5-line stave with staff-space = 24 units:
 *   Line 5 (top):    y = 60
 *   Line 4:          y = 84
 *   Line 3 (middle): y = 108
 *   Line 2 (Sol/G4): y = 132  <-- The inner spiral wraps directly around y = 132!
 *   Line 1 (bottom): y = 156
 *
 * Scale by (staffLineSpacing / 24) and align y=108 to middleLineY for exact musical placement.
 */
export const TrebleClefPath: React.FC<{ color?: string }> = ({ color = 'currentColor' }) => (
  <g>
    {/* Delicate straight-slightly-angled central spine & bottom J-hook */}
    <path
      d="M 37 190 C 38 205, 59 206, 60 186 L 46 48 C 44 26, 52 12, 58 12"
      fill="none"
      stroke={color}
      strokeWidth="4.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Classic calligraphic upper teardrop loop (thicker downward right curve) */}
    <path
      d="M 58 12 C 68 12, 72 30, 65 52 C 58 72, 34 92, 22 114 C 12 132, 18 156, 44 159 C 69 162, 82 144, 77 125 C 72 108, 54 105, 43 113 C 33 121, 34 137, 46 142"
      fill="none"
      stroke={color}
      strokeWidth="6.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Calligraphic nib weight accent on the upper-right loop & lower-left belly */}
    <path
      d="M 59 13 C 69 15, 72 33, 64 53 C 57 71, 35 90, 23 113 C 14 130, 19 152, 42 158"
      fill="none"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
      opacity="0.95"
    />

    {/* Inner Sol-line curl accent wrapping Line 2 (y = 132) */}
    <path
      d="M 76 127 C 72 110, 55 107, 44 114 C 36 120, 36 134, 45 141"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />

    {/* Solid round terminal ball at the bottom-left hook */}
    <circle cx="38" cy="186" r="7.5" fill={color} />
  </g>
);

export const TrebleClefSvg: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-8 h-12',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 100 220" className={className} aria-label="Sol Anahtarı">
    <TrebleClefPath color={color} />
  </svg>
);

/**
 * Musically accurate Bass Clef (Fa Anahtarı / F-Clef).
 * Coordinate system: viewBox="0 0 100 120"
 * Designed for staff-space = 24 units:
 *   Line 5 (top):    y = 24
 *   Line 4 (Fa/F3):  y = 48  <-- Starting dot sits directly on y = 48, two dots flank y=36 and y=60!
 *   Line 3 (middle): y = 72
 *   Line 2:          y = 96
 *   Line 1 (bottom): y = 120
 */
export const BassClefPath: React.FC<{ color?: string }> = ({ color = 'currentColor' }) => (
  <g>
    {/* Starting round dot centered directly on Line 4 (y = 48) */}
    <circle cx="24" cy="48" r="9.5" fill={color} />

    {/* Sweeping thick-to-tapered F-clef crescent curve */}
    <path
      d="M 19 46 C 17 28, 36 18, 54 24 C 71 30, 74 52, 64 72 C 54 91, 34 103, 16 111"
      fill="none"
      stroke={color}
      strokeWidth="9.5"
      strokeLinecap="round"
    />
    {/* Tapered fine tail finish */}
    <path
      d="M 66 64 C 58 86, 36 101, 14 112"
      fill="none"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
    />

    {/* Signature two dots flanking Line 4 (y = 48) in Space 4 (y = 36) and Space 3 (y = 60) */}
    <circle cx="84" cy="36" r="5.5" fill={color} />
    <circle cx="84" cy="60" r="5.5" fill={color} />
  </g>
);

/**
 * Crisp custom vector note duration icon (prevents missing Unicode glyph boxes on Android/Windows).
 */
export const DurationNoteSvg: React.FC<{
  type: DurationType;
  className?: string;
  color?: string;
}> = ({ type, className = 'w-12 h-16', color = 'currentColor' }) => {
  const isHollow = type === 'whole' || type === 'half';
  const hasStem = type !== 'whole';

  return (
    <svg viewBox="0 0 64 88" className={className} aria-label={type}>
      {/* Note Head */}
      <ellipse
        cx="26"
        cy={type === 'whole' ? 46 : 68}
        rx={type === 'whole' ? 15 : 12.5}
        ry={type === 'whole' ? 10.5 : 9}
        transform={type === 'whole' ? undefined : 'rotate(-20 26 68)'}
        fill={isHollow ? 'none' : color}
        stroke={color}
        strokeWidth={isHollow ? 4.2 : 1.5}
      />
      {type === 'whole' && (
        <ellipse
          cx="26"
          cy="46"
          rx="8"
          ry="5.5"
          transform="rotate(24 26 46)"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          opacity="0.35"
        />
      )}

      {/* Stem */}
      {hasStem && (
        <line
          x1="37"
          y1="65"
          x2="37"
          y2="14"
          stroke={color}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      )}

      {/* Eighth Flag */}
      {type === 'eighth' && (
        <path
          d="M 37 14 C 54 22, 57 38, 48 50"
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      )}

      {/* Sixteenth Double Flag */}
      {type === 'sixteenth' && (
        <g>
          <path
            d="M 37 14 C 54 21, 57 35, 48 46"
            fill="none"
            stroke={color}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M 37 28 C 54 35, 57 49, 48 59"
            fill="none"
            stroke={color}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Cheerful mobile-game musical mascot character (Note Buddy wearing golden headphones).
 */
export const MusicMascotSvg: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mascotBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="headband" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#818cf8" />
      </linearGradient>
    </defs>

    {/* Subtle glow shadow */}
    <ellipse cx="56" cy="108" rx="30" ry="7" fill="#000000" opacity="0.3" />

    {/* Note Stem & Flag (like a stylish hair swoop) */}
    <path
      d="M 78 66 L 78 20 C 98 24, 108 38, 100 52"
      fill="none"
      stroke="url(#mascotBody)"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Headphone Band */}
    <path
      d="M 22 72 C 20 44, 42 30, 62 36 C 75 40, 84 52, 84 68"
      fill="none"
      stroke="url(#headband)"
      strokeWidth="7"
      strokeLinecap="round"
    />

    {/* Mascot Head (tilted bouncy musical note head) */}
    <ellipse
      cx="53"
      cy="74"
      rx="32"
      ry="26"
      transform="rotate(-12 53 74)"
      fill="url(#mascotBody)"
      stroke="#fef08a"
      strokeWidth="3"
    />

    {/* Glossy top highlight */}
    <ellipse
      cx="44"
      cy="60"
      rx="12"
      ry="5"
      transform="rotate(-18 44 60)"
      fill="#ffffff"
      opacity="0.45"
    />

    {/* Headphone Earcups */}
    <rect x="14" y="62" width="13" height="24" rx="6.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
    <rect x="78" y="56" width="13" height="24" rx="6.5" fill="#818cf8" stroke="#e0e7ff" strokeWidth="2.5" />

    {/* Cute Expressive Eyes */}
    <circle cx="43" cy="72" r="4.5" fill="#1e1b4b" />
    <circle cx="44.5" cy="70.5" r="1.6" fill="#ffffff" />

    <circle cx="62" cy="70" r="4.5" fill="#1e1b4b" />
    <circle cx="63.5" cy="68.5" r="1.6" fill="#ffffff" />

    {/* Rosy Cheeks */}
    <ellipse cx="36" cy="79" rx="4.5" ry="2.5" fill="#fb7185" opacity="0.6" />
    <ellipse cx="69" cy="76" rx="4.5" ry="2.5" fill="#fb7185" opacity="0.6" />

    {/* Cheerful Smile */}
    <path
      d="M 46 80 Q 54 88 61 79"
      fill="none"
      stroke="#1e1b4b"
      strokeWidth="3.2"
      strokeLinecap="round"
    />

    {/* Little floating sparkle */}
    <path
      d="M 102 22 L 105 14 L 108 22 L 116 25 L 108 28 L 105 36 L 102 28 L 94 25 Z"
      fill="#fef08a"
    />
  </svg>
);
