import { UserProfile, GameResultPayload, LeaderboardEntry } from '../types';

const TOKEN_KEY = 'notauzta_jwt_token';
const OFFLINE_PROFILE_KEY = 'notauzta_desktop_profile_v1';

export const isOfflineDesktopMode = (): boolean => {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
};

export const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token: string | null) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

const getHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// ================= OFFLINE / DESKTOP HTML LOCAL ENGINE =================

const DEFAULT_UNLOCKED_LEVELS = [
  'lvl-notes-1',
  'lvl-bass-1',
  'lvl-dur-1',
  'lvl-rhythm-1',
  'lvl-ear-1',
];

const NEXT_LEVEL_MAP: Record<string, string> = {
  'lvl-notes-1': 'lvl-notes-2',
  'lvl-notes-2': 'lvl-notes-3',
  'lvl-notes-3': 'lvl-notes-4',
  'lvl-bass-1': 'lvl-bass-2',
  'lvl-bass-2': 'lvl-bass-3',
  'lvl-bass-3': 'lvl-bass-4',
  'lvl-dur-1': 'lvl-dur-2',
  'lvl-dur-2': 'lvl-dur-3',
  'lvl-rhythm-1': 'lvl-rhythm-2',
  'lvl-rhythm-2': 'lvl-rhythm-3',
  'lvl-rhythm-3': 'lvl-rhythm-4',
  'lvl-rhythm-4': 'lvl-rhythm-5',
  'lvl-rhythm-5': 'lvl-rhythm-6',
  'lvl-ear-1': 'lvl-ear-2',
  'lvl-ear-2': 'lvl-ear-3',
};

const LEVEL_XP_REQUIREMENTS: Record<string, number> = {
  'lvl-notes-2': 100,
  'lvl-rhythm-2': 180,
  'lvl-notes-3': 220,
  'lvl-dur-2': 240,
  'lvl-bass-2': 250,
  'lvl-rhythm-3': 300,
  'lvl-ear-2': 320,
  'lvl-notes-4': 380,
  'lvl-bass-3': 420,
  'lvl-rhythm-4': 420,
  'lvl-dur-3': 480,
  'lvl-ear-3': 550,
  'lvl-rhythm-5': 560,
  'lvl-bass-4': 650,
  'lvl-rhythm-6': 720,
};

function calculateLevel(xp: number): number {
  if (xp < 100) return 1;
  if (xp < 250) return 2;
  if (xp < 500) return 3;
  if (xp < 850) return 4;
  if (xp < 1300) return 5;
  if (xp < 1900) return 6;
  if (xp < 2600) return 7;
  return Math.floor(xp / 400) + 1;
}

function createDefaultOfflineProfile(name = 'Müzik Kaşifi', email = 'masaustu@notauzta.local', avatar = '🎹'): UserProfile {
  const savedLang = (() => {
    try {
      return localStorage.getItem('notauzta_lang');
    } catch {
      return 'tr';
    }
  })();

  return {
    id: 'desktop_user',
    name,
    email,
    avatar,
    xp: 0,
    level: 1,
    stars: 0,
    streak: 1,
    unlockedLevelIds: [...DEFAULT_UNLOCKED_LEVELS],
    levelStars: {},
    unlockedBadgeIds: [],
    soundVolume: 0.85,
    isMuted: false,
    notationPreference: savedLang === 'en' ? 'letter' : 'solfege',
    stats: {
      totalGames: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      accuracyRate: 100,
      currentStreak: 1,
      bestStreak: 1,
      lastPlayedDate: new Date().toISOString().slice(0, 10),
      averageReactionMs: 0,
      rhythmTimingAccuracyMs: 0,
      noteAccuracyMap: {},
      recentSessions: [],
    },
  };
}

function loadOfflineProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(OFFLINE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProfile;
      if (parsed && parsed.id && parsed.stats) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  const fresh = createDefaultOfflineProfile();
  saveOfflineProfile(fresh);
  return fresh;
}

function saveOfflineProfile(profile: UserProfile) {
  try {
    localStorage.setItem(OFFLINE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

function submitOfflineGameResult(payload: GameResultPayload): {
  user: UserProfile;
  newUnlockedLevels: string[];
  newBadgesUnlocked: string[];
} {
  const user = loadOfflineProfile();

  user.stats.totalGames += 1;
  user.stats.totalCorrect += payload.correctAnswers || 0;
  user.stats.totalAnswered += payload.totalQuestions || 0;
  user.stats.accuracyRate = Math.round(
    (user.stats.totalCorrect / Math.max(1, user.stats.totalAnswered)) * 100
  );

  if (payload.averageReactionMs > 0) {
    user.stats.averageReactionMs =
      user.stats.averageReactionMs === 0
        ? Math.round(payload.averageReactionMs)
        : Math.round(user.stats.averageReactionMs * 0.7 + payload.averageReactionMs * 0.3);
  }

  if (payload.rhythmDeviationAverageMs !== undefined) {
    user.stats.rhythmTimingAccuracyMs =
      user.stats.rhythmTimingAccuracyMs === 0
        ? Math.round(payload.rhythmDeviationAverageMs)
        : Math.round(user.stats.rhythmTimingAccuracyMs * 0.6 + payload.rhythmDeviationAverageMs * 0.4);
  }

  if (Array.isArray(payload.notesAnswered)) {
    for (const item of payload.notesAnswered) {
      if (!user.stats.noteAccuracyMap[item.noteId]) {
        user.stats.noteAccuracyMap[item.noteId] = { correct: 0, total: 0 };
      }
      user.stats.noteAccuracyMap[item.noteId].total += 1;
      if (item.isCorrect) {
        user.stats.noteAccuracyMap[item.noteId].correct += 1;
      }
    }
  }

  user.stats.recentSessions.unshift({
    id: 'sess_' + Date.now().toString(36),
    date: new Date().toLocaleDateString(),
    mode: payload.mode || 'note-names',
    score: payload.score || 0,
    accuracy: payload.accuracy || 100,
    xpEarned: payload.xpEarned || 50,
  });
  if (user.stats.recentSessions.length > 10) {
    user.stats.recentSessions.pop();
  }

  const gainedXp = Math.max(0, Number(payload.xpEarned) || 50);
  const earnedStars = Math.max(0, Math.min(3, Number(payload.starsEarned) || 0));
  user.xp += gainedXp;

  if (!user.levelStars) user.levelStars = {};
  if (payload.levelId && earnedStars > 0) {
    const prevStars = user.levelStars[payload.levelId] || 0;
    if (earnedStars > prevStars) {
      user.stars += earnedStars - prevStars;
      user.levelStars[payload.levelId] = earnedStars;
    }
  } else if (earnedStars > 0) {
    user.stars += earnedStars;
  }

  user.level = calculateLevel(user.xp);

  const todayStr = new Date().toISOString().slice(0, 10);
  if (user.stats.lastPlayedDate !== todayStr) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (user.stats.lastPlayedDate === yesterday) {
      user.streak += 1;
      user.stats.currentStreak = user.streak;
      if (user.streak > user.stats.bestStreak) user.stats.bestStreak = user.streak;
    } else {
      user.streak = 1;
      user.stats.currentStreak = 1;
    }
    user.stats.lastPlayedDate = todayStr;
  }

  const newUnlockedLevels: string[] = [];
  if (payload.levelId && earnedStars >= 1) {
    const nextInWorld = NEXT_LEVEL_MAP[payload.levelId];
    if (nextInWorld && !user.unlockedLevelIds.includes(nextInWorld)) {
      user.unlockedLevelIds.push(nextInWorld);
      newUnlockedLevels.push(nextInWorld);
    }
  }

  for (const [lvlId, reqXp] of Object.entries(LEVEL_XP_REQUIREMENTS)) {
    if (user.xp >= reqXp && !user.unlockedLevelIds.includes(lvlId)) {
      user.unlockedLevelIds.push(lvlId);
      newUnlockedLevels.push(lvlId);
    }
  }

  const newBadgesUnlocked: string[] = [];
  const grantBadge = (badgeId: string) => {
    if (!user.unlockedBadgeIds.includes(badgeId)) {
      user.unlockedBadgeIds.push(badgeId);
      newBadgesUnlocked.push(badgeId);
    }
  };

  if (user.stats.totalGames >= 1) grantBadge('badge-first-note');
  if (user.streak >= 3) grantBadge('badge-streak-3');
  if (payload.accuracy >= 90) grantBadge('badge-accuracy-90');
  if (payload.levelId?.startsWith('lvl-bass-') && earnedStars >= 1) grantBadge('badge-bass-explorer');
  const masteredNotesCount = Object.values(user.stats.noteAccuracyMap || {}).filter(
    (rec) => rec.correct >= 3
  ).length;
  if (masteredNotesCount >= 7) grantBadge('badge-notes-master');
  if (payload.mode === 'ear-training' && payload.accuracy >= 80 && earnedStars >= 1) grantBadge('badge-ear-pro');
  if (payload.mode === 'rhythm-tap' && payload.accuracy >= 85 && earnedStars >= 1) grantBadge('badge-rhythm-guru');
  if (user.level >= 5) grantBadge('badge-level-master');

  saveOfflineProfile(user);
  return { user, newUnlockedLevels, newBadgesUnlocked };
}

function getOfflineLeaderboard(): LeaderboardEntry[] {
  const currentUser = loadOfflineProfile();
  const seedList = [
    { id: 'u1', name: 'Selin Aktaş', avatar: '🎻', xp: 4850, level: 8, stars: 32, streak: 14, badgeCount: 6 },
    { id: 'u2', name: 'Can Demir', avatar: '🎹', xp: 4210, level: 7, stars: 28, streak: 9, badgeCount: 5 },
    { id: 'u3', name: 'Emre Yılmaz', avatar: '🎺', xp: 3680, level: 6, stars: 24, streak: 7, badgeCount: 4 },
    { id: 'u4', name: 'Zeynep Kaya', avatar: '🎼', xp: 2940, level: 5, stars: 19, streak: 5, badgeCount: 4 },
    { id: 'u5', name: 'Barış Özkan', avatar: '🥁', xp: 2150, level: 4, stars: 15, streak: 3, badgeCount: 3 },
    { id: 'u6', name: 'Deniz Çelik', avatar: '🎸', xp: 1720, level: 3, stars: 11, streak: 2, badgeCount: 2 },
    { id: 'u7', name: 'Ayşe Arslan', avatar: '🎵', xp: 950, level: 2, stars: 6, streak: 1, badgeCount: 1 },
  ];

  const combined = [
    ...seedList,
    {
      id: currentUser.id,
      name: currentUser.name + ' (Sen)',
      avatar: currentUser.avatar,
      xp: currentUser.xp,
      level: currentUser.level,
      stars: currentUser.stars,
      streak: currentUser.streak,
      badgeCount: currentUser.unlockedBadgeIds.length,
      isCurrentUser: true,
    },
  ];

  combined.sort((a, b) => b.xp - a.xp);
  return combined.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export const api = {
  async register(name: string, email: string, password: string, avatar?: string): Promise<{ token: string; user: UserProfile }> {
    if (isOfflineDesktopMode()) {
      const profile = createDefaultOfflineProfile(name.trim() || 'Müzik Kaşifi', email.trim() || 'masaustu@notauzta.local', avatar || '🎵');
      saveOfflineProfile(profile);
      setStoredToken('desktop_offline_token');
      return { token: 'desktop_offline_token', user: profile };
    }
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, avatar }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Kayıt işlemi başarısız oldu.');
    setStoredToken(data.token);
    return data;
  },

  async login(email: string, password: string): Promise<{ token: string; user: UserProfile }> {
    if (isOfflineDesktopMode()) {
      const profile = loadOfflineProfile();
      setStoredToken('desktop_offline_token');
      return { token: 'desktop_offline_token', user: profile };
    }
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Giriş yapılamadı.');
    setStoredToken(data.token);
    return data;
  },

  async guestLogin(): Promise<{ token: string; user: UserProfile }> {
    if (isOfflineDesktopMode()) {
      const profile = loadOfflineProfile();
      setStoredToken('desktop_offline_token');
      return { token: 'desktop_offline_token', user: profile };
    }
    try {
      const res = await fetch('/api/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Misafir girişi başarısız.');
      setStoredToken(data.token);
      return data;
    } catch {
      const profile = loadOfflineProfile();
      setStoredToken('desktop_offline_token');
      return { token: 'desktop_offline_token', user: profile };
    }
  },

  async getMe(): Promise<UserProfile> {
    if (isOfflineDesktopMode()) {
      return loadOfflineProfile();
    }
    const res = await fetch('/api/auth/me', {
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Oturum doğrulanamadı.');
    return data.user;
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    if (isOfflineDesktopMode()) {
      const current = loadOfflineProfile();
      const updated = { ...current, ...updates };
      saveOfflineProfile(updated);
      return updated;
    }
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Profil güncellenemedi.');
      return data.user;
    } catch {
      const current = loadOfflineProfile();
      const updated = { ...current, ...updates };
      saveOfflineProfile(updated);
      return updated;
    }
  },

  async submitGameResult(payload: GameResultPayload): Promise<{ user: UserProfile; newUnlockedLevels: string[]; newBadgesUnlocked: string[] }> {
    if (isOfflineDesktopMode()) {
      return submitOfflineGameResult(payload);
    }
    try {
      const res = await fetch('/api/stats/game-complete', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Oyun sonucu kaydedilemedi.');
      return data;
    } catch {
      return submitOfflineGameResult(payload);
    }
  },

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    if (isOfflineDesktopMode()) {
      return getOfflineLeaderboard();
    }
    try {
      const res = await fetch('/api/leaderboard', {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Liderlik tablosu yüklenemedi.');
      return data.leaderboard;
    } catch {
      return getOfflineLeaderboard();
    }
  },
};
