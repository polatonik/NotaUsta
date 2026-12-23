import React, { useState, useRef, useEffect } from 'react';
import { soundEngine } from '../../audio/soundEngine';
import { usePreferences } from '../../services/preferencesContext';

export type CatMood = 'idle' | 'happy' | 'excited' | 'encouraging' | 'alert';

interface CatGuideCompanionProps {
  message: string;
  mood?: CatMood;
  extraTips?: string[];
  compact?: boolean;
}

const MEOW_EXCLAMATIONS_TR = ['Miyav! 🐾', 'Miii-yav! ♪', 'Mırr~ 🎵', 'Miyavv! ✨'];
const MEOW_EXCLAMATIONS_EN = ['Meow! 🐾', 'Meee-ow! ♪', 'Purr~ 🎵', 'Meoww! ✨'];

export const CatGuideCompanion: React.FC<CatGuideCompanionProps> = ({
  message,
  mood = 'idle',
  extraTips,
  compact = false,
}) => {
  const { lang } = usePreferences();
  const [isMeowing, setIsMeowing] = useState(false);
  const [meowBubble, setMeowBubble] = useState<{ id: number; text: string } | null>(null);
  const [tipOverride, setTipOverride] = useState<string | null>(null);
  const tipIndexRef = useRef(0);
  const meowTimerRef = useRef<number | null>(null);
  const overrideTimerRef = useRef<number | null>(null);

  // Reset manual tip override whenever the live game message updates
  useEffect(() => {
    setTipOverride(null);
  }, [message, lang]);

  useEffect(() => {
    return () => {
      if (meowTimerRef.current) window.clearTimeout(meowTimerRef.current);
      if (overrideTimerRef.current) window.clearTimeout(overrideTimerRef.current);
    };
  }, []);

  const handlePetCat = () => {
    soundEngine.playMeow();
    setIsMeowing(true);

    const pool = lang === 'en' ? MEOW_EXCLAMATIONS_EN : MEOW_EXCLAMATIONS_TR;
    const exclaim = pool[Math.floor(Math.random() * pool.length)];
    setMeowBubble({ id: Date.now(), text: exclaim });

    if (extraTips && extraTips.length > 0) {
      const nextTip = extraTips[tipIndexRef.current % extraTips.length];
      tipIndexRef.current += 1;
      setTipOverride(nextTip);

      if (overrideTimerRef.current) window.clearTimeout(overrideTimerRef.current);
      overrideTimerRef.current = window.setTimeout(() => {
        setTipOverride(null);
      }, 4800);
    }

    if (meowTimerRef.current) window.clearTimeout(meowTimerRef.current);
    meowTimerRef.current = window.setTimeout(() => {
      setIsMeowing(false);
    }, 650);
  };

  const displayText = tipOverride || message;
  const showHappyEyes = isMeowing || mood === 'happy' || mood === 'excited';

  const borderAccent =
    mood === 'happy' || mood === 'excited'
      ? 'border-emerald-400/55 bg-[#191d4a]/95'
      : mood === 'alert'
      ? 'border-rose-400/55 bg-[#271742]/95'
      : mood === 'encouraging'
      ? 'border-amber-400/55 bg-[#231b4d]/95'
      : 'border-indigo-400/35 bg-[#1b1644]/95';

  return (
    <div className={`w-full flex items-end gap-2.5 ${compact ? 'px-1 py-0.5' : 'px-0.5 py-1'}`}>
      {/* Cute Interactive Musical Kitten Button */}
      <button
        type="button"
        onClick={handlePetCat}
        title={lang === 'en' ? 'Tap me to hear me meow!' : 'Bana tıkla, miyavlayayım!'}
        aria-label={lang === 'en' ? 'Tap the guide kitten to meow' : 'Rehber kediye dokun ve miyavlat'}
        className={`relative shrink-0 group cursor-pointer focus:outline-none select-none transition-transform duration-150 ${
          isMeowing ? 'scale-110 -translate-y-1' : 'hover:scale-105 active:scale-95'
        }`}
      >
        {/* Floating "Miyav!" / "Meow!" pop badge */}
        {meowBubble && (
          <span
            key={meowBubble.id}
            className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 font-black text-[10px] shadow-md border border-amber-100 pointer-events-none animate-float-up z-20"
          >
            {meowBubble.text}
          </span>
        )}

        {/* Custom Cute Kitten SVG */}
        <svg
          viewBox="0 0 84 80"
          className={`${compact ? 'w-12 h-11' : 'w-14 h-13'} drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]`}
          fill="none"
          aria-hidden="true"
        >
          {/* Tail wagging behind */}
          <path
            d={
              isMeowing
                ? 'M 64 60 C 76 54, 80 38, 72 30'
                : 'M 64 60 C 75 58, 79 45, 73 38'
            }
            stroke="#f59e0b"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d={
              isMeowing
                ? 'M 64 60 C 76 54, 80 38, 72 30'
                : 'M 64 60 C 75 58, 79 45, 73 38'
            }
            stroke="#fde68a"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="4 7"
          />

          {/* Fluffy Body */}
          <ellipse cx="42" cy="61" rx="22" ry="15" fill="#fbbf24" stroke="#78350f" strokeWidth="2.4" />
          {/* Cream Belly Patch */}
          <ellipse cx="42" cy="63" rx="12" ry="9" fill="#fef3c7" />

          {/* Collar with tiny golden music bell */}
          <path d="M 27 52 Q 42 58 57 52" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="56" r="4" fill="#fde047" stroke="#92400e" strokeWidth="1.5" />

          {/* Left & Right Ears */}
          <path
            d="M 19 32 L 15 10 L 33 20 Z"
            fill="#fbbf24"
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M 20 27 L 18 15 L 29 21 Z" fill="#fda4af" />

          <path
            d="M 65 32 L 69 10 L 51 20 Z"
            fill="#fbbf24"
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M 64 27 L 66 15 L 55 21 Z" fill="#fda4af" />

          {/* Chubby Head */}
          <ellipse cx="42" cy="35" rx="23" ry="19" fill="#fcd34d" stroke="#78350f" strokeWidth="2.4" />

          {/* Cute Forehead Tabby Stripes */}
          <path d="M 42 17 L 42 23" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 35 18.5 L 36.5 23.5" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 49 18.5 L 47.5 23.5" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />

          {/* Rosy Cheeks */}
          <ellipse cx="26" cy="40" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.55" />
          <ellipse cx="58" cy="40" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.55" />

          {/* Eyes */}
          {showHappyEyes ? (
            <>
              <path
                d="M 27 35 Q 32 29 37 35"
                stroke="#1e1b4b"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 47 35 Q 52 29 57 35"
                stroke="#1e1b4b"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <circle cx="32" cy="34" r="4.5" fill="#1e1b4b" />
              <circle cx="30.6" cy="32.4" r="1.7" fill="#ffffff" />
              <circle cx="33.5" cy="35.6" r="0.9" fill="#ffffff" />

              <circle cx="52" cy="34" r="4.5" fill="#1e1b4b" />
              <circle cx="50.6" cy="32.4" r="1.7" fill="#ffffff" />
              <circle cx="53.5" cy="35.6" r="0.9" fill="#ffffff" />
            </>
          )}

          {/* Tiny Pink Nose */}
          <path d="M 39.5 39.5 L 44.5 39.5 L 42 42.3 Z" fill="#f43f5e" />

          {/* Mouth */}
          {isMeowing ? (
            <ellipse cx="42" cy="45.5" rx="3.8" ry="3.3" fill="#be123c" stroke="#78350f" strokeWidth="1.4" />
          ) : (
            <path
              d="M 37.5 44 Q 40 46.5 42 43.5 Q 44 46.5 46.5 44"
              stroke="#78350f"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Whiskers */}
          <g stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" opacity="0.75">
            <line x1="12" y1="36" x2="21" y2="37.5" />
            <line x1="12" y1="41" x2="21" y2="40.5" />
            <line x1="72" y1="36" x2="63" y2="37.5" />
            <line x1="72" y1="41" x2="63" y2="40.5" />
          </g>

          {/* Little Paws */}
          <ellipse cx="32" cy="72" rx="6" ry="4" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          <ellipse cx="52" cy="72" rx="6" ry="4" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
        </svg>
      </button>

      {/* Speech Bubble pointing to the kitten */}
      <div
        onClick={handlePetCat}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePetCat();
          }
        }}
        className={`game-cat-bubble relative flex-1 rounded-2xl border-2 px-3 py-2 shadow-lg transition-all cursor-pointer select-none ${borderAccent}`}
      >
        <span
          className="absolute -left-1.5 bottom-3 w-2.5 h-2.5 rotate-45 bg-inherit border-l-2 border-b-2 border-inherit"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-[10px] font-black text-amber-500 tracking-wide">
            {lang === 'en' ? 'Mino · Music Kitty' : 'Mino · Müzik Kedisi'}
          </span>
          <span className="game-text-muted text-[9px] font-bold text-indigo-300/75">
            {lang === 'en' ? 'Tap 🐾' : 'Dokun 🐾'}
          </span>
        </div>
        <p className="text-[11px] sm:text-xs font-semibold text-indigo-50 leading-snug">
          {displayText}
        </p>
      </div>
    </div>
  );
};
