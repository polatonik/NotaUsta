import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { UserProfile, GameResultPayload } from '../types';
import { api, getStoredToken, setStoredToken } from './api';
import confetti from 'canvas-confetti';
import { soundEngine } from '../audio/soundEngine';
import { usePreferences } from './preferencesContext';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, avatar?: string) => Promise<void>;
  guestLogin: () => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  recordGameResult: (payload: GameResultPayload) => Promise<{ newUnlockedLevels: string[]; newBadgesUnlocked: string[] }>;
  activeToast: string | null;
  clearToast: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = usePreferences();
  const isEn = lang === 'en';
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeToast, setActiveToast] = useState<string | null>(null);
  const prevLangRef = useRef(lang);

  const clearToast = () => setActiveToast(null);

  const triggerToast = (msg: string) => {
    setActiveToast(msg);
    setTimeout(() => {
      setActiveToast((current) => (current === msg ? null : current));
    }, 4500);
  };

  useEffect(() => {
    const applyLangNotation = (profile: UserProfile): UserProfile => {
      if (lang === 'en' && profile.notationPreference !== 'letter') {
        api.updateProfile({ notationPreference: 'letter' }).catch(() => {});
        return { ...profile, notationPreference: 'letter' };
      }
      return profile;
    };

    const initAuth = async () => {
      const stored = getStoredToken();
      if (stored) {
        try {
          const profile = await api.getMe();
          setUser(applyLangNotation(profile));
          soundEngine.setMuted(profile.isMuted);
          soundEngine.setVolume(profile.soundVolume);
        } catch (e) {
          console.warn('Stored JWT invalid, switching to quick guest:', e);
          setStoredToken(null);
          setToken(null);
          // auto log in as guest
          await autoGuest();
        }
      } else {
        await autoGuest();
      }
      setIsLoading(false);
    };

    const autoGuest = async () => {
      try {
        const res = await api.guestLogin();
        setUser(applyLangNotation(res.user));
        setToken(res.token);
      } catch {
        // Fallback demo local user
        const localUser: UserProfile = {
          id: 'local_demo',
          name: 'Müzik Kaşifi',
          email: 'demo@notauzta.local',
          avatar: '🎵',
          xp: 250,
          level: 2,
          stars: 6,
          streak: 1,
          unlockedLevelIds: [
            'lvl-notes-1',
            'lvl-notes-2',
            'lvl-bass-1',
            'lvl-dur-1',
            'lvl-rhythm-1',
            'lvl-ear-1',
          ],
          levelStars: {
            'lvl-notes-1': 3,
            'lvl-rhythm-1': 3,
          },
          unlockedBadgeIds: ['badge-first-note'],
          soundVolume: 0.8,
          isMuted: false,
          notationPreference: lang === 'en' ? 'letter' : 'solfege',
          stats: {
            totalGames: 2,
            totalCorrect: 18,
            totalAnswered: 20,
            accuracyRate: 90,
            currentStreak: 1,
            bestStreak: 1,
            lastPlayedDate: new Date().toISOString().slice(0, 10),
            averageReactionMs: 720,
            rhythmTimingAccuracyMs: 25,
            noteAccuracyMap: {
              'treble-c4': { correct: 5, total: 5 },
              'treble-d4': { correct: 4, total: 5 },
              'treble-e4': { correct: 4, total: 5 },
            },
            recentSessions: [],
          },
        };
        setUser(localUser);
      }
    };

    initAuth();
  }, []);

  // Automatically switch note naming system when language toggles (EN -> A B C letter, TR -> Do Re Mi solfege)
  useEffect(() => {
    if (prevLangRef.current === lang) return;
    prevLangRef.current = lang;
    const nextNotation: 'letter' | 'solfege' = lang === 'en' ? 'letter' : 'solfege';

    setUser((prev) => {
      if (!prev || prev.notationPreference === nextNotation) return prev;
      return { ...prev, notationPreference: nextNotation };
    });

    if (getStoredToken()) {
      api.updateProfile({ notationPreference: nextNotation }).catch(() => {});
    }
  }, [lang]);

  const syncProfileForLang = (profile: UserProfile): UserProfile => {
    if (lang === 'en' && profile.notationPreference !== 'letter') {
      api.updateProfile({ notationPreference: 'letter' }).catch(() => {});
      return { ...profile, notationPreference: 'letter' };
    }
    return profile;
  };

  const login = async (email: string, pass: string) => {
    const res = await api.login(email, pass);
    setUser(syncProfileForLang(res.user));
    setToken(res.token);
    soundEngine.setMuted(res.user.isMuted);
    soundEngine.setVolume(res.user.soundVolume);
    triggerToast(isEn ? `Welcome back, ${res.user.name}!` : `Hoş geldin, ${res.user.name}!`);
  };

  const register = async (name: string, email: string, pass: string, avatar?: string) => {
    const res = await api.register(name, email, pass, avatar);
    setUser(syncProfileForLang(res.user));
    setToken(res.token);
    triggerToast(
      isEn
        ? 'Account created! Your musical journey begins.'
        : 'Hesabın oluşturuldu! Müzik yolculuğun başlıyor.'
    );
  };

  const guestLogin = async () => {
    const res = await api.guestLogin();
    setUser(syncProfileForLang(res.user));
    setToken(res.token);
    triggerToast(isEn ? 'Signed in as guest.' : 'Misafir olarak giriş yapıldı.');
  };

  const logout = () => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    triggerToast(isEn ? 'Signed out.' : 'Çıkış yapıldı.');
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    try {
      const updated = await api.updateProfile(updates);
      setUser(updated);
      if (updates.isMuted !== undefined) soundEngine.setMuted(updates.isMuted);
      if (updates.soundVolume !== undefined) soundEngine.setVolume(updates.soundVolume);
      triggerToast(isEn ? 'Profile preferences saved.' : 'Profil tercihleri güncellendi.');
    } catch {
      setUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const recordGameResult = async (payload: GameResultPayload) => {
    if (!user) {
      return { newUnlockedLevels: [], newBadgesUnlocked: [] };
    }

    try {
      const result = await api.submitGameResult(payload);
      setUser(result.user);

      if (result.newBadgesUnlocked && result.newBadgesUnlocked.length > 0) {
        soundEngine.playLevelSuccess();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
        triggerToast(isEn ? '🎉 New achievement badge unlocked!' : '🎉 Yeni bir başarı kilidi açıldı!');
      } else if (result.newUnlockedLevels && result.newUnlockedLevels.length > 0) {
        triggerToast(isEn ? '⭐ A new level has been unlocked!' : '⭐ Yeni bir seviyenin kilidi açıldı!');
      }

      return {
        newUnlockedLevels: result.newUnlockedLevels,
        newBadgesUnlocked: result.newBadgesUnlocked,
      };
    } catch (e) {
      // Local progression fallback
      console.warn('Game record API fallback:', e);
      setUser((prev) => {
        if (!prev) return null;
        const newXp = prev.xp + payload.xpEarned;
        const prevLevelStars = prev.levelStars || {};
        const prevEarned = prevLevelStars[payload.levelId] || 0;
        const bestStars = Math.max(prevEarned, payload.starsEarned);
        const starDiff = Math.max(0, bestStars - prevEarned);
        return {
          ...prev,
          xp: newXp,
          stars: prev.stars + starDiff,
          levelStars: {
            ...prevLevelStars,
            [payload.levelId]: bestStars,
          },
          stats: {
            ...prev.stats,
            totalGames: prev.stats.totalGames + 1,
            totalCorrect: prev.stats.totalCorrect + payload.correctAnswers,
            totalAnswered: prev.stats.totalAnswered + payload.totalQuestions,
            accuracyRate: Math.round(((prev.stats.totalCorrect + payload.correctAnswers) / Math.max(1, prev.stats.totalAnswered + payload.totalQuestions)) * 100),
          },
        };
      });
      return { newUnlockedLevels: [], newBadgesUnlocked: [] };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        guestLogin,
        logout,
        updateProfile,
        recordGameResult,
        activeToast,
        clearToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
