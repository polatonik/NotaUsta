import React from 'react';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { INITIAL_REWARDS } from '../../game/noteData';
import { getBadgeCopy } from '../../i18n/translations';
import { CheckCircle2, Lock, Trophy } from 'lucide-react';

export const RewardBadgeView: React.FC = () => {
  const { user } = useAuth();
  const { lang } = usePreferences();
  const isEn = lang === 'en';
  const unlockedIds = user?.unlockedBadgeIds || [];

  return (
    <div className="flex flex-col gap-4 p-4 max-w-lg mx-auto w-full pb-10">
      {/* Trophy Case Header */}
      <div className="rounded-[28px] bg-gradient-to-br from-amber-500/85 via-[#31267a] to-[#1b1647] border-2 border-amber-400/50 border-b-[5px] border-b-[#120e33] p-5 shadow-xl flex items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5 mb-1">
            <Trophy size={14} /> {isEn ? 'Achievements & Rewards' : 'Başarı & Ödül Koleksiyonu'}
          </span>
          <h2 className="text-xl font-black text-white font-heading">
            {isEn ? 'Musical Medals' : 'Müzikal Madalyalar'}
          </h2>
          <p className="text-xs text-indigo-100 mt-0.5">
            {isEn
              ? 'Complete quests to unlock legendary medals and bonus XP!'
              : 'Görevleri tamamla, efsanevi rozetleri ve bonus XP ödüllerini aç!'}
          </p>
        </div>
        <div className="text-center bg-[#151136] px-3.5 py-2.5 rounded-2xl border border-amber-400/35 shrink-0">
          <div className="text-2xl font-black text-amber-300 font-mono tabular-nums leading-none">
            {unlockedIds.length}/{INITIAL_REWARDS.length}
          </div>
          <span className="text-[10px] font-bold text-indigo-200/85 block mt-1">
            {isEn ? 'Badges' : 'Rozet'}
          </span>
        </div>
      </div>

      {/* Medal Cards */}
      <div className="grid grid-cols-1 gap-3">
        {INITIAL_REWARDS.map((badge) => {
          const isUnlocked = unlockedIds.includes(badge.id);
          const copy = getBadgeCopy(badge, lang);

          const tierStyle =
            badge.tier === 'platinum'
              ? 'from-purple-400 to-fuchsia-600 border-purple-200 text-white'
              : badge.tier === 'gold'
              ? 'from-amber-300 to-orange-500 border-amber-100 text-amber-950'
              : badge.tier === 'silver'
              ? 'from-slate-200 to-slate-400 border-white text-slate-900'
              : 'from-amber-600 to-orange-800 border-amber-400 text-white';

          const tierLabel =
            badge.tier === 'platinum'
              ? isEn
                ? 'Platinum'
                : 'Platin'
              : badge.tier === 'gold'
              ? isEn
                ? 'Gold'
                : 'Altın'
              : badge.tier === 'silver'
              ? isEn
                ? 'Silver'
                : 'Gümüş'
              : isEn
              ? 'Bronze'
              : 'Bronz';

          return (
            <div
              key={badge.id}
              className={`p-4 rounded-2xl transition-all flex items-center justify-between gap-3.5 ${
                isUnlocked
                  ? 'game-panel border-amber-400/45'
                  : 'game-surface-dark bg-[#171336]/75 border-2 border-[#2a235e] opacity-75'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center border-2 border-b-4 text-2xl shrink-0 shadow-md ${
                    isUnlocked
                      ? `bg-gradient-to-b ${tierStyle} border-b-black/35`
                      : 'game-locked-node bg-[#120e30] border-[#2d2666] border-b-[#0a081f] text-indigo-400/50'
                  }`}
                >
                  {isUnlocked ? (
                    badge.icon === 'music'
                      ? '🎵'
                      : badge.icon === 'flame'
                      ? '🔥'
                      : badge.icon === 'target'
                      ? '🎯'
                      : badge.icon === 'bass'
                      ? '🎻'
                      : badge.icon === 'headphones'
                      ? '🎧'
                      : badge.icon === 'award'
                      ? '🏅'
                      : badge.icon === 'zap'
                      ? '⚡'
                      : '👑'
                  ) : (
                    <Lock size={20} />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="game-text-primary text-sm font-black text-white font-heading">
                      {copy.title}
                    </h3>
                    <span className="text-[10px] font-extrabold text-amber-500">
                      · {tierLabel}
                    </span>
                  </div>
                  <p className="game-text-muted text-xs text-indigo-200/80 mt-0.5 leading-snug">
                    {copy.description}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                {isUnlocked ? (
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-extrabold text-emerald-500 flex items-center gap-1">
                      <CheckCircle2 size={14} /> {isEn ? 'Unlocked' : 'Açıldı'}
                    </span>
                    <span className="text-[11px] text-amber-500 font-mono font-bold">
                      +{badge.xpReward} XP
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-end">
                    <span className="game-text-muted text-xs font-bold text-indigo-400/70">
                      {isEn ? 'Locked' : 'Kilitli'}
                    </span>
                    <span className="text-[11px] text-amber-500/80 font-mono font-bold">
                      +{badge.xpReward} XP
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
