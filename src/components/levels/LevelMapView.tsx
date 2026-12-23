import React, { useState } from 'react';
import { GameLevel } from '../../types';
import { INITIAL_LEVELS } from '../../game/noteData';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getLevelCopy } from '../../i18n/translations';
import { MusicMascotSvg, TrebleClefSvg } from '../stave/ClefIcons';
import { CatGuideCompanion } from '../companion/CatGuideCompanion';
import { Lock, Star, Play, Clock, Activity, Music, Piano, Sparkles, Headphones } from 'lucide-react';

interface LevelMapViewProps {
  onSelectLevel: (level: GameLevel) => void;
  onOpenFreePlay: () => void;
}

interface ChapterGroup {
  id: string;
  title: string;
  subtitle: string;
  accentGradient: string;
  nodeTheme: string;
  levels: GameLevel[];
}

export const LevelMapView: React.FC<LevelMapViewProps> = ({ onSelectLevel, onOpenFreePlay }) => {
  const { user } = useAuth();
  const { lang } = usePreferences();
  const isEn = lang === 'en';
  const [activeCategory, setActiveCategory] = useState<'all' | 'notes' | 'durations' | 'rhythm' | 'ear'>('all');

  const unlockedIds = user?.unlockedLevelIds || [
    'lvl-notes-1',
    'lvl-bass-1',
    'lvl-dur-1',
    'lvl-rhythm-1',
    'lvl-ear-1',
  ];
  const levelStarsMap = user?.levelStars || {};

  const playableLevels = INITIAL_LEVELS.filter((l) => unlockedIds.includes(l.id));
  const currentQuestLevel =
    playableLevels.find((l) => (levelStarsMap[l.id] || 0) === 0) ||
    playableLevels[playableLevels.length - 1] ||
    INITIAL_LEVELS[0];

  const currentQuestCopy = getLevelCopy(currentQuestLevel, lang);

  const filteredLevels = INITIAL_LEVELS.filter((lvl) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'notes') return lvl.mode === 'note-names';
    if (activeCategory === 'durations') return lvl.mode === 'note-durations';
    if (activeCategory === 'rhythm') return lvl.mode === 'rhythm-tap';
    if (activeCategory === 'ear') return lvl.mode === 'ear-training';
    return true;
  });

  // Group into 5 themed musical adventure worlds
  const chapters: ChapterGroup[] = [
    {
      id: 'ch-treble',
      title: isEn ? 'World 1 · Treble Clef Valley' : '1. Dünya · Sol Anahtarı Vadisi',
      subtitle: isEn ? 'Conquer treble notes and the 5 staff lines' : 'Tiz sesleri ve 5 çizgiyi fethet',
      accentGradient: 'from-sky-500 via-indigo-600 to-violet-700',
      nodeTheme: 'game-btn-sky',
      levels: filteredLevels.filter((l) => l.mode === 'note-names' && l.clef === 'treble'),
    },
    {
      id: 'ch-bass',
      title: isEn ? 'World 2 · Bass Clef Canyon' : '2. Dünya · Fa Anahtarı Kanyonu',
      subtitle: isEn ? 'From low bass lines to 4th-line F and Middle C' : "Alt baslardan 4. çizgi Fa ve Orta Do'ya kadar",
      accentGradient: 'from-violet-600 via-purple-700 to-fuchsia-800',
      nodeTheme: 'game-btn-violet',
      levels: filteredLevels.filter((l) => l.mode === 'note-names' && l.clef === 'bass'),
    },
    {
      id: 'ch-durations',
      title: isEn ? 'World 3 · Note Duration Clock' : '3. Dünya · Nota Süreleri Saati',
      subtitle: isEn ? 'Whole to sixteenth note values & measure math' : 'Birlikten onaltılığa değerler ve ölçü matematiği',
      accentGradient: 'from-amber-500 via-orange-600 to-rose-600',
      nodeTheme: 'game-btn-gold',
      levels: filteredLevels.filter((l) => l.mode === 'note-durations'),
    },
    {
      id: 'ch-rhythm',
      title: isEn ? 'World 4 · Rhythm Arena' : '4. Dünya · Ritim Arenası',
      subtitle: isEn ? '4/4, 2/4 March, 3/4 Waltz & 16th-note reflexes' : '4/4, 2/4 Marş, 3/4 Vals ve Onaltılık hız testi',
      accentGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
      nodeTheme: 'game-btn-emerald',
      levels: filteredLevels.filter((l) => l.mode === 'rhythm-tap'),
    },
    {
      id: 'ch-ear',
      title: isEn ? 'World 5 · Ear Training Studio' : '5. Dünya · Kulak Eğitimi Stüdyosu',
      subtitle: isEn ? 'Recognize pitches and musical intervals by ear' : 'Notaları ve müzikal aralıkları duyarak ayırt et',
      accentGradient: 'from-rose-500 via-pink-600 to-fuchsia-700',
      nodeTheme: 'game-btn-rose',
      levels: filteredLevels.filter((l) => l.mode === 'ear-training'),
    },
  ].filter((ch) => ch.levels.length > 0);

  const nodeOffsets = ['translate-x-0', '-translate-x-14', '-translate-x-6', 'translate-x-14', 'translate-x-6'];

  const xpIntoLevel = (user?.xp || 0) % 250;
  const xpPercent = Math.min(100, Math.round((xpIntoLevel / 250) * 100));

  return (
    <div className="flex flex-col gap-5 p-4 max-w-lg mx-auto w-full pb-10">
      {/* Interactive Mobile Game Hero Stage Card */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#372fa3] via-[#261f6e] to-[#1a154d] p-4 sm:p-5 border-2 border-indigo-400/40 border-b-[5px] border-b-[#0f0b33] shadow-[0_14px_32px_rgba(30,27,75,0.28)]">
        <div className="absolute -right-4 -bottom-6 opacity-10 pointer-events-none">
          <TrebleClefSvg className="w-32 h-52" color="#fde047" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-extrabold text-amber-300 tracking-wide flex items-center gap-1.5 mb-1">
              <Sparkles size={13} className="shrink-0" />
              <span>{isEn ? "Today's Music Quest" : 'Günün Müzik Görevi'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white leading-tight font-heading">
              {isEn ? 'Start Your Music Adventure!' : 'Müzik Macerasına Başla!'}
            </h1>
            <p className="text-xs text-indigo-200 mt-1 leading-snug">
              {isEn ? 'Next stage:' : 'Sıradaki bölüm:'}{' '}
              <strong className="text-white">{currentQuestCopy.shortTitle}</strong>
            </p>

            {/* Level XP Progress Bar */}
            <div className="mt-3 max-w-[230px]">
              <div className="flex items-center justify-between text-[10px] font-bold text-indigo-200 mb-1">
                <span>{isEn ? `Level ${user?.level || 1}` : `Seviye ${user?.level || 1}`}</span>
                <span className="font-mono tabular-nums text-amber-300">{xpIntoLevel} / 250 XP</span>
              </div>
              <div className="h-2.5 bg-[#120e33] rounded-full p-0.5 border border-indigo-400/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.max(10, xpPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Animated Mascot Character */}
          <div className="shrink-0 animate-float">
            <MusicMascotSvg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)]" />
          </div>
        </div>

        {/* Chunky 3D Action Buttons */}
        <div className="relative z-10 flex items-center gap-2.5 mt-4">
          <button
            onClick={() => onSelectLevel(currentQuestLevel)}
            className="flex-1 py-3 px-4 rounded-2xl game-btn game-btn-gold font-black text-sm flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Play size={16} fill="currentColor" /> {isEn ? 'PLAY NOW' : 'HEMEN OYNA'}
          </button>
          <button
            onClick={onOpenFreePlay}
            className="py-3 px-4 rounded-2xl bg-[#312c68] text-white border-2 border-[#4c4594] border-b-[5px] border-b-[#161336] font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap tap-active"
          >
            <Piano size={16} className="text-sky-300" /> {isEn ? 'Piano' : 'Piyano'}
          </button>
        </div>
      </div>

      {/* Cute Interactive Musical Cat Guide */}
      <CatGuideCompanion
        mood={(user?.stars || 0) >= 6 ? 'happy' : 'idle'}
        message={
          (user?.stats?.totalGames || 0) === 0
            ? isEn
              ? "Welcome! I'm Mino. Tap any stage to play your first note—and tap me to hear me meow!"
              : 'Hoş geldin! Ben Mino. Bir bölüme dokunup ilk notanı keşfet, bana dokunursan miyavlarım!'
            : isEn
            ? `Awesome progress! You've earned ${user?.stars || 0} stars so far. Next target: ${currentQuestCopy.shortTitle}!`
            : `Harika gidiyorsun! Şimdiden ${user?.stars || 0} yıldız topladın. Sıradaki hedefin: ${currentQuestCopy.shortTitle}!`
        }
        extraTips={
          isEn
            ? [
                'In Treble Clef, the 2nd line is always G!',
                'In Bass Clef, the 4th line between the two dots is always F!',
                'In Rhythm Arena, tap the drum or press Spacebar on your keyboard!',
                'In Ear Training, tap Reference C to compare the pitch!',
                'Finishing any stage unlocks the next level in that world automatically!',
              ]
            : [
                'Sol anahtarında 2. çizgi her zaman Sol notasıdır!',
                'Fa anahtarında iki nokta arasındaki 4. çizgi her zaman Fa notasıdır!',
                "Ritim Arenası'nda davula dokunabilir ya da klavyeden Boşluk tuşuna basabilirsin!",
                "Kulak Eğitimi'nde Referans Do butonuna basıp duyduğun sesle karşılaştır!",
                'Her bölümü bitirdiğinde aynı dünyadaki sonraki bölüm otomatik açılır!',
              ]
        }
      />

      {/* Tactile Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
        {[
          { id: 'all' as const, label: isEn ? 'All' : 'Tümü', icon: null },
          { id: 'notes' as const, label: isEn ? 'Notes' : 'Solfej', icon: Music },
          { id: 'durations' as const, label: isEn ? 'Durations' : 'Süreler', icon: Clock },
          { id: 'rhythm' as const, label: isEn ? 'Rhythm' : 'Ritim', icon: Activity },
          { id: 'ear' as const, label: isEn ? 'Ear' : 'Kulak', icon: Headphones },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-extrabold shrink-0 flex items-center gap-1.5 transition-all whitespace-nowrap ${
                active
                  ? 'game-btn game-btn-sky'
                  : 'game-hud-btn bg-[#211c4b] text-indigo-200/85 border-2 border-[#342d73] border-b-4 border-b-[#120e30] tap-active'
              }`}
            >
              {Icon && <Icon size={14} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Winding Mobile Game Adventure Worlds */}
      <div className="flex flex-col gap-7">
        {chapters.map((chapter) => (
          <section key={chapter.id} className="flex flex-col">
            {/* Chapter Banner */}
            <div
              className={`rounded-2xl bg-gradient-to-r ${chapter.accentGradient} p-3.5 border-2 border-white/25 border-b-4 border-b-black/40 shadow-lg mb-5 flex items-center justify-between`}
            >
              <div>
                <h2 className="text-sm sm:text-base font-black text-white font-heading tracking-tight">
                  {chapter.title}
                </h2>
                <p className="text-[11px] text-white/90 font-medium">{chapter.subtitle}</p>
              </div>
              <span className="text-xs font-black font-mono text-white bg-black/25 px-2.5 py-1 rounded-xl shrink-0">
                {chapter.levels.filter((l) => unlockedIds.includes(l.id)).length}/{chapter.levels.length}
              </span>
            </div>

            {/* Winding Adventure Trail of Stepping-Stone Level Nodes */}
            <div className="relative flex flex-col items-center gap-6 py-2">
              <div
                className="absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-gradient-to-b from-indigo-400/45 via-sky-400/35 to-indigo-400/25 pointer-events-none"
                aria-hidden="true"
              />

              {chapter.levels.map((lvl, idx) => {
                const isUnlocked = unlockedIds.includes(lvl.id);
                const isCurrent = lvl.id === currentQuestLevel.id;
                const earnedStars = levelStarsMap[lvl.id] ?? lvl.stars;
                const offsetClass = nodeOffsets[idx % nodeOffsets.length];
                const globalIndex = INITIAL_LEVELS.findIndex((item) => item.id === lvl.id) + 1;
                const lvlCopy = getLevelCopy(lvl, lang);

                return (
                  <div
                    key={lvl.id}
                    className={`relative z-10 flex flex-col items-center ${offsetClass} transition-transform`}
                  >
                    {/* Floating PLAY! speech bubble */}
                    {isCurrent && (
                      <div className="mb-2 px-3 py-1 rounded-xl bg-amber-400 text-amber-950 font-black text-[11px] tracking-wide shadow-lg animate-bounce border-2 border-amber-100">
                        {isEn ? 'PLAY!' : 'OYNA!'}
                      </div>
                    )}

                    {/* Circular 3D Stepping Stone Button */}
                    <div className="relative">
                      {isCurrent && (
                        <span
                          className="absolute -inset-2 rounded-full border-4 border-amber-300/80 animate-pulse-ring pointer-events-none"
                          aria-hidden="true"
                        />
                      )}

                      <button
                        onClick={() => isUnlocked && onSelectLevel(lvl)}
                        disabled={!isUnlocked}
                        className={`w-[78px] h-[78px] rounded-full flex flex-col items-center justify-center transition-all ${
                          isUnlocked
                            ? `game-btn ${chapter.nodeTheme} cursor-pointer`
                            : 'game-locked-node bg-[#221d47] text-indigo-400/50 border-2 border-[#362f6e] border-b-[5px] border-b-[#120e30] cursor-not-allowed'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <span className="text-2xl leading-none drop-shadow">
                              {lvl.mode === 'ear-training'
                                ? '🎧'
                                : lvl.mode === 'rhythm-tap'
                                ? '🥁'
                                : lvl.mode === 'note-durations'
                                ? '⏱️'
                                : lvl.clef === 'bass'
                                ? '🎻'
                                : '🎵'}
                            </span>
                            <span className="text-[11px] font-black font-mono mt-0.5 leading-none opacity-95">
                              {globalIndex}
                            </span>
                          </>
                        ) : (
                          <>
                            <Lock size={22} />
                            <span className="text-[9px] font-bold font-mono mt-1 opacity-85">
                              {lvl.requiredXp ? `${lvl.requiredXp} XP` : isEn ? 'Locked' : 'Kilitli'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Stars Row beneath node */}
                    <div className="game-surface-dark flex items-center gap-1 -mt-2 bg-[#161236] px-2.5 py-0.5 rounded-full border border-indigo-400/30 shadow">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={
                            s <= earnedStars
                              ? 'text-amber-400 fill-amber-400'
                              : isUnlocked
                              ? 'text-indigo-400/35 fill-indigo-400/20'
                              : 'text-slate-500/40 fill-slate-500/20'
                          }
                        />
                      ))}
                    </div>

                    {/* Crisp Level Caption Plate */}
                    <button
                      onClick={() => isUnlocked && onSelectLevel(lvl)}
                      disabled={!isUnlocked}
                      className={`mt-1.5 max-w-[215px] text-center px-3 py-1 rounded-xl transition ${
                        isUnlocked
                          ? 'game-caption-plate bg-[#1e1a45]/95 border border-indigo-400/25 hover:border-sky-400/60 cursor-pointer'
                          : 'game-caption-plate bg-[#161233]/70 border border-indigo-900/40 cursor-not-allowed opacity-70'
                      }`}
                    >
                      <div className="game-text-primary text-xs font-extrabold text-white leading-tight">
                        {lvlCopy.shortTitle}
                      </div>
                      <div className="game-text-muted text-[10px] text-indigo-200/75 mt-0.5 line-clamp-1">
                        {lvl.mode === 'ear-training'
                          ? isEn
                            ? 'Ear Training'
                            : 'Kulak Eğitimi'
                          : lvl.mode === 'rhythm-tap'
                          ? isEn
                            ? 'Rhythm'
                            : 'Ritim'
                          : lvl.mode === 'note-durations'
                          ? isEn
                            ? 'Durations'
                            : 'Nota Süreleri'
                          : lvl.clef === 'bass'
                          ? isEn
                            ? 'Bass Clef'
                            : 'Fa Anahtarı'
                          : isEn
                          ? 'Treble Clef'
                          : 'Sol Anahtarı'}{' '}
                        ·{' '}
                        {lvl.category === 'beginner'
                          ? isEn
                            ? 'Beginner'
                            : 'Başlangıç'
                          : lvl.category === 'intermediate'
                          ? isEn
                            ? 'Intermediate'
                            : 'Orta'
                          : isEn
                          ? 'Master'
                          : 'Usta'}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
