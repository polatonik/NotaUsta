import React, { useState, useEffect } from 'react';
import { LeaderboardEntry } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { Trophy, Medal, Flame, Star, Crown } from 'lucide-react';

export const LeaderboardView: React.FC = () => {
  const { user } = useAuth();
  const { lang } = usePreferences();
  const isEn = lang === 'en';
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'global' | 'weekly'>('global');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await api.getLeaderboard();
        setEntries(data);
      } catch (err) {
        console.warn('Leaderboard fetch fallback', err);
      }
    };
    fetchLeaderboard();
  }, [user?.xp]);

  const top3 = entries.slice(0, 3);

  return (
    <div className="flex flex-col gap-4 p-4 max-w-lg mx-auto w-full pb-10">
      {/* Header */}
      <div className="text-center pt-1">
        <h2 className="game-text-primary text-xl font-black text-white font-heading flex items-center justify-center gap-2">
          <Trophy size={22} className="text-amber-500" />{' '}
          {isEn ? 'Champions League' : 'Şampiyonlar Ligi'}
        </h2>
        <p className="game-text-muted text-xs text-indigo-200/80 mt-0.5">
          {isEn
            ? 'Top musicians ranked by XP and note mastery'
            : 'En yüksek XP ve nota ustalığına sahip müzisyenler'}
        </p>
      </div>

      {/* Period Filter */}
      <div className="game-surface-dark flex items-center justify-center p-1 bg-[#1e1a47] border-2 border-[#342d73] rounded-2xl max-w-xs mx-auto w-full gap-1">
        <button
          onClick={() => setActiveTab('global')}
          className={`flex-1 py-1.5 text-xs font-extrabold rounded-xl transition-all ${
            activeTab === 'global' ? 'game-btn game-btn-sky' : 'game-text-muted text-indigo-200/75'
          }`}
        >
          {isEn ? 'All Time' : 'Genel Sıralama'}
        </button>
        <button
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-1.5 text-xs font-extrabold rounded-xl transition-all ${
            activeTab === 'weekly' ? 'game-btn game-btn-sky' : 'game-text-muted text-indigo-200/75'
          }`}
        >
          {isEn ? 'This Week' : 'Bu Hafta'}
        </button>
      </div>

      {/* Royal Game Podium */}
      {top3.length >= 3 && (
        <div className="flex items-end justify-center gap-2.5 pt-5 pb-1">
          {/* 2nd Place */}
          <div className="flex flex-col items-center flex-1 max-w-[106px]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-slate-200 to-slate-400 border-2 border-white border-b-4 border-b-slate-600 flex items-center justify-center text-2xl shadow-lg">
              {top3[1].avatar}
            </div>
            <span className="game-text-primary text-xs font-extrabold text-white mt-1.5 truncate max-w-[96px]">
              {top3[1].name}
            </span>
            <span className="text-[11px] font-mono text-sky-500 font-bold">
              {top3[1].xp} XP
            </span>
            <div className="w-full h-16 bg-gradient-to-b from-slate-400/35 to-slate-600/35 rounded-t-2xl mt-2 border-2 border-b-0 border-slate-400/50 flex flex-col items-center justify-center">
              <Medal size={20} className="text-slate-400" />
              <span className="game-text-primary text-xs font-black text-slate-200 font-mono">2</span>
            </div>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center flex-1 max-w-[118px]">
            <Crown size={24} className="text-amber-400 fill-amber-400 animate-bounce mb-1" />
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-2 border-amber-100 border-b-4 border-b-amber-800 flex items-center justify-center text-3xl shadow-[0_8px_24px_rgba(245,158,11,0.4)]">
              {top3[0].avatar}
            </div>
            <span className="game-text-primary text-xs font-black text-white mt-1.5 truncate max-w-[106px]">
              {top3[0].name}
            </span>
            <span className="text-xs font-mono text-amber-500 font-black">
              {top3[0].xp} XP
            </span>
            <div className="w-full h-24 bg-gradient-to-b from-amber-400/40 to-amber-600/30 rounded-t-2xl mt-2 border-2 border-b-0 border-amber-400/65 flex flex-col items-center justify-center shadow-lg">
              <Trophy size={26} className="text-amber-500" />
              <span className="game-text-primary text-sm font-black text-amber-200 font-mono">1</span>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center flex-1 max-w-[106px]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-amber-600 to-orange-800 border-2 border-amber-400 border-b-4 border-b-amber-950 flex items-center justify-center text-2xl shadow-lg">
              {top3[2].avatar}
            </div>
            <span className="game-text-primary text-xs font-extrabold text-white mt-1.5 truncate max-w-[96px]">
              {top3[2].name}
            </span>
            <span className="text-[11px] font-mono text-amber-600 font-bold">
              {top3[2].xp} XP
            </span>
            <div className="w-full h-13 bg-gradient-to-b from-amber-600/30 to-amber-800/30 rounded-t-2xl mt-2 border-2 border-b-0 border-amber-600/45 flex flex-col items-center justify-center">
              <Medal size={18} className="text-amber-500" />
              <span className="game-text-primary text-xs font-black text-amber-400 font-mono">3</span>
            </div>
          </div>
        </div>
      )}

      {/* Ranked Player Rows */}
      <div className="space-y-2 mt-1">
        {entries.map((entry) => {
          const isMe = entry.isCurrentUser || entry.id === user?.id;
          const displayName = isEn ? entry.name.replace('(Sen)', '(You)') : entry.name;

          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                isMe
                  ? 'bg-gradient-to-r from-sky-500/25 to-indigo-500/25 border-2 border-sky-400 border-b-4 border-b-sky-700 shadow-lg'
                  : 'game-panel'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 text-center font-black text-xs font-mono tabular-nums ${
                    entry.rank === 1
                      ? 'text-amber-500'
                      : entry.rank === 2
                      ? 'text-slate-400'
                      : entry.rank === 3
                      ? 'text-amber-600'
                      : 'game-text-muted text-indigo-300/70'
                  }`}
                >
                  #{entry.rank}
                </span>

                <div className="game-surface-inset w-10 h-10 rounded-xl bg-[#161238] border border-indigo-400/25 flex items-center justify-center text-xl">
                  {entry.avatar}
                </div>

                <div>
                  <div className="game-text-primary text-xs font-extrabold text-white flex items-center gap-1.5">
                    <span>{displayName}</span>
                  </div>
                  <div className="game-text-muted text-[11px] text-indigo-200/80 flex items-center gap-2 mt-0.5 font-semibold">
                    <span>{isEn ? `Lv. ${entry.level}` : `Sv. ${entry.level}`}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star size={11} fill="currentColor" /> {entry.stars}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-0.5 text-orange-500">
                      <Flame size={11} fill="currentColor" /> {entry.streak}{isEn ? 'd' : 'g'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-black text-amber-500 font-mono tabular-nums">
                  {entry.xp} <span className="game-text-muted text-[10px] font-bold text-indigo-200">XP</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
