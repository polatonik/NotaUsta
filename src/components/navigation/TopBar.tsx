import React from 'react';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { TrebleClefSvg } from '../stave/ClefIcons';
import {
  Flame,
  Star,
  Volume2,
  VolumeX,
  Smartphone,
  Monitor,
  HelpCircle,
  Sun,
  Moon,
} from 'lucide-react';

interface TopBarProps {
  onOpenAuth: () => void;
  onOpenGuide: () => void;
  isMobileFrame: boolean;
  onToggleFrame: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenAuth,
  onOpenGuide,
  isMobileFrame,
  onToggleFrame,
}) => {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme, lang, toggleLang } = usePreferences();

  return (
    <header className="game-topbar sticky top-0 z-40 bg-[#171336]/95 backdrop-blur-md border-b-2 border-[#2d2666] px-3 py-2 flex items-center justify-between gap-1.5 select-none shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
      {/* Brand Emblem with Accurate Treble Clef */}
      <button
        onClick={onOpenAuth}
        className="flex items-center gap-2 shrink-0 tap-active text-left"
        title={lang === 'en' ? 'Profile & Level' : 'Profil & Seviye'}
      >
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-2 border-amber-100 border-b-4 border-b-amber-700 flex items-center justify-center shadow-[0_4px_12px_rgba(245,158,11,0.35)]">
          <TrebleClefSvg className="w-5 h-7 sm:w-6 sm:h-8" color="#1e1b4b" />
          <span className="absolute -bottom-1 -right-1.5 min-w-[19px] h-[17px] px-1 rounded-md bg-indigo-600 border border-indigo-300 text-[10px] font-black text-white flex items-center justify-center font-mono tabular-nums shadow">
            {user?.level || 1}
          </span>
        </div>
        <div className="hidden sm:block">
          <span className="game-text-primary text-[15px] font-black tracking-tight text-white block leading-none font-heading">
            NotaUsta
          </span>
          <span className="text-[10px] text-amber-500 font-bold leading-none mt-1 block">
            {lang === 'en' ? 'Lv.' : 'Sv.'} {user?.level || 1} · {user?.name?.split(' ')[0] || (lang === 'en' ? 'Player' : 'Oyuncu')}
          </span>
        </div>
      </button>

      {/* Mobile Game HUD Resource Counters & Quick Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {/* Streak Counter */}
        <div
          title={lang === 'en' ? 'Daily Streak' : 'Günlük Seri'}
          className="game-hud-chip flex items-center gap-1 px-2 py-1 rounded-xl bg-[#251f52] border border-orange-400/35 border-b-2 border-b-[#110d2e] text-orange-500 text-xs font-black shadow-inner"
        >
          <Flame size={13} className="text-orange-400 fill-orange-400" />
          <span className="font-mono tabular-nums">{user?.streak || 1}</span>
        </div>

        {/* Stars Counter */}
        <div
          title={lang === 'en' ? 'Stars' : 'Yıldızlar'}
          className="game-hud-chip flex items-center gap-1 px-2 py-1 rounded-xl bg-[#251f52] border border-amber-400/35 border-b-2 border-b-[#110d2e] text-amber-500 text-xs font-black shadow-inner"
        >
          <Star size={13} className="text-amber-400 fill-amber-400" />
          <span className="font-mono tabular-nums">{user?.stars || 0}</span>
        </div>

        {/* Language Toggle (TR / EN) */}
        <button
          onClick={toggleLang}
          title={lang === 'en' ? 'Switch to Turkish' : 'İngilizceye Geç (English)'}
          aria-label={lang === 'en' ? 'Switch language to Turkish' : 'Dili İngilizce yap'}
          className="game-hud-btn h-8 px-2 rounded-xl bg-[#29235c] hover:bg-[#352e73] border border-indigo-400/35 border-b-3 border-b-[#120f2e] flex items-center justify-center text-[11px] font-black font-mono text-sky-300 transition tap-active"
        >
          {lang.toUpperCase()}
        </button>

        {/* Light / Dark Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={
            theme === 'dark'
              ? lang === 'en'
                ? 'Switch to Light Mode'
                : 'Açık Moda Geç'
              : lang === 'en'
              ? 'Switch to Dark Mode'
              : 'Koyu Moda Geç'
          }
          aria-label="Tema Değiştir"
          className="game-hud-btn w-8 h-8 rounded-xl bg-[#29235c] hover:bg-[#352e73] border border-indigo-400/35 border-b-3 border-b-[#120f2e] flex items-center justify-center transition tap-active"
        >
          {theme === 'dark' ? (
            <Sun size={15} className="text-amber-300" />
          ) : (
            <Moon size={15} className="text-indigo-700" />
          )}
        </button>

        {/* Audio Mute Toggle */}
        <button
          onClick={() => updateProfile({ isMuted: !user?.isMuted })}
          title={
            user?.isMuted
              ? lang === 'en'
                ? 'Unmute Sound'
                : 'Sesi Aç'
              : lang === 'en'
              ? 'Mute Sound'
              : 'Sesi Kapat'
          }
          className="game-hud-btn w-8 h-8 rounded-xl bg-[#29235c] hover:bg-[#352e73] border border-indigo-400/30 border-b-3 border-b-[#120f2e] flex items-center justify-center transition tap-active"
        >
          {user?.isMuted ? (
            <VolumeX size={15} className="text-rose-500" />
          ) : (
            <Volume2 size={15} className="text-sky-400" />
          )}
        </button>

        {/* Phone Frame Switcher */}
        <button
          onClick={onToggleFrame}
          title={
            isMobileFrame
              ? lang === 'en'
                ? 'Full Width'
                : 'Tam Ekrana Geç'
              : lang === 'en'
              ? 'Mobile Frame'
              : 'Telefon Çerçevesi'
          }
          className="game-hud-btn hidden sm:flex w-8 h-8 rounded-xl bg-[#29235c] hover:bg-[#352e73] border border-indigo-400/30 border-b-3 border-b-[#120f2e] items-center justify-center text-indigo-200 transition tap-active"
        >
          {isMobileFrame ? <Monitor size={14} /> : <Smartphone size={14} />}
        </button>

        {/* How to Play Guide Button */}
        <button
          onClick={onOpenGuide}
          title={lang === 'en' ? 'Game Guide & How to Play' : 'Oyun Rehberi & Nasıl Oynanır?'}
          aria-label={lang === 'en' ? 'Game Guide' : 'Oyun Rehberi'}
          className="w-8 h-8 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 border-b-3 border-b-amber-800/70 flex items-center justify-center text-amber-500 transition tap-active"
        >
          <HelpCircle size={16} />
        </button>

        {/* Avatar Button */}
        <button
          onClick={onOpenAuth}
          title={lang === 'en' ? 'Account & Settings' : 'Hesap & Ayarlar'}
          className="w-8 h-8 rounded-xl bg-gradient-to-b from-indigo-500 to-violet-700 border border-indigo-300/60 border-b-3 border-b-indigo-950 flex items-center justify-center text-sm shadow transition tap-active"
        >
          <span>{user?.avatar || '🎵'}</span>
        </button>
      </div>
    </header>
  );
};
