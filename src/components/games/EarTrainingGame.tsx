import React, { useState, useEffect, useRef } from 'react';
import { GameLevel, NoteDefinition } from '../../types';
import { TREBLE_NOTES, BASS_NOTES } from '../../game/noteData';
import { MusicStave } from '../stave/MusicStave';
import { CatGuideCompanion, CatMood } from '../companion/CatGuideCompanion';
import { soundEngine } from '../../audio/soundEngine';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getLevelCopy, getNoteDescription } from '../../i18n/translations';
import {
  Heart,
  Volume2,
  RefreshCw,
  ArrowRight,
  Trophy,
  Flame,
  ArrowLeft,
  Star,
  Headphones,
  Radio,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface EarTrainingGameProps {
  level: GameLevel;
  onBack: () => void;
  onNextLevel?: () => void;
}

interface IntervalQuestion {
  firstNote: NoteDefinition;
  secondNote: NoteDefinition;
  intervalLabel: string;
  explanation: string;
  options: string[];
}

const INTERVAL_SPECS: Array<{
  semitoneSteps: number;
  diatonicDiff: number;
  labelTr: string;
  labelEn: string;
  hintTr: string;
  hintEn: string;
}> = [
  {
    semitoneSteps: 2,
    diatonicDiff: 1,
    labelTr: "2'li Aralık",
    labelEn: '2nd Interval',
    hintTr: 'Yan yana iki komşu nota arasındaki en küçük gam adımıdır (Do → Re).',
    hintEn: 'The closest scale step between two neighboring notes (C → D).',
  },
  {
    semitoneSteps: 4,
    diatonicDiff: 2,
    labelTr: "3'lü Aralık",
    labelEn: '3rd Interval',
    hintTr: 'Neşeli majör akorların temelini oluşturan sıcak aralıktır (Do → Mi).',
    hintEn: 'A warm, bright interval that builds happy major chords (C → E).',
  },
  {
    semitoneSteps: 5,
    diatonicDiff: 3,
    labelTr: "4'lü Aralık",
    labelEn: '4th Interval',
    hintTr: 'Güçlü ve kararlı bir marş başlangıcı gibi tınlar (Do → Fa).',
    hintEn: 'Sounds like a bold, resolute fanfare or march opening (C → F).',
  },
  {
    semitoneSteps: 7,
    diatonicDiff: 4,
    labelTr: "5'li Aralık",
    labelEn: '5th Interval',
    hintTr: 'Parlak, geniş ve destansı bir müzikal mesafedir (Do → Sol).',
    hintEn: 'A wide, heroic, and resonant musical leap (C → G).',
  },
  {
    semitoneSteps: 12,
    diatonicDiff: 7,
    labelTr: 'Tam Oktav',
    labelEn: 'Full Octave',
    hintTr: 'Aynı notanın bir üst perdeden tınlayan kardeşidir (Do4 → Do5).',
    hintEn: 'The exact same note ringing one register higher (C4 → C5).',
  },
];

export const EarTrainingGame: React.FC<EarTrainingGameProps> = ({ level, onBack, onNextLevel }) => {
  const { user, recordGameResult } = useAuth();
  const { lang, theme } = usePreferences();
  const isEn = lang === 'en';
  const isLight = theme === 'light';
  const notationPreference = user?.notationPreference || (isEn ? 'letter' : 'solfege');
  const isIntervalMode = level.earMode === 'interval';
  const levelCopy = getLevelCopy(level, lang);

  const fullPool = level.clef === 'treble' ? TREBLE_NOTES : BASS_NOTES;
  const targetNotePool = fullPool.filter((n) =>
    level.targetNotes ? level.targetNotes.includes(n.id) : true
  );
  const referenceNote = TREBLE_NOTES[0]; // Middle C (C4 = 261.63 Hz)

  const totalQuestions = 8;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentNote, setCurrentNote] = useState<NoteDefinition>(targetNotePool[0] || TREBLE_NOTES[0]);
  const [intervalQ, setIntervalQ] = useState<IntervalQuestion | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(0);
  const [floatingPts, setFloatingPts] = useState<{ id: number; text: string } | null>(null);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [answeredHistory, setAnsweredHistory] = useState<
    Array<{ noteId: string; isCorrect: boolean; reactionMs: number }>
  >([]);
  const [activeAudioOrb, setActiveAudioOrb] = useState<0 | 1 | 2>(0); // 0=idle, 1=first/single, 2=second

  const isAnsweringRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const playSingleNote = (note: NoteDefinition) => {
    setActiveAudioOrb(1);
    soundEngine.playNote(note.frequency, 0.95);
    scheduleTimer(() => setActiveAudioOrb(0), 650);
  };

  const playIntervalSequence = (first: NoteDefinition, second: NoteDefinition) => {
    setActiveAudioOrb(1);
    soundEngine.playNote(first.frequency, 0.72);
    scheduleTimer(() => {
      setActiveAudioOrb(2);
      soundEngine.playNote(second.frequency, 0.9);
    }, 620);
    scheduleTimer(() => {
      setActiveAudioOrb(0);
    }, 1350);
  };

  const formatNoteTag = (n: NoteDefinition) =>
    notationPreference === 'solfege' ? `${n.name}${n.octave}` : `${n.letter}${n.octave}`;

  const loadQuestion = (prevKey?: string) => {
    clearScheduledTimers();
    isAnsweringRef.current = false;
    setSelectedAnswer(null);
    setIsAnswerCorrect(null);

    if (isIntervalMode) {
      const cMajOctave = TREBLE_NOTES.slice(0, 8); // C4..C5
      let spec = INTERVAL_SPECS[Math.floor(Math.random() * INTERVAL_SPECS.length)];
      const specLabel = (s: (typeof INTERVAL_SPECS)[number]) => (isEn ? s.labelEn : s.labelTr);
      if (specLabel(spec) === prevKey) {
        const alt = INTERVAL_SPECS.filter((s) => specLabel(s) !== prevKey);
        spec = alt[Math.floor(Math.random() * alt.length)];
      }

      const firstNote = cMajOctave[0]; // Do4 / C4
      const secondNote = cMajOctave[spec.diatonicDiff] || cMajOctave[cMajOctave.length - 1];
      const chosenLabel = specLabel(spec);

      const wrongLabels = INTERVAL_SPECS.filter((s) => specLabel(s) !== chosenLabel)
        .map((s) => specLabel(s))
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [chosenLabel, ...wrongLabels].sort(() => Math.random() - 0.5);

      const q: IntervalQuestion = {
        firstNote,
        secondNote,
        intervalLabel: chosenLabel,
        explanation: `${formatNoteTag(firstNote)} → ${formatNoteTag(secondNote)}: ${
          isEn ? spec.hintEn : spec.hintTr
        }`,
        options,
      };

      setIntervalQ(q);
      setCurrentNote(secondNote);
      setChoices(options);
      setQuestionStartTime(Date.now());

      scheduleTimer(() => {
        playIntervalSequence(firstNote, secondNote);
      }, 220);
      return;
    }

    // Single-note ear training mode
    let nextNote = targetNotePool[Math.floor(Math.random() * targetNotePool.length)];
    if (targetNotePool.length > 1 && nextNote.id === prevKey) {
      const remaining = targetNotePool.filter((n) => n.id !== prevKey);
      nextNote = remaining[Math.floor(Math.random() * remaining.length)];
    }

    setIntervalQ(null);
    setCurrentNote(nextNote);

    const correctChoice = notationPreference === 'solfege' ? nextNote.name : nextNote.letter;
    const poolChoices = Array.from(
      new Set(targetNotePool.map((n) => (notationPreference === 'solfege' ? n.name : n.letter)))
    );
    const fallbackChoices =
      notationPreference === 'solfege'
        ? ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']
        : ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

    const sourceForWrongs = poolChoices.length >= 4 ? poolChoices : fallbackChoices;
    const wrongs = sourceForWrongs
      .filter((c) => c !== correctChoice)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const allChoices = [correctChoice, ...wrongs].sort(() => Math.random() - 0.5);

    setChoices(allChoices);
    setQuestionStartTime(Date.now());

    scheduleTimer(() => {
      playSingleNote(nextNote);
    }, 200);
  };

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setCombo(0);
    setLives(3);
    setIsGameOver(false);
    setIsVictory(false);
    setAnsweredHistory([]);
    setReactionTimes([]);
    loadQuestion();

    return () => {
      clearScheduledTimers();
    };
  }, [level.id, lang]);

  // Seamlessly convert active single-note choices when notation system switches (e.g. EN -> A B C)
  useEffect(() => {
    if (isIntervalMode) return;
    const toLetter: Record<string, string> = {
      Do: 'C',
      Re: 'D',
      Mi: 'E',
      Fa: 'F',
      Sol: 'G',
      La: 'A',
      Si: 'B',
    };
    const toSolfege: Record<string, string> = {
      C: 'Do',
      D: 'Re',
      E: 'Mi',
      F: 'Fa',
      G: 'Sol',
      A: 'La',
      B: 'Si',
    };
    const mapChoice = (val: string) =>
      notationPreference === 'letter' ? toLetter[val] || val : toSolfege[val] || val;

    setChoices((prev) => prev.map(mapChoice));
    setSelectedAnswer((prev) => (prev ? mapChoice(prev) : null));
  }, [notationPreference, isIntervalMode]);

  const handleEndGame = async (
    victory: boolean,
    finalScore: number,
    historySnapshot: Array<{ noteId: string; isCorrect: boolean; reactionMs: number }>,
    timesSnapshot: number[]
  ) => {
    const correctCount = historySnapshot.filter((h) => h.isCorrect).length;
    const totalQ = Math.max(1, historySnapshot.length);
    const accuracy = Math.round((correctCount / totalQ) * 100);
    setFinalAccuracy(accuracy);

    let stars = 1;
    if (accuracy >= 70) stars = 2;
    if (accuracy >= 88) stars = 3;
    if (!victory) stars = 0;
    setStarsEarned(stars);

    if (victory) {
      setIsVictory(true);
      soundEngine.playLevelSuccess();
      confetti({ particleCount: 90, spread: 72, origin: { y: 0.6 } });
    } else {
      setIsGameOver(true);
    }

    const avgMs = timesSnapshot.length
      ? Math.round(timesSnapshot.reduce((a, b) => a + b, 0) / timesSnapshot.length)
      : 850;

    await recordGameResult({
      mode: 'ear-training',
      levelId: level.id,
      score: finalScore,
      correctAnswers: correctCount,
      totalQuestions: totalQ,
      accuracy,
      averageReactionMs: avgMs,
      starsEarned: stars,
      xpEarned: victory ? 95 + stars * 35 : 25,
      notesAnswered: historySnapshot,
    });
  };

  const handleChoiceSelect = (choice: string) => {
    if (isAnsweringRef.current || isGameOver || isVictory) return;
    isAnsweringRef.current = true;
    setSelectedAnswer(choice);

    const reactionMs = Math.max(120, Date.now() - questionStartTime);
    const nextTimes = [...reactionTimes, reactionMs];
    setReactionTimes(nextTimes);

    const correctAnswer = isIntervalMode
      ? intervalQ?.intervalLabel || ''
      : notationPreference === 'solfege'
      ? currentNote.name
      : currentNote.letter;

    const correct = choice === correctAnswer;
    setIsAnswerCorrect(correct);

    const nextHistory = [
      ...answeredHistory,
      { noteId: currentNote.id, isCorrect: correct, reactionMs },
    ];
    setAnsweredHistory(nextHistory);

    let nextScore = score;
    let nextLives = lives;

    if (correct) {
      soundEngine.playCorrectSound(combo);
      const pts = 110 + combo * 25 + (reactionMs < 1500 ? 40 : 0);
      nextScore = score + pts;
      setScore(nextScore);
      setCombo((c) => c + 1);
      setFloatingPts({ id: Date.now(), text: `+${pts}` });
    } else {
      soundEngine.playWrongSound();
      setCombo(0);
      nextLives = lives - 1;
      setLives(nextLives);
    }

    scheduleTimer(() => {
      if (nextLives <= 0) {
        handleEndGame(false, nextScore, nextHistory, nextTimes);
        return;
      }

      if (currentQuestionIndex + 1 >= totalQuestions) {
        handleEndGame(true, nextScore, nextHistory, nextTimes);
      } else {
        setCurrentQuestionIndex((i) => i + 1);
        loadQuestion(isIntervalMode ? intervalQ?.intervalLabel : currentNote.id);
      }
    }, 1350);
  };

  const handleReplay = () => {
    if (isIntervalMode && intervalQ) {
      playIntervalSequence(intervalQ.firstNote, intervalQ.secondNote);
    } else if (currentNote) {
      playSingleNote(currentNote);
    }
  };

  const handlePlayReferenceC = () => {
    soundEngine.playNote(referenceNote.frequency, 0.75);
  };

  const letterForSolfege = (name: string) => {
    const map: Record<string, string> = {
      Do: 'C',
      Re: 'D',
      Mi: 'E',
      Fa: 'F',
      Sol: 'G',
      La: 'A',
      Si: 'B',
    };
    return map[name] || name;
  };

  const solfegeForLetter = (letter: string) => {
    const map: Record<string, string> = {
      C: 'Do',
      D: 'Re',
      E: 'Mi',
      F: 'Fa',
      G: 'Sol',
      A: 'La',
      B: 'Si',
    };
    return map[letter] || letter;
  };

  const progressPct = Math.round(
    ((currentQuestionIndex + (selectedAnswer ? 1 : 0)) / totalQuestions) * 100
  );
  const currentNoteDisplay = notationPreference === 'solfege' ? currentNote.name : currentNote.letter;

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

          <div className="flex-1 mx-1">
            <div className="h-3.5 game-surface-inset rounded-full p-0.5 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 via-pink-400 to-amber-300 transition-all duration-300"
                style={{ width: `${Math.max(10, progressPct)}%` }}
              />
            </div>
          </div>

          {/* Hearts / Lives */}
          <div className="flex items-center gap-1 game-surface-dark px-2.5 py-1.5 rounded-xl">
            {[1, 2, 3].map((heart) => (
              <Heart
                key={heart}
                size={16}
                className={`transition-all duration-200 ${
                  heart <= lives
                    ? 'text-rose-500 fill-rose-500 scale-100 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                    : isLight
                    ? 'text-slate-300 fill-slate-200 scale-90'
                    : 'text-indigo-900 fill-indigo-950 scale-90'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Title, Combo & Score */}
        <div className="flex items-center justify-between px-1 mb-2.5">
          <div
            className={`text-xs font-extrabold truncate max-w-[195px] flex items-center gap-1.5 ${
              isLight ? 'text-fuchsia-800' : 'text-pink-200'
            }`}
          >
            <Headphones size={14} className="text-fuchsia-500 shrink-0" />
            <span className="truncate">{levelCopy.shortTitle}</span>
          </div>
          <div className="flex items-center gap-2 relative">
            {combo > 1 && (
              <span
                className={`flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-orange-500/20 border border-orange-400/50 text-xs font-black animate-scale-up ${
                  isLight ? 'text-orange-700' : 'text-amber-300'
                }`}
              >
                <Flame size={13} className="fill-orange-500 text-orange-500" /> {combo}x
              </span>
            )}
            <span
              className={`text-sm font-black font-mono tabular-nums game-surface-dark px-2.5 py-0.5 rounded-xl border border-amber-400/40 ${
                isLight ? 'text-amber-600' : 'text-amber-300'
              }`}
            >
              {score}
            </span>

            {floatingPts && (
              <span
                key={floatingPts.id}
                className={`absolute -top-4 right-0 text-sm font-black font-mono pointer-events-none animate-float-up ${
                  isLight ? 'text-emerald-600' : 'text-emerald-300'
                }`}
              >
                {floatingPts.text}
              </span>
            )}
          </div>
        </div>

        {/* Acoustic Listening Stage or Revealed Stave */}
        {!isIntervalMode && selectedAnswer !== null ? (
          <div className="animate-pop-in">
            <MusicStave
              clef={level.clef}
              note={currentNote}
              duration="quarter"
              showNoteName={true}
              notationPreference={notationPreference}
              isCorrect={isAnswerCorrect}
              helperText={getNoteDescription(currentNote, lang)}
            />
          </div>
        ) : (
          <div className="rounded-[28px] bg-gradient-to-b from-[#2b1e66] via-[#211752] to-[#16103b] border-2 border-fuchsia-400/40 border-b-[5px] border-b-[#0d0926] p-5 text-center shadow-[0_14px_30px_rgba(0,0,0,0.28)] relative overflow-hidden">
            <div className="relative flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center my-1">
                {activeAudioOrb > 0 && (
                  <span className="absolute -inset-3 rounded-full border-4 border-fuchsia-400/75 animate-pulse-ring pointer-events-none" />
                )}
                <button
                  onClick={handleReplay}
                  className="w-24 h-24 rounded-full game-btn game-btn-violet flex flex-col items-center justify-center shadow-[0_10px_28px_rgba(168,85,247,0.45)]"
                >
                  <Volume2 size={32} className={activeAudioOrb > 0 ? 'animate-scale-up' : ''} />
                  <span className="text-[10px] font-black tracking-wider uppercase mt-1">
                    {isIntervalMode
                      ? isEn
                        ? 'PLAY PAIR'
                        : 'ARALIĞI ÇAL'
                      : isEn
                      ? 'LISTEN'
                      : 'DİNLE'}
                  </span>
                </button>
              </div>

              {/* Interval 2-Orb Indicator */}
              {isIntervalMode && (
                <div className="flex items-center justify-center gap-3 mt-3">
                  <div
                    className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all ${
                      activeAudioOrb === 1
                        ? 'bg-fuchsia-500 text-white border-fuchsia-200 scale-105'
                        : 'bg-[#16113b] text-indigo-200 border-indigo-400/25'
                    }`}
                  >
                    {isEn ? '1st Note' : '1. Nota'}{' '}
                    {selectedAnswer !== null && intervalQ
                      ? `(${formatNoteTag(intervalQ.firstNote)})`
                      : notationPreference === 'solfege'
                      ? '(Do)'
                      : '(C)'}
                  </div>
                  <span className="text-fuchsia-300 font-black">→</span>
                  <div
                    className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border transition-all ${
                      activeAudioOrb === 2
                        ? 'bg-amber-400 text-amber-950 border-amber-100 scale-105'
                        : 'bg-[#16113b] text-indigo-200 border-indigo-400/25'
                    }`}
                  >
                    {isEn ? '2nd Note' : '2. Nota'}{' '}
                    {selectedAnswer !== null && intervalQ
                      ? `(${formatNoteTag(intervalQ.secondNote)})`
                      : '(?)'}
                  </div>
                </div>
              )}

              {/* Helper Reference Middle C button for Single-Note Ear Training */}
              {!isIntervalMode && (
                <div className="flex items-center justify-center gap-2 mt-3">
                  <button
                    onClick={handlePlayReferenceC}
                    className="px-3.5 py-1.5 rounded-xl bg-[#161238] hover:bg-[#1e184d] border border-sky-400/35 text-sky-200 text-[11px] font-extrabold flex items-center gap-1.5 tap-active"
                  >
                    <Radio size={13} className="text-sky-400" />{' '}
                    {isEn ? 'Play Reference C (C4)' : 'Referans Do (C4) Dinle'}
                  </button>
                </div>
              )}

              {isIntervalMode && selectedAnswer !== null && intervalQ && (
                <p className="mt-3 text-xs font-bold text-amber-200 bg-[#140f36] px-3 py-2 rounded-2xl border border-amber-400/35 animate-pop-in">
                  💡 {intervalQ.explanation}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Answer Choices */}
      <div className="my-auto py-2">
        <p className="text-center text-xs font-extrabold game-text-muted uppercase tracking-wider mb-3">
          {isIntervalMode
            ? isEn
              ? `Which Musical Interval Was Played? (${currentQuestionIndex + 1}/${totalQuestions})`
              : `Çalınan Müzikal Aralık Hangisi? (${currentQuestionIndex + 1}/${totalQuestions})`
            : isEn
            ? `Which Note Did You Hear? (${currentQuestionIndex + 1}/${totalQuestions})`
            : `Duyduğun Nota Hangisi? (${currentQuestionIndex + 1}/${totalQuestions})`}
        </p>

        <div className="grid grid-cols-2 gap-3 max-w-[360px] mx-auto">
          {choices.map((choice) => {
            const isSelected = selectedAnswer === choice;
            const correctAnswer = isIntervalMode
              ? intervalQ?.intervalLabel
              : notationPreference === 'solfege'
              ? currentNote?.name
              : currentNote?.letter;
            const isActualCorrect = choice === correctAnswer;

            let btnTheme = 'game-btn-indigo hover:brightness-105';
            if (selectedAnswer !== null) {
              if (isActualCorrect) {
                btnTheme = 'game-btn-emerald scale-[1.03]';
              } else if (isSelected && !isActualCorrect) {
                btnTheme = 'game-btn-rose animate-shake';
              } else {
                btnTheme = isLight
                  ? 'bg-slate-200 text-slate-400 border-2 border-slate-300 opacity-50'
                  : 'bg-[#1a163d] text-indigo-400/40 border-2 border-[#2a245c] opacity-45';
              }
            }

            return (
              <button
                key={choice}
                onClick={() => handleChoiceSelect(choice)}
                disabled={selectedAnswer !== null}
                className={`h-[70px] rounded-2xl game-btn flex flex-col items-center justify-center px-2 transition-all ${btnTheme}`}
              >
                <span className={`${isIntervalMode ? 'text-base' : 'text-2xl'} font-black font-heading leading-tight`}>
                  {choice}
                </span>
                {!isIntervalMode && (
                  <span className="text-[10px] font-bold opacity-75 uppercase tracking-widest mt-1">
                    {notationPreference === 'solfege' ? letterForSolfege(choice) : solfegeForLetter(choice)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cute Interactive Cat Guide */}
      {(() => {
        let catMood: CatMood = 'idle';
        let catMessage = isEn
          ? isIntervalMode
            ? 'Two notes will play in a row! Listen to how far the second note leaps above the first.'
            : 'Tip: Tap "Play Reference C" first, then compare it to the target pitch!'
          : isIntervalMode
          ? 'İki ses art arda çalacak! İlk notadan ikinciye ne kadar tizleştiğini dinle.'
          : 'İpucu: Önce "Referans Do" butonuna basıp sonra hedef notayla karşılaştır!';

        if (isAnswerCorrect === true) {
          catMood = combo >= 2 ? 'excited' : 'happy';
          catMessage = isEn
            ? combo >= 3
              ? `Golden ear! ${combo}x streak—your pitch recognition is sharp!`
              : 'Spot on! Your ear recognized that pitch right away!'
            : combo >= 3
            ? `Altın kulak! ${combo}x seri yaptın, harika duyuyorsun!`
            : 'Çok güzel! Kulağın bu sesi hemen tanıdı!';
        } else if (isAnswerCorrect === false) {
          catMood = 'encouraging';
          catMessage = isEn
            ? isIntervalMode && intervalQ
              ? `That was a ${intervalQ.intervalLabel}! Feel free to replay the pair twice next time.`
              : `That pitch was ${currentNoteDisplay}! Check its staff position to remember its sound.`
            : isIntervalMode && intervalQ
            ? `Bu ${intervalQ.intervalLabel} idi! Bir sonraki soruda Aralığı Çal'a iki kez basabilirsin.`
            : `Bu ses ${currentNoteDisplay} notasıydı! Portedeki yerine bak ve sesi aklında tut.`;
        } else if (lives === 1) {
          catMood = 'alert';
          catMessage = isEn
            ? 'Last heart! Replay the sound as many times as you need before choosing.'
            : 'Son 1 canın kaldı! Sesi istediğin kadar tekrar dinleyebilirsin.';
        } else if (currentQuestionIndex === totalQuestions - 1) {
          catMood = 'excited';
          catMessage = isEn
            ? 'Final question! Listen closely and grab those stars!'
            : 'Son soru! Dikkatle dinle ve yıldızları kap!';
        }

        return (
          <CatGuideCompanion
            compact
            mood={catMood}
            message={catMessage}
            extraTips={
              isEn
                ? [
                    'You can tap LISTEN as many times as you like—no penalty!',
                    'Hum up the scale from Reference C (Do-Re-Mi-Fa-Sol) in your head.',
                    'A Full Octave is the exact same note singing one register higher.',
                  ]
                : [
                    'DİNLE butonuna istediğin kadar basıp sesi tekrar duyabilirsin.',
                    'Referans Do (C4) sesinden yukarı doğru Do-Re-Mi-Fa-Sol diye içinden say!',
                    'Tam Oktav, aynı notanın bir üst perdeden tınlayan kardeşidir.',
                  ]
            }
          />
        );
      })()}

      {/* Victory Modal */}
      {isVictory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="game-panel rounded-[32px] p-6 max-w-xs w-full text-center animate-pop-in border-fuchsia-400/45">
            <div className="w-16 h-16 mx-auto mb-3 rounded-3xl bg-gradient-to-b from-fuchsia-400 to-purple-600 text-white flex items-center justify-center border-2 border-fuchsia-200 shadow-lg">
              <Trophy size={32} />
            </div>
            <h3 className="text-2xl font-black game-text-primary font-heading mb-0.5">
              {isEn ? 'Golden Ear!' : 'Altın Kulak!'}
            </h3>
            <p className="text-xs game-text-muted mb-4">{levelCopy.title}</p>

            <div className="flex justify-center gap-2.5 mb-4">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  size={32}
                  className={
                    star <= starsEarned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)] animate-pop-in'
                      : isLight
                      ? 'text-slate-300 fill-slate-200'
                      : 'text-indigo-900 fill-indigo-950'
                  }
                />
              ))}
            </div>

            <div className="game-surface-inset rounded-2xl p-3.5 mb-5 text-left text-xs space-y-2">
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'Score' : 'Puan'}</span>
                <span className="font-black game-text-primary font-mono tabular-nums">{score}</span>
              </div>
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'XP Earned' : 'Kazanılan XP'}</span>
                <span
                  className={`font-black font-mono tabular-nums ${
                    isLight ? 'text-amber-600' : 'text-amber-300'
                  }`}
                >
                  +{95 + starsEarned * 35} XP
                </span>
              </div>
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'Accuracy' : 'Doğruluk'}</span>
                <span
                  className={`font-black font-mono tabular-nums ${
                    isLight ? 'text-emerald-600' : 'text-emerald-400'
                  }`}
                >
                  {isEn ? `${finalAccuracy}%` : `%${finalAccuracy}`}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => {
                  setIsVictory(false);
                  setCurrentQuestionIndex(0);
                  setScore(0);
                  setCombo(0);
                  setLives(3);
                  setAnsweredHistory([]);
                  setReactionTimes([]);
                  loadQuestion();
                }}
                className="flex-1 py-3 px-3 rounded-2xl game-btn game-btn-indigo font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} /> {isEn ? 'Replay' : 'Tekrar'}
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

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="game-panel rounded-[32px] p-6 max-w-xs w-full text-center animate-pop-in border-rose-400/40">
            <div className="w-16 h-16 mx-auto mb-3 rounded-3xl bg-rose-500/20 text-rose-500 flex items-center justify-center border-2 border-rose-400/40 text-3xl">
              🎧
            </div>
            <h3 className="text-xl font-black game-text-primary font-heading mb-1">
              {isEn ? 'Out of Lives' : 'Canların Bitti'}
            </h3>
            <p className="text-xs game-text-muted mb-5">
              {isEn
                ? 'Ear training gets sharper with every try! Use Reference C and give it another shot.'
                : 'Kulak eğitimi tekrar ettikçe güçlenir! Referans Do sesini dinleyerek yeniden dene.'}
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={onBack}
                className="flex-1 py-3 px-3 rounded-2xl game-btn game-btn-indigo font-bold text-xs"
              >
                {isEn ? 'Back to Map' : 'Haritaya Dön'}
              </button>
              <button
                onClick={() => {
                  setIsGameOver(false);
                  setCurrentQuestionIndex(0);
                  setScore(0);
                  setCombo(0);
                  setLives(3);
                  setAnsweredHistory([]);
                  setReactionTimes([]);
                  loadQuestion();
                }}
                className="flex-1 py-3 px-3 rounded-2xl game-btn game-btn-gold font-black text-xs flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} /> {isEn ? 'Try Again' : 'Tekrar Dene'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
