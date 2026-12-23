import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'notauzta_super_secure_jwt_secret_2026';

app.use(express.json());

// In-memory persistent database with initial demo user
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  xp: number;
  level: number;
  stars: number;
  streak: number;
  lastPlayedDate: string;
  unlockedLevelIds: string[];
  levelStars: Record<string, number>;
  unlockedBadgeIds: string[];
  soundVolume: number;
  isMuted: boolean;
  notationPreference: 'solfege' | 'letter';
  stats: {
    totalGames: number;
    totalCorrect: number;
    totalAnswered: number;
    accuracyRate: number;
    currentStreak: number;
    bestStreak: number;
    averageReactionMs: number;
    rhythmTimingAccuracyMs: number;
    noteAccuracyMap: Record<string, { correct: number; total: number }>;
    recentSessions: Array<{
      id: string;
      date: string;
      mode: string;
      score: number;
      accuracy: number;
      xpEarned: number;
    }>;
  };
}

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

const defaultStats = {
  totalGames: 4,
  totalCorrect: 36,
  totalAnswered: 40,
  accuracyRate: 90,
  currentStreak: 2,
  bestStreak: 3,
  averageReactionMs: 680,
  rhythmTimingAccuracyMs: 24,
  noteAccuracyMap: {
    'treble-c4': { correct: 8, total: 8 },
    'treble-d4': { correct: 7, total: 8 },
    'treble-e4': { correct: 6, total: 7 },
    'treble-f4': { correct: 5, total: 6 },
    'treble-g4': { correct: 6, total: 6 },
    'treble-a4': { correct: 4, total: 5 },
  },
  recentSessions: [
    { id: 's1', date: 'Dün', mode: 'note-names', score: 320, accuracy: 92, xpEarned: 80 },
    { id: 's2', date: 'Bugün', mode: 'rhythm-tap', score: 450, accuracy: 95, xpEarned: 110 },
  ],
};

const users: Record<string, StoredUser> = {};

// Initialize default demo learner
const demoPasswordHash = bcrypt.hashSync('nota123', 8);
users['demo@notauzta.com'] = {
  id: 'usr_demo',
  name: 'Müzik Kaşifi',
  email: 'demo@notauzta.com',
  passwordHash: demoPasswordHash,
  avatar: '🎵',
  xp: 340,
  level: 3,
  stars: 8,
  streak: 2,
  lastPlayedDate: new Date().toISOString().slice(0, 10),
  unlockedLevelIds: [
    ...DEFAULT_UNLOCKED_LEVELS,
    'lvl-notes-2',
    'lvl-notes-3',
    'lvl-bass-2',
    'lvl-dur-2',
    'lvl-rhythm-2',
    'lvl-rhythm-3',
    'lvl-ear-2',
  ],
  levelStars: {
    'lvl-notes-1': 3,
    'lvl-dur-1': 2,
    'lvl-rhythm-1': 3,
  },
  unlockedBadgeIds: ['badge-first-note', 'badge-accuracy-90'],
  soundVolume: 0.85,
  isMuted: false,
  notationPreference: 'solfege',
  stats: { ...defaultStats },
};

// Authentication Middleware
interface AuthRequest extends Request {
  user?: StoredUser;
}

const authenticateJwt = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Yetkilendirme belirteci (token) eksik veya geçersiz.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { email: string; id: string };
    const user = users[decoded.email];
    if (!user) {
      return res.status(401).json({ error: 'Kullanıcı bulunamadı.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Oturum süresi dolmuş veya geçersiz token.' });
  }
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

// ================= API ROUTES =================

// Register
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { name, email, password, avatar } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Ad, e-posta ve şifre zorunludur.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (users[normalizedEmail]) {
    return res.status(409).json({ error: 'Bu e-posta adresiyle kayıtlı bir hesap zaten var.' });
  }

  const passwordHash = bcrypt.hashSync(password, 8);
  const newUser: StoredUser = {
    id: 'usr_' + Date.now().toString(36),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    avatar: avatar || '🎵',
    xp: 50,
    level: 1,
    stars: 0,
    streak: 1,
    lastPlayedDate: new Date().toISOString().slice(0, 10),
    unlockedLevelIds: [...DEFAULT_UNLOCKED_LEVELS],
    levelStars: {},
    unlockedBadgeIds: [],
    soundVolume: 0.8,
    isMuted: false,
    notationPreference: 'solfege',
    stats: {
      totalGames: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      accuracyRate: 100,
      currentStreak: 1,
      bestStreak: 1,
      averageReactionMs: 0,
      rhythmTimingAccuracyMs: 0,
      noteAccuracyMap: {},
      recentSessions: [],
    },
  };

  users[normalizedEmail] = newUser;

  const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '14d' });

  const { passwordHash: _, ...safeUser } = newUser;
  return res.status(201).json({ token, user: safeUser });
});

// Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'E-posta ve şifre gereklidir.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = users[normalizedEmail];
  if (!user) {
    return res.status(401).json({ error: 'Hatalı e-posta veya şifre girdiniz.' });
  }

  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Hatalı e-posta veya şifre girdiniz.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '14d' });
  const { passwordHash: _, ...safeUser } = user;
  return res.json({ token, user: safeUser });
});

// Quick Guest Session
app.post('/api/auth/guest', (req: Request, res: Response) => {
  const guestId = 'guest_' + Math.random().toString(36).substring(2, 8);
  const guestEmail = `${guestId}@notauzta.local`;
  const guestUser: StoredUser = {
    id: guestId,
    name: 'Misafir Müzisyen',
    email: guestEmail,
    passwordHash: '',
    avatar: '🎹',
    xp: 0,
    level: 1,
    stars: 0,
    streak: 1,
    lastPlayedDate: new Date().toISOString().slice(0, 10),
    unlockedLevelIds: [...DEFAULT_UNLOCKED_LEVELS],
    levelStars: {},
    unlockedBadgeIds: [],
    soundVolume: 0.8,
    isMuted: false,
    notationPreference: 'solfege',
    stats: {
      totalGames: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      accuracyRate: 100,
      currentStreak: 1,
      bestStreak: 1,
      averageReactionMs: 0,
      rhythmTimingAccuracyMs: 0,
      noteAccuracyMap: {},
      recentSessions: [],
    },
  };

  users[guestEmail] = guestUser;
  const token = jwt.sign({ id: guestUser.id, email: guestUser.email }, JWT_SECRET, { expiresIn: '3d' });
  const { passwordHash: _, ...safeUser } = guestUser;
  return res.json({ token, user: safeUser });
});

// Get Current User Profile (JWT verified)
app.get('/api/auth/me', authenticateJwt, (req: AuthRequest, res: Response) => {
  const { passwordHash: _, ...safeUser } = req.user!;
  return res.json({ user: safeUser });
});

// Update Profile
app.put('/api/auth/profile', authenticateJwt, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { name, avatar, notationPreference, soundVolume, isMuted } = req.body;

  if (name !== undefined) user.name = String(name).trim();
  if (avatar !== undefined) user.avatar = String(avatar);
  if (notationPreference !== undefined) user.notationPreference = notationPreference;
  if (soundVolume !== undefined) user.soundVolume = Number(soundVolume);
  if (isMuted !== undefined) user.isMuted = Boolean(isMuted);

  const { passwordHash: _, ...safeUser } = user;
  return res.json({ user: safeUser });
});

// Record Game Result & Update Progression
app.post('/api/stats/game-complete', authenticateJwt, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const {
    levelId,
    mode,
    score,
    correctAnswers,
    totalQuestions,
    accuracy,
    averageReactionMs,
    starsEarned,
    xpEarned,
    notesAnswered,
    rhythmDeviationAverageMs,
  } = req.body;

  // Update Stats
  user.stats.totalGames += 1;
  user.stats.totalCorrect += correctAnswers || 0;
  user.stats.totalAnswered += totalQuestions || 0;
  user.stats.accuracyRate = Math.round((user.stats.totalCorrect / Math.max(1, user.stats.totalAnswered)) * 100);

  if (averageReactionMs > 0) {
    user.stats.averageReactionMs = user.stats.averageReactionMs === 0
      ? Math.round(averageReactionMs)
      : Math.round((user.stats.averageReactionMs * 0.7) + (averageReactionMs * 0.3));
  }

  if (rhythmDeviationAverageMs !== undefined) {
    user.stats.rhythmTimingAccuracyMs = user.stats.rhythmTimingAccuracyMs === 0
      ? Math.round(rhythmDeviationAverageMs)
      : Math.round((user.stats.rhythmTimingAccuracyMs * 0.6) + (rhythmDeviationAverageMs * 0.4));
  }

  // Update per-note accuracy
  if (Array.isArray(notesAnswered)) {
    for (const item of notesAnswered) {
      if (!user.stats.noteAccuracyMap[item.noteId]) {
        user.stats.noteAccuracyMap[item.noteId] = { correct: 0, total: 0 };
      }
      user.stats.noteAccuracyMap[item.noteId].total += 1;
      if (item.isCorrect) {
        user.stats.noteAccuracyMap[item.noteId].correct += 1;
      }
    }
  }

  // Session history
  user.stats.recentSessions.unshift({
    id: 'sess_' + Date.now().toString(36),
    date: 'Yeni',
    mode: mode || 'note-names',
    score: score || 0,
    accuracy: accuracy || 100,
    xpEarned: xpEarned || 50,
  });
  if (user.stats.recentSessions.length > 10) {
    user.stats.recentSessions.pop();
  }

  // Update XP, Per-Level Stars & Level
  const gainedXp = Math.max(0, Number(xpEarned) || 50);
  const earnedStars = Math.max(0, Math.min(3, Number(starsEarned) || 0));
  user.xp += gainedXp;

  if (!user.levelStars) {
    user.levelStars = {};
  }
  if (typeof levelId === 'string' && levelId.length > 0 && earnedStars > 0) {
    const prevStars = user.levelStars[levelId] || 0;
    if (earnedStars > prevStars) {
      user.stars += earnedStars - prevStars;
      user.levelStars[levelId] = earnedStars;
    }
  } else if (earnedStars > 0) {
    user.stars += earnedStars;
  }

  user.level = calculateLevel(user.xp);

  // Daily Streak Check
  const todayStr = new Date().toISOString().slice(0, 10);
  if (user.lastPlayedDate !== todayStr) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (user.lastPlayedDate === yesterday) {
      user.streak += 1;
      user.stats.currentStreak = user.streak;
      if (user.streak > user.stats.bestStreak) {
        user.stats.bestStreak = user.streak;
      }
    } else {
      user.streak = 1;
      user.stats.currentStreak = 1;
    }
    user.lastPlayedDate = todayStr;
  }

  // Unlock next sequential level in the same world upon victory (starsEarned >= 1) + XP unlocks
  const newUnlocked: string[] = [];
  if (typeof levelId === 'string' && earnedStars >= 1) {
    const nextInWorld = NEXT_LEVEL_MAP[levelId];
    if (nextInWorld && !user.unlockedLevelIds.includes(nextInWorld)) {
      user.unlockedLevelIds.push(nextInWorld);
      newUnlocked.push(nextInWorld);
    }
  }

  for (const [lvlId, reqXp] of Object.entries(LEVEL_XP_REQUIREMENTS)) {
    if (user.xp >= reqXp && !user.unlockedLevelIds.includes(lvlId)) {
      user.unlockedLevelIds.push(lvlId);
      newUnlocked.push(lvlId);
    }
  }

  // Check All 8 Badges Unlocked
  const newBadges: string[] = [];
  const grantBadge = (badgeId: string) => {
    if (!user.unlockedBadgeIds.includes(badgeId)) {
      user.unlockedBadgeIds.push(badgeId);
      newBadges.push(badgeId);
    }
  };

  if (user.stats.totalGames >= 1) {
    grantBadge('badge-first-note');
  }
  if (user.streak >= 3) {
    grantBadge('badge-streak-3');
  }
  if (accuracy >= 90) {
    grantBadge('badge-accuracy-90');
  }
  if (typeof levelId === 'string' && levelId.startsWith('lvl-bass-') && earnedStars >= 1) {
    grantBadge('badge-bass-explorer');
  }
  const masteredNotesCount = Object.values(user.stats.noteAccuracyMap || {}).filter(
    (rec) => rec.correct >= 3
  ).length;
  if (masteredNotesCount >= 7) {
    grantBadge('badge-notes-master');
  }
  if (mode === 'ear-training' && accuracy >= 80 && earnedStars >= 1) {
    grantBadge('badge-ear-pro');
  }
  if (mode === 'rhythm-tap' && accuracy >= 85 && earnedStars >= 1) {
    grantBadge('badge-rhythm-guru');
  }
  if (user.level >= 5) {
    grantBadge('badge-level-master');
  }

  const { passwordHash: _, ...safeUser } = user;
  return res.json({
    user: safeUser,
    newUnlockedLevels: newUnlocked,
    newBadgesUnlocked: newBadges,
  });
});

// Leaderboard API
app.get('/api/leaderboard', authenticateJwt, (req: AuthRequest, res: Response) => {
  const currentUser = req.user!;

  const seedList = [
    { id: 'u1', name: 'Selin Aktaş', avatar: '🎻', xp: 4850, level: 8, stars: 32, streak: 14, badgeCount: 6 },
    { id: 'u2', name: 'Can Demir', avatar: '🎹', xp: 4210, level: 7, stars: 28, streak: 9, badgeCount: 5 },
    { id: 'u3', name: 'Emre Yılmaz', avatar: '🎺', xp: 3680, level: 6, stars: 24, streak: 7, badgeCount: 4 },
    { id: 'u4', name: 'Zeynep Kaya', avatar: '🎼', xp: 2940, level: 5, stars: 19, streak: 5, badgeCount: 4 },
    { id: 'u5', name: 'Barış Özkan', avatar: '🥁', xp: 2150, level: 4, stars: 15, streak: 3, badgeCount: 3 },
    { id: 'u6', name: 'Deniz Çelik', avatar: '🎸', xp: 1720, level: 3, stars: 11, streak: 2, badgeCount: 2 },
    { id: 'u7', name: 'Ayşe Arslan', avatar: '🎵', xp: 950, level: 2, stars: 6, streak: 1, badgeCount: 1 },
  ];

  // Merge current user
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

  const ranked = combined.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));

  return res.json({ leaderboard: ranked });
});

// Rewards Catalog & User Badges
app.get('/api/rewards', authenticateJwt, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  return res.json({
    unlockedBadgeIds: user.unlockedBadgeIds,
  });
});

// Dev server or Production static
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NotaUsta Express + Vite server running on port ${PORT}`);
  });
}

startServer();
