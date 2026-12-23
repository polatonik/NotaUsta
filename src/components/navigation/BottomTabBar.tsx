import React from 'react';
import { Map, Activity, BarChart2, Trophy } from 'lucide-react';
import { MainTab } from '../../types';
import { usePreferences } from '../../services/preferencesContext';

interface BottomTabBarProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabChange }) => {
  const { lang } = usePreferences();

  const tabs = [
    {
      id: 'learn' as MainTab,
      label: lang === 'en' ? 'Map' : 'Harita',
      icon: Map,
      activeBg: 'from-amber-400 to-orange-500 border-b-amber-700 text-amber-950',
      activeLabel: 'text-amber-500',
    },
    {
      id: 'rhythm' as MainTab,
      label: lang === 'en' ? 'Rhythm' : 'Ritim',
      icon: Activity,
      activeBg: 'from-emerald-400 to-teal-500 border-b-emerald-800 text-emerald-950',
      activeLabel: 'text-emerald-500',
    },
    {
      id: 'stats' as MainTab,
      label: lang === 'en' ? 'Stats' : 'Gelişim',
      icon: BarChart2,
      activeBg: 'from-sky-400 to-blue-600 border-b-blue-900 text-white',
      activeLabel: 'text-sky-500',
    },
    {
      id: 'rewards' as MainTab,
      label: lang === 'en' ? 'Rewards' : 'Ödüller',
      icon: Trophy,
      activeBg: 'from-violet-400 to-purple-600 border-b-purple-900 text-white',
      activeLabel: 'text-violet-500',
    },
  ];

  return (
    <nav className="game-bottombar shrink-0 z-40 bg-[#171336]/95 backdrop-blur-md border-t-2 border-[#31296e] px-2 pt-1.5 pb-2 shadow-[0_-8px_24px_rgba(0,0,0,0.4)]">
      <div className="grid grid-cols-4 items-center gap-1.5 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center min-h-[50px] tap-active select-none group"
            >
              <div
                className={`w-11 h-9 rounded-2xl flex items-center justify-center transition-all duration-150 ${
                  isActive
                    ? `bg-gradient-to-b ${tab.activeBg} border border-white/40 border-b-[4px] -translate-y-1 shadow-lg`
                    : 'game-hud-btn bg-[#231e4d] text-indigo-300/80 border border-indigo-400/15 group-hover:brightness-110'
                }`}
              >
                <Icon size={19} strokeWidth={isActive ? 2.6 : 2} />
              </div>
              <span
                className={`text-[11px] tracking-tight mt-0.5 leading-none transition-colors ${
                  isActive ? `${tab.activeLabel} font-extrabold` : 'game-text-muted text-indigo-300/65 font-semibold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
