import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  Article,
  Author,
  BreakingNewsConfig,
  CategoryMeta,
  LiveEvent,
  MultimediaItem,
  PublicUser,
  UserPreferences,
  UserRole,
} from '../src/types/editorial';
import {
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_BREAKING,
  SEED_CATEGORIES,
  SEED_LIVE_EVENTS,
  SEED_MULTIMEDIA,
} from './seedData';

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface EditorialDatabase {
  articles: Article[];
  authors: Author[];
  categories: CategoryMeta[];
  breaking: BreakingNewsConfig;
  liveEvents: LiveEvent[];
  multimedia: MultimediaItem[];
  users: StoredUser[];
  adminClaimed: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'editorial-store.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

const DEFAULT_PREFERENCES: UserPreferences = {
  preferredCategories: ['kenya', 'africa', 'world', 'technology'],
  followedTopics: ['East Africa', 'Clean Energy', 'Infrastructure'],
  dailyBriefingEmail: true,
  breakingAlerts: true,
  africanDeskDigest: true,
};

function createInitialDb(): EditorialDatabase {
  return {
    articles: SEED_ARTICLES,
    authors: SEED_AUTHORS,
    categories: SEED_CATEGORIES,
    breaking: SEED_BREAKING,
    liveEvents: SEED_LIVE_EVENTS,
    multimedia: SEED_MULTIMEDIA,
    users: [],
    adminClaimed: false,
  };
}

let cachedDb: EditorialDatabase | null = null;

export function loadDb(): EditorialDatabase {
  if (cachedDb) return cachedDb;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as EditorialDatabase;
      if (Array.isArray(parsed.articles) && parsed.articles.length > 0) {
        cachedDb = parsed;
        return cachedDb;
      }
    }
  } catch (err) {
    console.error('Failed to read editorial store, initializing fresh store:', err);
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

export function saveDb(db: EditorialDatabase): void {
  cachedDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist editorial store:', err);
  }
}

export function sanitizePublicUser(u: StoredUser): PublicUser {
  const { passwordHash: _ignored, ...pub } = u;
  return pub;
}

export function makeDefaultPreferences(): UserPreferences {
  return {
    preferredCategories: [...DEFAULT_PREFERENCES.preferredCategories],
    followedTopics: [...DEFAULT_PREFERENCES.followedTopics],
    dailyBriefingEmail: DEFAULT_PREFERENCES.dailyBriefingEmail,
    breakingAlerts: DEFAULT_PREFERENCES.breakingAlerts,
    africanDeskDigest: DEFAULT_PREFERENCES.africanDeskDigest,
  };
}

export function isStaffRole(role: UserRole): boolean {
  return role === 'admin' || role === 'editor' || role === 'journalist' || role === 'contributor';
}
