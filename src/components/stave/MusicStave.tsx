import React from 'react';
import { NoteDefinition, Clef, DurationType } from '../../types';
import { TrebleClefPath, BassClefPath } from './ClefIcons';

interface MusicStaveProps {
  clef: Clef;
  note?: NoteDefinition | null;
  duration?: DurationType;
  showNoteName?: boolean;
  notationPreference?: 'solfege' | 'letter';
  animateNote?: boolean;
  isCorrect?: boolean | null;
  height?: number;
  width?: number | string;
  onClickStaff?: () => void;
  helperText?: string;
}

export const MusicStave: React.FC<MusicStaveProps> = ({
  clef,
  note,
  duration = 'quarter',
  showNoteName = false,
  notationPreference = 'solfege',
  animateNote = true,
  isCorrect = null,
  height = 196,
  helperText,
}) => {
  // Stave geometry constants:
  // 5 horizontal lines spaced by 16px:
  // Line 5 (top, F5/A3):   y = 60  (lineIndex =  4)
  // Line 4 (D5/F3-Fa):     y = 76  (lineIndex =  2)
  // Line 3 (middle, B4):   y = 92  (lineIndex =  0)
  // Line 2 (G4-Sol):       y = 108 (lineIndex = -2)
  // Line 1 (bottom, E4):   y = 124 (lineIndex = -4)
  const staffLineSpacing = 16;
  const middleLineY = 92;
  const lineY = (lineIndex: number) => middleLineY - lineIndex * (staffLineSpacing / 2);

  const staveLines = [-4, -2, 0, 2, 4];

  const noteY = note ? lineY(note.lineIndex) : middleLineY;
  const noteX = 196;
  const stemUp = note ? note.lineIndex < 0 : true;

  // High-contrast jewel game note colors on warm concert parchment stage
  let noteColor = '#4f46e5'; // rich royal indigo
  let noteGlow = 'rgba(79, 70, 229, 0.35)';
  if (isCorrect === true) {
    noteColor = '#059669'; // vibrant emerald
    noteGlow = 'rgba(16, 185, 129, 0.45)';
  } else if (isCorrect === false) {
    noteColor = '#e11d48'; // crisp rose red
    noteGlow = 'rgba(244, 63, 94, 0.45)';
  }

  // Clef alignment math:
  // TrebleClefPath uses 24px per staff space -> scale = 16 / 24 = 0.66667
  // Line 3 in TrebleClefPath is y=108 -> 108 * 0.66667 = 72 -> translateY = 92 - 72 = 20!
  // Line 2 (Sol) in TrebleClefPath is y=132 -> 20 + 132 * 0.66667 = 108 (EXACTLY Line 2!)
  //
  // BassClefPath uses 24px per staff space -> scale = 16 / 24 = 0.66667
  // Line 4 (Fa) in BassClefPath is y=48 -> 48 * 0.66667 = 32 -> translateY = 76 - 32 = 44!
  const clefScale = staffLineSpacing / 24;

  const containerRing =
    isCorrect === true
      ? 'border-emerald-400 shadow-[0_6px_0_#065f46,0_12px_28px_rgba(16,185,129,0.28)]'
      : isCorrect === false
      ? 'border-rose-400 shadow-[0_6px_0_#9f1239,0_12px_28px_rgba(244,63,94,0.28)] animate-shake'
      : 'border-amber-200/80 shadow-[0_6px_0_#312e81,0_14px_30px_rgba(0,0,0,0.45)]';

  return (
    <div
      className={`relative w-full flex flex-col items-center justify-center select-none rounded-[26px] border-[3px] bg-gradient-to-b from-[#fffdf7] via-[#fef9eb] to-[#f7eed8] px-3 py-2.5 transition-all duration-200 ${containerRing}`}
    >
      {/* Subtle decorative corner music pins */}
      <span className="absolute top-2.5 left-3 w-2 h-2 rounded-full bg-amber-300/80" aria-hidden="true" />
      <span className="absolute bottom-2.5 right-3 w-2 h-2 rounded-full bg-amber-300/80" aria-hidden="true" />

      <svg
        viewBox="0 0 320 184"
        className="w-full max-w-[380px] overflow-visible"
        style={{ height: `${height}px` }}
      >
        <defs>
          <filter id="note-pop-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor={noteGlow} />
          </filter>
        </defs>

        {/* Staff 5 horizontal lines */}
        {staveLines.map((idx, i) => {
          const isRefLine =
            (clef === 'treble' && idx === -2) || (clef === 'bass' && idx === 2);
          return (
            <line
              key={`line-${i}`}
              x1="22"
              y1={lineY(idx)}
              x2="298"
              y2={lineY(idx)}
              stroke={isRefLine ? '#92400e' : '#64748b'}
              strokeOpacity={isRefLine ? 0.55 : 0.65}
              strokeWidth={isRefLine ? 2.1 : 1.8}
              strokeLinecap="round"
            />
          );
        })}

        {/* Start & Double End Bar Lines */}
        <line x1="22" y1={lineY(4)} x2="22" y2={lineY(-4)} stroke="#334155" strokeWidth="3" strokeLinecap="round" />
        <line x1="298" y1={lineY(4)} x2="298" y2={lineY(-4)} stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="291" y1={lineY(4)} x2="291" y2={lineY(-4)} stroke="#334155" strokeWidth="1.5" />

        {/* Accurate Classical Clef Rendering */}
        {clef === 'treble' ? (
          <g transform={`translate(28, 20) scale(${clefScale})`}>
            <TrebleClefPath color="#1e1b4b" />
          </g>
        ) : (
          <g transform={`translate(34, 44) scale(${clefScale})`}>
            <BassClefPath color="#1e1b4b" />
          </g>
        )}

        {/* Time Signature 4/4 */}
        <g
          transform="translate(100, 62)"
          fill="#334155"
          fontSize="26"
          fontWeight="800"
          fontFamily="Georgia, serif"
        >
          <text x="0" y="26">4</text>
          <text x="0" y="57">4</text>
        </g>

        {/* Ledger Lines when note sits outside the 5 staff lines */}
        {note && note.lineIndex <= -6 && (
          <line
            x1={noteX - 20}
            y1={lineY(-6)}
            x2={noteX + 20}
            y2={lineY(-6)}
            stroke="#334155"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        {note && note.lineIndex >= 6 && (
          <line
            x1={noteX - 20}
            y1={lineY(6)}
            x2={noteX + 20}
            y2={lineY(6)}
            stroke="#334155"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}

        {/* The Musical Note */}
        {note && (
          <g
            key={`${note.id}-${isCorrect}`}
            className={animateNote ? 'animate-pop-in' : ''}
            filter="url(#note-pop-glow)"
          >
            {/* Subtle highlight ring behind note */}
            <circle
              cx={noteX}
              cy={noteY}
              r="18"
              fill={noteColor}
              opacity={isCorrect !== null ? 0.18 : 0.1}
            />

            {/* Tilted oval note head */}
            <ellipse
              cx={noteX}
              cy={noteY}
              rx="11.5"
              ry="8.3"
              transform={`rotate(-22 ${noteX} ${noteY})`}
              fill={duration === 'whole' || duration === 'half' ? '#fffdf7' : noteColor}
              stroke={noteColor}
              strokeWidth={duration === 'whole' || duration === 'half' ? '3.6' : '1.2'}
            />

            {/* Gloss shine on solid note head */}
            {duration !== 'whole' && duration !== 'half' && (
              <ellipse
                cx={noteX - 3}
                cy={noteY - 2.5}
                rx="4"
                ry="1.8"
                transform={`rotate(-22 ${noteX - 3} ${noteY - 2.5})`}
                fill="#ffffff"
                opacity="0.45"
              />
            )}

            {/* Note Stem */}
            {duration !== 'whole' && (
              <line
                x1={stemUp ? noteX + 10.2 : noteX - 10.2}
                y1={noteY}
                x2={stemUp ? noteX + 10.2 : noteX - 10.2}
                y2={stemUp ? noteY - 48 : noteY + 48}
                stroke={noteColor}
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {/* Eighth & Sixteenth Flags */}
            {duration === 'eighth' && (
              <path
                d={
                  stemUp
                    ? `M${noteX + 10.2} ${noteY - 48} C${noteX + 24} ${noteY - 40}, ${noteX + 26} ${noteY - 24}, ${noteX + 18} ${noteY - 14}`
                    : `M${noteX - 10.2} ${noteY + 48} C${noteX + 4} ${noteY + 40}, ${noteX + 6} ${noteY + 24}, ${noteX - 2} ${noteY + 14}`
                }
                fill="none"
                stroke={noteColor}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}
            {duration === 'sixteenth' && (
              <g>
                <path
                  d={
                    stemUp
                      ? `M${noteX + 10.2} ${noteY - 48} C${noteX + 24} ${noteY - 41}, ${noteX + 26} ${noteY - 27}, ${noteX + 18} ${noteY - 18}`
                      : `M${noteX - 10.2} ${noteY + 48} C${noteX + 4} ${noteY + 41}, ${noteX + 6} ${noteY + 27}, ${noteX - 2} ${noteY + 18}`
                  }
                  fill="none"
                  stroke={noteColor}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d={
                    stemUp
                      ? `M${noteX + 10.2} ${noteY - 37} C${noteX + 24} ${noteY - 30}, ${noteX + 26} ${noteY - 16}, ${noteX + 18} ${noteY - 8}`
                      : `M${noteX - 10.2} ${noteY + 37} C${noteX + 4} ${noteY + 30}, ${noteX + 6} ${noteY + 16}, ${noteX - 2} ${noteY + 8}`
                  }
                  fill="none"
                  stroke={noteColor}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Note Name Badge on Stave when revealed */}
            {showNoteName && (
              <g transform={`translate(${noteX}, ${noteY + (stemUp ? 27 : -27)})`}>
                <rect
                  x="-26"
                  y="-12"
                  width="52"
                  height="23"
                  rx="8"
                  fill={noteColor}
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="Outfit, sans-serif"
                >
                  {notationPreference === 'solfege' ? note.name : note.letter}
                </text>
              </g>
            )}
          </g>
        )}
      </svg>

      {helperText && (
        <div className="text-[11px] text-amber-950/85 bg-amber-200/60 px-3 py-1 rounded-xl font-bold tracking-tight text-center mt-0.5">
          {helperText}
        </div>
      )}
    </div>
  );
};
