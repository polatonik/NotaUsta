import React from 'react';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { TREBLE_NOTES, BASS_NOTES } from '../../game/noteData';
import { Target, Flame, Zap, BarChart2, Clock } from 'lucide-react';

export const StatsDashboard: React.FC = () => {
  const { user } = useAuth();
  const { lang } = usePreferences();
  const isEn = lang === 'en';
  const stats = user?.stats;

  if (!stats) return null;

  const allNotes = [...TREBLE_NOTES, ...BASS_NOTES];
  const xpInLevel = user.xp % 250;
  const notePairs = [
    { solfege: 'Do', letter: 'C' },
    { solfege: 'Re', letter: 'D' },
    { solfege: 'Mi', letter: 'E' },
    { solfege: 'Fa', letter: 'F' },
    { solfege: 'Sol', letter: 'G' },
    { solfege: 'La', letter: 'A' },
    { solfege: 'Si', letter: 'B' },
  ];

  return (
    <div className="flex flex-col gap-4 p-4 max-w-lg mx-auto w-full pb-10">
      {/* Player Game Profile Banner */}
      <div className="rounded-[28px] bg-gradient-to-br from-[#372fa3] via-[#261f6e] to-[#1a154d] border-2 border-indigo-400/40 border-b-[5px] border-b-[#0f0b33] p-5 shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-100 border-b-4 border-b-amber-700 flex items-center justify-center text-3xl shadow-lg">
              {user.avatar || '🎵'}
            </div>
            <div>
              <h2 className="text-lg font-black text-white font-heading leading-tight">{user.name}</h2>
              <div className="text-xs text-amber-300 font-extrabold mt-0.5">
                {isEn ? `Level ${user.level} · ${user.xp} Total XP` : `Seviye ${user.level} · ${user.xp} Toplam XP`}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-orange-500/20 border-2 border-orange-400/40 text-orange-300 text-xs font-black shrink-0">
            <Flame size={15} className="fill-orange-400 text-orange-400" />
            <span>{isEn ? `${stats.currentStreak}d` : `${stats.currentStreak} Gün`}</span>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5 mt-2">
          <div className="flex justify-between text-[11px] font-bold text-indigo-200">
            <span>{isEn ? 'Next Level' : 'Sonraki Seviye'}</span>
            <span className="font-mono tabular-nums text-amber-300">{xpInLevel} / 250 XP</span>
          </div>
          <div className="w-full h-3 bg-[#120e33] rounded-full p-0.5 border border-indigo-400/25 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(8, Math.min(100, (xpInLevel / 250) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Game Stat Shields */}
      <div className="grid grid-cols-2 gap-3">
        <div className="game-panel rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between game-text-muted text-indigo-200 mb-2">
            <span className="text-xs font-bold">{isEn ? 'Accuracy' : 'Doğruluk'}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center">
              <Target size={16} className="text-emerald-500" />
            </div>
          </div>
          <div className="game-text-primary text-2xl font-black text-white font-mono tabular-nums">
            {isEn ? `${stats.accuracyRate}%` : `%${stats.accuracyRate}`}
          </div>
          <span className="game-text-muted text-[11px] text-indigo-200/75 mt-1 font-medium">
            {stats.totalCorrect} / {stats.totalAnswered} {isEn ? 'correct' : 'doğru'}
          </span>
        </div>

        <div className="game-panel rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between game-text-muted text-indigo-200 mb-2">
            <span className="text-xs font-bold">{isEn ? 'Reaction' : 'Reaksiyon'}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center">
              <Zap size={16} className="text-amber-500" />
            </div>
          </div>
          <div className="game-text-primary text-2xl font-black text-white font-mono tabular-nums">
            {stats.averageReactionMs || 650}{' '}
            <span className="game-text-muted text-xs font-bold text-indigo-300">ms</span>
          </div>
          <span className="game-text-muted text-[11px] text-indigo-200/75 mt-1 font-medium">
            {isEn ? 'Avg note speed' : 'Ortalama nota hızı'}
          </span>
        </div>

        <div className="game-panel rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between game-text-muted text-indigo-200 mb-2">
            <span className="text-xs font-bold">{isEn ? 'Rhythm Offset' : 'Ritim Sapması'}</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/35 flex items-center justify-center">
              <Clock size={16} className="text-cyan-500" />
            </div>
          </div>
          <div className="game-text-primary text-2xl font-black text-white font-mono tabular-nums">
            ±{stats.rhythmTimingAccuracyMs || 22}{' '}
            <span className="game-text-muted text-xs font-bold text-indigo-300">ms</span>
          </div>
          <span className="game-text-muted text-[11px] text-indigo-200/75 mt-1 font-medium">
            {isEn ? 'Metronome precision' : 'Metronom hassasiyeti'}
          </span>
        </div>

        <div className="game-panel rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between game-text-muted text-indigo-200 mb-2">
            <span className="text-xs font-bold">{isEn ? 'Sessions' : 'Egzersizler'}</span>
            <div className="w-8 h-8 rounded-xl bg-violet-500/20 border border-violet-400/35 flex items-center justify-center">
              <BarChart2 size={16} className="text-violet-500" />
            </div>
          </div>
          <div className="game-text-primary text-2xl font-black text-white font-mono tabular-nums">
            {stats.totalGames}{' '}
            <span className="game-text-muted text-xs font-bold text-indigo-300">
              {isEn ? 'Games' : 'Oyun'}
            </span>
          </div>
          <span className="game-text-muted text-[11px] text-indigo-200/75 mt-1 font-medium">
            {isEn ? 'Completed rounds' : 'Tamamlanan tur'}
          </span>
        </div>
      </div>

      {/* Note Mastery Bars */}
      <div className="game-panel rounded-[26px] p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="game-text-primary text-sm font-black text-white font-heading">
            {isEn ? 'Note Mastery' : 'Nota Hakimiyeti'}
          </h3>
          <span className="game-text-muted text-[11px] font-bold text-indigo-200/75">
            {isEn ? 'Treble & Bass Clef' : 'Sol & Fa Anahtarı'}
          </span>
        </div>

        <div className="space-y-2.5">
          {notePairs.map((pair) => {
            let total = 0;
            let correct = 0;
            Object.entries(stats.noteAccuracyMap || {}).forEach(([noteId, record]) => {
              const def = allNotes.find((n) => n.id === noteId);
              if (def && def.name === pair.solfege) {
                total += record.total;
                correct += record.correct;
              }
            });

            const percent = total > 0 ? Math.round((correct / total) * 100) : 85;
            const barColor =
              percent >= 80
                ? 'from-emerald-400 to-teal-400'
                : percent >= 65
                ? 'from-amber-400 to-orange-400'
                : 'from-rose-400 to-pink-500';
            const displayLabel = user.notationPreference === 'letter' ? pair.letter : pair.solfege;

            return (
              <div key={pair.solfege} className="flex items-center gap-3 text-xs">
                <span className="game-surface-inset game-text-primary w-9 font-black text-white bg-[#161238] text-center py-0.5 rounded-lg border border-indigo-400/20">
                  {displayLabel}
                </span>
                <div className="game-surface-inset flex-1 h-3 bg-[#120e33] rounded-full p-0.5 overflow-hidden border border-indigo-400/15">
                  <div
                    className={`h-full bg-gradient-to-r ${barColor} rounded-full transition-all duration-300`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="game-text-primary w-11 text-right font-mono font-extrabold text-xs text-indigo-100 tabular-nums">
                  {isEn ? `${percent}%` : `%${percent}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="game-panel rounded-[26px] p-4">
        <h3 className="game-text-primary text-sm font-black text-white font-heading mb-3">
          {isEn ? 'Recent Games' : 'Son Oyunlar'}
        </h3>

        {stats.recentSessions && stats.recentSessions.length > 0 ? (
          <div className="space-y-2">
            {stats.recentSessions.map((session) => (
              <div
                key={session.id}
                className="game-surface-inset flex items-center justify-between p-3 rounded-2xl bg-[#161238] border border-indigo-400/20 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-base">
                    {session.mode === 'rhythm-tap'
                      ? '🥁'
                      : session.mode === 'note-durations'
                      ? '⏱️'
                      : session.mode === 'ear-training'
                      ? '🎧'
                      : '🎵'}
                  </div>
                  <div>
                    <div className="game-text-primary font-extrabold text-white">
                      {session.mode === 'note-names'
                        ? isEn
                          ? 'Note Reading'
                          : 'Nota İsimleri'
                        : session.mode === 'note-durations'
                        ? isEn
                          ? 'Note Durations'
                          : 'Nota Süreleri'
                        : session.mode === 'ear-training'
                        ? isEn
                          ? 'Ear Training'
                          : 'Kulak Eğitimi'
                        : isEn
                        ? 'Rhythm Tap'
                        : 'Ritim Vuruşu'}
                    </div>
                    <div className="game-text-muted text-[11px] text-indigo-300/75 font-medium">
                      {isEn
                        ? session.date === 'Yeni'
                          ? 'Just now'
                          : session.date === 'Bugün'
                          ? 'Today'
                          : session.date === 'Dün'
                          ? 'Yesterday'
                          : session.date
                        : session.date}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-emerald-500 font-mono tabular-nums">
                    {isEn ? `${session.accuracy}%` : `%${session.accuracy}`}
                  </div>
                  <div className="text-[11px] text-amber-500 font-mono font-bold">
                    +{session.xpEarned} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="game-text-muted text-center py-6 text-xs text-indigo-300/70">
            {isEn
              ? 'No games played yet. Pick a stage from the map to begin!'
              : 'Henüz oyun kaydı yok. Haritadan bir bölüm seçip oyna!'}
          </div>
        )}
      </div>
    </div>
  );
};
