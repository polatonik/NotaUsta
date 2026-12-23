import React, { useState, useEffect } from 'react';
import { GameLevel, DurationDefinition } from '../../types';
import { NOTE_DURATIONS } from '../../game/noteData';
import { DurationNoteSvg } from '../stave/ClefIcons';
import { CatGuideCompanion, CatMood } from '../companion/CatGuideCompanion';
import { soundEngine } from '../../audio/soundEngine';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getDurationCopy, getLevelCopy } from '../../i18n/translations';
import { Volume2, Trophy, RefreshCw, ArrowRight, Clock, ArrowLeft, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface NoteDurationGameProps {
  level: GameLevel;
  onBack: () => void;
  onNextLevel?: () => void;
}

interface DurationQuestion {
  prompt: string;
  targetDuration: DurationDefinition;
  correctAnswer: string;
  options: string[];
  type: 'beats' | 'name' | 'math';
  explanation: string;
}

export const NoteDurationGame: React.FC<NoteDurationGameProps> = ({ level, onBack, onNextLevel }) => {
  const { recordGameResult } = useAuth();
  const { lang, theme } = usePreferences();
  const isEn = lang === 'en';
  const isLight = theme === 'light';
  const levelCopy = getLevelCopy(level, lang);

  const [currentIdx, setCurrentIdx] = useState(0);
  const totalQuestions = 6;
  const [questions, setQuestions] = useState<DurationQuestion[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isVictory, setIsVictory] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeBeatPulse, setActiveBeatPulse] = useState(-1);

  const generateQuestions = (): DurationQuestion[] => {
    const pool = NOTE_DURATIONS.filter((d) =>
      level.targetDurations ? level.targetDurations.includes(d.type) : true
    );

    const generated: DurationQuestion[] = [];
    for (let i = 0; i < totalQuestions; i++) {
      const dur = pool[Math.floor(Math.random() * pool.length)];
      const durCopy = getDurationCopy(dur, lang);
      const questionKind = i % 3;

      if (questionKind === 0) {
        const beatLabel = isEn
          ? dur.beats === 0.5
            ? '1/2 (Half) Beat'
            : dur.beats === 0.25
            ? '1/4 (Quarter) Beat'
            : dur.beats === 1
            ? '1 Beat'
            : `${dur.beats} Beats`
          : dur.beats === 0.5
          ? '1/2 (Yarım) Vuruş'
          : dur.beats === 0.25
          ? '1/4 (Çeyrek) Vuruş'
          : `${dur.beats} Vuruş`;

        const allBeats = isEn
          ? ['4 Beats', '2 Beats', '1 Beat', '1/2 (Half) Beat', '1/4 (Quarter) Beat']
          : ['4 Vuruş', '2 Vuruş', '1 Vuruş', '1/2 (Yarım) Vuruş', '1/4 (Çeyrek) Vuruş'];
        const wrongs = allBeats.filter((b) => b !== beatLabel).sort(() => Math.random() - 0.5).slice(0, 3);
        generated.push({
          prompt: isEn
            ? `How many beats does this "${durCopy.name}" last?`
            : `Bu "${durCopy.name}" kaç vuruş sürer?`,
          targetDuration: dur,
          correctAnswer: beatLabel,
          options: [beatLabel, ...wrongs].sort(() => Math.random() - 0.5),
          type: 'beats',
          explanation: isEn
            ? `A ${durCopy.name} is worth exactly ${beatLabel}.`
            : `${durCopy.name} tam ${beatLabel} değerindedir.`,
        });
      } else if (questionKind === 1) {
        const correct = durCopy.name;
        const allNames = NOTE_DURATIONS.map((d) => getDurationCopy(d, lang).name);
        const wrongs = allNames.filter((n) => n !== correct).sort(() => Math.random() - 0.5).slice(0, 3);
        generated.push({
          prompt: isEn
            ? 'What is the name of this musical note symbol?'
            : 'Bu müzikal nota sembolünün adı nedir?',
          targetDuration: dur,
          correctAnswer: correct,
          options: [correct, ...wrongs].sort(() => Math.random() - 0.5),
          type: 'name',
          explanation: isEn
            ? `${durCopy.name} (${dur.beats} ${dur.beats === 1 ? 'beat' : 'beats'}) — ${durCopy.symbolDesc}.`
            : `${durCopy.name} (${dur.beats} vuruş) — ${durCopy.symbolDesc}.`,
        });
      } else {
        if (dur.type === 'whole') {
          generated.push({
            prompt: isEn
              ? '1 Whole note (4 beats) equals how many Half notes (2 beats)?'
              : '1 Birlik nota (4 vuruş) kaç adet İkilik notaya (2 vuruş) eşittir?',
            targetDuration: dur,
            correctAnswer: isEn ? '2 Half Notes' : '2 İkilik',
            options: (isEn
              ? ['2 Half Notes', '4 Half Notes', '8 Half Notes', '1 Half Note']
              : ['2 İkilik', '4 İkilik', '8 İkilik', '1 İkilik']
            ).sort(() => Math.random() - 0.5),
            type: 'math',
            explanation: isEn
              ? '1 Whole note (4 beats) = 2 Half notes (2 + 2 beats).'
              : '4 vuruşluk 1 Birlik nota = 2 adet İkilik nota eder.',
          });
        } else if (dur.type === 'half') {
          generated.push({
            prompt: isEn
              ? '1 Half note (2 beats) equals how many Quarter notes (1 beat)?'
              : '1 İkilik nota (2 vuruş) kaç adet Dörtlük notaya (1 vuruş) eşittir?',
            targetDuration: dur,
            correctAnswer: isEn ? '2 Quarter Notes' : '2 Dörtlük',
            options: (isEn
              ? ['2 Quarter Notes', '4 Quarter Notes', '1 Quarter Note', '3 Quarter Notes']
              : ['2 Dörtlük', '4 Dörtlük', '1 Dörtlük', '3 Dörtlük']
            ).sort(() => Math.random() - 0.5),
            type: 'math',
            explanation: isEn
              ? '1 Half note (2 beats) = 2 Quarter notes (1 + 1 beats).'
              : '1 İkilik nota (2 vuruş) = 2 adet Dörtlük nota eder.',
          });
        } else if (dur.type === 'sixteenth') {
          generated.push({
            prompt: isEn
              ? 'How many Sixteenth notes fit inside 1 Quarter beat (1 beat)?'
              : '1 Dörtlük vuruşun (1 vuruş) içine kaç adet Onaltılık nota sığar?',
            targetDuration: dur,
            correctAnswer: isEn ? '4 Sixteenth Notes' : '4 Onaltılık',
            options: (isEn
              ? ['4 Sixteenth Notes', '2 Sixteenth Notes', '8 Sixteenth Notes', '6 Sixteenth Notes']
              : ['4 Onaltılık', '2 Onaltılık', '8 Onaltılık', '6 Onaltılık']
            ).sort(() => Math.random() - 0.5),
            type: 'math',
            explanation: isEn
              ? 'Each Sixteenth note is 1/4 beat, so 4 of them equal 1 full beat.'
              : 'Her Onaltılık nota 1/4 vuruş sürer, dolayısıyla 4 tanesi 1 vuruş eder.',
          });
        } else if (dur.type === 'eighth') {
          generated.push({
            prompt: isEn
              ? 'In a 4/4 measure, how many Eighth notes equal 2 Half notes?'
              : "4/4'lük bir ölçüde 2 adet İkilik yerine kaç adet Sekizlik nota gerekir?",
            targetDuration: dur,
            correctAnswer: isEn ? '8 Eighth Notes' : '8 Sekizlik',
            options: (isEn
              ? ['8 Eighth Notes', '4 Eighth Notes', '6 Eighth Notes', '16 Eighth Notes']
              : ['8 Sekizlik', '4 Sekizlik', '6 Sekizlik', '16 Sekizlik']
            ).sort(() => Math.random() - 0.5),
            type: 'math',
            explanation: isEn
              ? 'Each Eighth note is 1/2 beat, so 8 of them fill a 4-beat measure.'
              : 'Her Sekizlik yarım vuruştur; 4 vuruşluk tam ölçü için 8 adet gerekir.',
          });
        } else {
          generated.push({
            prompt: isEn
              ? '1 Quarter note (1 beat) equals how many Eighth (half-beat) notes?'
              : '1 Dörtlük nota (1 vuruş) kaç adet Sekizlik (yarım) notaya eşittir?',
            targetDuration: dur,
            correctAnswer: isEn ? '2 Eighth Notes' : '2 Sekizlik',
            options: (isEn
              ? ['2 Eighth Notes', '4 Eighth Notes', '1 Eighth Note', '8 Eighth Notes']
              : ['2 Sekizlik', '4 Sekizlik', '1 Sekizlik', '8 Sekizlik']
            ).sort(() => Math.random() - 0.5),
            type: 'math',
            explanation: isEn
              ? '1 Quarter note = 2 half-beat Eighth notes.'
              : '1 Dörtlük nota = 2 adet yarım vuruşluk Sekizlik nota eder.',
          });
        }
      }
    }
    return generated;
  };

  useEffect(() => {
    setQuestions(generateQuestions());
    setCurrentIdx(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsVictory(false);
  }, [level.id, lang]);

  const currentQ = questions[currentIdx];

  const playDurationAudio = () => {
    if (!currentQ || isPlayingAudio) return;
    setIsPlayingAudio(true);
    const beatMs = 520;
    const totalBeatsCount = Math.max(1, Math.ceil(currentQ.targetDuration.beats));
    const durationSeconds = currentQ.targetDuration.beats * (beatMs / 1000);
    soundEngine.playNote(440, durationSeconds);

    for (let b = 0; b < totalBeatsCount; b++) {
      setTimeout(() => {
        setActiveBeatPulse(b);
        soundEngine.playMetronomeClick(b === 0);
      }, b * beatMs);
    }

    setTimeout(() => {
      setIsPlayingAudio(false);
      setActiveBeatPulse(-1);
    }, Math.max(durationSeconds * 1000, totalBeatsCount * beatMs) + 120);
  };

  const handleSelectOption = async (option: string) => {
    if (!currentQ || selectedAnswer !== null) return;
    setSelectedAnswer(option);

    const isCorrect = option === currentQ.correctAnswer;
    const nextScore = score + (isCorrect ? 100 : 0);

    if (isCorrect) {
      soundEngine.playCorrectSound();
      setScore(nextScore);
    } else {
      soundEngine.playWrongSound();
    }

    setTimeout(async () => {
      if (currentIdx + 1 >= totalQuestions) {
        const accuracy = Math.round((nextScore / (totalQuestions * 100)) * 100);
        let stars = 1;
        if (accuracy >= 70) stars = 2;
        if (accuracy >= 85) stars = 3;
        setStarsEarned(stars);
        setIsVictory(true);
        soundEngine.playLevelSuccess();
        confetti({ particleCount: 80, spread: 70 });

        await recordGameResult({
          mode: 'note-durations',
          levelId: level.id,
          score: nextScore,
          correctAnswers: Math.round(nextScore / 100),
          totalQuestions,
          accuracy,
          averageReactionMs: 650,
          starsEarned: stars,
          xpEarned: 80 + stars * 25,
        });
      } else {
        setCurrentIdx((i) => i + 1);
        setSelectedAnswer(null);
      }
    }, 1250);
  };

  if (!currentQ) return null;

  const beatDotsCount = Math.max(1, Math.ceil(currentQ.targetDuration.beats));
  const hideNameHint = currentQ.type === 'name' && selectedAnswer === null;
  const hideBeatsHint = currentQ.type === 'beats' && selectedAnswer === null;
  const activeDurCopy = getDurationCopy(currentQ.targetDuration, lang);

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
            <div className="h-3.5 game-surface-inset rounded-full p-0.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
              />
            </div>
          </div>

          <span
            className={`text-sm font-black font-mono tabular-nums game-surface-dark px-2.5 py-1 rounded-xl border border-amber-400/40 ${
              isLight ? 'text-amber-600' : 'text-amber-300'
            }`}
          >
            {score}
          </span>
        </div>

        {/* Crisp Illuminated Duration Note Showcase */}
        <div
          className={`rounded-[26px] border-[3px] border-amber-300/80 bg-gradient-to-b from-[#fffdf7] via-[#fef9eb] to-[#f7eed8] p-4 text-center relative ${
            isLight
              ? 'shadow-[0_6px_0_#cbd5e1,0_12px_24px_rgba(30,27,75,0.12)]'
              : 'shadow-[0_6px_0_#312e81,0_14px_28px_rgba(0,0,0,0.4)]'
          }`}
        >
          <div className="flex justify-center my-1 animate-pop-in" key={currentIdx}>
            <DurationNoteSvg type={currentQ.targetDuration.type} className="w-20 h-24" color="#1e1b4b" />
          </div>

          <div className="text-base font-black text-[#1e1b4b] font-heading">
            {hideNameHint ? (isEn ? 'Which note is this?' : 'Bu nota hangisi?') : activeDurCopy.name}
          </div>

          {/* Rhythmic Beat Indicator Dots */}
          <div className="flex items-center justify-center gap-2 my-2">
            {Array.from({ length: beatDotsCount }).map((_, idx) => (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                  activeBeatPulse === idx
                    ? 'bg-amber-500 border-amber-700 scale-125 shadow-[0_0_10px_rgba(245,158,11,0.8)]'
                    : 'bg-amber-200/70 border-amber-400'
                }`}
              />
            ))}
            {!hideBeatsHint && (
              <span className="text-[11px] font-bold text-amber-900 ml-1 flex items-center gap-1">
                <Clock size={12} /> {currentQ.targetDuration.beats}{' '}
                {isEn ? (currentQ.targetDuration.beats === 1 ? 'Beat' : 'Beats') : 'Vuruş'}
              </span>
            )}
          </div>

          <button
            onClick={playDurationAudio}
            disabled={isPlayingAudio}
            className={`mx-auto mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold game-btn ${
              isPlayingAudio ? 'game-btn-gold' : 'game-btn-sky'
            }`}
          >
            <Volume2 size={15} />
            <span>
              {isPlayingAudio
                ? isEn
                  ? 'Playing...'
                  : 'Dinleniyor...'
                : isEn
                ? 'Listen to Duration'
                : 'Süreyi Dinle'}
            </span>
          </button>
        </div>
      </div>

      {/* Prompt & Tactile Options */}
      <div className="my-auto py-2">
        <h3 className="text-center text-sm font-extrabold game-text-primary mb-3 px-2 leading-snug">
          {currentQ.prompt}
        </h3>

        <div className="grid grid-cols-1 gap-2.5 max-w-[350px] mx-auto">
          {currentQ.options.map((opt) => {
            const isSelected = selectedAnswer === opt;
            const isCorrect = opt === currentQ.correctAnswer;

            let btnTheme = 'game-btn-indigo hover:brightness-105';
            if (selectedAnswer !== null) {
              if (isCorrect) {
                btnTheme = 'game-btn-emerald scale-[1.02]';
              } else if (isSelected && !isCorrect) {
                btnTheme = 'game-btn-rose animate-shake';
              } else {
                btnTheme = isLight
                  ? 'bg-slate-200 text-slate-400 border-2 border-slate-300 opacity-50'
                  : 'bg-[#1a163d] text-indigo-400/40 border-2 border-[#2a245c] opacity-45';
              }
            }

            return (
              <button
                key={opt}
                onClick={() => handleSelectOption(opt)}
                disabled={selectedAnswer !== null}
                className={`py-3 px-4 rounded-2xl game-btn text-sm font-extrabold transition-all flex items-center justify-between ${btnTheme}`}
              >
                <span>{opt}</span>
                {selectedAnswer !== null && isCorrect && (
                  <span className="text-white text-xs font-black">
                    {isEn ? '✓ Correct' : '✓ Doğru'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {selectedAnswer !== null && (
          <p
            className={`text-center text-xs mt-3 font-bold p-2.5 rounded-2xl border animate-pop-in ${
              isLight
                ? 'text-amber-900 bg-amber-50 border-amber-300'
                : 'text-amber-200 bg-[#231e54] border-amber-400/35'
            }`}
          >
            💡 {currentQ.explanation}
          </p>
        )}
      </div>

      {/* Cute Interactive Cat Guide */}
      {(() => {
        const isAnswered = selectedAnswer !== null;
        const wasRight = isAnswered && selectedAnswer === currentQ.correctAnswer;
        let catMood: CatMood = 'idle';
        let catMessage = isEn
          ? 'Tap "Listen to Duration" and count the metronome clicks to find the beat value easily!'
          : 'Süreyi Dinle butonuna basıp metronom tıklarını sayarak nota değerini kolayca bulabilirsin!';

        if (isAnswered) {
          catMood = wasRight ? 'happy' : 'encouraging';
          catMessage = wasRight
            ? isEn
              ? 'Awesome! You are mastering note values like a pro!'
              : 'Süper! Nota sürelerini ustaca hesaplıyorsun!'
            : isEn
            ? `Tip: ${currentQ.explanation}`
            : `İpucu: ${currentQ.explanation}`;
        } else if (currentIdx === totalQuestions - 1) {
          catMood = 'excited';
          catMessage = isEn
            ? 'Last question! Solve this one to become a Duration Master!'
            : 'Son soruya geldin! Bu soruyu da çözüp Süre Ustası ol!';
        } else if (currentQ.type === 'math') {
          catMessage = isEn
            ? 'Quick music math tip: every note value is exactly half of the one above it!'
            : 'Küçük bir müzik matematiği: Her nota bir üst değerinin tam yarısı kadardır!';
        } else if (currentQ.type === 'name') {
          catMessage = isEn
            ? 'Look closely: is the notehead hollow or filled, and does it have a stem or flags?'
            : 'İçi boş mu dolu mu, sapı ve çengeli var mı dikkatlice bak!';
        }

        return (
          <CatGuideCompanion
            compact
            mood={catMood}
            message={catMessage}
            extraTips={
              isEn
                ? [
                    'Whole = 4 beats, Half = 2 beats, Quarter = 1 beat!',
                    '1 flag means Eighth (1/2 beat), 2 flags mean Sixteenth (1/4 beat)!',
                    'Each time you press Listen, the beat dots light up in rhythm.',
                  ]
                : [
                    'Birlik = 4 vuruş, İkilik = 2 vuruş, Dörtlük = 1 vuruş sürer!',
                    '1 çengel Sekizlik (1/2 vuruş), 2 çengel Onaltılık (1/4 vuruş) notadır!',
                    'Süreyi Dinle butonuna her bastığında vuruş noktaları sırayla parlar.',
                  ]
            }
          />
        );
      })()}

      {/* Victory Modal */}
      {isVictory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="game-panel rounded-[32px] p-6 max-w-xs w-full text-center animate-pop-in border-amber-400/40">
            <div className="w-16 h-16 mx-auto mb-3 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 flex items-center justify-center border-2 border-amber-100 shadow-lg">
              <Trophy size={32} />
            </div>
            <h3 className="text-2xl font-black game-text-primary font-heading mb-1">
              {isEn ? 'Duration Master!' : 'Süre Ustası!'}
            </h3>
            <p className="text-xs game-text-muted mb-4">{levelCopy.title}</p>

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
                <span>{isEn ? 'Score' : 'Puan'}</span>
                <span className="font-black game-text-primary font-mono">{score}</span>
              </div>
              <div className="flex justify-between game-text-muted">
                <span>{isEn ? 'XP Earned' : 'Kazanılan XP'}</span>
                <span
                  className={`font-black font-mono ${isLight ? 'text-amber-600' : 'text-amber-300'}`}
                >
                  +{80 + starsEarned * 25} XP
                </span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => {
                  setIsVictory(false);
                  setQuestions(generateQuestions());
                  setCurrentIdx(0);
                  setScore(0);
                  setSelectedAnswer(null);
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
    </div>
  );
};
