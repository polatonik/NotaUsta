import {
  DurationDefinition,
  GameLevel,
  NoteDefinition,
  RewardBadge,
  RhythmPattern,
} from '../types';
import { Language } from '../services/preferencesContext';

const NOTE_DESC_EN: Record<string, string> = {
  'treble-c4': 'Middle C (1st Ledger Line below)',
  'treble-d4': 'Space just below the 1st Line',
  'treble-e4': '1st Line of the staff (bottom line)',
  'treble-f4': '1st Space (between lines 1 and 2)',
  'treble-g4': '2nd Line (Treble / G Clef reference line)',
  'treble-a4': '2nd Space (Concert A 440Hz)',
  'treble-b4': '3rd Line (middle line of the staff)',
  'treble-c5': '3rd Space (Treble C)',
  'treble-d5': '4th Line of the staff',
  'treble-e5': '4th Space (between lines 4 and 5)',
  'treble-f5': '5th Line (top line of the staff)',
  'treble-g5': 'Space just above the 5th Line',
  'treble-a5': '1st Ledger Line above',
  'bass-g2': 'Bass Clef: 1st Line (bottom line)',
  'bass-a2': 'Bass Clef: 1st Space',
  'bass-b2': 'Bass Clef: 2nd Line',
  'bass-c3': 'Bass Clef: 2nd Space',
  'bass-d3': 'Bass Clef: 3rd Line (middle line)',
  'bass-e3': 'Bass Clef: 3rd Space',
  'bass-f3': 'Bass Clef: 4th Line (Bass / F Clef reference line)',
  'bass-g3': 'Bass Clef: 4th Space',
  'bass-a3': 'Bass Clef: 5th Line (top line)',
  'bass-b3': 'Bass Clef: Space above the 5th Line',
  'bass-c4': 'Middle C (Bass Clef: 1st Ledger Line above)',
};

const LEVEL_COPY_EN: Record<string, { title: string; shortTitle: string; description: string }> = {
  'lvl-notes-1': {
    title: 'Level 1: First Steps (C - D - E)',
    shortTitle: 'First Steps (C - D - E)',
    description: 'Learn the foundation notes C4, D4, and E4 on the treble staff.',
  },
  'lvl-notes-2': {
    title: 'Level 2: Clef Anchor (F - G - A)',
    shortTitle: 'Clef Anchor (F - G - A)',
    description: 'Master the 2nd line G clef anchor and neighboring notes.',
  },
  'lvl-notes-3': {
    title: 'Level 3: Full Octave Mastery (C4 - C5)',
    shortTitle: 'Full Octave (C4 - C5)',
    description: 'Recognize all 8 core notes across lines and spaces quickly.',
  },
  'lvl-notes-4': {
    title: 'Level 4: High Treble & Ledger Lines',
    shortTitle: 'High Treble & Ledgers',
    description: 'Read upper register notes D5, E5, F5, G5, and A5.',
  },
  'lvl-bass-1': {
    title: 'Level 5: Low Bass Notes (G2 - C3)',
    shortTitle: 'Low Bass (G2 - C3)',
    description: 'Discover deep bass notes on the bottom lines and spaces.',
  },
  'lvl-bass-2': {
    title: 'Level 6: Bass F Anchor (C3 - F3)',
    shortTitle: 'Bass F Anchor (C3 - F3)',
    description: 'Master the 4th line F reference and core bass staff notes.',
  },
  'lvl-bass-3': {
    title: 'Level 7: Upper Bass & Middle C (F3 - C4)',
    shortTitle: 'Upper Bass & Middle C',
    description: 'Climb from the 4th line F up to the Middle C ledger line.',
  },
  'lvl-bass-4': {
    title: 'Level 8: Complete Bass Mastery (G2 - C4)',
    shortTitle: 'Full Bass Mastery',
    description: 'Sight-read all 11 bass clef positions without a single slip!',
  },
  'lvl-dur-1': {
    title: 'Level 9: Core Values (Whole, Half, Quarter)',
    shortTitle: 'Core Note Values',
    description: 'Match note symbols with their beat counts and audio lengths.',
  },
  'lvl-dur-2': {
    title: 'Level 10: Fast Values (Eighth & Sixteenth)',
    shortTitle: 'Fast Values (8th & 16th)',
    description: 'Conquer half-beats, quarter-beats, flags, and subdivisions.',
  },
  'lvl-dur-3': {
    title: 'Level 11: Full Duration & Measure Math',
    shortTitle: 'Duration & Measure Math',
    description: 'All 5 note values combined with musical measure equations.',
  },
  'lvl-rhythm-1': {
    title: 'Level 12: Steady Pulse (4/4 Quarters)',
    shortTitle: 'Steady Pulse (4/4)',
    description: 'Tap in tight sync with the metronome on 4/4 quarter beats.',
  },
  'lvl-rhythm-2': {
    title: 'Level 13: Half & Quarter Blend',
    shortTitle: 'Half & Quarter Blend',
    description: 'Combine sustained half notes with crisp quarter beats.',
  },
  'lvl-rhythm-3': {
    title: 'Level 14: March Groove (2/4 Time)',
    shortTitle: 'March Groove (2/4)',
    description: 'Energetic two-beat march mixing quarters and eighths.',
  },
  'lvl-rhythm-4': {
    title: 'Level 15: Eighth-Note Sync',
    shortTitle: 'Eighth-Note Sync',
    description: 'Sharpen millisecond timing with flowing eighth-note pairs.',
  },
  'lvl-rhythm-5': {
    title: 'Level 16: Classic Waltz (3/4 Time)',
    shortTitle: 'Classic Waltz (3/4)',
    description: 'Feel the graceful 1-2-3 waltz cycle with expressive timing.',
  },
  'lvl-rhythm-6': {
    title: 'Level 17: Fast Fingers (16th Burst)',
    shortTitle: 'Fast Fingers (16th)',
    description: 'High-tempo sixteenth-note challenge for pro timing reflexes!',
  },
  'lvl-ear-1': {
    title: 'Level 18: First Ear Steps (C - G)',
    shortTitle: 'First Ear Steps (C - G)',
    description: 'Identify played piano notes by ear without seeing the staff!',
  },
  'lvl-ear-2': {
    title: 'Level 19: Full Scale Ear Test (C4 - C5)',
    shortTitle: 'Full Scale Ear Test',
    description: 'Use Reference Middle C to recognize every note in the octave.',
  },
  'lvl-ear-3': {
    title: 'Level 20: Musical Intervals (2nd, 3rd, 5th, Octave)',
    shortTitle: 'Musical Intervals',
    description: 'Hear two consecutive notes and identify the musical interval!',
  },
};

const PATTERN_COPY_EN: Record<string, { title: string; instruction: string }> = {
  'rhythm-p1': {
    title: 'Step by Step: Quarter Beats',
    instruction: 'Tap on every beat (1-2-3-4) right in sync with the metronome!',
  },
  'rhythm-p2': {
    title: 'Half & Quarter Balance',
    instruction: 'First note lasts 2 beats, followed by two 1-beat notes (Ta-aa, Ta, Ta)!',
  },
  'rhythm-p3': {
    title: 'Eighth-Note Wave',
    instruction: 'Mix quarter and eighth notes smoothly (Ta, Ti-Ti, Ta, Ti-Ti)!',
  },
  'rhythm-p4': {
    title: 'Waltz Rhythm: 3/4 Time',
    instruction: 'Three-beat waltz cycle (STRONG - light - light | 1 - 2 - 3)!',
  },
  'rhythm-p5': {
    title: 'Fast Fingers: Sixteenth Run',
    instruction: 'Rapid sixteenth notes (Ti-ki-ti-ki). Stay focused and lock into the beat!',
  },
  'rhythm-p6': {
    title: 'March Rhythm: 2/4 Time',
    instruction: 'Energetic two-beat march pulse (ONE - two | Ta, Ti-Ti, Ta, Ta)!',
  },
};

const DURATION_COPY_EN: Record<
  string,
  { name: string; symbolDesc: string; description: string }
> = {
  whole: {
    name: 'Whole Note',
    symbolDesc: 'Hollow oval notehead with no stem',
    description: 'Worth 4 full beats. Fills an entire 4/4 measure.',
  },
  half: {
    name: 'Half Note',
    symbolDesc: 'Hollow oval notehead with vertical stem',
    description: 'Worth 2 beats. Lasts half as long as a whole note.',
  },
  quarter: {
    name: 'Quarter Note',
    symbolDesc: 'Solid filled notehead with vertical stem',
    description: 'Worth 1 beat. The standard pulse unit of a metronome.',
  },
  eighth: {
    name: 'Eighth Note',
    symbolDesc: 'Solid notehead, stem, and a single flag',
    description: 'Worth 1/2 beat. Two eighth notes fit inside one quarter beat.',
  },
  sixteenth: {
    name: 'Sixteenth Note',
    symbolDesc: 'Solid notehead, stem, and double flag',
    description: 'Worth 1/4 beat. Four sixteenth notes fit inside one quarter beat.',
  },
};

const BADGE_COPY_EN: Record<string, { title: string; description: string }> = {
  'badge-first-note': {
    title: 'First Notes',
    description: 'Complete your very first music exercise.',
  },
  'badge-streak-3': {
    title: 'Rhythm Streak',
    description: 'Practice for 3 consecutive days in a row.',
  },
  'badge-accuracy-90': {
    title: 'Sharpshooter',
    description: 'Achieve at least 90% accuracy in any level.',
  },
  'badge-bass-explorer': {
    title: 'Bass Clef Explorer',
    description: 'Successfully complete any Bass Clef level.',
  },
  'badge-notes-master': {
    title: 'Solfege Master',
    description: 'Identify 7 different notes correctly at least 3 times each.',
  },
  'badge-ear-pro': {
    title: 'Golden Ear',
    description: 'Finish an Ear Training level with 80%+ accuracy.',
  },
  'badge-rhythm-guru': {
    title: 'Metronome Wizard',
    description: 'Complete a Rhythm Arena level with 85%+ accuracy.',
  },
  'badge-level-master': {
    title: 'Maestro',
    description: 'Reach Player Level 5 in NotaUsta.',
  },
};

export function getNoteDescription(note: NoteDefinition, lang: Language): string {
  if (lang === 'en') {
    return NOTE_DESC_EN[note.id] || note.descriptionTr;
  }
  return note.descriptionTr;
}

export function getLevelCopy(level: GameLevel, lang: Language) {
  if (lang === 'en' && LEVEL_COPY_EN[level.id]) {
    return LEVEL_COPY_EN[level.id];
  }
  return {
    title: level.title,
    shortTitle: level.title.replace(/^Bölüm \d+:\s*/, ''),
    description: level.description,
  };
}

export function getPatternCopy(pattern: RhythmPattern, lang: Language) {
  if (lang === 'en' && PATTERN_COPY_EN[pattern.id]) {
    return PATTERN_COPY_EN[pattern.id];
  }
  return {
    title: pattern.title,
    instruction: pattern.instructionTr,
  };
}

export function getDurationCopy(dur: DurationDefinition, lang: Language) {
  if (lang === 'en' && DURATION_COPY_EN[dur.type]) {
    return DURATION_COPY_EN[dur.type];
  }
  return {
    name: dur.nameTr,
    symbolDesc: dur.symbolDesc,
    description: dur.descriptionTr,
  };
}

export function getBadgeCopy(badge: RewardBadge, lang: Language) {
  if (lang === 'en' && BADGE_COPY_EN[badge.id]) {
    return BADGE_COPY_EN[badge.id];
  }
  return {
    title: badge.title,
    description: badge.description,
  };
}
