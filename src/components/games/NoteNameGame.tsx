import React, { useState, useEffect, useRef } from 'react';
import { GameLevel, NoteDefinition } from '../../types';
import { TREBLE_NOTES, BASS_NOTES } from '../../game/noteData';
import { MusicStave } from '../stave/MusicStave';
import { CatGuideCompanion, CatMood } from '../companion/CatGuideCompanion';
import { soundEngine } from '../../audio/soundEngine';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getLevelCopy, getNoteDescription } from '../../i18n/translations';
import { Heart, Volume2, RefreshCw, ArrowRight, Trophy, Flame, ArrowLeft, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface NoteNameGameProps {
  level: GameLevel;
  onBack: () => void;
  onNextLevel?: () => void;
}

export const NoteNameGame: React.FC<NoteNameGameProps> = ({ level, onBack, onNextLevel }) => {
  const { user, recordGameResult } = useAuth();
  const { lang, theme } = usePreferences();
  const isEn = lang === 'en';
  const isLight = theme === 'light';
  const notationPreference = user?.notationPreference || (isEn ? 'letter' : 'solfege');
  const levelCopy = getLevelCopy(level, lang);

  const fullPool = level.clef === 'treble' ? TREBLE_NOTES : BASS_NOTES;
  const targetNotePool = fullPool.filter((n) =>
    level.targetNotes ? level.targetNotes.includes(n.id) : true
  );

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const totalQuestions = 8;
  const [currentNote, setCurrentNote] = useState<NoteDefinition>(targetNotePool[0]);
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
  const [answeredHistory, setAnsweredHistory] = useState<Array<{ noteId: string; isCorrect: boolean; reactionMs: number }>>([]);

  const isAnsweringRef = useRef(false);

  const loadQuestion = (prevNoteId?: string) => {
    isAnsweringRef.current = false;
    setSelectedAnswer(null);
    setIsAnswerCorrect(null);

    let nextNote = targetNotePool[Math.floor(Math.random() * targetNotePool.length)];
    if (targetNotePool.length > 1 && nextNote.id === prevNoteId) {
      const remaining = targetNotePool.filter((n) => n.id !== prevNoteId);
      nextNote = remaining[Math.floor(Math.random() * remaining.length)];
    }

    setCurrentNote(nextNote);

    setTimeout(() => {
      soundEngine.playNote(nextNote.frequency, 0.7);
    }, 150);

    const correctChoice = notationPreference === 'solfege' ? nextNote.name : nextNote.letter;
    const allPossibleNames =
      notationPreference === 'solfege'
        ? ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si']
        : ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

    const wrongPool = allPossibleNames.filter((n) => n !== correctChoice);
    const shuffledWrongs = [...wrongPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const allChoices = [correctChoice, ...shuffledWrongs].sort(() => Math.random() - 0.5);

    setChoices(allChoices);
    setQuestionStartTime(Date.now());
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
  }, [level.id]);

  // Seamlessly convert currently displayed choices when notation system switches (e.g. EN -> A B C)
  useEffect(() => {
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
  }, [notationPreference]);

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
    if (accuracy >= 75) stars = 2;
    if (accuracy >= 90) stars = 3;
    if (!victory) stars = 0;

    setStarsEarned(stars);

    if (victory) {
      setIsVictory(true);
      soundEngine.playLevelSuccess();
      confetti({ particleCount: 85, spread: 70, origin: { y: 0.6 } });
    } else {
      setIsGameOver(true);
    }

    const avgMs = timesSnapshot.length
      ? Math.round(timesSnapshot.reduce((a, b) => a + b, 0) / timesSnapshot.length)
      : 700;

    await recordGameResult({
      mode: 'note-names',
      levelId: level.id,
      score: finalScore,
      correctAnswers: correctCount,
      totalQuestions: totalQ,
      accuracy,
      averageReactionMs: avgMs,
      starsEarned: stars,
      xpEarned: victory ? 80 + stars * 30 : 20,
      notesAnswered: historySnapshot,
    });
  };

  const handleChoiceSelect = (choice: string) => {
    if (isAnsweringRef.current || isGameOver || isVictory) return;
    isAnsweringRef.current = true;
    setSelectedAnswer(choice);

    const reactionMs = Math.max(100, Date.now() - questionStartTime);
    const nextTimes = [...reactionTimes, reactionMs];
    setReactionTimes(nextTimes);

    const correctChoice = notationPreference === 'solfege' ? currentNote.name : currentNote.letter;
    const correct = choice === correctChoice;
    setIsAnswerCorrect(correct);

    const nextHistory = [...answeredHistory, { noteId: currentNote.id, isCorrect: correct, reactionMs }];
    setAnsweredHistory(nextHistory);

    let nextScore = score;
    let nextLives = lives;

    if (correct) {
      soundEngine.playCorrectSound(combo);
      const points = 100 + combo * 25 + (reactionMs < 900 ? 50 : 0);
      nextScore = score + points;
      setScore(nextScore);
      setCombo((c) => c + 1);
      setFloatingPts({ id: Date.now(), text: `+${points}` });
    } else {
      soundEngine.playWrongSound();
      setCombo(0);
      nextLives = lives - 1;
      setLives(nextLives);
    }

    setTimeout(() => {
      if (nextLives <= 0) {
        handleEndGame(false, nextScore, nextHistory, nextTimes);
        return;
      }

      if (currentQuestionIndex + 1 >= totalQuestions) {
        handleEndGame(true, nextScore, nextHistory, nextTimes);
      } else {
        setCurrentQuestionIndex((i) => i + 1);
        loadQuestion(currentNote.id);
      }
    }, 1050);
  };

  const replaySound = () => {
    if (currentNote) {
      soundEngine.playNote(currentNote.frequency, 0.8);
    }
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

  const progressPct = Math.round(((currentQuestionIndex + (selectedAnswer ? 1 : 0)) / totalQuestions) * 100);
  const currentNoteDesc = currentNote ? getNoteDescription(currentNote, lang) : '';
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

          {/* Chunky Progress Track */}
          <div className="flex-1 mx-1">
            <div className="h-3.5 game-surface-inset rounded-full p-0.5 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-300"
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

        {/* Score & Combo Banner */}
        <div className="flex items-center justify-between px-1 mb-2.5">
          <div className="text-xs font-extrabold game-text-muted truncate max-w-[195px]">
            {levelCopy.shortTitle}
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

        {/* Concert Parchment Stave Stage */}
        <div className="relative">
          <MusicStave
            clef={level.clef}
            note={currentNote}
            duration="quarter"
            showNoteName={isAnswerCorrect !== null}
            notationPreference={notationPreference}
            isCorrect={isAnswerCorrect}
            helperText={isAnswerCorrect !== null ? currentNoteDesc : undefined}
          />

          {/* Tactile Sound Replay Button */}
          <button
            onClick={replaySound}
            aria-label={isEn ? 'Replay Note Sound' : 'Sesi Tekrar Dinle'}
            className="absolute top-3 right-3 w-10 h-10 rounded-2xl game-btn game-btn-sky flex items-center justify-center"
          >
            <Volume2 size={18} />
          </button>
        </div>
      </div>

      {/* Tactile 3D Arcade Choice Buttons */}
      <div className="my-auto py-2">
        <p className="text-center text-xs font-extrabold game-text-muted uppercase tracking-wider mb-3">
          {isEn
            ? `Identify the Note on the Staff (${currentQuestionIndex + 1}/${totalQuestions})`
            : `Portedeki Notaları Bul (${currentQuestionIndex + 1}/${totalQuestions})`}
        </p>

        <div className="grid grid-cols-2 gap-3 max-w-[360px] mx-auto">
          {choices.map((choice) => {
            const isSelected = selectedAnswer === choice;
            const correctChoice = notationPreference === 'solfege' ? currentNote?.name : currentNote?.letter;
            const isActualCorrect = choice === correctChoice;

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
                className={`h-[72px] rounded-2xl game-btn flex flex-col items-center justify-center transition-all ${btnTheme}`}
              >
                <span className="text-2xl font-black font-heading leading-none">{choice}</span>
                <span className="text-[10px] font-bold opacity-75 uppercase tracking-widest mt-1">
                  {notationPreference === 'solfege' ? letterForSolfege(choice) : solfegeForLetter(choice)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cute Interactive Cat Guide */}
      {(() => {
        let catMood: CatMood = 'idle';
        let catMessage = isEn
          ? level.clef === 'treble'
            ? 'Tip: On the Treble Clef, the 2nd line is always G (Sol). Count up or down from there!'
            : 'Tip: On the Bass Clef, the 4th line between the two dots is always F (Fa)!'
          : level.clef === 'treble'
          ? 'İpucu: Sol anahtarında 2. çizgi her zaman Sol notasıdır, oradan yukarı-aşağı sayabilirsin!'
          : 'İpucu: Fa anahtarında iki noktanın arasındaki 4. çizgi her zaman Fa notasıdır!';

        if (isAnswerCorrect === true) {
          catMood = combo >= 2 ? 'excited' : 'happy';
          catMessage = isEn
            ? combo >= 3
              ? `Amazing! ${combo}x combo streak! You nailed ${currentNoteDisplay}!`
              : `Great job! ${currentNoteDisplay} (${currentNote.pitch}) is right!`
            : combo >= 3
            ? `Müthişsin! ${combo}x seri yaptın! ${currentNoteDisplay} notasını tam isabetle bildin!`
            : `Harika! ${currentNoteDisplay} (${currentNote.pitch}) doğru cevap!`;
        } else if (isAnswerCorrect === false) {
          catMood = 'encouraging';
          catMessage = isEn
            ? `No worries! That was ${currentNoteDisplay}: ${currentNoteDesc}. You'll get the next one!`
            : `Sorun değil! Bu nota ${currentNoteDisplay}: ${currentNoteDesc}. Bir sonrakinde yakalarsın!`;
        } else if (lives === 1) {
          catMood = 'alert';
          catMessage = isEn
            ? 'Only 1 heart left! Take your time and tap the speaker to hear the pitch again.'
            : 'Son 1 canın kaldı! Acele etme, hoparlöre basıp sesi tekrar dinle.';
        } else if (currentQuestionIndex === totalQuestions - 1) {
          catMood = 'excited';
          catMessage = isEn
            ? 'Final question! Nail this one to collect your stars!'
            : 'Son soru! Bunu da doğru bilip yıldızları topla!';
        } else if (currentNote?.isLedgerLine) {
          catMessage = isEn
            ? 'Heads up! This note sits on a ledger line outside the main staff.'
            : 'Dikkat! Bu nota portenin dışındaki ek çizgide duruyor.';
        } else if (currentQuestionIndex >= Math.floor(totalQuestions / 2)) {
          catMood = 'happy';
          catMessage = isEn
            ? `Halfway done (${currentQuestionIndex + 1}/${totalQuestions})! ${
                currentNote.lineIndex % 2 === 0
                  ? 'This note sits right on a staff line!'
                  : 'This note rests neatly inside a space!'
              }`
            : `Yarıyı geçtin (${currentQuestionIndex + 1}/${totalQuestions})! ${
                currentNote.lineIndex % 2 === 0
                  ? 'Bu nota tam bir çizginin üzerinde oturuyor!'
                  : 'Bu nota iki çizgi arasındaki boşlukta duruyor!'
              }`;
        }

        return (
          <CatGuideCompanion
            compact
            mood={catMood}
            message={catMessage}
            extraTips={
              isEn
                ? [
                    level.clef === 'treble'
                      ? 'Treble lines from bottom to top: E - G - B - D - F!'
                      : 'Bass lines from bottom to top: G - B - D - F - A!',
                    'Tap the speaker button at the top right to hear the note again anytime.',
                    'Quick answers earn you an extra speed bonus!',
                  ]
                : [
                    level.clef === 'treble'
                      ? 'Sol anahtarında çizgiler alttan üste: Mi - Sol - Si - Re - Fa!'
                      : 'Fa anahtarında çizgiler alttan üste: Sol - Si - Re - Fa - La!',
                    'Sağ üstteki hoparlör butonuna basıp notanın sesini tekrar dinleyebilirsin.',
                    'Hızlı cevap verirsen ekstra hız bonusu puanı kazanırsın!',
                  ]
            }
          />
        );
      })()}

      {/* Victory Modal */}
      {isVictory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="game-panel rounded-[32px] p-6 max-w-xs w-full text-center animate-pop-in border-amber-400/40">
            <div className="w-18 h-18 mx-auto mb-3 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 flex items-center justify-center border-2 border-amber-100 shadow-[0_8px_24px_rgba(245,158,11,0.4)]">
              <Trophy size={36} />
            </div>
            <h3 className="text-2xl font-black game-text-primary font-heading mb-0.5">
              {isEn ? 'Great Job!' : 'Harika İş!'}
            </h3>
            <p className="text-xs game-text-muted mb-4">{levelCopy.title}</p>

            {/* Popping Stars */}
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
                  +{80 + starsEarned * 30} XP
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
              💔
            </div>
            <h3 className="text-xl font-black game-text-primary font-heading mb-1">
              {isEn ? 'Out of Lives' : 'Canların Bitti'}
            </h3>
            <p className="text-xs game-text-muted mb-5">
              {isEn
                ? 'Great effort! Play one more round to lock these notes into memory.'
                : 'Harika bir denemeydi! Bir tur daha oynayarak notaları tamamen kavrayabilirsin.'}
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
