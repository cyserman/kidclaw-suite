import cardsData from '../curriculum/cards.json';
import phonicsData from '../curriculum/phonics.json';
import quizzesData from '../curriculum/quizzes.json';
import { Turn, KID_NAMES, BOTH_KIDS } from './turnFairness';

export type Subject = 'Geography' | 'Stars' | 'Math' | 'Phonics' | 'Physics';

export interface FactCard {
  subject: Subject;
  title: string;
  content: string;
}

export interface PhonicsEntry {
  word: string;
  letter: string;
  phonetic: string;
  soundRule: string;
  rhymes: string[];
  category: string;
}

export interface QuizItem {
  subject: Subject;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface ProgressState {
  bySubject: Record<Subject, number>;
  byTurn: Record<Turn, number>;
  totalStars: number;
}

export const TRIP_SIGNOFF = 'When are we going back—that was fun!';

export const CURRICULUM_CARDS: FactCard[] = cardsData as FactCard[];
export const PHONICS_DICTIONARY: PhonicsEntry[] = phonicsData as PhonicsEntry[];
export const OFFLINE_QUIZZES: QuizItem[] = quizzesData as QuizItem[];

const PROGRESS_STORAGE_KEY = 'kidclaw_progress_v1';

const DEFAULT_PROGRESS: ProgressState = {
  bySubject: {
    Geography: 0,
    Stars: 0,
    Math: 0,
    Phonics: 0,
    Physics: 0,
  },
  byTurn: {
    KID1: 0,
    KID2: 0,
    TEAM: 0,
  },
  totalStars: 0,
};

const quizIndices: Record<Subject, number> = {
  Geography: 0,
  Stars: 0,
  Math: 0,
  Phonics: 0,
  Physics: 0,
};

export function getOfflineQuiz(subject: Subject): QuizItem {
  const pool = OFFLINE_QUIZZES.filter((q) => q.subject === subject);
  if (pool.length === 0) {
    return OFFLINE_QUIZZES[0];
  }
  const index = quizIndices[subject] % pool.length;
  quizIndices[subject] += 1;
  return pool[index];
}

export function getOfflineChatReply(input: string, turn: Turn = 'TEAM'): string {
  const q = input.toLowerCase();
  const who = turn === 'TEAM' ? BOTH_KIDS : KID_NAMES[turn];

  for (const entry of PHONICS_DICTIONARY) {
    if (
      q.includes(entry.word.toLowerCase()) ||
      q.includes(`letter ${entry.letter.toLowerCase()}`) ||
      q.includes(`sound out ${entry.word.toLowerCase()}`)
    ) {
      const rhymeText = entry.rhymes.length
        ? ` It rhymes with ${entry.rhymes.slice(0, 2).join(' and ')}!`
        : '';
      return `Great question, ${who}! ${entry.word} sounds like ${entry.phonetic}. ${entry.soundRule}${rhymeText}`;
    }
  }

  for (const card of CURRICULUM_CARDS) {
    const titleWords = card.title.toLowerCase().split(/\s+/);
    if (
      q.includes(card.title.toLowerCase()) ||
      titleWords.some((w) => w.length > 3 && q.includes(w))
    ) {
      return `Awesome curiosity, ${who}! ${card.content} Let's explore more ${card.subject.toLowerCase()} together!`;
    }
  }

  if (q.includes('math') || q.includes('add') || q.includes('count') || q.includes('plus')) {
    return `Let's do visual math, ${who}! Imagine 3 red toy cars plus 3 blue toy cars making 6 cars in total. Counting groups makes math super fast!`;
  }

  if (q.includes('star') || q.includes('space') || q.includes('planet') || q.includes('moon')) {
    return `Blast off, ${who}! Our solar system has the bright Sun in the middle and eight planets zooming around it. Mars is called the Red Planet!`;
  }

  if (q.includes('phonics') || q.includes('read') || q.includes('letter') || q.includes('rhyme')) {
    return `Phonics time, ${who}! Every letter makes a special sound, like B says 'buh' and C says 'kuh'. When we blend kuh-ah-tuh, we get cat!`;
  }

  if (q.includes('gravity') || q.includes('physics') || q.includes('fast') || q.includes('nano')) {
    return `NanoClaw loves physics, ${who}! Gravity is the invisible pull that brings marbles down a ramp, and steeper ramps make them zoom faster!`;
  }

  const randomCard = CURRICULUM_CARDS[Math.floor(Math.random() * CURRICULUM_CARDS.length)];
  return `Hey ${who}, here is a cool ${randomCard.subject} discovery! ${randomCard.content} Tap another question to keep exploring!`;
}

// Older saves keyed stars by each child's name. Those keys came first and second
// in the saved object, so carry them over to KID1/KID2 by position (no stars lost).
function migrateByTurn(saved: Record<string, number>): ProgressState['byTurn'] {
  const byTurn = { ...DEFAULT_PROGRESS.byTurn };
  const known = Object.keys(byTurn) as Turn[];
  for (const key of known) {
    if (typeof saved[key] === 'number') byTurn[key] = saved[key];
  }
  const legacy = Object.keys(saved).filter((k) => !known.includes(k as Turn));
  (['KID1', 'KID2'] as const).forEach((slot, i) => {
    const old = legacy[i];
    if (old && typeof saved[old] === 'number' && typeof saved[slot] !== 'number') byTurn[slot] = saved[old];
  });
  return byTurn;
}

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      bySubject: { ...DEFAULT_PROGRESS.bySubject, ...(parsed.bySubject || {}) },
      byTurn: migrateByTurn((parsed.byTurn || {}) as Record<string, number>),
      totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function recordStar(subject: Subject, turn: Turn): ProgressState {
  const current = loadProgress();
  const updated: ProgressState = {
    bySubject: {
      ...current.bySubject,
      [subject]: (current.bySubject[subject] || 0) + 1,
    },
    byTurn: {
      ...current.byTurn,
      [turn]: (current.byTurn[turn] || 0) + 1,
    },
    totalStars: current.totalStars + 1,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}
