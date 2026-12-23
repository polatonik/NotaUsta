import React, { useState, useEffect, useRef } from 'react';
import { GameLevel, RhythmPattern, DurationType } from '../../types';
import { RHYTHM_PATTERNS } from '../../game/noteData';
import { DurationNoteSvg } from '../stave/ClefIcons';
import { CatGuideCompanion, CatMood } from '../companion/CatGuideCompanion';
import { soundEngine } from '../../audio/soundEngine';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getPatternCopy } from '../../i18n/translations';
import { Play, RotateCcw, Trophy, ArrowRight, Activity, ArrowLeft, Star, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RhythmTapGameProps {
  level: GameLevel;
  onBack: () => void;
  onNextLevel?: () => void;
}

type HitRating = 'perfect' | 'good' | 'early' | 'late' | 'miss';

interface BeatState {
  index: number;
  timeMs: number;
  duration: DurationType;
  isHit: boolean;
  rating?: HitRating;
  deviationMs?: number;
}

export const RhythmTapGame: React.FC<RhythmTapGameProps> = ({ level, onBack, onNextLevel }) => {
  const { recordGameResult } = useAuth();
  const { lang, theme } = usePreferences();
  const isEn = lang === 'en';
  const isLight = theme === 'light';

  const pattern: RhythmPattern =
    RHYTHM_PATTERNS.find((p) => p.id === level.rhythmPatternId) || RHYTHM_PATTERNS[0];
  const patternCopy = getPatternCopy(pattern, lang);

  const [gameState, setGameState] = useState<'idle' | 'countdown' | 'playing' | 'completed'>('idle');
  const [countdownBeat, setCountdownBeat] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lastRating, setLastRating] = useState<{ id: number; rating: HitRating; text: string; color: string } | null>(null);
  const [beatsState, setBeatsState] = useState<BeatState[]>([]);
  const [activeBeatIndex, setActiveBeatIndex] = useState(-1);
  const [starsEarned, setStarsEarned] = useState(0);
  const [deviations, setDeviations] = useState<number[]>([]);
  const [padPulseId, setPadPulseId] = useState(0);

  const patternStartTimeRef = useRef<number>(0);
  const gameLoopRef = useRef<number | null>(null);
  const beatsRef = useRef<BeatState[]>([]);
  const scoreRef = useRef(0);
  const deviationsRef = useRef<number[]>([]);
  const isEnRef = useRef(isEn);
  const isLightRef = useRef(isLight);

  useEffect(() => {
    isEnRef.current = isEn;
    isLightRef.current = isLight;
  }, [isEn, isLight]);

  const setupBeats = () => {
    const list: BeatState[] = pattern.beats.map((b, i) => ({
      index: i,
      timeMs: b.targetTimeMs,
      duration: b.duration,
      isHit: false,
    }));
    beatsRef.current = list;
    scoreRef.current = 0;
    deviationsRef.current = [];
    setBeatsState(list);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLastRating(null);
    setActiveBeatIndex(-1);
    setDeviations([]);
  };

  useEffect(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    setGameState('idle');
    setupBeats();
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [pattern.id]);

  const startRhythmGame = () => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    setupBeats();
    setGameState('countdown');
    setCountdownBeat(1);
    soundEngine.playMetronomeClick(true);

    const beatInterval = (60 / pattern.bpm) * 1000;
    let currentCount = 1;
    const maxCount = pattern.timeSignature === '2/4' ? 2 : pattern.timeSignature === '3/4' ? 3 : 4;

    const timer = setInterval(() => {
      currentCount++;
      if (currentCount <= maxCount) {
        setCountdownBeat(currentCount);
        soundEngine.playMetronomeClick(false);
      } else {
        clearInterval(timer);
        runPatternPlayback();
      }
    }, beatInterval);
  };

  const runPatternPlayback = () => {
    setGameState('playing');
    patternStartTimeRef.current = performance.now();

    const loop = () => {
      const elapsed = performance.now() - patternStartTimeRef.current;

      let activeIdx = -1;
      let changed = false;
      const updated = beatsRef.current.map((b) => {
        const diff = elapsed - b.timeMs;

        if (Math.abs(diff) < 165) {
          activeIdx = b.index;
        }

        if (!b.isHit && diff > 260) {
          changed = true;
          soundEngine.playRhythmHit('miss');
          setLastRating({
            id: Date.now() + b.index,
            rating: 'miss',
            text: isEnRef.current ? 'MISS!' : 'KAÇTI!',
            color: isLightRef.current ? 'text-rose-600' : 'text-rose-400',
          });
          setCombo(0);
          return { ...b, isHit: true, rating: 'miss' as HitRating };
        }
        return b;
      });

      if (activeIdx !== -1) setActiveBeatIndex(activeIdx);
      if (changed) {
        beatsRef.current = updated;
        setBeatsState(updated);
      }

      const lastBeatTime = pattern.beats[pattern.beats.length - 1].targetTimeMs;
      if (elapsed > lastBeatTime + 1150) {
        finishGame();
        return;
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
  };

  const handleTap = () => {
    setPadPulseId((n) => n + 1);
    if (gameState !== 'playing') {
      if (gameState === 'idle') startRhythmGame();
      return;
    }

    const elapsed = performance.now() - patternStartTimeRef.current;

    let nearestBeat: BeatState | null = null;
    let minDiff = Infinity;

    beatsRef.current.forEach((b) => {
      if (!b.isHit) {
        const diff = Math.abs(elapsed - b.timeMs);
        if (diff < minDiff) {
          minDiff = diff;
          nearestBeat = b;
        }
      }
    });

    if (!nearestBeat || minDiff > 320) {
      soundEngine.playRhythmHit('miss');
      setLastRating({
        id: Date.now(),
        rating: 'miss',
        text: isEn ? 'OFF-BEAT!' : 'ZAMANSIZ!',
        color: isLight ? 'text-amber-600' : 'text-amber-400',
      });
      setCombo(0);
      return;
    }

    const beatObj = nearestBeat as BeatState;
    const diff = elapsed - beatObj.timeMs;
    const absDiff = Math.abs(diff);

    let rating: HitRating = 'miss';
    let pts = 0;
    let text = '';
    let color = '';

    if (absDiff <= 70) {
      rating = 'perfect';
      pts = 150;
      text = isEn ? 'PERFECT! 🎯' : 'MÜKEMMEL! 🎯';
      color = isLight ? 'text-sky-600' : 'text-cyan-300';
    } else if (absDiff <= 145) {
      rating = 'good';
      pts = 95;
      text = isEn ? 'GREAT! ✨' : 'HARİKA! ✨';
      color = isLight ? 'text-emerald-600' : 'text-emerald-300';
    } else if (diff < 0) {
      rating = 'early';
      pts = 40;
      text = isEn ? 'EARLY ⏱️' : 'ERKEN ⏱️';
      color = isLight ? 'text-amber-600' : 'text-amber-300';
    } else {
      rating = 'late';
      pts = 40;
      text = isEn ? 'LATE ⏱️' : 'GEÇ ⏱️';
      color = isLight ? 'text-amber-600' : 'text-amber-300';
    }

    soundEngine.playRhythmHit(rating === 'perfect' ? 'perfect' : rating === 'good' ? 'good' : 'miss');
    setLastRating({ id: Date.now(), rating, text, color });

    const nextDevs = [...deviationsRef.current, Math.round(absDiff)];
    deviationsRef.current = nextDevs;
    setDeviations(nextDevs);

    setCombo((c) => {
      const nextCombo = c + 1;
      setMaxCombo((m) => Math.max(m, nextCombo));
      return nextCombo;
    });

    const nextScore = scoreRef.current + pts + combo * 15;
    scoreRef.current = nextScore;
    setScore(nextScore);

    const updated = beatsRef.current.map((b) =>
      b.index === beatObj.index ? { ...b, isHit: true, rating, deviationMs: diff } : b
    );
    beatsRef.current = updated;
    setBeatsState(updated);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, combo, isEn, isLight]);

  const finishGame = async () => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    setGameState('completed');

    const totalBeats = pattern.beats.length;
    const hitCount = beatsRef.current.filter(
      (b) => b.isHit && (b.rating === 'perfect' || b.rating === 'good')
    ).length;
    const accuracy = Math.round((hitCount / Math.max(1, totalBeats)) * 100);

    let stars = 1;
    if (accuracy >= 65) stars = 2;
    if (accuracy >= 85) stars = 3;
    setStarsEarned(stars);

    soundEngine.playLevelSuccess();
    confetti({ particleCount: 80, spread: 70 });

    const devs = deviationsRef.current;
    const avgDev = devs.length ? Math.round(devs.reduce((a, b) => a + b, 0) / devs.length) : 35;

    await recordGameResult({
      mode: 'rhythm-tap',
      levelId: level.id,
      score: scoreRef.current,
      correctAnswers: hitCount,
      totalQuestions: totalBeats,
      accuracy,
      averageReactionMs: 300,
      rhythmDeviationAverageMs: avgDev,
      starsEarned: stars,
      xpEarned: 90 + stars * 30,
    });
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto w-full p-4 justify-between gap-3">
      {/* Top Arcade HUD */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl game-btn game-btn-indigo text-xs font-extrabold flex items-center gap-1"
          >
            <ArrowLeft size={14} /> {isEn ? 'Map' : 'Harita'}
          </button>

          <div
            className={`flex items-center gap-2 text-xs font-extrabold game-surface-dark px-3 py-1.5 rounded-xl border border-emerald-400/35 ${
              isLight ? 'text-emerald-700' : 'text-emerald-200'
            }`}
          >
            <span>{pattern.timeSignature}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{pattern.bpm} BPM</span>
          </div>

          <span
            className={`text-sm font-black font-mono tabular-nums game-surface-dark px-2.5 py-1.5 rounded-xl border border-amber-400/40 ${
              isLight ? 'text-amber-600' : 'text-amber-300'
            }`}
          >
            {score}
          </span>
        </div>

        <div className="text-center">
          <h2 className="text-base font-black game-text-primary font-heading">{patternCopy.title}</h2>
          <p className="text-xs game-text-muted mt-0.5">{patternCopy.instruction}</p>
        </div>
      </div>

      {/* Rhythmic Stage Visualizer */}
      <div className="game-panel rounded-[28px] p-4 my-auto">
        <div className="h-9 flex items-center justify-center mb-3">
          {lastRating ? (
            <span
              key={lastRating.id}
              className={`text-lg font-black tracking-wide animate-scale-up font-heading ${lastRating.color}`}
            >
              {lastRating.text}
            </span>
          ) : gameState === 'countdown' ? (
            <span
              key={countdownBeat}
              className={`text-3xl font-black animate-pop-in font-mono ${
                isLight ? 'text-amber-600' : 'text-amber-300'
              }`}
            >
              {countdownBeat}
            </span>
          ) : (
            <span className="text-xs game-text-muted flex items-center gap-1.5 font-bold">
              <Activity size={14} className="text-emerald-500" />{' '}
              {isEn ? 'Focus on the pulse and tap right on the beat' : 'Ritme odaklan ve tam vuruşta dokun'}
            </span>
          )}
        </div>

        {/* Custom SVG Beat Cards */}
        <div className="flex items-center justify-center gap-2 py-3 px-1 overflow-x-auto no-scrollbar">
          {beatsState.map((beat, idx) => {
            const isCurrent = activeBeatIndex === idx;
            let cardClass = isLight
              ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
              : 'border-[#3d3580] bg-[#161238] text-indigo-200';
            let noteColor = isLight ? '#3730a3' : '#a5b4fc';

            if (beat.isHit) {
              if (beat.rating === 'perfect') {
                cardClass = isLight
                  ? 'border-sky-500 bg-sky-100 text-sky-900 shadow-[0_0_12px_rgba(14,165,233,0.3)]'
                  : 'border-cyan-400 bg-cyan-950/80 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.45)]';
                noteColor = isLight ? '#0369a1' : '#67e8f9';
              } else if (beat.rating === 'good') {
                cardClass = isLight
                  ? 'border-emerald-500 bg-emerald-100 text-emerald-900 shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                  : 'border-emerald-400 bg-emerald-950/80 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.4)]';
                noteColor = isLight ? '#047857' : '#6ee7b7';
              } else if (beat.rating === 'miss') {
                cardClass = isLight
                  ? 'border-rose-300 bg-rose-50 text-rose-600 opacity-75'
                  : 'border-rose-500/60 bg-rose-950/50 text-rose-300 opacity-65';
                noteColor = isLight ? '#e11d48' : '#fda4af';
              } else {
                cardClass = isLight
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-amber-400 bg-amber-950/70 text-amber-200';
                noteColor = isLight ? '#b45309' : '#fcd34d';
              }
            } else if (isCurrent) {
              cardClass = isLight
                ? 'border-amber-500 bg-amber-200 text-amber-950 scale-110 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
                : 'border-amber-300 bg-amber-400/25 text-white scale-110 shadow-[0_0_22px_rgba(251,191,36,0.65)]';
              noteColor = isLight ? '#78350f' : '#fef08a';
            }

            return (
              <div
                key={idx}
                className={`flex flex-col items-center justify-center w-14 h-20 rounded-2xl border-2 border-b-4 transition-all shrink-0 ${cardClass}`}
              >
                <DurationNoteSvg type={beat.duration} className="w-8 h-11" color={noteColor} />
                <span className="text-[9px] font-black mt-0.5 uppercase tracking-wider">
                  {beat.isHit && beat.rating
                    ? beat.rating === 'perfect'
                      ? isEn
                        ? 'PERF'
                        : 'TAM'
                      : beat.rating === 'good'
                      ? isEn
                        ? 'GOOD'
                        : 'İYİ'
                      : beat.rating === 'miss'
                      ? isEn
                        ? 'MISS'
                        : 'KAÇTI'
                      : isEn
                      ? 'NEAR'
                      : 'YAKIN'
                    : `${idx + 1}`}
                </span>
              </div>
            );
          })}
        </div>

        {/* Combo Footer */}
        <div
          className={`flex items-center justify-between text-xs game-text-muted px-2 mt-3 pt-3 border-t ${
            isLight ? 'border-indigo-200' : 'border-indigo-400/20'
          }`}
        >
          <span className="flex items-center gap-1 font-bold">
            <Flame size={14} className="text-orange-500 fill-orange-500" /> {isEn ? 'Combo:' : 'Seri:'}{' '}
            <strong className={`font-mono ${isLight ? 'text-amber-600' : 'text-amber-300'}`}>{combo}x</strong>
          </span>
          <span className="font-bold">
            {isEn ? 'Best Combo:' : 'Rekor Seri:'}{' '}
            <strong className={`font-mono ${isLight ? 'text-sky-600' : 'text-cyan-300'}`}>{maxCombo}</strong>
          </span>
        </div>
      </div>

      {/* Big Tactile 3D Arcade Drum Pad */}
      <div className="my-auto text-center py-2">
        {gameState === 'idle' ? (
          <button
            onClick={startRhythmGame}
            className="w-full max-w-xs mx-auto py-4 px-6 rounded-2xl game-btn game-btn-emerald font-black text-base flex items-center justify-center gap-2"
          >
            <Play size={20} fill="currentColor" /> {isEn ? 'START RHYTHM' : 'RİTMİ BAŞLAT'}
          </button>
        ) : (
          <div className="flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              {padPulseId > 0 && (
                <span
                  key={padPulseId}
                  className="absolute inset-0 rounded-full border-4 border-cyan-300 animate-pulse-ring pointer-events-none"
                />
              )}
              <button
                onClick={handleTap}
                className="w-40 h-40 rounded-full game-btn game-btn-emerald flex flex-col items-center justify-center cursor-pointer select-none shadow-[0_12px_34px_rgba(16,185,129,0.4)]"
              >
                <div className="w-28 h-28 rounded-full bg-[#0c3b2e]/85 border-2 border-emerald-200/50 flex flex-col items-center justify-center shadow-inner">
                  <span className="text-4xl leading-none select-none">🥁</span>
                  <span className="text-xs font-black tracking-widest uppercase mt-1.5 text-emerald-200">
                    {isEn ? 'TAP!' : 'VUR!'}
                  </span>
                </div>
              </button>
            </div>
            <p className="text-[11px] game-text-muted mt-3 font-semibold">
              {isEn ? (
                <>
                  Tap the drum or press the <strong className="game-text-primary">SPACE</strong> bar!
                </>
              ) : (
                <>
                  Davula dokun veya <strong className="game-text-primary">BOŞLUK (Space)</strong> tuşuna bas!
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Cute Interactive Cat Guide */}
      {(() => {
        let catMood: CatMood = 'idle';
        let catMessage = isEn
          ? `Ready? Let's groove to "${patternCopy.title}" in ${pattern.timeSignature} time!`
          : `Hazır mısın? ${pattern.timeSignature} zamanında "${patternCopy.title}" ritmini birlikte tutalım!`;

        if (gameState === 'countdown') {
          catMood = 'alert';
          catMessage = isEn
            ? `Listen and get ready... ${countdownBeat}! Tap right on the first note after countdown!`
            : `Dinle ve hazırlan... ${countdownBeat}! Geri sayım bitince ilk notada vur!`;
        } else if (gameState === 'playing') {
          if (combo >= 3) {
            catMood = 'excited';
            catMessage = isEn
              ? `Incredible! ${combo}x rhythm combo! You are locked in like a metronome!`
              : `İnanılmaz! ${combo}x ritim serisi! Metronom gibi gidiyorsun!`;
          } else if (lastRating?.rating === 'miss') {
            catMood = 'encouraging';
            catMessage = isEn
              ? 'No worries—watch the glowing beat card and jump right back into the groove!'
              : 'Hiç sorun değil, parlayan nota kartını takip edip ritmi yeniden yakala!';
          } else if (lastRating?.rating === 'perfect') {
            catMood = 'happy';
            catMessage = isEn
              ? 'Bullseye! Millisecond-perfect timing!'
              : 'Tam isabet! Milisaniyelik mükemmel vuruş!';
          } else {
            catMessage = isEn
              ? 'Keep your eyes on the glowing beat card and tap the drum the instant it lights up!'
              : 'Gözün parlayan nota kartında olsun, tam ışığı yandığında davula vur!';
          }
        }

        return (
          <CatGuideCompanion
            compact
            mood={catMood}
            message={catMessage}
            extraTips={
              isEn
                ? [
                    'On desktop, pressing the Space bar lets you tap ultra-fast rhythms!',
                    'Beat 1 always starts with a strong accented metronome click.',
                    'Eighth and sixteenth notes arrive much closer together—stay sharp!',
                  ]
                : [
                    'Bilgisayardaysan klavyedeki Boşluk (Space) tuşuyla çok hızlı vurabilirsin!',
                    'İlk vuruş her zaman güçlü metronom tıkıyla başlar.',
                    'Sekizlik ve onaltılık notalarda vuruşlar birbirine çok daha yakındır!',
                  ]
            }
          />
        );
      })()}

      {/* Completion Modal */}
      {gameState === 'completed' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="game-panel rounded-[32px] p-6 max-w-xs w-full text-center animate-pop-in border-emerald-400/40">
            <div className="w-16 h-16 mx-auto mb-3 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 flex items-center justify-center border-2 border-amber-100 shadow-lg">
              <Trophy size={32} />
            </div>
            <h3 className="text-2xl font-black game-text-primary font-heading mb-1">
              {isEn ? 'Awesome Rhythm!' : 'Ritim Harikaydı!'}
            </h3>
            <p className="text-xs game-text-muted mb-4">{patternCopy.title}</p>

            <div className="flex justify-center gap-2.5 mb-4">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  size={30}
                  className={
                    star <= starsEarned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]'
                      : isLight
                      ? 'text-slate-300 fill-slate-200'
                      : 'text-indigo-900 fill-indigo-950'
                  }
                />
              ))}
            </div>

            <div className="game-surface-inset rounded-2xl p-3.5 mb-5 text-left text-xs space-y-2">
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'Rhythm Score' : 'Ritim Puanı'}</span>
                <span className="font-black game-text-primary font-mono">{score}</span>
              </div>
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'Best Combo' : 'En Yüksek Seri'}</span>
                <span className={`font-black font-mono ${isLight ? 'text-amber-600' : 'text-amber-300'}`}>
                  {maxCombo} {isEn ? 'Beats' : 'Vuruş'}
                </span>
              </div>
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'Avg. Timing Offset' : 'Ortalama Sapma'}</span>
                <span className={`font-black font-mono ${isLight ? 'text-sky-600' : 'text-cyan-300'}`}>
                  ±{deviations.length ? Math.round(deviations.reduce((a, b) => a + b, 0) / deviations.length) : 0} ms
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={startRhythmGame}
                className="flex-1 py-3 px-3 rounded-2xl game-btn game-btn-indigo font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={14} /> {isEn ? 'Replay' : 'Tekrar'}
              </button>
              <button
                onClick={onNextLevel || onBack}
                className="flex-1 py-3 px-3 rounded-2xl game-btn game-btn-gold font-black text-xs flex items-center justify-center gap-1.5"
              >
                {isEn ? 'Continue' : 'Devam Et'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
