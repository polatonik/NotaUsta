import React, { useState } from 'react';
import { AuthProvider, useAuth } from './services/authContext';
import { PreferencesProvider, usePreferences } from './services/preferencesContext';
import { GameLevel, MainTab } from './types';
import { TopBar } from './components/navigation/TopBar';
import { BottomTabBar } from './components/navigation/BottomTabBar';
import { LevelMapView } from './components/levels/LevelMapView';
import { NoteNameGame } from './components/games/NoteNameGame';
import { NoteDurationGame } from './components/games/NoteDurationGame';
import { RhythmTapGame } from './components/games/RhythmTapGame';
import { EarTrainingGame } from './components/games/EarTrainingGame';
import { FreePracticeMode } from './components/games/FreePracticeMode';
import { StatsDashboard } from './components/stats/StatsDashboard';
import { RewardBadgeView } from './components/rewards/RewardBadgeView';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { AuthModal } from './components/auth/AuthModal';
import { HowToPlayModal } from './components/guide/HowToPlayModal';
import { INITIAL_LEVELS, RHYTHM_PATTERNS } from './game/noteData';
import { Trophy, Award, Sparkles, X, Lock, Star } from 'lucide-react';

function MainApp() {
  const { user, activeToast, clearToast } = useAuth();
  const { lang } = usePreferences();
  const [activeTab, setActiveTab] = useState<MainTab>('learn');
  const [activeLevel, setActiveLevel] = useState<GameLevel | null>(null);
  const [selectedRhythmId, setSelectedRhythmId] = useState<string>('lvl-rhythm-1');
  const [isFreePlayOpen, setIsFreePlayOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [rewardsSubTab, setRewardsSubTab] = useState<'badges' | 'leaderboard'>('badges');

  const unlockedIds = user?.unlockedLevelIds || [
    'lvl-notes-1',
    'lvl-bass-1',
    'lvl-dur-1',
    'lvl-rhythm-1',
    'lvl-ear-1',
  ];

  const handleSelectLevel = (level: GameLevel) => {
    setActiveLevel(level);
  };

  const handleNextLevel = () => {
    if (!activeLevel) return;
    const currentIndex = INITIAL_LEVELS.findIndex((l) => l.id === activeLevel.id);
    if (currentIndex !== -1 && currentIndex + 1 < INITIAL_LEVELS.length) {
      const nextLvl = INITIAL_LEVELS[currentIndex + 1];
      if (unlockedIds.includes(nextLvl.id) || nextLvl.mode === activeLevel.mode) {
        setActiveLevel(nextLvl);
        return;
      }
    }
    setActiveLevel(null);
  };

  const renderContent = () => {
    if (activeLevel) {
      if (activeLevel.mode === 'note-durations') {
        return (
          <NoteDurationGame
            level={activeLevel}
            onBack={() => setActiveLevel(null)}
            onNextLevel={handleNextLevel}
          />
        );
      }
      if (activeLevel.mode === 'rhythm-tap') {
        return (
          <RhythmTapGame
            level={activeLevel}
            onBack={() => setActiveLevel(null)}
            onNextLevel={handleNextLevel}
          />
        );
      }
      if (activeLevel.mode === 'ear-training') {
        return (
          <EarTrainingGame
            level={activeLevel}
            onBack={() => setActiveLevel(null)}
            onNextLevel={handleNextLevel}
          />
        );
      }
      return (
        <NoteNameGame
          level={activeLevel}
          onBack={() => setActiveLevel(null)}
          onNextLevel={handleNextLevel}
        />
      );
    }

    if (isFreePlayOpen) {
      return <FreePracticeMode onBack={() => setIsFreePlayOpen(false)} />;
    }

    if (activeTab === 'learn') {
      return (
        <LevelMapView
          onSelectLevel={handleSelectLevel}
          onOpenFreePlay={() => setIsFreePlayOpen(true)}
        />
      );
    }

    if (activeTab === 'rhythm') {
      const rhythmLevels = INITIAL_LEVELS.filter((l) => l.mode === 'rhythm-tap');
      const currentRhythm =
        rhythmLevels.find((l) => l.id === selectedRhythmId && unlockedIds.includes(l.id)) ||
        rhythmLevels[0];
      const currentRhythmIdx = rhythmLevels.findIndex((l) => l.id === currentRhythm.id);

      return (
        <div className="flex flex-col h-full">
          {/* Quick Rhythm Stage Switcher Strip */}
          <div className="px-4 pt-3 pb-1 max-w-md mx-auto w-full">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {rhythmLevels.map((rLvl, idx) => {
                const isUnlocked = unlockedIds.includes(rLvl.id);
                const isSelected = rLvl.id === currentRhythm.id;
                const pat = RHYTHM_PATTERNS.find((p) => p.id === rLvl.rhythmPatternId);
                const earned = user?.levelStars?.[rLvl.id] || 0;

                return (
                  <button
                    key={rLvl.id}
                    disabled={!isUnlocked}
                    onClick={() => setSelectedRhythmId(rLvl.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 flex items-center gap-1.5 transition-all whitespace-nowrap ${
                      isSelected
                        ? 'game-btn game-btn-emerald'
                        : isUnlocked
                        ? 'game-surface-dark bg-[#211c4b] text-indigo-100 border-2 border-[#342d73] hover:border-emerald-400/50 tap-active'
                        : 'game-locked-node bg-[#171336] text-indigo-400/45 border border-[#2a235e] cursor-not-allowed'
                    }`}
                  >
                    {!isUnlocked ? <Lock size={11} /> : <span>🥁</span>}
                    <span>{lang === 'en' ? `Beat ${idx + 1}` : `Ritim ${idx + 1}`}</span>
                    {pat && <span className="opacity-75 font-mono text-[10px]">({pat.timeSignature})</span>}
                    {earned > 0 && (
                      <span className="flex items-center text-amber-400 text-[10px] font-mono">
                        <Star size={10} className="fill-amber-400 mr-0.5" />
                        {earned}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <RhythmTapGame
            level={currentRhythm}
            onBack={() => setActiveTab('learn')}
            onNextLevel={() => {
              const nextRhythm = rhythmLevels[currentRhythmIdx + 1];
              if (nextRhythm) {
                setSelectedRhythmId(nextRhythm.id);
              } else {
                setActiveTab('learn');
              }
            }}
          />
        </div>
      );
    }

    if (activeTab === 'stats') {
      return <StatsDashboard />;
    }

    if (activeTab === 'rewards') {
      return (
        <div className="flex flex-col">
          <div className="game-surface-dark flex items-center justify-center p-1.5 bg-[#1e1a47] border-2 border-[#352e75] rounded-2xl max-w-xs mx-auto w-full mt-4 mb-1 gap-1.5">
            <button
              onClick={() => setRewardsSubTab('badges')}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 ${
                rewardsSubTab === 'badges'
                  ? 'game-btn game-btn-gold'
                  : 'game-text-muted text-indigo-200/75 hover:opacity-100'
              }`}
            >
              <Award size={14} /> {lang === 'en' ? 'Badges' : 'Rozetler'}
            </button>
            <button
              onClick={() => setRewardsSubTab('leaderboard')}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 ${
                rewardsSubTab === 'leaderboard'
                  ? 'game-btn game-btn-violet'
                  : 'game-text-muted text-indigo-200/75 hover:opacity-100'
              }`}
            >
              <Trophy size={14} /> {lang === 'en' ? 'Leaderboard' : 'Liderlik'}
            </button>
          </div>

          {rewardsSubTab === 'badges' ? <RewardBadgeView /> : <LeaderboardView />}
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className={`game-outer-bg min-h-screen bg-[#0b091c] text-slate-100 flex flex-col items-center justify-center ${
        isMobileFrame ? 'p-3 sm:p-5' : 'p-0'
      }`}
    >
      {/* Mobile Game Viewport Shell */}
      <div
        className={`w-full transition-all duration-300 flex flex-col game-stage-bg relative ${
          isMobileFrame
            ? 'max-w-[420px] h-[860px] max-h-[93vh] rounded-[46px] border-[10px] border-[#292359] shadow-[0_30px_70px_-10px_rgba(0,0,0,0.95)] overflow-hidden'
            : 'max-w-xl h-screen min-h-screen shadow-[0_0_80px_rgba(49,46,129,0.22)] border-x border-indigo-500/15'
        }`}
      >
        {/* Dynamic Island cutout in Mobile Frame mode */}
        {isMobileFrame && (
          <div className="game-topbar w-full flex justify-center pt-2 pb-1 bg-[#171336] shrink-0 z-50">
            <div className="w-24 h-4 rounded-full bg-[#0b091c] border border-indigo-900/60 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-indigo-900/80 mr-2" />
              <div className="w-2 h-2 rounded-full bg-indigo-500/40" />
            </div>
          </div>
        )}

        {/* Top Game HUD */}
        <TopBar
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
          isMobileFrame={isMobileFrame}
          onToggleFrame={() => setIsMobileFrame((v) => !v)}
        />

        {/* Scrollable Game Arena Viewport */}
        <main className="flex-1 overflow-y-auto relative flex flex-col">
          {renderContent()}
        </main>

        {/* Tactile Bottom Game Dock */}
        {!activeLevel && !isFreePlayOpen && (
          <BottomTabBar
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
            }}
          />
        )}

        {/* Game Toast Notification */}
        {activeToast && (
          <div className="absolute top-16 left-4 right-4 z-50 animate-pop-in">
            <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950 text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-xl flex items-center justify-between border-2 border-amber-100">
              <span className="flex items-center gap-1.5">
                <Sparkles size={15} />
                {activeToast}
              </span>
              <button onClick={clearToast} className="p-1 hover:opacity-75">
                <X size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <HowToPlayModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </PreferencesProvider>
  );
}
