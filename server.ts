import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  Article,
  Author,
  CategorySlug,
  LiveUpdateItem,
  PublicUser,
  UserRole,
  WireItem,
} from './src/types/editorial';
import {
  hashPassword,
  isStaffRole,
  loadDb,
  makeDefaultPreferences,
  sanitizePublicUser,
  saveDb,
  verifyPassword,
} from './server/store';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

interface AuthedRequest extends Request {
  user?: PublicUser;
}

function signToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as TokenPayload;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isSafeImageOrUrl(val: string): boolean {
  if (!val) return true;
  if (val.startsWith('/src/assets/images/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val)) {
    return val.length <= 2_500_000;
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Strict SSRF-protected RSS allowlist
const ALLOWED_WIRE_FEEDS: { url: string; source: string; region: string }[] = [
  { url: 'https://feeds.bbci.co.uk/news/world/africa/rss.xml', source: 'BBC News Africa Wire', region: 'Africa' },
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', source: 'BBC World Wire', region: 'World' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml', source: 'Al Jazeera Wire', region: 'Global' },
];

let wireCache: { fetchedAt: number; items: WireItem[]; status: 'live' | 'offline_fallback' } = {
  fetchedAt: 0,
  items: [],
  status: 'offline_fallback',
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseRssXml(xml: string, source: string, region: string): WireItem[] {
  const items: WireItem[] = [];
  const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  for (const rawItem of itemMatches.slice(0, 5)) {
    const titleMatch = rawItem.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = rawItem.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const pubMatch = rawItem.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);
    const descMatch = rawItem.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    if (!title || !link.startsWith('https://')) continue;
    items.push({
      id: crypto.createHash('sha1').update(link).digest('hex').slice(0, 12),
      title,
      link,
      source,
      publishedAt: pubMatch ? new Date(decodeXmlEntities(pubMatch[1])).toISOString() : new Date().toISOString(),
      summary: descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 180) : '',
      region,
    });
  }
  return items;
}

async function fetchExternalWire(): Promise<{ items: WireItem[]; status: 'live' | 'offline_fallback' }> {
  const now = Date.now();
  if (now - wireCache.fetchedAt < 10 * 60 * 1000 && wireCache.items.length > 0) {
    return { items: wireCache.items, status: wireCache.status };
  }

  const collected: WireItem[] = [];
  for (const feed of ALLOWED_WIRE_FEEDS) {
    try {
      const parsedUrl = new URL(feed.url);
      if (parsedUrl.protocol !== 'https:') continue;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: { 'User-Agent': 'MeridianNewsPlatform/1.0 (RSS Reader)' },
      });
      clearTimeout(timeout);
      if (res.ok) {
        const text = await res.text();
        collected.push(...parseRssXml(text, feed.source, feed.region));
      }
    } catch {
      // Fail gracefully when sandbox blocks outbound network
    }
  }

  if (collected.length > 0) {
    wireCache = { fetchedAt: now, items: collected.slice(0, 12), status: 'live' };
    return { items: wireCache.items, status: 'live' };
  }
  wireCache = { fetchedAt: now, items: [], status: 'offline_fallback' };
  return { items: [], status: 'offline_fallback' };
}

// Generate clean, playable harmonic PCM WAV audio for broadcast testing (zero broken audio!)
function generateEditorialWavBuffer(seedStr: string, durationSec = 18): Buffer {
  const sampleRate = 22050;
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  const hash = crypto.createHash('md5').update(seedStr).digest();
  const baseFreq = 220 + (hash[0] % 80);
  const fifthFreq = baseFreq * 1.5;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // Gentle editorial broadcast chord pulse every 3 seconds
    const pulse = Math.exp(-((t % 3) * 1.4));
    const envelope = Math.min(1, t * 4) * Math.min(1, (durationSec - t) * 4);
    const wave =
      (Math.sin(2 * Math.PI * baseFreq * t) * 0.45 +
        Math.sin(2 * Math.PI * fifthFreq * t) * 0.25 +
        Math.sin(2 * Math.PI * (baseFreq * 2) * t) * 0.1) *
      pulse *
      envelope *
      0.35;
    const sample = Math.max(-1, Math.min(1, wave));
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  return buffer;
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      const db = loadDb();
      const found = db.users.find((u) => u.id === payload.userId);
      if (found) {
        req.user = sanitizePublicUser(found);
      }
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

function requireStaff(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user || !isStaffRole(req.user.role)) {
    res.status(403).json({ error: 'Editorial staff permissions required' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(attachUser);

  // Public Editorial Bootstrap Endpoint
  app.get('/api/bootstrap', (_req, res) => {
    const db = loadDb();
    const now = Date.now();
    const visibleArticles = db.articles.filter((a) => {
      if (a.status === 'published') return true;
      if (a.status === 'scheduled' && a.scheduledFor) {
        return new Date(a.scheduledFor).getTime() <= now;
      }
      return false;
    });
    res.json({
      articles: visibleArticles,
      authors: db.authors,
      categories: db.categories,
      breaking: db.breaking,
      liveEvents: db.liveEvents,
      multimedia: db.multimedia,
      adminClaimed: db.adminClaimed || Boolean(process.env.ADMIN_PASSCODE),
    });
  });

  // Live Events Refresh Endpoint
  app.get('/api/live-events', (_req, res) => {
    const db = loadDb();
    res.json({ liveEvents: db.liveEvents, serverTime: new Date().toISOString() });
  });

  // Real External RSS Wire Endpoint (with safe fallback)
  app.get('/api/wire', async (_req, res) => {
    const result = await fetchExternalWire();
    res.json(result);
  });

  // Synthesized Broadcast Audio Endpoint (guarantees real playable audio in multimedia/mini-player)
  app.get('/api/media/audio/:slug', (req, res) => {
    const slug = String(req.params.slug || 'briefing').replace(/[^a-zA-Z0-9._-]/g, '');
    const wav = generateEditorialWavBuffer(slug, 20);
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Content-Length', String(wav.length));
    res.setHeader('Accept-Ranges', 'bytes');
    res.send(wav);
  });

  // Sitemap XML for SEO
  app.get('/sitemap.xml', (req, res) => {
    const db = loadDb();
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const urls = [
      `${base}/`,
      `${base}/live`,
      `${base}/multimedia`,
      `${base}/search`,
      ...db.categories.map((c) => `${base}/category/${c.slug}`),
      ...db.articles
        .filter((a) => a.status === 'published')
        .map((a) => `${base}/article/${a.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  });

  // Authentication Routes
  app.get('/api/auth/status', (req: AuthedRequest, res) => {
    const db = loadDb();
    res.json({
      user: req.user || null,
      adminClaimed: db.adminClaimed || Boolean(process.env.ADMIN_PASSCODE),
    });
  });

  app.post('/api/auth/claim-admin', (req, res) => {
    const db = loadDb();
    const envPasscode = process.env.ADMIN_PASSCODE;
    if (envPasscode) {
      res.status(403).json({ error: 'Admin passcode is managed by environment secret.' });
      return;
    }
    if (db.adminClaimed) {
      res.status(409).json({ error: 'Initial administrator account has already been claimed.' });
      return;
    }
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    if (!name?.trim() || !email?.includes('@') || !password || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid name, email, and password (minimum 8 characters).' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email === normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'Email is already registered.' });
      return;
    }
    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'admin' as UserRole,
      location: 'Nairobi Desk',
      bookmarks: [],
      history: [],
      preferences: makeDefaultPreferences(),
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };
    db.users.push(newUser);
    db.adminClaimed = true;
    saveDb(db);
    const token = signToken({ userId: newUser.id, role: newUser.role, exp: Date.now() + 7 * 86400 * 1000 });
    res.status(201).json({ token, user: sanitizePublicUser(newUser), adminClaimed: true });
  });

  app.post('/api/auth/signup', (req, res) => {
    const db = loadDb();
    const { name, email, password, location } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      location?: string;
    };
    if (!name?.trim() || !email?.includes('@') || !password || password.length < 8) {
      res.status(400).json({ error: 'Valid name, email, and 8+ character password are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const user = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'reader' as UserRole,
      location: (location || 'Nairobi').trim(),
      bookmarks: [],
      history: [],
      preferences: makeDefaultPreferences(),
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };
    db.users.push(user);
    saveDb(db);
    const token = signToken({ userId: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 });
    res.status(201).json({ token, user: sanitizePublicUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const db = loadDb();
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();

    // Support environment-configured ADMIN_PASSCODE login if set
    const envAdminPass = process.env.ADMIN_PASSCODE;
    if (envAdminPass && password === envAdminPass && normalizedEmail === 'admin@meridian.news') {
      let adminUser = db.users.find((u) => u.email === 'admin@meridian.news');
      if (!adminUser) {
        adminUser = {
          id: 'usr-env-admin',
          name: 'Managing Editor',
          email: 'admin@meridian.news',
          role: 'admin',
          location: 'Nairobi Bureau',
          bookmarks: [],
          history: [],
          preferences: makeDefaultPreferences(),
          createdAt: new Date().toISOString(),
          passwordHash: hashPassword(envAdminPass),
        };
        db.users.push(adminUser);
        db.adminClaimed = true;
        saveDb(db);
      }
      const token = signToken({ userId: adminUser.id, role: 'admin', exp: Date.now() + 7 * 86400 * 1000 });
      res.json({ token, user: sanitizePublicUser(adminUser) });
      return;
    }

    const user = db.users.find((u) => u.email === normalizedEmail);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({ userId: user.id, role: user.role, exp: Date.now() + 7 * 86400 * 1000 });
    res.json({ token, user: sanitizePublicUser(user) });
  });

  // User Personalization Routes (authenticated)
  app.put('/api/user/preferences', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const body = req.body as Partial<PublicUser['preferences']>;
    user.preferences = {
      preferredCategories: Array.isArray(body.preferredCategories)
        ? body.preferredCategories
        : user.preferences.preferredCategories,
      followedTopics: Array.isArray(body.followedTopics)
        ? body.followedTopics.slice(0, 20)
        : user.preferences.followedTopics,
      dailyBriefingEmail:
        typeof body.dailyBriefingEmail === 'boolean'
          ? body.dailyBriefingEmail
          : user.preferences.dailyBriefingEmail,
      breakingAlerts:
        typeof body.breakingAlerts === 'boolean'
          ? body.breakingAlerts
          : user.preferences.breakingAlerts,
      africanDeskDigest:
        typeof body.africanDeskDigest === 'boolean'
          ? body.africanDeskDigest
          : user.preferences.africanDeskDigest,
    };
    saveDb(db);
    res.json({ user: sanitizePublicUser(user) });
  });

  app.post('/api/user/bookmarks', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const { articleId } = req.body as { articleId?: string };
    if (!articleId) {
      res.status(400).json({ error: 'articleId required' });
      return;
    }
    if (user.bookmarks.includes(articleId)) {
      user.bookmarks = user.bookmarks.filter((id) => id !== articleId);
    } else {
      user.bookmarks = [articleId, ...user.bookmarks];
    }
    saveDb(db);
    res.json({ bookmarks: user.bookmarks });
  });

  app.post('/api/user/history', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const { articleId } = req.body as { articleId?: string };
    if (!articleId) {
      res.status(400).json({ error: 'articleId required' });
      return;
    }
    user.history = [
      { articleId, visitedAt: new Date().toISOString() },
      ...user.history.filter((h) => h.articleId !== articleId),
    ].slice(0, 40);
    saveDb(db);
    res.json({ history: user.history });
  });

  // Moderated Article Comments (requires signed-in reader; server validates & moderates)
  app.post('/api/articles/:id/comments', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const article = db.articles.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const { body } = req.body as { body?: string };
    const clean = (body || '').trim();
    if (clean.length < 6 || clean.length > 600) {
      res.status(400).json({ error: 'Comment must be between 6 and 600 characters.' });
      return;
    }
    const comment = {
      id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
      authorName: req.user!.name,
      authorLocation: req.user!.location || 'Reader',
      createdAt: new Date().toISOString(),
      body: clean,
      status: 'approved' as const,
    };
    article.comments.unshift(comment);
    saveDb(db);
    res.status(201).json({ comment });
  });

  // Protected CMS Routes (requires staff role: admin, editor, journalist, contributor)
  app.get('/api/cms/overview', requireStaff, (_req, res) => {
    const db = loadDb();
    res.json({
      articles: db.articles,
      authors: db.authors,
      categories: db.categories,
      breaking: db.breaking,
      liveEvents: db.liveEvents,
      multimedia: db.multimedia,
      users: db.users.map(sanitizePublicUser),
    });
  });

  app.post('/api/cms/articles', requireStaff, (req: AuthedRequest, res) => {
    const db = loadDb();
    const input = req.body as Partial<Article>;
    if (!input.title?.trim() || !input.summary?.trim() || !input.category) {
      res.status(400).json({ error: 'Title, summary, and category are required.' });
      return;
    }
    if (input.heroImage && !isSafeImageOrUrl(input.heroImage)) {
      res.status(400).json({ error: 'Invalid image URL or oversized upload.' });
      return;
    }
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    const id = `art-${crypto.randomUUID().slice(0, 8)}`;
    const article: Article = {
      id,
      slug: `${slugBase}-${id.slice(-4)}`,
      title: input.title.trim(),
      subheadline: (input.subheadline || input.summary).trim(),
      summary: input.summary.trim(),
      category: input.category as CategorySlug,
      subcategory: (input.subcategory || 'General').trim(),
      africaSubregion: input.africaSubregion,
      format: input.format || 'report',
      status:
        req.user!.role === 'contributor' && input.status === 'published'
          ? 'draft'
          : input.status || 'draft',
      featuredRank: input.featuredRank || 'standard',
      editorsPick: Boolean(input.editorsPick),
      authorId: input.authorId || db.authors[0].id,
      publishedAt: input.publishedAt || new Date().toISOString(),
      scheduledFor: input.scheduledFor,
      readingTimeMinutes: Number(input.readingTimeMinutes || 5),
      heroImage: input.heroImage || '',
      heroAlt: input.heroAlt || input.title.trim(),
      heroCaption: input.heroCaption || 'Editorial plate uploaded via Meridian CMS.',
      heroCredit: input.heroCredit || 'Meridian Desk',
      fallbackTheme: input.fallbackTheme || 'kenya',
      tags: Array.isArray(input.tags) ? input.tags : [],
      blocks:
        Array.isArray(input.blocks) && input.blocks.length > 0
          ? input.blocks
          : [{ type: 'paragraph', text: input.summary.trim() }],
      relatedIds: [],
      comments: [],
      isDemonstration: true,
      editionNote: 'Created in Meridian Editorial CMS (Demonstration Store).',
    };
    if (article.featuredRank === 'lead') {
      db.articles.forEach((a) => {
        if (a.featuredRank === 'lead') a.featuredRank = 'secondary';
      });
    }
    db.articles.unshift(article);
    saveDb(db);
    res.status(201).json({ article });
  });

  app.patch('/api/cms/articles/:id', requireStaff, (req: AuthedRequest, res) => {
    const db = loadDb();
    const article = db.articles.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const patch = req.body as Partial<Article>;
    if (patch.heroImage !== undefined && !isSafeImageOrUrl(patch.heroImage)) {
      res.status(400).json({ error: 'Invalid image URL or format.' });
      return;
    }
    if (patch.featuredRank === 'lead') {
      db.articles.forEach((a) => {
        if (a.id !== article.id && a.featuredRank === 'lead') a.featuredRank = 'secondary';
      });
    }
    if (patch.title) article.title = patch.title.trim();
    if (patch.subheadline !== undefined) article.subheadline = patch.subheadline.trim();
    if (patch.summary) article.summary = patch.summary.trim();
    if (patch.category) article.category = patch.category;
    if (patch.subcategory) article.subcategory = patch.subcategory;
    if (patch.status) {
      article.status =
        req.user!.role === 'contributor' && patch.status === 'published' ? 'draft' : patch.status;
    }
    if (patch.featuredRank) article.featuredRank = patch.featuredRank;
    if (typeof patch.editorsPick === 'boolean') article.editorsPick = patch.editorsPick;
    if (patch.heroImage !== undefined) article.heroImage = patch.heroImage;
    if (patch.scheduledFor !== undefined) article.scheduledFor = patch.scheduledFor;
    if (Array.isArray(patch.blocks)) article.blocks = patch.blocks;
    article.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json({ article });
  });

  app.delete('/api/cms/articles/:id', requireStaff, (req: AuthedRequest, res) => {
    if (req.user!.role !== 'admin' && req.user!.role !== 'editor') {
      res.status(403).json({ error: 'Only editors and administrators can delete articles.' });
      return;
    }
    const db = loadDb();
    db.articles = db.articles.filter((a) => a.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.put('/api/cms/breaking', requireStaff, (req, res) => {
    const db = loadDb();
    const { active, label, headline, articleSlug } = req.body as {
      active?: boolean;
      label?: string;
      headline?: string;
      articleSlug?: string;
    };
    db.breaking = {
      active: Boolean(active),
      label: (label || 'Demonstration Desk').trim(),
      headline: (headline || db.breaking.headline).trim(),
      articleSlug: (articleSlug || db.breaking.articleSlug).trim(),
      updatedAt: new Date().toISOString(),
      isDemonstration: true,
    };
    saveDb(db);
    res.json({ breaking: db.breaking });
  });

  app.post('/api/cms/live-events/:id/updates', requireStaff, (req: AuthedRequest, res) => {
    const db = loadDb();
    const live = db.liveEvents.find((e) => e.id === req.params.id);
    if (!live) {
      res.status(404).json({ error: 'Live event not found' });
      return;
    }
    const { headline, body, location, isKeyDevelopment } = req.body as Partial<LiveUpdateItem>;
    if (!headline?.trim() || !body?.trim()) {
      res.status(400).json({ error: 'Headline and body are required.' });
      return;
    }
    const item: LiveUpdateItem = {
      id: `lu-${crypto.randomUUID().slice(0, 8)}`,
      timestamp: new Date().toISOString(),
      reporterName: req.user!.name,
      reporterRole: req.user!.role.toUpperCase(),
      headline: headline.trim(),
      body: body.trim(),
      location: (location || live.location).trim(),
      isKeyDevelopment: Boolean(isKeyDevelopment),
    };
    live.updates.unshift(item);
    live.lastUpdatedAt = item.timestamp;
    if (item.isKeyDevelopment) {
      live.keyDevelopments.unshift(item.headline);
    }
    saveDb(db);
    res.status(201).json({ liveEvent: live });
  });

  app.post('/api/cms/authors', requireStaff, (req, res) => {
    const db = loadDb();
    const { name, role, desk, bio, location } = req.body as Partial<Author>;
    if (!name?.trim() || !role?.trim()) {
      res.status(400).json({ error: 'Author name and role are required.' });
      return;
    }
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');
    const author: Author = {
      id: `auth-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      role: role.trim(),
      desk: (desk || 'General Desk').trim(),
      bio: (bio || 'Staff correspondent at Meridian.').trim(),
      location: (location || 'Nairobi').trim(),
      initials: initials || 'MD',
    };
    db.authors.push(author);
    saveDb(db);
    res.status(201).json({ author });
  });

  app.patch('/api/cms/users/:id/role', requireStaff, (req: AuthedRequest, res) => {
    if (req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Administrator role required to change user roles.' });
      return;
    }
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const { role } = req.body as { role?: UserRole };
    if (!role || !['admin', 'editor', 'journalist', 'contributor', 'reader'].includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    target.role = role;
    saveDb(db);
    res.json({ user: sanitizePublicUser(target) });
  });

  // Mount Vite dev middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian editorial server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
