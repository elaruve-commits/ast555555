import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import compression from 'compression';
import http from 'http';
import path from 'path';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { calculateKundli } from './src/astrology/kundli.ts';
import { calculatePanchang } from './src/astrology/panchang.ts';
import { calculateAshtakoota } from './src/astrology/matching.ts';
import {
  calculateAgeDetailed,
  calculateFlames,
  calculateFriendshipCompatibility,
  calculateLoveCompatibility,
  calculateLuckyNameNumerology,
  calculateMobileNumerology,
  calculateMoonPhaseLive,
  calculateNameCompatibility,
  calculateNumerology,
  calculateVehicleNumerology,
} from './src/astrology/numerology.ts';
import { getSweRaw, getSwephVersion, normalizeDeg, SE, setAyanamsaMode } from './src/astrology/sweph.ts';
import { NAKSHATRAS, RASHIS } from './src/astrology/constants.ts';
import {
  computeAllHoroscopePeriodsForSign,
  computeDailyOverviewAllSigns,
  computeHoroscopeForSignAndPeriod,
  type HoroscopePeriodKey,
} from './src/astrology/horoscope.ts';
import { buildHoroscopeOgSvg, renderHoroscopeOgPng } from './src/server/ogHoroscope.ts';
import { getAnnualCalendar } from './src/astrology/annualCalendar.ts';
import { injectSeoIntoHtml, resolveRouteSeo } from './src/data/seoRoutes.ts';
import { renderSsrBodyHtml } from './src/server/seoBody.ts';
import {
  buildSitemapBuckets,
  createUniqueSlug,
  renderSitemapIndexXml,
  renderUrlsetXml,
  resolvePublicBaseUrl,
  runSeoAudit,
  type SitemapGroup,
} from './src/server/seoTools.ts';
import { computeBabyNakshatraDetails } from './src/server/babyNameEngine.ts';
import { searchPlaces, TOTAL_INDIA_PLACES_COUNT } from './src/data/places.ts';
import {
  isSupportStaffUser,
  requireAdmin,
  requireAuth,
  requireRegisteredProfile,
  resolveBearerUser,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  canAccessConversation,
  getConversationById,
  verifyVisitorToken,
} from './src/server/chat/chatDatabaseService.ts';
import { registerSupportChatRoutes } from './src/server/chat/chatRoutes.ts';
import { generateKundliPdfBuffer } from './src/server/pdf.ts';
import { isPostgresConfigured } from './src/db/index.ts';
import {
  generatePostgresSqlDump,
  initPostgresAndHydrateStore,
  isPostgresActive,
} from './src/db/postgresSync.ts';
import {
  generateReferralCode,
  getConfiguredAdminEmail,
  getStore,
  hashPassword,
  hydrateStoreCache,
  isAdminRoleOrEmail,
  issueSessionToken,
  sanitizePublicUser,
  saveStore,
  validateAndComputeCoupon,
  verifyPassword,
  type ManagedAstrologer,
  type StoredUser,
} from './src/server/store.ts';

const app = express();
const httpServer = http.createServer(app);
const PORT = 3000;

app.set('trust proxy', 1);
app.use(compression());
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);
app.use('/api/', (req, res, next) => {
  if (!req.path.startsWith('/og/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }
  const p = req.path;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/socket.io/') ||
    p.startsWith('/@') ||
    p.startsWith('/assets/') ||
    p.startsWith('/src/')
  ) {
    next();
    return;
  }
  const reqHost = (req.get('host') || '').toLowerCase();
  const canonicalOrigin = resolvePublicBaseUrl(req);
  if (process.env.PUBLIC_SITE_URL || process.env.CANONICAL_SITE_URL || process.env.APP_URL) {
    try {
      const canonicalParsed = new URL(canonicalOrigin);
      const canonicalHost = canonicalParsed.host.toLowerCase();
      if (
        reqHost &&
        reqHost !== canonicalHost &&
        reqHost.replace(/^www\./, '') === canonicalHost.replace(/^www\./, '')
      ) {
        res.redirect(301, `${canonicalParsed.protocol}//${canonicalHost}${req.originalUrl}`);
        return;
      }
    } catch {
      // ignore invalid canonical URL
    }
  }
  if (p.length > 1 && p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) {
    const cleanPath = p.replace(/\/+$/, '') || '/';
    const queryIndex = req.originalUrl.indexOf('?');
    const qs = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
    res.redirect(301, `${cleanPath}${qs}`);
    return;
  }
  const normPath = (p || '/').replace(/\/+$/, '') || '/';
  const queryIndex = req.originalUrl.indexOf('?');
  const qs = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';

  if (normPath === '/calculators/baby-name-by-nakshatra-calculator') {
    res.redirect(301, `/baby-names-by-nakshatra${qs}`);
    return;
  }
  if (normPath === '/hi/calculators/baby-name-by-nakshatra-calculator') {
    res.redirect(301, `/hi/baby-names-by-nakshatra${qs}`);
    return;
  }

  const store = getStore();
  const matchedRedirect = (store.seoRedirects || []).find(
    (r) => r.isActive && ((r.fromPath || '/').replace(/\/+$/, '') || '/') === normPath,
  );
  if (matchedRedirect && matchedRedirect.toPath && matchedRedirect.toPath !== normPath) {
    matchedRedirect.hits = (matchedRedirect.hits || 0) + 1;
    matchedRedirect.updatedAt = new Date().toISOString();
    saveStore(store);
    res.redirect(matchedRedirect.statusCode === 302 ? 302 : 301, `${matchedRedirect.toPath}${qs}`);
    return;
  }
  next();
});
app.use((req, res, next) => {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !(req.headers.accept || '').includes('image/webp')) {
    next();
    return;
  }
  const cleanPath = req.path;
  if (!/\.(jpe?g|png)$/i.test(cleanPath)) {
    next();
    return;
  }
  let origDiskPath: string | null = null;
  if (cleanPath.startsWith('/src/assets/images/')) {
    origDiskPath = path.resolve(process.cwd(), cleanPath.slice(1));
  } else if (cleanPath.startsWith('/assets/aistudio/')) {
    origDiskPath = path.resolve(process.cwd(), 'public', cleanPath.slice(1));
  }
  if (!origDiskPath || !origDiskPath.startsWith(process.cwd())) {
    next();
    return;
  }
  const webpPath = origDiskPath.replace(/\.(jpe?g|png)$/i, '.webp');
  try {
    if (fs.existsSync(origDiskPath) && fs.existsSync(webpPath)) {
      const origStat = fs.statSync(origDiskPath);
      const webpStat = fs.statSync(webpPath);
      if (webpStat.isFile() && webpStat.size > 0 && webpStat.size < origStat.size) {
        res.setHeader('Vary', 'Accept');
        res.setHeader('Cache-Control', 'public, max-age=2592000');
        res.type('image/webp');
        res.sendFile(webpPath);
        return;
      }
    }
  } catch {
    // fallback to original asset
  }
  next();
});

app.use(express.json({ limit: '10mb' }));
const uploadsStaticDir = path.resolve(process.cwd(), 'public', 'assets', 'uploads');
if (!fs.existsSync(uploadsStaticDir)) {
  fs.mkdirSync(uploadsStaticDir, { recursive: true });
}
app.use(
  '/assets/uploads',
  express.static(uploadsStaticDir, {
    maxAge: '30d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
      );
    },
  }),
);

function sanitizeAssetOrLinkUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    // reject malformed or unsafe scheme URLs
  }
  return '';
}

// Simple in-memory sliding window rate limiter for API protection
const rateHits = new Map<string, { count: number; resetAt: number }>();
app.use('/api/', (req, res, next) => {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = rateHits.get(key);
  if (!entry || now > entry.resetAt) {
    rateHits.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  entry.count++;
  if (entry.count > 300) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  next();
});

// Validation schemas
const kundliSchema = z.object({
  name: z.string().min(1).max(120),
  gender: z.enum(['male', 'female', 'other', 'unspecified']).optional(),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  placeName: z.string().min(1).max(200),
  country: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(2).max(80),
  timeUncertain: z.boolean().optional(),
  coordinatesApproximate: z.boolean().optional(),
  ayanamsa: z.enum(['lahiri', 'raman', 'krishnamurti', 'fagan_bradley', 'yukteshwar', 'true_citra']).optional(),
  houseSystem: z.enum(['whole_sign', 'sripati', 'placidus', 'equal', 'koch']).optional(),
  nodeMode: z.enum(['mean', 'true']).optional(),
  dashaConvention: z.enum(['gregorian_365_2425', 'julian_365_25', 'savana_360']).optional(),
  varshaphalYear: z.number().int().min(1900).max(2100).optional(),
});

const babyNameCalcSchema = z.object({
  name: z.string().optional().default('Baby Born'),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  placeName: z.string().min(1).max(200),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(2).max(80),
});

// Health & Engine Metadata
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    databaseEngine: isPostgresActive()
      ? 'PostgreSQL (Drizzle ORM — Active)'
      : 'PostgreSQL Schema Ready (Local Store Fallback)',
    postgresConfigured: isPostgresConfigured(),
    postgresConnected: isPostgresActive(),
    ephemerisVersion: getSwephVersion(),
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    turnConfigured: Boolean(process.env.TURN_SERVER_URL),
  });
});

// Public Storefront Catalog, Active Campaigns & CMS Settings
app.get('/api/catalog/public', (_req, res) => {
  const store = getStore();
  const today = new Date().toISOString().slice(0, 10);
  const activeCampaigns = store.campaigns.filter(
    (c) => c.isActive && (!c.endDate || c.endDate >= today),
  );
  res.json({
    astrologers: store.astrologers.filter((a) => a.isActive && a.verificationStatus !== 'rejected'),
    products: store.products.filter((p) => p.isActive),
    consultationPackages: store.consultationPackages.filter((c) => c.isActive !== false),
    spiritualServices: store.spiritualServices.filter((s) => s.isActive !== false),
    questionPackages: store.questionPackages.filter((q) => q.isActive !== false),
    vedicHawanPackages: store.vedicHawanPackages.filter((h) => h.isActive !== false),
    baglamukhiHawanPackages: store.baglamukhiHawanPackages.filter((h) => h.isActive !== false),
    campaigns: activeCampaigns,
    blogPosts: store.blogPosts.filter((b) => b.published && (!b.publishedAt || b.publishedAt <= today)),
    seoOverrides: store.seoOverrides || [],
    settings: store.cmsSettings,
    referralConfig: store.referralConfig,
    approvedReviews: store.reviews.filter((r) => r.isApproved).slice(-12).reverse(),
  });
});

// =========================================================================
// AUTHENTICATION, USER REGISTRATION & PROFILE COMPLETION
// =========================================================================

const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email address is required').max(200),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'Valid 10+ digit mobile number is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  city: z.string().trim().max(100).optional(),
  gotra: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  referralCode: z.string().trim().max(32).optional(),
  consentAccepted: z.boolean().refine((v) => v === true, 'Please accept the Terms & Privacy Policy'),
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please complete all required registration fields.';
    res.status(400).json({ error: firstIssue, details: parsed.error.flatten() });
    return;
  }

  const store = getStore();
  const normalizedEmail = parsed.data.email.toLowerCase();
  const existing = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
    return;
  }

  const normalizedPhoneDigits = parsed.data.phone.replace(/\D/g, '').slice(-10);
  const phoneDuplicate = store.users.find(
    (u) => u.phone && u.phone.replace(/\D/g, '').slice(-10) === normalizedPhoneDigits,
  );
  if (phoneDuplicate) {
    res.status(409).json({ error: 'This mobile number is already registered. Please sign in.' });
    return;
  }

  const now = new Date().toISOString();
  const uid = `usr_${crypto.randomBytes(8).toString('hex')}`;
  let initialBalancePaise = 0;
  let validReferredBy: string | undefined;

  if (parsed.data.referralCode && store.referralConfig.enabled) {
    const codeUpper = parsed.data.referralCode.trim().toUpperCase();
    const referrer = store.users.find((u) => u.referralCode.toUpperCase() === codeUpper);
    if (referrer) {
      validReferredBy = referrer.referralCode;
      const refereeBonusPaise = Math.max(0, store.referralConfig.refereeBonusInr) * 100;
      const referrerBonusPaise = Math.max(0, store.referralConfig.referrerBonusInr) * 100;
      initialBalancePaise = refereeBonusPaise;

      if (refereeBonusPaise > 0) {
        store.walletLedger.push({
          id: `led_${Date.now()}_ref1`,
          userId: uid,
          type: 'referral_credit',
          amountPaise: refereeBonusPaise,
          balanceAfterPaise: refereeBonusPaise,
          referenceId: codeUpper,
          description: `Welcome referral bonus using code ${codeUpper}`,
          createdAt: now,
        });
      }
      const ptsToAdd = Math.max(0, store.referralConfig.pointsPerReferral ?? 50);
      referrer.referralPoints = (referrer.referralPoints || 0) + ptsToAdd;
      if (referrerBonusPaise > 0) {
        referrer.walletBalancePaise += referrerBonusPaise;
        referrer.updatedAt = now;
        store.walletLedger.push({
          id: `led_${Date.now()}_ref2`,
          userId: referrer.uid,
          type: 'referral_credit',
          amountPaise: referrerBonusPaise,
          balanceAfterPaise: referrer.walletBalancePaise,
          referenceId: uid,
          description: `Referral reward for inviting ${parsed.data.displayName}`,
          createdAt: now,
        });
      } else {
        referrer.updatedAt = now;
      }
      store.referralEvents.push({
        id: `refev_${Date.now()}`,
        referrerUid: referrer.uid,
        referrerEmail: referrer.email,
        refereeUid: uid,
        refereeEmail: normalizedEmail,
        referralCode: codeUpper,
        rewardInr: store.referralConfig.referrerBonusInr,
        status: 'credited',
        createdAt: now,
      });
    }
  }

  const newUser: StoredUser = {
    uid,
    email: normalizedEmail,
    displayName: parsed.data.displayName,
    phone: parsed.data.phone,
    city: parsed.data.city || '',
    gotra: parsed.data.gotra || '',
    passwordHash: hashPassword(parsed.data.password),
    authProvider: 'email',
    role: 'customer',
    preferredLanguage: parsed.data.preferredLanguage || 'en',
    status: 'active',
    consentAccepted: true,
    walletBalancePaise: initialBalancePaise,
    referralCode: generateReferralCode(parsed.data.displayName),
    referredBy: validReferredBy,
    createdAt: now,
    updatedAt: now,
  };

  store.users.push(newUser);
  saveStore(store);

  const token = issueSessionToken(newUser);
  res.status(201).json({
    token,
    user: sanitizePublicUser(newUser),
  });
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const store = getStore();
  const normalizedEmail = parsed.data.email.toLowerCase();
  const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !user.passwordHash) {
    res.status(401).json({
      error: 'Invalid email or password.',
    });
    return;
  }
  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (user.status === 'suspended') {
    res.status(403).json({ error: 'This account is suspended. Contact desk at 73801-23661.' });
    return;
  }

  const token = issueSessionToken(user);
  res.json({
    token,
    user: sanitizePublicUser(user),
  });
});

app.post('/api/auth/admin/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Administrator email and password are required.' });
    return;
  }

  const store = getStore();
  const normalizedEmail = parsed.data.email.toLowerCase();
  const configuredAdminEmail = getConfiguredAdminEmail();
  const envAdminHash = process.env.ADMIN_PASSCODE_HASH?.trim();

  let adminUser = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  const hasAdminPriv = Boolean(
    adminUser && isAdminRoleOrEmail(adminUser.role, adminUser.email),
  ) || normalizedEmail === configuredAdminEmail;

  if (!hasAdminPriv) {
    res.status(403).json({ error: 'This email does not hold administrator privileges.' });
    return;
  }

  const hashToCheck =
    (normalizedEmail === configuredAdminEmail && envAdminHash ? envAdminHash : undefined) ||
    adminUser?.passwordHash;

  if (!hashToCheck || !verifyPassword(parsed.data.password, hashToCheck)) {
    res.status(401).json({ error: 'Invalid administrator credentials.' });
    return;
  }

  if (!adminUser) {
    const now = new Date().toISOString();
    adminUser = {
      uid: `admin_${crypto.randomBytes(4).toString('hex')}`,
      email: normalizedEmail,
      displayName: 'Dasha Marg Administrator',
      phone: '73801-23661',
      passwordHash: hashToCheck,
      authProvider: 'email',
      role: 'super_admin',
      preferredLanguage: 'en',
      status: 'active',
      consentAccepted: true,
      walletBalancePaise: 0,
      referralCode: 'DMADMIN1',
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(adminUser);
    saveStore(store);
  }

  const token = issueSessionToken(adminUser, 48);
  res.json({
    token,
    user: sanitizePublicUser(adminUser),
  });
});

const completeProfileSchema = z.object({
  displayName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'Valid 10+ digit mobile number is required'),
  city: z.string().trim().max(100).optional(),
  gotra: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  referralCode: z.string().trim().max(32).optional(),
});

app.post('/api/auth/complete-profile', requireAuth, (req: AuthRequest, res) => {
  const parsed = completeProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile details.' });
    return;
  }

  const store = getStore();
  const user = store.users.find(
    (u) => u.uid === req.user!.uid || u.email.toLowerCase() === req.user!.email.toLowerCase(),
  );
  if (!user) {
    res.status(404).json({ error: 'Account record not found.' });
    return;
  }

  const now = new Date().toISOString();
  user.displayName = parsed.data.displayName;
  user.phone = parsed.data.phone;
  if (parsed.data.city !== undefined) user.city = parsed.data.city;
  if (parsed.data.gotra !== undefined) user.gotra = parsed.data.gotra;
  if (parsed.data.preferredLanguage) user.preferredLanguage = parsed.data.preferredLanguage;
  user.updatedAt = now;

  // Apply referral bonus on first profile completion if code provided and not already referred
  if (parsed.data.referralCode && !user.referredBy && store.referralConfig.enabled) {
    const codeUpper = parsed.data.referralCode.trim().toUpperCase();
    const referrer = store.users.find((u) => u.uid !== user.uid && u.referralCode.toUpperCase() === codeUpper);
    if (referrer) {
      user.referredBy = referrer.referralCode;
      const refereeBonusPaise = Math.max(0, store.referralConfig.refereeBonusInr) * 100;
      const referrerBonusPaise = Math.max(0, store.referralConfig.referrerBonusInr) * 100;
      if (refereeBonusPaise > 0) {
        user.walletBalancePaise += refereeBonusPaise;
        store.walletLedger.push({
          id: `led_${Date.now()}_r1`,
          userId: user.uid,
          type: 'referral_credit',
          amountPaise: refereeBonusPaise,
          balanceAfterPaise: user.walletBalancePaise,
          referenceId: codeUpper,
          description: `Welcome referral bonus (${codeUpper})`,
          createdAt: now,
        });
      }
      const ptsToAdd = Math.max(0, store.referralConfig.pointsPerReferral ?? 50);
      referrer.referralPoints = (referrer.referralPoints || 0) + ptsToAdd;
      if (referrerBonusPaise > 0) {
        referrer.walletBalancePaise += referrerBonusPaise;
        referrer.updatedAt = now;
        store.walletLedger.push({
          id: `led_${Date.now()}_r2`,
          userId: referrer.uid,
          type: 'referral_credit',
          amountPaise: referrerBonusPaise,
          balanceAfterPaise: referrer.walletBalancePaise,
          referenceId: user.uid,
          description: `Referral bonus for ${user.displayName}`,
          createdAt: now,
        });
      } else {
        referrer.updatedAt = now;
      }
      store.referralEvents.push({
        id: `refev_${Date.now()}`,
        referrerUid: referrer.uid,
        referrerEmail: referrer.email,
        refereeUid: user.uid,
        refereeEmail: user.email,
        referralCode: codeUpper,
        rewardInr: store.referralConfig.referrerBonusInr,
        status: 'credited',
        createdAt: now,
      });
    }
  }

  saveStore(store);
  res.json({ user: sanitizePublicUser(user) });
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const user = store.users.find(
    (u) => u.uid === req.user!.uid || u.email.toLowerCase() === req.user!.email.toLowerCase(),
  );
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({ user: sanitizePublicUser(user) });
});

// =========================================================================
// CUSTOMER ACCOUNT SUMMARY, BIRTH PROFILES, ORDERS, BOOKINGS & COUPONS
// =========================================================================

app.post('/api/coupons/validate', (req, res) => {
  const code = String(req.body?.code || '');
  const subtotalInr = Math.max(0, Number(req.body?.subtotalInr) || 0);
  const store = getStore();
  const result = validateAndComputeCoupon(store.coupons, code, subtotalInr);
  if (!result.valid) {
    res.status(400).json({ valid: false, discountInr: 0, error: result.reason });
    return;
  }
  res.json({
    valid: true,
    code: result.coupon!.code,
    description: result.coupon!.description,
    discountInr: result.discountInr,
  });
});

app.get('/api/account/summary', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const uid = req.user!.uid;
  const user = store.users.find((u) => u.uid === uid);
  res.json({
    user: user ? sanitizePublicUser(user) : null,
    birthProfiles: store.birthProfiles.filter((b) => b.userId === uid),
    kundliReports: store.kundliReports.filter((r) => r.userId === uid).slice().reverse(),
    walletLedger: store.walletLedger.filter((l) => l.userId === uid).slice().reverse(),
    orders: store.orders.filter((o) => o.userId === uid).slice().reverse(),
    bookings: store.bookings.filter((b) => b.userId === uid).slice().reverse(),
    paidQuestions: store.paidQuestions.filter((q) => q.userId === uid).slice().reverse(),
    referralEvents: store.referralEvents.filter((r) => r.referrerUid === uid).slice().reverse(),
    referralConfig: store.referralConfig,
  });
});

app.post('/api/account/birth-profiles', requireRegisteredProfile, (req: AuthRequest, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth profile details.' });
    return;
  }
  const store = getStore();
  const report = calculateKundli(parsed.data);
  const moon = report.planets.find((p) => p.planet === 'Moon');
  const now = new Date().toISOString();
  const record = {
    id: `bp_${Date.now()}`,
    userId: req.user!.uid,
    name: parsed.data.name,
    gender: parsed.data.gender || ('unspecified' as const),
    birthDate: parsed.data.birthDate,
    birthTime: parsed.data.birthTime,
    placeName: parsed.data.placeName,
    latitude: parsed.data.latitude,
    longitude: parsed.data.longitude,
    timezone: parsed.data.timezone,
    ayanamsa: report.ayanamsa.key,
    houseSystem: report.houseSystem.key,
    nodeMode: report.nodeMode,
    lagnaSign: report.ascendant.signName,
    moonSign: moon?.signName || '',
    nakshatra: `${moon?.nakshatraName || ''} (Pada ${moon?.pada || 1})`,
    createdAt: now,
  };
  store.birthProfiles.push(record);
  const kundliSummary = {
    id: `kr_${Date.now()}`,
    userId: req.user!.uid,
    profileId: record.id,
    title: `${parsed.data.name} — ${report.ascendant.signName} Lagna`,
    lagnaSign: report.ascendant.signName,
    moonSign: moon?.signName || '',
    nakshatra: `${moon?.nakshatraName || ''} (Pada ${moon?.pada || 1})`,
    ayanamsa: report.ayanamsa.key,
    houseSystem: report.houseSystem.key,
    nodeMode: report.nodeMode,
    summaryJson: JSON.stringify({
      ascendant: report.ascendant,
      planets: report.planets,
      yogas: report.yogas.filter((y) => y.present),
      doshas: report.doshas.filter((d) => d.present),
      currentChain: report.dasha.currentChain,
    }).slice(0, 400000),
    createdAt: now,
  };
  store.kundliReports.push(kundliSummary);
  saveStore(store);
  res.status(201).json({ profile: record, report: kundliSummary });
});

app.delete('/api/account/birth-profiles/:id', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const idx = store.birthProfiles.findIndex((p) => p.id === req.params.id && p.userId === req.user!.uid);
  if (idx === -1) {
    res.status(404).json({ error: 'Profile not found.' });
    return;
  }
  store.birthProfiles.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

// Wishlists (PostgreSQL synced)
app.get('/api/account/wishlists', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const productIds = store.wishlists
    .filter((w) => w.userId === req.user!.uid)
    .map((w) => w.productId);
  res.json({ productIds });
});

app.post('/api/account/wishlists/toggle', requireAuth, (req: AuthRequest, res) => {
  const productId = String(req.body?.productId || '').trim();
  if (!productId) {
    res.status(400).json({ error: 'Product ID is required.' });
    return;
  }
  const store = getStore();
  const idx = store.wishlists.findIndex((w) => w.userId === req.user!.uid && w.productId === productId);
  let saved = false;
  if (idx !== -1) {
    store.wishlists.splice(idx, 1);
    saved = false;
  } else {
    store.wishlists.push({
      id: `${req.user!.uid}_${productId}`,
      userId: req.user!.uid,
      productId,
      createdAt: new Date().toISOString(),
    });
    saved = true;
  }
  saveStore(store);
  const productIds = store.wishlists
    .filter((w) => w.userId === req.user!.uid)
    .map((w) => w.productId);
  res.json({ saved, productIds });
});

// Wallet Atomic Operations & Privacy Deletion Request
app.post('/api/account/wallet/debit', requireAuth, (req: AuthRequest, res) => {
  const schema = z.object({
    amountPaise: z.number().int().min(1).max(50_000_000),
    type: z.enum(['chat_debit', 'call_debit', 'video_debit', 'question_debit', 'booking_debit', 'order_debit']),
    referenceId: z.string().min(1).max(120),
    description: z.string().min(1).max(300),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid wallet debit payload.' });
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (user.walletBalancePaise < parsed.data.amountPaise) {
    res.status(400).json({ error: 'Insufficient wallet balance. Please recharge your wallet.' });
    return;
  }
  const now = new Date().toISOString();
  user.walletBalancePaise -= parsed.data.amountPaise;
  user.updatedAt = now;
  store.walletLedger.push({
    id: `led_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    userId: user.uid,
    type: parsed.data.type,
    amountPaise: -parsed.data.amountPaise,
    balanceAfterPaise: user.walletBalancePaise,
    referenceId: parsed.data.referenceId,
    description: parsed.data.description,
    createdAt: now,
  });
  saveStore(store);
  res.json({ walletBalancePaise: user.walletBalancePaise });
});

app.post('/api/account/wallet/credit', requireAdmin, (req: AuthRequest, res) => {
  const schema = z.object({
    amountPaise: z.number().int().min(1).max(50_000_000),
    type: z.enum(['recharge', 'promo_credit', 'refund']),
    referenceId: z.string().min(1).max(120),
    description: z.string().min(1).max(300),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid wallet credit payload.' });
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const now = new Date().toISOString();
  user.walletBalancePaise += parsed.data.amountPaise;
  user.updatedAt = now;
  store.walletLedger.push({
    id: `led_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    userId: user.uid,
    type: parsed.data.type,
    amountPaise: parsed.data.amountPaise,
    balanceAfterPaise: user.walletBalancePaise,
    referenceId: parsed.data.referenceId,
    description: parsed.data.description,
    createdAt: now,
  });
  saveStore(store);
  res.json({ walletBalancePaise: user.walletBalancePaise });
});

app.post('/api/account/request-deletion', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  user.status = 'deletion_requested';
  user.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ ok: true, user: sanitizePublicUser(user) });
});

// Live Consultation Session Persistence (PostgreSQL synced)
app.post('/api/account/sessions', requireRegisteredProfile, (req: AuthRequest, res) => {
  const schema = z.object({
    astrologerId: z.string().min(1).max(100),
    channel: z.enum(['chat', 'voice', 'video']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid session details.' });
    return;
  }
  const store = getStore();
  const astro = store.astrologers.find((a) => a.id === parsed.data.astrologerId);
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!astro || !user) {
    res.status(404).json({ error: 'Astrologer or user not found.' });
    return;
  }
  const rateInr =
    parsed.data.channel === 'chat'
      ? astro.chatPricePerMin
      : parsed.data.channel === 'voice'
      ? astro.callPricePerMin
      : astro.videoPricePerMin;
  const now = new Date().toISOString();
  const session = {
    id: `sess_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    userId: user.uid,
    userName: user.displayName,
    userEmail: user.email,
    astrologerId: astro.id,
    astrologerName: astro.displayName,
    channel: parsed.data.channel,
    status: 'active' as const,
    ratePerMinPaise: rateInr * 100,
    freeIntroSeconds: store.cmsSettings.freeIntroMinutes * 60,
    billedSeconds: 0,
    totalChargedPaise: 0,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  store.sessions.push(session);
  saveStore(store);
  res.status(201).json({ session });
});

app.get('/api/account/sessions/:id', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const session = store.sessions.find((s) => s.id === req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }
  res.json({ session });
});

// Astrologer Workspace Endpoints
app.get('/api/astrologer/portal', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const isAdm = isAdminRoleOrEmail(req.user!.role, req.user!.email);
  const myAstro =
    store.astrologers.find((a) => a.ownerUid && a.ownerUid === req.user!.uid) ||
    (isAdm ? store.astrologers[0] : undefined);
  if (!isAdm && req.user!.role !== 'astrologer' && !myAstro) {
    res.status(403).json({ error: 'Astrologer portal privileges required.' });
    return;
  }
  const targetAstroId = myAstro?.id || 'ms-bala';
  const sessions = isAdm
    ? store.sessions.slice().reverse().slice(0, 30)
    : store.sessions.filter((s) => s.astrologerId === targetAstroId).slice().reverse().slice(0, 30);
  const paidQuestions = isAdm
    ? store.paidQuestions.slice().reverse().slice(0, 40)
    : store.paidQuestions.filter((q) => q.astrologerId === targetAstroId).slice().reverse().slice(0, 40);

  res.json({
    astrologer: myAstro || null,
    sessions,
    paidQuestions,
  });
});

app.patch('/api/astrologer/portal/availability', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const isAdm = isAdminRoleOrEmail(req.user!.role, req.user!.email);
  const astroId = typeof req.body?.astrologerId === 'string' ? req.body.astrologerId : '';
  const astro =
    store.astrologers.find((a) => a.ownerUid === req.user!.uid) ||
    (isAdm && astroId ? store.astrologers.find((a) => a.id === astroId) : undefined) ||
    (isAdm ? store.astrologers[0] : undefined);

  if (!astro) {
    res.status(403).json({ error: 'Astrologer profile access denied.' });
    return;
  }
  if (typeof req.body?.isOnline === 'boolean') astro.isOnline = req.body.isOnline;
  if (typeof req.body?.bio === 'string' && req.body.bio.trim()) astro.bio = req.body.bio.trim().slice(0, 2000);
  saveStore(store);
  res.json({ astrologer: astro });
});

app.post('/api/astrologer/portal/questions/:id/answer', requireAuth, (req: AuthRequest, res) => {
  const store = getStore();
  const isAdm = isAdminRoleOrEmail(req.user!.role, req.user!.email);
  const myAstro = store.astrologers.find((a) => a.ownerUid === req.user!.uid);
  if (!isAdm && req.user!.role !== 'astrologer' && !myAstro) {
    res.status(403).json({ error: 'Astrologer privileges required.' });
    return;
  }
  const q = store.paidQuestions.find((item) => item.id === req.params.id);
  if (!q) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }
  const ans = String(req.body?.answerText || '').trim();
  if (!ans) {
    res.status(400).json({ error: 'Answer text is required.' });
    return;
  }
  q.answerText = ans.slice(0, 5000);
  q.status = 'answered';
  q.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ question: q });
});

app.post('/api/account/orders', requireRegisteredProfile, (req: AuthRequest, res) => {
  const schema = z.object({
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          qty: z.number().int().min(1).max(25),
        }),
      )
      .min(1),
    shippingAddress: z.string().trim().min(8).max(600),
    couponCode: z.string().trim().max(40).optional(),
    paymentMethod: z.enum(['wallet', 'razorpay', 'cod']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide valid cart items and complete shipping address.' });
    return;
  }

  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }

  const lineItems: Array<{ productId: string; name: string; qty: number; unitPricePaise: number }> = [];
  let subtotalInr = 0;

  for (const item of parsed.data.items) {
    const prod = store.products.find((p) => p.id === item.productId && p.isActive);
    if (!prod) {
      res.status(400).json({ error: `Product ${item.productId} is unavailable.` });
      return;
    }
    if (prod.stock < item.qty) {
      res.status(400).json({ error: `Insufficient stock for ${prod.name}.` });
      return;
    }
    const unitInr = prod.discountPriceInr ?? prod.priceInr;
    subtotalInr += unitInr * item.qty;
    lineItems.push({
      productId: prod.id,
      name: prod.name,
      qty: item.qty,
      unitPricePaise: unitInr * 100,
    });
  }

  let discountInr = 0;
  let appliedCouponCode: string | undefined;
  if (parsed.data.couponCode) {
    const check = validateAndComputeCoupon(store.coupons, parsed.data.couponCode, subtotalInr);
    if (!check.valid || !check.coupon) {
      res.status(400).json({ error: check.reason || 'Invalid coupon code.' });
      return;
    }
    discountInr = check.discountInr;
    appliedCouponCode = check.coupon.code;
    check.coupon.usedCount += 1;
  }

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const taxInr = Math.round((taxableInr * store.cmsSettings.gstPercent) / 100);
  const shippingInr = subtotalInr >= 1500 ? 0 : 80;
  const totalInr = taxableInr + taxInr + shippingInr;
  const totalPaise = totalInr * 100;

  const now = new Date().toISOString();
  const orderId = `ord_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
  const orderNumber = `DM-${String(Date.now()).slice(-6)}`;
  let paymentStatus: 'pending' | 'paid' = 'pending';

  if (parsed.data.paymentMethod === 'wallet') {
    if (user.walletBalancePaise < totalPaise) {
      res.status(400).json({ error: 'Insufficient wallet balance. Please recharge your wallet or choose COD.' });
      return;
    }
    user.walletBalancePaise -= totalPaise;
    user.updatedAt = now;
    paymentStatus = 'paid';
    store.walletLedger.push({
      id: `led_${Date.now()}`,
      userId: user.uid,
      type: 'order_debit',
      amountPaise: -totalPaise,
      balanceAfterPaise: user.walletBalancePaise,
      referenceId: orderId,
      description: `Sacred Store Order ${orderNumber}`,
      createdAt: now,
    });
  }

  // Decrement stock cleanly
  for (const item of parsed.data.items) {
    const prod = store.products.find((p) => p.id === item.productId);
    if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
  }

  const order = {
    id: orderId,
    orderNumber,
    userId: user.uid,
    customerName: user.displayName,
    customerEmail: user.email,
    customerPhone: user.phone,
    items: lineItems,
    subtotalPaise: subtotalInr * 100,
    discountPaise: discountInr * 100,
    taxPaise: taxInr * 100,
    shippingPaise: shippingInr * 100,
    totalPaise,
    couponCode: appliedCouponCode,
    shippingAddress: parsed.data.shippingAddress,
    paymentMethod: parsed.data.paymentMethod,
    paymentStatus,
    orderStatus: 'placed' as const,
    createdAt: now,
    updatedAt: now,
  };

  store.orders.push(order);
  saveStore(store);

  res.status(201).json({
    order,
    walletBalancePaise: user.walletBalancePaise,
  });
});

app.post('/api/account/reviews', requireAuth, (req: AuthRequest, res) => {
  const schema = z.object({
    targetType: z.enum(['astrologer', 'product', 'consultation']),
    targetId: z.string().min(1).max(128),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(5).max(1200),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please write at least 5 characters for your review.' });
    return;
  }
  const store = getStore();
  const review = {
    id: `rev_${Date.now()}`,
    userId: req.user!.uid,
    authorName: req.user!.name || 'Client',
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    isApproved: false,
    createdAt: new Date().toISOString(),
  };
  store.reviews.push(review);
  saveStore(store);
  res.status(201).json({ review });
});

app.post('/api/account/bookings', requireRegisteredProfile, (req: AuthRequest, res) => {
  const schema = z.object({
    astrologerId: z.string().min(1).max(100),
    packageTitle: z.string().min(1).max(160),
    channel: z.enum(['phone', 'voice', 'video', 'in_person']),
    scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    scheduledTime: z.string().min(4).max(16),
    durationMinutes: z.number().int().min(5).max(180),
    amountInr: z.number().int().min(0).max(100000),
    notes: z.string().max(1000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid appointment booking details.' });
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  const astro = store.astrologers.find((a) => a.id === parsed.data.astrologerId);
  if (!user || !astro) {
    res.status(404).json({ error: 'Astrologer or account not found.' });
    return;
  }
  const slotKey = `${astro.id}_${parsed.data.scheduledDate}_${parsed.data.scheduledTime.replace(':', '')}`;
  if (store.bookings.some((b) => b.slotKey === slotKey && b.status !== 'cancelled' && b.status !== 'refunded')) {
    res.status(409).json({ error: 'This time slot is already booked. Please select another time.' });
    return;
  }
  const amountPaise = parsed.data.amountInr * 100;
  if (user.walletBalancePaise < amountPaise) {
    res.status(400).json({ error: 'Insufficient wallet balance. Please recharge your wallet first.' });
    return;
  }
  const now = new Date().toISOString();
  const bookingId = `bk_${Date.now()}`;
  user.walletBalancePaise -= amountPaise;
  user.updatedAt = now;
  store.walletLedger.push({
    id: `led_${Date.now()}`,
    userId: user.uid,
    type: 'booking_debit',
    amountPaise: -amountPaise,
    balanceAfterPaise: user.walletBalancePaise,
    referenceId: bookingId,
    description: `${parsed.data.packageTitle} with ${astro.displayName}`,
    createdAt: now,
  });
  const booking = {
    id: bookingId,
    userId: user.uid,
    customerName: user.displayName,
    customerEmail: user.email,
    astrologerId: astro.id,
    astrologerName: astro.displayName,
    packageTitle: parsed.data.packageTitle,
    channel: parsed.data.channel,
    slotKey,
    scheduledDate: parsed.data.scheduledDate,
    scheduledTime: parsed.data.scheduledTime,
    durationMinutes: parsed.data.durationMinutes,
    amountPaise,
    status: 'confirmed' as const,
    notes: parsed.data.notes,
    createdAt: now,
    updatedAt: now,
  };
  store.bookings.push(booking);
  saveStore(store);
  res.status(201).json({ booking, walletBalancePaise: user.walletBalancePaise });
});

app.post('/api/account/questions', requireRegisteredProfile, (req: AuthRequest, res) => {
  const schema = z.object({
    astrologerId: z.string().min(1).max(100),
    category: z.string().min(1).max(60),
    packageCode: z.string().min(1).max(60),
    questionText: z.string().trim().min(5).max(4000),
    birthSummary: z.string().max(500).optional(),
    amountInr: z.number().int().min(0).max(100000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete your birth details and question.' });
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.user!.uid);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const amountPaise = parsed.data.amountInr * 100;
  if (user.walletBalancePaise < amountPaise) {
    res.status(400).json({ error: 'Insufficient wallet balance. Please recharge your wallet first.' });
    return;
  }
  const now = new Date().toISOString();
  const qId = `pq_${Date.now()}`;
  user.walletBalancePaise -= amountPaise;
  user.updatedAt = now;
  store.walletLedger.push({
    id: `led_${Date.now()}`,
    userId: user.uid,
    type: 'question_debit',
    amountPaise: -amountPaise,
    balanceAfterPaise: user.walletBalancePaise,
    referenceId: qId,
    description: `Paid Question (${parsed.data.packageCode})`,
    createdAt: now,
  });
  const question = {
    id: qId,
    userId: user.uid,
    customerName: user.displayName,
    astrologerId: parsed.data.astrologerId,
    category: parsed.data.category,
    packageCode: parsed.data.packageCode,
    questionText: parsed.data.questionText,
    birthSummary: parsed.data.birthSummary,
    amountPaise,
    status: 'paid' as const,
    createdAt: now,
    updatedAt: now,
  };
  store.paidQuestions.push(question);
  saveStore(store);
  res.status(201).json({ question, walletBalancePaise: user.walletBalancePaise });
});

// Local Place Search (Pan-India 4,200+ cities & global diaspora — no external geolocation API required)
app.get('/api/places/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const requestedLimit = Number(req.query.limit);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 30;
  res.json({
    places: searchPlaces(q, limit),
    totalIndiaCities: TOTAL_INDIA_PLACES_COUNT,
  });
});

// Online & Offline Hawan / Maa Baglamukhi Hawan Sankalpa Booking Request
const hawanInquirySchema = z.object({
  category: z.enum(['vedic_hawan', 'baglamukhi_hawan']),
  ritualId: z.string().min(2).max(100),
  ritualTitle: z.string().min(2).max(160),
  mode: z.enum(['online', 'offline']),
  yajamanaName: z.string().min(2).max(120),
  phone: z.string().min(7).max(24),
  gotra: z.string().max(100).optional(),
  nakshatraOrRashi: z.string().max(100).optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cityOrLocation: z.string().min(2).max(200),
  samagriByPandit: z.boolean().optional(),
  notes: z.string().max(1000).optional(),
});

app.post('/api/hawan/inquiry', (req, res) => {
  const parsed = hawanInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required Sankalpa and contact fields.' });
    return;
  }
  const store = getStore();
  const prefix = parsed.data.category === 'baglamukhi_hawan' ? 'DM-BGL' : 'DM-HWN';
  const referenceId = `${prefix}-${Date.now().toString(36).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  store.hawanInquiries.push({
    referenceId,
    ...parsed.data,
    status: 'new',
    createdAt,
  });
  saveStore(store);

  res.status(201).json({
    ok: true,
    referenceId,
    createdAt,
    deskPhone: store.cmsSettings.contactPhone,
    message: `${parsed.data.ritualTitle} (${parsed.data.mode === 'online' ? 'Online Live Sankalpa' : 'Offline On-Site Pandit'}) request registered. Our consultation desk (${store.cmsSettings.contactPhone}) will confirm Shubh Muhurta and Samagri details shortly.`,
  });
});

// =========================================================================
// PUBLIC FREE VEDIC ASTROLOGY ENDPOINTS & GATED PDF EXPORT
// =========================================================================

app.post('/api/astrology/kundli', (req, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth details provided.', details: parsed.error.flatten() });
    return;
  }
  try {
    const report = calculateKundli(parsed.data);
    res.json({ report });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to compute Kundli.' });
  }
});

app.post('/api/astrology/baby-name', (req, res) => {
  const parsed = babyNameCalcSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid baby birth details provided.', details: parsed.error.flatten() });
    return;
  }
  try {
    const result = computeBabyNakshatraDetails(parsed.data);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to compute baby Nakshatra.' });
  }
});

app.post('/api/astrology/sade-sati', (req, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth details provided.', details: parsed.error.flatten() });
    return;
  }
  try {
    const report = calculateKundli(parsed.data);
    const moon = report.planets.find((p) => p.planet === 'Moon')!;
    res.json({
      sadeSatiReport: report.sadeSatiReport,
      chartSummary: {
        name: report.input.name,
        lagna: report.ascendant.signName,
        moonSign: moon.signName,
        moonSignIndex: moon.signIndex,
        nakshatra: `${moon.nakshatraName} (Pada ${moon.pada})`,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to compute Sade Sati report.' });
  }
});

app.post('/api/astrology/varshaphal', (req, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth details provided.', details: parsed.error.flatten() });
    return;
  }
  try {
    const targetYear = parsed.data.varshaphalYear ?? new Date().getUTCFullYear();
    const report = calculateKundli({ ...parsed.data, varshaphalYear: targetYear });
    const moon = report.planets.find((p) => p.planet === 'Moon');
    res.json({
      varshaphal: report.varshaphal,
      chartSummary: {
        name: report.input.name,
        lagna: report.ascendant.signName,
        moonSign: moon?.signName || '',
      },
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to compute Varshaphal chart.' });
  }
});

app.post('/api/astrology/lal-kitab', (req, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth details provided.', details: parsed.error.flatten() });
    return;
  }
  try {
    const report = calculateKundli(parsed.data);
    const moon = report.planets.find((p) => p.planet === 'Moon');
    res.json({
      lalKitab: report.lalKitab,
      chartSummary: {
        name: report.input.name,
        lagna: report.ascendant.signName,
        moonSign: moon?.signName || '',
      },
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to compute Lal Kitab report.' });
  }
});

app.post('/api/astrology/kundli/pdf', requireRegisteredProfile, async (req: AuthRequest, res) => {
  const parsed = kundliSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid birth details provided.' });
    return;
  }
  try {
    const store = getStore();
    const report = calculateKundli(parsed.data);
    const brandName =
      typeof req.body.brandName === 'string' && req.body.brandName.trim()
        ? req.body.brandName.trim().slice(0, 80)
        : store.cmsSettings.brandName;
    const language = (req.body.language === 'hi' ? 'hi' : 'en') as 'en' | 'hi';
    const pdfBuffer = await generateKundliPdfBuffer(report, brandName, language);
    const safeName = parsed.data.name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'kundli';
    const langLabel = language === 'hi' ? 'Hindi' : 'English';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}_kundli_${langLabel}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate Kundli PDF.' });
  }
});

app.post('/api/astrology/panchang', (req, res) => {
  const schema = z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    timezone: z.string().min(2).max(80),
    placeLabel: z.string().min(1).max(200),
    ayanamsa: z.enum(['lahiri', 'raman', 'krishnamurti', 'fagan_bradley', 'yukteshwar', 'true_citra']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid Panchang parameters.' });
    return;
  }
  try {
    const panchang = calculatePanchang(parsed.data);
    res.json({ panchang });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Panchang calculation failed.' });
  }
});

app.post('/api/astrology/matching', (req, res) => {
  const schema = z.object({
    bride: kundliSchema,
    groom: kundliSchema,
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid partner birth details.' });
    return;
  }
  try {
    const brideKundli = calculateKundli(parsed.data.bride);
    const groomKundli = calculateKundli(parsed.data.groom);
    const brideMoon = brideKundli.planets.find((p) => p.planet === 'Moon')!;
    const groomMoon = groomKundli.planets.find((p) => p.planet === 'Moon')!;
    const brideMangal = brideKundli.doshas.find((d) => d.name.includes('Mangal'))?.present ?? false;
    const groomMangal = groomKundli.doshas.find((d) => d.name.includes('Mangal'))?.present ?? false;

    const matching = calculateAshtakoota({
      brideMoonLon: brideMoon.siderealLongitude,
      groomMoonLon: groomMoon.siderealLongitude,
      brideManglik: brideMangal,
      groomManglik: groomMangal,
    });

    res.json({
      matching,
      brideSummary: {
        name: brideKundli.input.name,
        lagna: brideKundli.ascendant.signName,
        rashi: brideMoon.signName,
        nakshatra: `${brideMoon.nakshatraName} (Pada ${brideMoon.pada})`,
        manglik: brideMangal,
      },
      groomSummary: {
        name: groomKundli.input.name,
        lagna: groomKundli.ascendant.signName,
        rashi: groomMoon.signName,
        nakshatra: `${groomMoon.nakshatraName} (Pada ${groomMoon.pada})`,
        manglik: groomMangal,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Kundli matching failed.' });
  }
});

app.post('/api/astrology/numerology', (req, res) => {
  const schema = z.object({
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    name: z.string().min(1).max(120),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide valid birthDate (YYYY-MM-DD) and name.' });
    return;
  }
  res.json({ numerology: calculateNumerology(parsed.data.birthDate, parsed.data.name) });
});

app.post('/api/astrology/calculators', (req, res) => {
  const { tool } = req.body ?? {};
  try {
    if (tool === 'mobile') {
      return res.json({ result: calculateMobileNumerology(String(req.body.mobile || '')) });
    }
    if (tool === 'vehicle') {
      return res.json({ result: calculateVehicleNumerology(String(req.body.registration || '')) });
    }
    if (tool === 'flames') {
      return res.json({ result: calculateFlames(String(req.body.nameA || ''), String(req.body.nameB || '')) });
    }
    if (tool === 'age') {
      return res.json({ result: calculateAgeDetailed(String(req.body.birthDate || ''), req.body.referenceDate) });
    }
    if (tool === 'moon_phase') {
      return res.json({ result: calculateMoonPhaseLive(req.body.dateIso) });
    }
    if (tool === 'love') {
      return res.json({
        result: calculateLoveCompatibility(
          String(req.body.nameA || ''),
          String(req.body.nameB || ''),
          req.body.dobA ? String(req.body.dobA) : undefined,
          req.body.dobB ? String(req.body.dobB) : undefined,
        ),
      });
    }
    if (tool === 'friendship') {
      return res.json({
        result: calculateFriendshipCompatibility(
          String(req.body.nameA || ''),
          String(req.body.nameB || ''),
          req.body.dobA ? String(req.body.dobA) : undefined,
          req.body.dobB ? String(req.body.dobB) : undefined,
        ),
      });
    }
    if (tool === 'name_compatibility') {
      return res.json({
        result: calculateNameCompatibility(String(req.body.nameA || ''), String(req.body.nameB || '')),
      });
    }
    if (tool === 'lucky_name') {
      return res.json({
        result: calculateLuckyNameNumerology(String(req.body.name || ''), String(req.body.birthDate || '')),
      });
    }
    return res.status(400).json({ error: 'Unsupported calculator tool.' });
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Calculator error.' });
  }
});

// Live Swiss Ephemeris Transit Snapshots (used on Hero Planetary Orbit)
app.get('/api/astrology/transits', (_req, res) => {
  const swe = getSweRaw();
  setAyanamsaMode('lahiri');
  const now = new Date();
  const jd = swe.julday(
    now.getUTCFullYear(),
    now.getUTCMonth() + 1,
    now.getUTCDate(),
    now.getUTCHours() + now.getUTCMinutes() / 60,
    SE.GREG_CAL,
  );
  const flags = SE.FLG_SWIEPH | SE.FLG_SPEED | SE.FLG_SIDEREAL;
  const bodies = [
    { name: 'Sun', id: SE.SUN },
    { name: 'Moon', id: SE.MOON },
    { name: 'Mars', id: SE.MARS },
    { name: 'Mercury', id: SE.MERCURY },
    { name: 'Jupiter', id: SE.JUPITER },
    { name: 'Venus', id: SE.VENUS },
    { name: 'Saturn', id: SE.SATURN },
    { name: 'Rahu', id: SE.MEAN_NODE },
  ];
  const positions = bodies.map((b) => {
    const c = swe.calcUt(jd, b.id, flags);
    const lon = normalizeDeg(c.longitude);
    const signIdx = Math.floor(lon / 30) % 12;
    const nakIdx = Math.min(26, Math.floor(lon / (360 / 27)));
    return {
      planet: b.name,
      siderealLongitude: Number(lon.toFixed(4)),
      signIndex: signIdx,
      signName: RASHIS[signIdx].name,
      signEnglish: RASHIS[signIdx].english,
      degreeInSign: Number((lon - signIdx * 30).toFixed(2)),
      nakshatra: NAKSHATRAS[nakIdx].name,
      isRetrograde: b.name === 'Rahu' ? true : c.speedLong < 0,
    };
  });
  res.json({
    calculatedAtIso: now.toISOString(),
    ephemerisVersion: getSwephVersion(),
    ayanamsa: 'Lahiri (Chitrapaksha)',
    positions,
  });
});

// Dynamic Swiss Ephemeris Annual Hindu Calendar (2026 & 2027 Ekadashi, Purnima, Sankranti, Eclipses & Muhurats)
app.get('/api/astrology/annual-calendar', (req, res) => {
  const rawYear = Number(req.query.year || 2026);
  const year: 2026 | 2027 = rawYear === 2027 ? 2027 : 2026;
  try {
    const calendar = getAnnualCalendar(year);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(calendar);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to compute annual calendar.' });
  }
});

// Live Swiss Ephemeris Vedic Horoscope (Today, Tomorrow, Yesterday, Weekly, Monthly, Yearly)
app.get('/api/astrology/horoscope', (req, res) => {
  try {
    const rawSign = typeof req.query.sign === 'string' ? req.query.sign.trim() : 'Mesha';
    const rawPeriod = typeof req.query.period === 'string' ? req.query.period.trim().toLowerCase() : '';
    const rawDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';

    let refDate = new Date();
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      const parsed = new Date(`${rawDate}T06:30:00.000Z`);
      if (!Number.isNaN(parsed.getTime())) refDate = parsed;
    }

    const validPeriods: HoroscopePeriodKey[] = ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'];
    if (rawSign.toLowerCase() === 'all') {
      const dailyAll = computeDailyOverviewAllSigns(refDate);
      res.json({
        calculatedAtIso: refDate.toISOString(),
        ephemerisVersion: getSwephVersion(),
        ayanamsa: 'Lahiri (Chitrapaksha)',
        dailyAll,
      });
      return;
    }

    const matchedRashi =
      RASHIS.find((r) => r.name.toLowerCase() === rawSign.toLowerCase() || r.english.toLowerCase() === rawSign.toLowerCase()) ||
      RASHIS[0];

    if (validPeriods.includes(rawPeriod as HoroscopePeriodKey)) {
      const forecast = computeHoroscopeForSignAndPeriod(matchedRashi.name, rawPeriod as HoroscopePeriodKey, refDate);
      res.json({
        sign: matchedRashi.name,
        calculatedAtIso: refDate.toISOString(),
        ephemerisVersion: getSwephVersion(),
        ayanamsa: 'Lahiri (Chitrapaksha)',
        forecast,
      });
      return;
    }

    const periods = computeAllHoroscopePeriodsForSign(matchedRashi.name, refDate);
    res.json({
      sign: matchedRashi.name,
      calculatedAtIso: refDate.toISOString(),
      ephemerisVersion: getSwephVersion(),
      ayanamsa: 'Lahiri (Chitrapaksha)',
      periods,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to compute horoscope.' });
  }
});

// Dynamic Custom Social Sharing Graphic (1200x630 PNG & SVG OpenGraph Cards)
app.get('/api/og/horoscope.png', (req, res) => {
  try {
    const store = getStore();
    const sign = typeof req.query.sign === 'string' ? req.query.sign : 'all';
    const period = typeof req.query.period === 'string' ? req.query.period : 'daily';
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    const pngBuffer = renderHoroscopeOgPng({
      sign,
      period,
      date,
      domainLabel: store.cmsSettings.domain || 'dashamarg.com',
    });
    res.set({
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=1800',
    });
    res.send(pngBuffer);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to render social card.' });
  }
});

app.get('/api/og/horoscope.svg', (req, res) => {
  try {
    const store = getStore();
    const sign = typeof req.query.sign === 'string' ? req.query.sign : 'all';
    const period = typeof req.query.period === 'string' ? req.query.period : 'daily';
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    const svg = buildHoroscopeOgSvg({
      sign,
      period,
      date,
      domainLabel: store.cmsSettings.domain || 'dashamarg.com',
    });
    res.set({
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    });
    res.send(svg);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to render SVG social card.' });
  }
});

// =========================================================================
// COMPLETE RBAC ADMIN PANEL ENDPOINTS
// =========================================================================

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const store = getStore();
  const revenuePaise =
    store.orders
      .filter((o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'returned')
      .reduce((acc, o) => acc + o.totalPaise, 0) +
    store.bookings.filter((b) => b.status !== 'cancelled').reduce((acc, b) => acc + b.amountPaise, 0) +
    store.paidQuestions.reduce((acc, q) => acc + q.amountPaise, 0);

  res.json({
    databaseInfo: {
      primaryDatabase: isPostgresActive()
        ? 'PostgreSQL (Drizzle ORM — Connected)'
        : 'PostgreSQL Schema Ready (Set DATABASE_URL in .env to connect live PostgreSQL)',
      authentication: 'Server Scrypt Password Hash + HMAC-SHA256 Sessions',
      serverStore: isPostgresActive()
        ? 'PostgreSQL + Local JSON Mirror (data/dashamarg-store.json)'
        : 'Express Persistent Store (data/dashamarg-store.json)',
      ephemerisEngine: `Swiss Ephemeris C Library v${getSwephVersion()}`,
    },
    counts: {
      customers: store.users.filter((u) => u.role === 'customer').length,
      totalAccounts: store.users.length,
      astrologersVerified: store.astrologers.filter((a) => a.verificationStatus === 'verified').length,
      astrologersPending: store.astrologers.filter((a) => a.verificationStatus === 'pending').length,
      activeSessions: store.sessions.filter((s) => s.status === 'active').length,
      totalSessions: store.sessions.length,
      bookings: store.bookings.length,
      paidQuestions: store.paidQuestions.length,
      hawanInquiries: store.hawanInquiries.length,
      orders: store.orders.length,
      products: store.products.length,
      servicesTotal:
        store.consultationPackages.length +
        store.spiritualServices.length +
        store.questionPackages.length +
        store.vedicHawanPackages.length +
        store.baglamukhiHawanPackages.length,
      activeCampaigns: store.campaigns.filter((c) => c.isActive).length,
      activeCoupons: store.coupons.filter((c) => c.isActive).length,
      referralsCredited: store.referralEvents.length,
      pendingReviews: store.reviews.filter((r) => !r.isApproved).length,
      revenuePaise,
    },
    settings: store.cmsSettings,
    reviews: store.reviews.slice().reverse(),
  });
});

// Customer Management
app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    customers: store.users.map(sanitizePublicUser),
  });
});

app.patch('/api/admin/customers/:uid', requireAdmin, (req, res) => {
  const schema = z.object({
    status: z.enum(['active', 'suspended', 'deletion_requested']).optional(),
    role: z.enum(['customer', 'astrologer', 'admin', 'super_admin', 'shop_manager', 'support', 'finance', 'content_manager']).optional(),
    walletAdjustmentInr: z.number().min(-50000).max(50000).optional(),
    adjustmentNote: z.string().max(240).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid customer update payload.' });
    return;
  }
  const store = getStore();
  const user = store.users.find((u) => u.uid === req.params.uid);
  if (!user) {
    res.status(404).json({ error: 'Customer not found.' });
    return;
  }
  const now = new Date().toISOString();
  if (parsed.data.status) user.status = parsed.data.status;
  if (parsed.data.role) user.role = parsed.data.role;
  if (typeof parsed.data.walletAdjustmentInr === 'number' && parsed.data.walletAdjustmentInr !== 0) {
    const deltaPaise = Math.round(parsed.data.walletAdjustmentInr * 100);
    const nextBalance = Math.max(0, user.walletBalancePaise + deltaPaise);
    const appliedDelta = nextBalance - user.walletBalancePaise;
    user.walletBalancePaise = nextBalance;
    store.walletLedger.push({
      id: `led_${Date.now()}`,
      userId: user.uid,
      type: 'admin_adjustment',
      amountPaise: appliedDelta,
      balanceAfterPaise: nextBalance,
      referenceId: 'admin_console',
      description: parsed.data.adjustmentNote || 'Admin wallet adjustment',
      createdAt: now,
    });
  }
  user.updatedAt = now;
  saveStore(store);
  res.json({ customer: sanitizePublicUser(user) });
});

// Astrologer Verification & Approval
app.get('/api/admin/astrologers', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({ astrologers: store.astrologers });
});

app.post('/api/admin/astrologers', requireAdmin, (req, res) => {
  const schema = z.object({
    displayName: z.string().trim().min(2).max(120),
    bio: z.string().trim().min(5).max(2000),
    phone: z.string().max(30).optional(),
    city: z.string().max(100).optional(),
    credentials: z.string().max(200).optional(),
    specializations: z.array(z.string()).min(1).optional(),
    languages: z.array(z.string()).min(1).optional(),
    chatPricePerMin: z.number().int().min(1).max(1000),
    callPricePerMin: z.number().int().min(1).max(1000),
    videoPricePerMin: z.number().int().min(1).max(1000),
    commissionPercent: z.number().int().min(0).max(100).optional(),
    verificationStatus: z.enum(['verified', 'pending', 'rejected']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete astrologer profile fields.' });
    return;
  }
  const store = getStore();
  const slug = createUniqueSlug(
    parsed.data.displayName,
    store.astrologers.map((a) => a.slug),
  );
  const astro: ManagedAstrologer = {
    id: `${slug}-${Date.now().toString(36)}`,
    slug,
    displayName: parsed.data.displayName,
    bio: parsed.data.bio,
    imageUrl: '/src/assets/images/astrologer_ms_bala_1797346457086.jpg',
    specializations: parsed.data.specializations || ['Vedic Astrology'],
    languages: parsed.data.languages || ['English', 'Hindi'],
    consultationFormats: ['chat', 'voice', 'video', 'in_person'],
    chatPricePerMin: parsed.data.chatPricePerMin,
    callPricePerMin: parsed.data.callPricePerMin,
    videoPricePerMin: parsed.data.videoPricePerMin,
    isOnline: true,
    isFeatured: false,
    isActive: parsed.data.verificationStatus !== 'rejected',
    completedConsultations: 0,
    ratingAvg: null,
    ratingCount: 0,
    commissionPercent: parsed.data.commissionPercent ?? 70,
    scheduleNote: 'Mon–Sat · Online & Appointment',
    verificationStatus: parsed.data.verificationStatus || 'verified',
    verificationNotes: 'Added via Admin Console.',
    credentials: parsed.data.credentials || '',
    phone: parsed.data.phone || '73801-23661',
    city: parsed.data.city || 'India & Worldwide Online',
  };
  store.astrologers.push(astro);
  saveStore(store);
  res.status(201).json({ astrologer: astro });
});

app.patch('/api/admin/astrologers/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const astro = store.astrologers.find((a) => a.id === req.params.id);
  if (!astro) {
    res.status(404).json({ error: 'Astrologer not found.' });
    return;
  }
  const b = req.body ?? {};
  if (typeof b.slug === 'string' && b.slug.trim()) {
    const cleanNextSlug = createUniqueSlug(
      b.slug.trim(),
      store.astrologers.filter((a) => a.id !== astro.id).map((a) => a.slug),
    );
    if (cleanNextSlug !== astro.slug) {
      const oldPath = `/astrologers/${astro.slug}`;
      const newPath = `/astrologers/${cleanNextSlug}`;
      const nowIso = new Date().toISOString();
      store.seoRedirects = (store.seoRedirects || []).filter((r) => r.fromPath !== oldPath);
      store.seoRedirects.unshift({
        id: `redir-astro-${Date.now().toString(36)}`,
        fromPath: oldPath,
        toPath: newPath,
        statusCode: 301,
        isActive: true,
        hits: 0,
        note: `Auto-created when astrologer "${astro.displayName}" slug changed`,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      astro.slug = cleanNextSlug;
    }
  }
  if (b.verificationStatus && ['verified', 'pending', 'rejected'].includes(b.verificationStatus)) {
    astro.verificationStatus = b.verificationStatus;
    if (b.verificationStatus === 'rejected') astro.isActive = false;
    if (b.verificationStatus === 'verified') astro.isActive = true;
  }
  if (typeof b.verificationNotes === 'string') astro.verificationNotes = b.verificationNotes.slice(0, 500);
  if (typeof b.isOnline === 'boolean') astro.isOnline = b.isOnline;
  if (typeof b.isFeatured === 'boolean') astro.isFeatured = b.isFeatured;
  if (typeof b.isActive === 'boolean') astro.isActive = b.isActive;
  if (typeof b.chatPricePerMin === 'number') astro.chatPricePerMin = Math.max(1, b.chatPricePerMin);
  if (typeof b.callPricePerMin === 'number') astro.callPricePerMin = Math.max(1, b.callPricePerMin);
  if (typeof b.videoPricePerMin === 'number') astro.videoPricePerMin = Math.max(1, b.videoPricePerMin);
  if (typeof b.commissionPercent === 'number') {
    astro.commissionPercent = Math.min(100, Math.max(0, b.commissionPercent));
  }
  saveStore(store);
  res.json({ astrologer: astro });
});

// Live Consultation & Hawan Monitoring
app.get('/api/admin/consultations', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    sessions: store.sessions.slice().reverse(),
    bookings: store.bookings.slice().reverse(),
    paidQuestions: store.paidQuestions.slice().reverse(),
    hawanInquiries: store.hawanInquiries.slice().reverse(),
  });
});

app.patch('/api/admin/consultations/sessions/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const sess = store.sessions.find((s) => s.id === req.params.id);
  if (!sess) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }
  if (req.body?.status && ['active', 'ended', 'cancelled', 'rejected'].includes(req.body.status)) {
    sess.status = req.body.status;
    sess.updatedAt = new Date().toISOString();
    if (sess.status === 'ended') {
      io.to(`session:${sess.id}`).emit('session:ended', {
        sessionId: sess.id,
        elapsedSeconds: sess.billedSeconds,
        billableSeconds: sess.billedSeconds,
        totalChargedPaise: sess.totalChargedPaise,
      });
    }
  }
  saveStore(store);
  res.json({ session: sess });
});

app.patch('/api/admin/consultations/bookings/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const bk = store.bookings.find((b) => b.id === req.params.id);
  if (!bk) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  if (req.body?.status && ['confirmed', 'rescheduled', 'completed', 'cancelled', 'refunded'].includes(req.body.status)) {
    bk.status = req.body.status;
    bk.updatedAt = new Date().toISOString();
  }
  saveStore(store);
  res.json({ booking: bk });
});

app.patch('/api/admin/consultations/questions/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const q = store.paidQuestions.find((item) => item.id === req.params.id);
  if (!q) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }
  if (typeof req.body?.answerText === 'string' && req.body.answerText.trim()) {
    q.answerText = req.body.answerText.trim();
    q.status = 'answered';
  }
  if (req.body?.status && ['paid', 'assigned', 'in_progress', 'answered', 'closed', 'refunded'].includes(req.body.status)) {
    q.status = req.body.status;
  }
  q.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ question: q });
});

app.patch('/api/admin/consultations/hawans/:referenceId', requireAdmin, (req, res) => {
  const store = getStore();
  const h = store.hawanInquiries.find((item) => item.referenceId === req.params.referenceId);
  if (!h) {
    res.status(404).json({ error: 'Hawan inquiry not found.' });
    return;
  }
  if (req.body?.status && ['new', 'confirmed', 'completed', 'cancelled'].includes(req.body.status)) {
    h.status = req.body.status;
  }
  saveStore(store);
  res.json({ inquiry: h });
});

// Promotional Campaigns
app.get('/api/admin/campaigns', requireAdmin, (_req, res) => {
  res.json({ campaigns: getStore().campaigns });
});

app.post('/api/admin/campaigns', requireAdmin, (req, res) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(120),
    badge: z.string().trim().min(1).max(40),
    message: z.string().trim().min(4).max(300),
    discountPercent: z.number().int().min(0).max(90).optional(),
    couponCode: z.string().trim().max(40).optional(),
    ctaLabel: z.string().trim().max(60).optional(),
    ctaPath: z.string().trim().max(120).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid promotional campaign details.' });
    return;
  }
  const store = getStore();
  const camp = {
    id: `camp_${Date.now()}`,
    title: parsed.data.title,
    badge: parsed.data.badge.toUpperCase(),
    message: parsed.data.message,
    discountPercent: parsed.data.discountPercent ?? 0,
    couponCode: parsed.data.couponCode?.toUpperCase() || '',
    ctaLabel: parsed.data.ctaLabel || 'Explore Now',
    ctaPath: parsed.data.ctaPath || '/shop',
    startDate: parsed.data.startDate || new Date().toISOString().slice(0, 10),
    endDate: parsed.data.endDate || '2027-12-31',
    isActive: parsed.data.isActive ?? true,
    createdAt: new Date().toISOString(),
  };
  store.campaigns.unshift(camp);
  saveStore(store);
  res.status(201).json({ campaign: camp });
});

app.patch('/api/admin/campaigns/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const camp = store.campaigns.find((c) => c.id === req.params.id);
  if (!camp) {
    res.status(404).json({ error: 'Campaign not found.' });
    return;
  }
  if (typeof req.body?.isActive === 'boolean') camp.isActive = req.body.isActive;
  if (typeof req.body?.title === 'string') camp.title = req.body.title;
  if (typeof req.body?.message === 'string') camp.message = req.body.message;
  saveStore(store);
  res.json({ campaign: camp });
});

app.delete('/api/admin/campaigns/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = store.campaigns.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Campaign not found.' });
    return;
  }
  store.campaigns.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

// Coupons & Referral System
app.get('/api/admin/coupons', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    coupons: store.coupons,
    referralConfig: store.referralConfig,
    referralEvents: store.referralEvents.slice().reverse(),
  });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const schema = z.object({
    code: z.string().trim().min(3).max(32),
    description: z.string().trim().min(2).max(240),
    discountType: z.enum(['percent', 'flat']),
    discountValue: z.number().int().min(1).max(10000),
    minOrderInr: z.number().int().min(0).max(100000),
    maxUses: z.number().int().min(1).max(100000),
    expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid coupon fields.' });
    return;
  }
  const store = getStore();
  const code = parsed.data.code.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (store.coupons.some((c) => c.code === code)) {
    res.status(409).json({ error: 'Coupon code already exists.' });
    return;
  }
  const coupon = {
    id: `coup_${Date.now()}`,
    code,
    description: parsed.data.description,
    discountType: parsed.data.discountType,
    discountValue: parsed.data.discountType === 'percent' ? Math.min(90, parsed.data.discountValue) : parsed.data.discountValue,
    minOrderInr: parsed.data.minOrderInr,
    maxUses: parsed.data.maxUses,
    usedCount: 0,
    expiresAt: parsed.data.expiresAt,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  store.coupons.unshift(coupon);
  saveStore(store);
  res.status(201).json({ coupon });
});

app.patch('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const coupon = store.coupons.find((c) => c.id === req.params.id);
  if (!coupon) {
    res.status(404).json({ error: 'Coupon not found.' });
    return;
  }
  if (typeof req.body?.isActive === 'boolean') coupon.isActive = req.body.isActive;
  saveStore(store);
  res.json({ coupon });
});

app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = store.coupons.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Coupon not found.' });
    return;
  }
  store.coupons.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

app.patch('/api/admin/referrals', requireAdmin, (req, res) => {
  const schema = z.object({
    enabled: z.boolean(),
    referrerBonusInr: z.number().int().min(0).max(10000),
    refereeBonusInr: z.number().int().min(0).max(10000),
    minQualifyingSpendInr: z.number().int().min(0).max(50000),
    termsNote: z.string().trim().min(4).max(400),
    pointsPerReferral: z.number().int().min(0).max(10000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid referral settings.' });
    return;
  }
  const store = getStore();
  store.referralConfig = parsed.data;
  saveStore(store);
  res.json({ referralConfig: store.referralConfig });
});

// Product Management
app.get('/api/admin/products', requireAdmin, (_req, res) => {
  res.json({ products: getStore().products });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(180),
    category: z.string().trim().min(2).max(80),
    sku: z.string().trim().min(2).max(60),
    description: z.string().trim().min(5).max(4000),
    priceInr: z.number().int().min(1).max(1000000),
    discountPriceInr: z.number().int().min(0).max(1000000).optional(),
    stock: z.number().int().min(0).max(100000),
    imageUrl: z.string().max(500).optional(),
    material: z.string().max(120).optional(),
    origin: z.string().max(120).optional(),
    weight: z.string().max(60).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product fields.' });
    return;
  }
  const store = getStore();
  const slug = createUniqueSlug(
    parsed.data.name,
    store.products.map((p) => p.slug),
  );
  const safeImageUrl = sanitizeAssetOrLinkUrl(parsed.data.imageUrl);
  const product = {
    id: `prod-${slug}-${Date.now().toString(36)}`,
    slug,
    name: parsed.data.name,
    category: parsed.data.category,
    sku: parsed.data.sku.toUpperCase(),
    description: parsed.data.description,
    priceInr: parsed.data.priceInr,
    discountPriceInr:
      parsed.data.discountPriceInr && parsed.data.discountPriceInr > 0 ? parsed.data.discountPriceInr : undefined,
    stock: parsed.data.stock,
    imageUrl: safeImageUrl || '/src/assets/images/product_rudraksha_mala_1797346460799.jpg',
    material: parsed.data.material?.trim() || 'Traditional Vedic Grade',
    origin: parsed.data.origin?.trim() || 'India',
    weight: parsed.data.weight?.trim() || 'Standard',
    dimensions: 'Standard',
    shippingInfo: 'Dispatched from Mohali/Chandigarh within 2 business days.',
    returnPolicy: '7-day unused return policy.',
    isActive: true,
  };
  store.products.unshift(product);
  saveStore(store);
  res.status(201).json({ product });
});

app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const prod = store.products.find((p) => p.id === req.params.id);
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const b = req.body ?? {};
  if (typeof b.slug === 'string' && b.slug.trim()) {
    const cleanNextSlug = createUniqueSlug(
      b.slug.trim(),
      store.products.filter((p) => p.id !== prod.id).map((p) => p.slug),
    );
    if (cleanNextSlug !== prod.slug) {
      const oldPath = `/shop/${prod.slug}`;
      const newPath = `/shop/${cleanNextSlug}`;
      const nowIso = new Date().toISOString();
      store.seoRedirects = (store.seoRedirects || []).filter((r) => r.fromPath !== oldPath);
      store.seoRedirects.unshift({
        id: `redir-prod-${Date.now().toString(36)}`,
        fromPath: oldPath,
        toPath: newPath,
        statusCode: 301,
        isActive: true,
        hits: 0,
        note: `Auto-created when product "${prod.name}" slug changed`,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      prod.slug = cleanNextSlug;
    }
  }
  if (typeof b.name === 'string' && b.name.trim()) prod.name = b.name.trim();
  if (typeof b.priceInr === 'number') prod.priceInr = Math.max(1, b.priceInr);
  if (typeof b.discountPriceInr === 'number') {
    prod.discountPriceInr = b.discountPriceInr > 0 ? b.discountPriceInr : undefined;
  }
  if (typeof b.stock === 'number') prod.stock = Math.max(0, b.stock);
  if (typeof b.isActive === 'boolean') prod.isActive = b.isActive;
  if (typeof b.category === 'string') prod.category = b.category;
  if (typeof b.imageUrl === 'string' && b.imageUrl.trim()) {
    const safeImg = sanitizeAssetOrLinkUrl(b.imageUrl);
    if (!safeImg) {
      res.status(400).json({ error: 'Invalid product image URL.' });
      return;
    }
    prod.imageUrl = safeImg;
  }
  if (typeof b.description === 'string' && b.description.trim()) prod.description = b.description.trim();
  if (typeof b.material === 'string' && b.material.trim()) prod.material = b.material.trim();
  if (typeof b.origin === 'string' && b.origin.trim()) prod.origin = b.origin.trim();
  saveStore(store);
  res.json({ product: prod });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = store.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  store.products.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

// Services & Consultation Packages Management (Full CRUD)
const SERVICE_TYPE_ENUM = z.enum([
  'consultation',
  'spiritual',
  'question',
  'vedic_hawan',
  'baglamukhi_hawan',
]);

app.get('/api/admin/services', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    consultationPackages: store.consultationPackages,
    spiritualServices: store.spiritualServices,
    questionPackages: store.questionPackages,
    vedicHawanPackages: store.vedicHawanPackages,
    baglamukhiHawanPackages: store.baglamukhiHawanPackages,
  });
});

app.post('/api/admin/services', requireAdmin, (req, res) => {
  const baseCheck = z.object({ serviceType: SERVICE_TYPE_ENUM }).safeParse(req.body);
  if (!baseCheck.success) {
    res.status(400).json({ error: 'Invalid service type.' });
    return;
  }
  const { serviceType } = baseCheck.data;
  const store = getStore();
  const now = new Date().toISOString();

  if (serviceType === 'consultation') {
    const schema = z.object({
      title: z.string().trim().min(2).max(160),
      subtitle: z.string().trim().max(160).optional(),
      durationMinutes: z.number().int().min(5).max(480),
      priceInr: z.number().int().min(0).max(500000),
      originalPriceInr: z.number().int().min(0).max(500000).optional(),
      deliveryMode: z.string().trim().max(160).optional(),
      channels: z.array(z.enum(['video', 'voice', 'phone', 'in_person'])).optional(),
      description: z.string().trim().min(4).max(2000),
      highlights: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid consultation package details.' });
      return;
    }
    const item = {
      id: `pkg_${Date.now().toString(36)}`,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle || undefined,
      durationMinutes: parsed.data.durationMinutes,
      priceInr: parsed.data.priceInr,
      originalPriceInr:
        parsed.data.originalPriceInr && parsed.data.originalPriceInr > parsed.data.priceInr
          ? parsed.data.originalPriceInr
          : undefined,
      deliveryMode: parsed.data.deliveryMode || 'Video, Voice, Phone or In-Person',
      channels:
        parsed.data.channels && parsed.data.channels.length > 0
          ? parsed.data.channels
          : (['video', 'voice', 'phone', 'in_person'] as Array<'video' | 'voice' | 'phone' | 'in_person'>),
      description: parsed.data.description,
      highlights: (parsed.data.highlights ?? []).filter(Boolean),
      isFeatured: parsed.data.isFeatured ?? false,
      isActive: parsed.data.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    store.consultationPackages.push(item);
    saveStore(store);
    res.status(201).json({ serviceType, item });
    return;
  }

  if (serviceType === 'spiritual') {
    const schema = z.object({
      title: z.string().trim().min(2).max(160),
      category: z.string().trim().min(2).max(80),
      priceInr: z.number().int().min(0).max(500000),
      originalPriceInr: z.number().int().min(0).max(500000).optional(),
      duration: z.string().trim().min(2).max(80),
      deliveryMode: z.string().trim().max(160).optional(),
      description: z.string().trim().min(4).max(2000),
      highlights: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
      ctaLabel: z.string().trim().max(40).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid spiritual/Vastu service details.' });
      return;
    }
    const item = {
      id: `srv_${Date.now().toString(36)}`,
      title: parsed.data.title,
      category: parsed.data.category,
      priceInr: parsed.data.priceInr,
      originalPriceInr:
        parsed.data.originalPriceInr && parsed.data.originalPriceInr > parsed.data.priceInr
          ? parsed.data.originalPriceInr
          : undefined,
      duration: parsed.data.duration,
      deliveryMode: parsed.data.deliveryMode || 'Online & On-Site',
      description: parsed.data.description,
      highlights: (parsed.data.highlights ?? []).filter(Boolean),
      ctaLabel: parsed.data.ctaLabel || 'Inquire',
      isFeatured: parsed.data.isFeatured ?? false,
      isActive: parsed.data.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    store.spiritualServices.push(item);
    saveStore(store);
    res.status(201).json({ serviceType, item });
    return;
  }

  if (serviceType === 'question') {
    const schema = z.object({
      code: z.string().trim().max(40).optional(),
      title: z.string().trim().min(2).max(160),
      sla: z.string().trim().min(2).max(120),
      questionCount: z.number().int().min(1).max(20).optional(),
      priceInr: z.number().int().min(0).max(500000),
      originalPriceInr: z.number().int().min(0).max(500000).optional(),
      description: z.string().trim().min(4).max(2000),
      highlights: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid question package details.' });
      return;
    }
    const rawCode = (parsed.data.code || `Q_${Date.now().toString(36)}`)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '_');
    if (store.questionPackages.some((q) => q.code === rawCode)) {
      res.status(409).json({ error: `Question package code "${rawCode}" already exists.` });
      return;
    }
    const item = {
      code: rawCode,
      title: parsed.data.title,
      sla: parsed.data.sla,
      questionCount: parsed.data.questionCount ?? 1,
      priceInr: parsed.data.priceInr,
      originalPriceInr:
        parsed.data.originalPriceInr && parsed.data.originalPriceInr > parsed.data.priceInr
          ? parsed.data.originalPriceInr
          : undefined,
      description: parsed.data.description,
      highlights: (parsed.data.highlights ?? []).filter(Boolean),
      isFeatured: parsed.data.isFeatured ?? false,
      isActive: parsed.data.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    store.questionPackages.push(item);
    saveStore(store);
    res.status(201).json({ serviceType, item });
    return;
  }

  // vedic_hawan or baglamukhi_hawan
  const schema = z.object({
    title: z.string().trim().min(2).max(180),
    duration: z.string().trim().min(2).max(80),
    sanskritFocus: z.string().trim().min(2).max(240),
    traditionalPurpose: z.string().trim().min(5).max(2000),
    samidhaAndSamagri: z.array(z.string().trim().min(1).max(300)).min(1).max(12),
    onlinePriceInr: z.number().int().min(0).max(500000),
    offlinePriceInr: z.number().int().min(0).max(500000),
    idealMuhurta: z.string().trim().min(2).max(200),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid Hawan package details.' });
    return;
  }
  const item = {
    id: `${serviceType === 'baglamukhi_hawan' ? 'bagla' : 'hawan'}_${Date.now().toString(36)}`,
    title: parsed.data.title,
    duration: parsed.data.duration,
    sanskritFocus: parsed.data.sanskritFocus,
    traditionalPurpose: parsed.data.traditionalPurpose,
    samidhaAndSamagri: parsed.data.samidhaAndSamagri,
    onlinePriceInr: parsed.data.onlinePriceInr,
    offlinePriceInr: parsed.data.offlinePriceInr,
    idealMuhurta: parsed.data.idealMuhurta,
    isFeatured: parsed.data.isFeatured ?? false,
    isActive: parsed.data.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };
  if (serviceType === 'baglamukhi_hawan') {
    store.baglamukhiHawanPackages.push(item);
  } else {
    store.vedicHawanPackages.push(item);
  }
  saveStore(store);
  res.status(201).json({ serviceType, item });
});

app.patch('/api/admin/services/:serviceType/:id', requireAdmin, (req, res) => {
  const typeCheck = SERVICE_TYPE_ENUM.safeParse(req.params.serviceType);
  if (!typeCheck.success) {
    res.status(400).json({ error: 'Invalid service type.' });
    return;
  }
  const serviceType = typeCheck.data;
  const targetId = req.params.id;
  const store = getStore();
  const b = (req.body ?? {}) as Record<string, unknown>;
  const now = new Date().toISOString();

  if (serviceType === 'consultation') {
    const item = store.consultationPackages.find((c) => c.id === targetId);
    if (!item) {
      res.status(404).json({ error: 'Consultation package not found.' });
      return;
    }
    if (typeof b.title === 'string' && b.title.trim()) item.title = b.title.trim().slice(0, 160);
    if (typeof b.subtitle === 'string') item.subtitle = b.subtitle.trim().slice(0, 160) || undefined;
    if (typeof b.durationMinutes === 'number') item.durationMinutes = Math.max(5, Math.min(480, Math.round(b.durationMinutes)));
    if (typeof b.priceInr === 'number') item.priceInr = Math.max(0, Math.round(b.priceInr));
    if (typeof b.originalPriceInr === 'number') {
      item.originalPriceInr = b.originalPriceInr > item.priceInr ? Math.round(b.originalPriceInr) : undefined;
    } else if (b.originalPriceInr === null || b.originalPriceInr === '') {
      item.originalPriceInr = undefined;
    }
    if (typeof b.deliveryMode === 'string') item.deliveryMode = b.deliveryMode.trim().slice(0, 160) || undefined;
    if (Array.isArray(b.channels)) {
      const allowed = ['video', 'voice', 'phone', 'in_person'] as const;
      const valid = b.channels.filter((ch): ch is (typeof allowed)[number] => typeof ch === 'string' && (allowed as readonly string[]).includes(ch));
      if (valid.length > 0) item.channels = valid;
    }
    if (typeof b.description === 'string' && b.description.trim()) item.description = b.description.trim().slice(0, 2000);
    if (Array.isArray(b.highlights)) {
      item.highlights = b.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 12);
    }
    if (typeof b.isFeatured === 'boolean') item.isFeatured = b.isFeatured;
    if (typeof b.isActive === 'boolean') item.isActive = b.isActive;
    item.updatedAt = now;
    saveStore(store);
    res.json({ serviceType, item });
    return;
  }

  if (serviceType === 'spiritual') {
    const item = store.spiritualServices.find((s) => s.id === targetId);
    if (!item) {
      res.status(404).json({ error: 'Spiritual service not found.' });
      return;
    }
    if (typeof b.title === 'string' && b.title.trim()) item.title = b.title.trim().slice(0, 160);
    if (typeof b.category === 'string' && b.category.trim()) item.category = b.category.trim().slice(0, 80);
    if (typeof b.priceInr === 'number') item.priceInr = Math.max(0, Math.round(b.priceInr));
    if (typeof b.originalPriceInr === 'number') {
      item.originalPriceInr = b.originalPriceInr > item.priceInr ? Math.round(b.originalPriceInr) : undefined;
    } else if (b.originalPriceInr === null || b.originalPriceInr === '') {
      item.originalPriceInr = undefined;
    }
    if (typeof b.duration === 'string' && b.duration.trim()) item.duration = b.duration.trim().slice(0, 80);
    if (typeof b.deliveryMode === 'string') item.deliveryMode = b.deliveryMode.trim().slice(0, 160) || undefined;
    if (typeof b.description === 'string' && b.description.trim()) item.description = b.description.trim().slice(0, 2000);
    if (Array.isArray(b.highlights)) {
      item.highlights = b.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 12);
    }
    if (typeof b.ctaLabel === 'string') item.ctaLabel = b.ctaLabel.trim().slice(0, 40) || 'Inquire';
    if (typeof b.isFeatured === 'boolean') item.isFeatured = b.isFeatured;
    if (typeof b.isActive === 'boolean') item.isActive = b.isActive;
    item.updatedAt = now;
    saveStore(store);
    res.json({ serviceType, item });
    return;
  }

  if (serviceType === 'question') {
    const item = store.questionPackages.find((q) => q.code === targetId);
    if (!item) {
      res.status(404).json({ error: 'Question package not found.' });
      return;
    }
    if (typeof b.title === 'string' && b.title.trim()) item.title = b.title.trim().slice(0, 160);
    if (typeof b.sla === 'string' && b.sla.trim()) item.sla = b.sla.trim().slice(0, 120);
    if (typeof b.questionCount === 'number') item.questionCount = Math.max(1, Math.min(20, Math.round(b.questionCount)));
    if (typeof b.priceInr === 'number') item.priceInr = Math.max(0, Math.round(b.priceInr));
    if (typeof b.originalPriceInr === 'number') {
      item.originalPriceInr = b.originalPriceInr > item.priceInr ? Math.round(b.originalPriceInr) : undefined;
    } else if (b.originalPriceInr === null || b.originalPriceInr === '') {
      item.originalPriceInr = undefined;
    }
    if (typeof b.description === 'string' && b.description.trim()) item.description = b.description.trim().slice(0, 2000);
    if (Array.isArray(b.highlights)) {
      item.highlights = b.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 12);
    }
    if (typeof b.isFeatured === 'boolean') item.isFeatured = b.isFeatured;
    if (typeof b.isActive === 'boolean') item.isActive = b.isActive;
    item.updatedAt = now;
    saveStore(store);
    res.json({ serviceType, item });
    return;
  }

  const list = serviceType === 'baglamukhi_hawan' ? store.baglamukhiHawanPackages : store.vedicHawanPackages;
  const item = list.find((h) => h.id === targetId);
  if (!item) {
    res.status(404).json({ error: 'Hawan package not found.' });
    return;
  }
  if (typeof b.title === 'string' && b.title.trim()) item.title = b.title.trim().slice(0, 180);
  if (typeof b.duration === 'string' && b.duration.trim()) item.duration = b.duration.trim().slice(0, 80);
  if (typeof b.sanskritFocus === 'string' && b.sanskritFocus.trim()) item.sanskritFocus = b.sanskritFocus.trim().slice(0, 240);
  if (typeof b.traditionalPurpose === 'string' && b.traditionalPurpose.trim()) item.traditionalPurpose = b.traditionalPurpose.trim().slice(0, 2000);
  if (Array.isArray(b.samidhaAndSamagri)) {
    const cleaned = b.samidhaAndSamagri.map((s) => String(s).trim()).filter(Boolean).slice(0, 12);
    if (cleaned.length > 0) item.samidhaAndSamagri = cleaned;
  }
  if (typeof b.onlinePriceInr === 'number') item.onlinePriceInr = Math.max(0, Math.round(b.onlinePriceInr));
  if (typeof b.offlinePriceInr === 'number') item.offlinePriceInr = Math.max(0, Math.round(b.offlinePriceInr));
  if (typeof b.idealMuhurta === 'string' && b.idealMuhurta.trim()) item.idealMuhurta = b.idealMuhurta.trim().slice(0, 200);
  if (typeof b.isFeatured === 'boolean') item.isFeatured = b.isFeatured;
  if (typeof b.isActive === 'boolean') item.isActive = b.isActive;
  item.updatedAt = now;
  saveStore(store);
  res.json({ serviceType, item });
});

app.delete('/api/admin/services/:serviceType/:id', requireAdmin, (req, res) => {
  const typeCheck = SERVICE_TYPE_ENUM.safeParse(req.params.serviceType);
  if (!typeCheck.success) {
    res.status(400).json({ error: 'Invalid service type.' });
    return;
  }
  const serviceType = typeCheck.data;
  const targetId = req.params.id;
  const store = getStore();

  let removed = false;
  if (serviceType === 'consultation') {
    const idx = store.consultationPackages.findIndex((c) => c.id === targetId);
    if (idx !== -1) {
      store.consultationPackages.splice(idx, 1);
      removed = true;
    }
  } else if (serviceType === 'spiritual') {
    const idx = store.spiritualServices.findIndex((s) => s.id === targetId);
    if (idx !== -1) {
      store.spiritualServices.splice(idx, 1);
      removed = true;
    }
  } else if (serviceType === 'question') {
    const idx = store.questionPackages.findIndex((q) => q.code === targetId);
    if (idx !== -1) {
      store.questionPackages.splice(idx, 1);
      removed = true;
    }
  } else if (serviceType === 'vedic_hawan') {
    const idx = store.vedicHawanPackages.findIndex((h) => h.id === targetId);
    if (idx !== -1) {
      store.vedicHawanPackages.splice(idx, 1);
      removed = true;
    }
  } else if (serviceType === 'baglamukhi_hawan') {
    const idx = store.baglamukhiHawanPackages.findIndex((h) => h.id === targetId);
    if (idx !== -1) {
      store.baglamukhiHawanPackages.splice(idx, 1);
      removed = true;
    }
  }

  if (!removed) {
    res.status(404).json({ error: 'Service item not found.' });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});

// Orders & Delivery Tracking
app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  res.json({ orders: getStore().orders.slice().reverse() });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const b = req.body ?? {};
  if (
    b.orderStatus &&
    ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'].includes(b.orderStatus)
  ) {
    order.orderStatus = b.orderStatus;
  }
  if (b.paymentStatus && ['pending', 'paid', 'failed', 'refunded'].includes(b.paymentStatus)) {
    order.paymentStatus = b.paymentStatus;
  }
  if (typeof b.courierName === 'string') order.courierName = b.courierName.trim().slice(0, 100);
  if (typeof b.trackingNumber === 'string') order.trackingNumber = b.trackingNumber.trim().slice(0, 100);
  if (typeof b.deliveryNotes === 'string') order.deliveryNotes = b.deliveryNotes.trim().slice(0, 400);
  order.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ order });
});

// Reviews Moderation, CMS Settings & Full JSON Backup
app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const rev = store.reviews.find((r) => r.id === req.params.id);
  if (!rev) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (typeof req.body?.isApproved === 'boolean') rev.isApproved = req.body.isApproved;
  saveStore(store);
  res.json({ review: rev });
});

app.patch('/api/admin/settings', requireAdmin, (req, res) => {
  const store = getStore();
  const b = req.body ?? {};
  if (typeof b.brandName === 'string' && b.brandName.trim()) store.cmsSettings.brandName = b.brandName.trim();
  if (typeof b.domain === 'string' && b.domain.trim()) store.cmsSettings.domain = b.domain.trim();
  if (typeof b.contactPhone === 'string' && b.contactPhone.trim()) store.cmsSettings.contactPhone = b.contactPhone.trim();
  if (typeof b.serviceArea === 'string' && b.serviceArea.trim()) store.cmsSettings.serviceArea = b.serviceArea.trim();
  if (typeof b.heroHeadline === 'string' && b.heroHeadline.trim()) store.cmsSettings.heroHeadline = b.heroHeadline.trim();
  if (typeof b.heroSubheadline === 'string' && b.heroSubheadline.trim()) store.cmsSettings.heroSubheadline = b.heroSubheadline.trim();
  if (typeof b.gstPercent === 'number') store.cmsSettings.gstPercent = Math.min(28, Math.max(0, b.gstPercent));
  if (typeof b.freeIntroMinutes === 'number') store.cmsSettings.freeIntroMinutes = Math.max(0, b.freeIntroMinutes);
  if (typeof b.promotionalPopupBanner === 'object' && b.promotionalPopupBanner !== null) {
    const cur = store.cmsSettings.promotionalPopupBanner || {
      enabled: false,
      imageUrl: '',
      title: '',
      description: '',
      linkUrl: '',
      buttonText: '',
      version: 'banner_1',
    };
    const incoming = b.promotionalPopupBanner;
    const nextImageUrl =
      typeof incoming.imageUrl === 'string'
        ? incoming.imageUrl.trim()
          ? sanitizeAssetOrLinkUrl(incoming.imageUrl) || cur.imageUrl
          : ''
        : cur.imageUrl;
    const nextLinkUrl =
      typeof incoming.linkUrl === 'string'
        ? incoming.linkUrl.trim()
          ? sanitizeAssetOrLinkUrl(incoming.linkUrl) || cur.linkUrl
          : ''
        : cur.linkUrl;
    store.cmsSettings.promotionalPopupBanner = {
      enabled: typeof incoming.enabled === 'boolean' ? incoming.enabled : cur.enabled,
      imageUrl: nextImageUrl,
      title: typeof incoming.title === 'string' ? incoming.title.trim() : cur.title,
      description: typeof incoming.description === 'string' ? incoming.description.trim() : cur.description,
      linkUrl: nextLinkUrl,
      buttonText: typeof incoming.buttonText === 'string' ? incoming.buttonText.trim() : cur.buttonText,
      version: typeof incoming.version === 'string' && incoming.version.trim() ? incoming.version.trim() : cur.version || `banner_${Date.now()}`,
    };
  }
  store.cmsSettings.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ settings: store.cmsSettings });
});

// Dedicated Promotional Popup Banner Toggle & Content Endpoint
app.patch('/api/admin/promotional-banner', requireAdmin, (req, res) => {
  const store = getStore();
  const b = req.body ?? {};
  const cur = store.cmsSettings.promotionalPopupBanner || {
    enabled: false,
    imageUrl: '',
    title: '',
    description: '',
    linkUrl: '',
    buttonText: '',
    version: 'banner_1',
  };

  let nextImageUrl = cur.imageUrl;
  if (typeof b.imageUrl === 'string') {
    const trimmed = b.imageUrl.trim();
    if (!trimmed) {
      nextImageUrl = '';
    } else {
      const safeImg = sanitizeAssetOrLinkUrl(trimmed);
      if (!safeImg) {
        res.status(400).json({ error: 'Invalid banner image URL.' });
        return;
      }
      nextImageUrl = safeImg;
    }
  }

  let nextLinkUrl = cur.linkUrl;
  if (typeof b.linkUrl === 'string') {
    const trimmed = b.linkUrl.trim();
    if (!trimmed) {
      nextLinkUrl = '';
    } else {
      const safeLink = sanitizeAssetOrLinkUrl(trimmed);
      if (!safeLink) {
        res.status(400).json({ error: 'Invalid target link URL. Use a relative path (e.g. /shop) or https:// URL.' });
        return;
      }
      nextLinkUrl = safeLink;
    }
  }

  const nextEnabled = typeof b.enabled === 'boolean' ? b.enabled : cur.enabled;
  if (nextEnabled && !nextImageUrl) {
    res.status(400).json({ error: 'Please upload or provide a banner image before starting the popup banner.' });
    return;
  }

  const imageChanged = Boolean(nextImageUrl && nextImageUrl !== cur.imageUrl);
  const shouldBumpVersion = Boolean(b.bumpVersion) || imageChanged;
  store.cmsSettings.promotionalPopupBanner = {
    enabled: nextEnabled,
    imageUrl: nextImageUrl,
    title: typeof b.title === 'string' ? b.title.trim().slice(0, 200) : cur.title,
    description: typeof b.description === 'string' ? b.description.trim().slice(0, 1000) : cur.description,
    linkUrl: nextLinkUrl,
    buttonText: typeof b.buttonText === 'string' ? b.buttonText.trim().slice(0, 80) : cur.buttonText,
    version: shouldBumpVersion
      ? `banner_${Date.now()}`
      : typeof b.version === 'string' && b.version.trim()
      ? b.version.trim()
      : cur.version || `banner_${Date.now()}`,
  };
  store.cmsSettings.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({
    ok: true,
    banner: store.cmsSettings.promotionalPopupBanner,
    settings: store.cmsSettings,
  });
});

// Admin Image Upload Endpoint (Product Images, Popup Banners, Banners, Photos)
app.post('/api/admin/upload-image', requireAdmin, (req, res) => {
  try {
    const { dataUrl, folder = 'uploads' } = req.body ?? {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image data URL is required.' });
      return;
    }

    const match = dataUrl.match(/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,(.+)$/i);
    if (!match) {
      res.status(400).json({ error: 'Invalid image format. Supported formats: PNG, JPG, JPEG, WebP, GIF, SVG.' });
      return;
    }

    const mimeSubtype = match[1].toLowerCase();
    const base64Data = match[2];
    let buffer: Buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length === 0) {
      res.status(400).json({ error: 'Uploaded image is empty.' });
      return;
    }

    if (buffer.length > 6 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size exceeds maximum limit of 6MB.' });
      return;
    }

    let ext = 'jpg';
    if (mimeSubtype.includes('png')) ext = 'png';
    else if (mimeSubtype.includes('webp')) ext = 'webp';
    else if (mimeSubtype.includes('gif')) ext = 'gif';
    else if (mimeSubtype.includes('svg')) {
      ext = 'svg';
      // Strip script tags, foreignObject, and inline event handlers from uploaded SVGs
      const sanitizedSvg = buffer
        .toString('utf8')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/javascript:/gi, '');
      buffer = Buffer.from(sanitizedSvg, 'utf8');
    }

    const safeFolder = String(folder).replace(/[^a-z0-9_-]/gi, '') || 'uploads';
    const uploadDir = path.resolve(process.cwd(), 'public', 'assets', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${safeFolder}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const filePath = path.resolve(uploadDir, filename);
    if (!filePath.startsWith(uploadDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload file path.' });
      return;
    }
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/assets/uploads/${filename}`;
    res.json({
      ok: true,
      url: publicUrl,
      sizeBytes: buffer.length,
      format: ext,
    });
  } catch (err) {
    console.error('Image upload failed:', err);
    res.status(500).json({ error: 'Failed to save uploaded image.' });
  }
});

app.get('/api/admin/backup', requireAdmin, (_req, res) => {
  const store = getStore();
  res.json({
    exportedAt: new Date().toISOString(),
    ...store,
    users: store.users.map(sanitizePublicUser),
  });
});

app.get('/api/admin/postgres/export.sql', requireAdmin, (_req, res) => {
  const store = getStore();
  const sqlDump = generatePostgresSqlDump(store);
  res.setHeader('Content-Type', 'application/sql; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="dashamarg_postgres_backup_${new Date().toISOString().slice(0, 10)}.sql"`,
  );
  res.send(sqlDump);
});

// WebRTC ICE/TURN Config (honest state)
app.get('/api/rtc/config', (_req, res) => {
  const turnUrl = process.env.TURN_SERVER_URL?.trim();
  const iceServers: Array<{ urls: string | string[]; username?: string; credential?: string }> = [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  ];
  if (turnUrl) {
    iceServers.push({
      urls: turnUrl,
      username: process.env.TURN_USERNAME || undefined,
      credential: process.env.TURN_CREDENTIAL || undefined,
    });
  }
  res.json({
    signalingReady: true,
    turnConfigured: Boolean(turnUrl),
    iceServers,
  });
});

// Razorpay Payment Gateway Endpoints (Server-Side Order Creation & HMAC Signature Verification)
const processedPaymentEvents = new Set<string>();

app.get('/api/payments/config', (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const hasSecret = Boolean(process.env.RAZORPAY_KEY_SECRET?.trim());
  res.json({
    gateway: 'razorpay',
    configured: Boolean(keyId && hasSecret),
    keyId: keyId || null,
  });
});

app.post('/api/payments/create-order', requireAuth, async (req: AuthRequest, res) => {
  const schema = z.object({
    amountPaise: z.number().int().min(100).max(50_000_000),
    purpose: z.enum(['wallet_recharge', 'store_order', 'consultation_booking', 'paid_question']),
    receiptId: z.string().min(3).max(40),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payment order request.' });
    return;
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    res.status(503).json({
      configured: false,
      error: 'Razorpay merchant credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server.',
    });
    return;
  }

  try {
    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: parsed.data.amountPaise,
        currency: 'INR',
        receipt: parsed.data.receiptId,
        notes: { uid: req.user!.uid, purpose: parsed.data.purpose },
      }),
    });
    const orderData = await rzpRes.json();
    if (!rzpRes.ok) {
      res.status(502).json({ error: 'Payment gateway order creation failed.' });
      return;
    }
    res.json({ configured: true, keyId, order: orderData });
  } catch (err) {
    console.error('Razorpay order error:', err);
    res.status(502).json({ error: 'Unable to reach Razorpay payment gateway.' });
  }
});

app.post('/api/payments/verify', requireAuth, (req: AuthRequest, res) => {
  const schema = z.object({
    razorpay_order_id: z.string().min(1).max(120),
    razorpay_payment_id: z.string().min(1).max(120),
    razorpay_signature: z.string().min(1).max(256),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ verified: false, error: 'Missing payment verification fields.' });
    return;
  }
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    res.status(503).json({ verified: false, error: 'Razorpay secret is not configured.' });
    return;
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(parsed.data.razorpay_signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
    return;
  }
  if (processedPaymentEvents.has(parsed.data.razorpay_payment_id)) {
    res.json({ verified: true, duplicate: true });
    return;
  }
  processedPaymentEvents.add(parsed.data.razorpay_payment_id);
  res.json({ verified: true, duplicate: false, paymentId: parsed.data.razorpay_payment_id });
});

app.post('/api/payments/webhook', (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  const sig = req.headers['x-razorpay-signature'];
  if (!secret || typeof sig !== 'string') {
    res.status(400).json({ error: 'Webhook verification unavailable.' });
    return;
  }
  const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(400).json({ error: 'Invalid webhook signature.' });
    return;
  }
  const eventId = req.body?.payload?.payment?.entity?.id ?? '';
  if (eventId && processedPaymentEvents.has(eventId)) {
    res.json({ received: true, duplicate: true });
    return;
  }
  if (eventId) processedPaymentEvents.add(eventId);
  res.json({ received: true });
});

// Admin PSEO CMS: Blog Posts CRUD, SEO Overrides, 301/302 Redirects & Live SEO Audit
app.get('/api/admin/blogs', requireAdmin, (_req, res) => {
  res.json({ blogPosts: getStore().blogPosts });
});

app.post('/api/admin/blogs', requireAdmin, (req, res) => {
  const schema = z.object({
    title: z.string().trim().min(4).max(200),
    slug: z.string().trim().max(200).optional(),
    category: z.string().trim().min(2).max(80),
    authorName: z.string().trim().min(2).max(120),
    excerpt: z.string().trim().min(10).max(500),
    content: z.string().trim().min(20).max(50000),
    seoTitle: z.string().trim().max(120).optional(),
    metaDescription: z.string().trim().max(320).optional(),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    published: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog post fields.' });
    return;
  }
  const store = getStore();
  const slug = createUniqueSlug(
    parsed.data.slug || parsed.data.title,
    store.blogPosts.map((b) => b.slug),
  );
  const post = {
    id: `blog-${Date.now().toString(36)}`,
    slug,
    title: parsed.data.title,
    category: parsed.data.category,
    authorName: parsed.data.authorName,
    excerpt: parsed.data.excerpt,
    content: parsed.data.content,
    seoTitle: parsed.data.seoTitle || `${parsed.data.title} | ${store.cmsSettings.brandName}`,
    metaDescription: parsed.data.metaDescription || parsed.data.excerpt,
    publishedAt: parsed.data.publishedAt || new Date().toISOString().slice(0, 10),
    published: parsed.data.published ?? true,
  };
  store.blogPosts.unshift(post);
  saveStore(store);
  res.status(201).json({ blogPost: post });
});

app.patch('/api/admin/blogs/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const post = store.blogPosts.find((b) => b.id === req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Blog post not found.' });
    return;
  }
  const b = req.body ?? {};
  if (typeof b.slug === 'string' && b.slug.trim()) {
    const cleanNextSlug = createUniqueSlug(
      b.slug.trim(),
      store.blogPosts.filter((p) => p.id !== post.id).map((p) => p.slug),
    );
    if (cleanNextSlug !== post.slug) {
      const oldPath = `/blog/${post.slug}`;
      const newPath = `/blog/${cleanNextSlug}`;
      const nowIso = new Date().toISOString();
      store.seoRedirects = (store.seoRedirects || []).filter((r) => r.fromPath !== oldPath);
      store.seoRedirects.unshift({
        id: `redir-blog-${Date.now().toString(36)}`,
        fromPath: oldPath,
        toPath: newPath,
        statusCode: 301,
        isActive: true,
        hits: 0,
        note: `Auto-created when blog "${post.title}" slug changed`,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      post.slug = cleanNextSlug;
    }
  }
  if (typeof b.title === 'string' && b.title.trim()) post.title = b.title.trim();
  if (typeof b.category === 'string' && b.category.trim()) post.category = b.category.trim();
  if (typeof b.authorName === 'string' && b.authorName.trim()) post.authorName = b.authorName.trim();
  if (typeof b.excerpt === 'string' && b.excerpt.trim()) post.excerpt = b.excerpt.trim();
  if (typeof b.content === 'string' && b.content.trim()) post.content = b.content.trim();
  if (typeof b.seoTitle === 'string') post.seoTitle = b.seoTitle.trim();
  if (typeof b.metaDescription === 'string') post.metaDescription = b.metaDescription.trim();
  if (typeof b.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.publishedAt)) {
    post.publishedAt = b.publishedAt;
  }
  if (typeof b.published === 'boolean') post.published = b.published;
  saveStore(store);
  res.json({ blogPost: post });
});

app.delete('/api/admin/blogs/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = store.blogPosts.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Blog post not found.' });
    return;
  }
  store.blogPosts.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/seo/overrides', requireAdmin, (_req, res) => {
  res.json({ overrides: getStore().seoOverrides || [] });
});

app.post('/api/admin/seo/overrides', requireAdmin, (req, res) => {
  const schema = z.object({
    path: z.string().trim().min(1).max(260),
    seoTitle: z.string().trim().max(160).optional(),
    metaDescription: z.string().trim().max(320).optional(),
    canonicalUrl: z.string().trim().max(360).optional(),
    robots: z.enum(['index, follow', 'noindex, nofollow']).default('index, follow'),
    h1Override: z.string().trim().max(220).optional(),
    introOverride: z.string().trim().max(1000).optional(),
    ogImage: z.string().trim().max(400).optional(),
    status: z.enum(['published', 'draft', 'scheduled']).default('published'),
    publishAt: z.string().trim().max(40).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid SEO override fields.' });
    return;
  }
  const rawPath = parsed.data.path.startsWith('/') ? parsed.data.path : `/${parsed.data.path}`;
  const normPath = rawPath.replace(/\/+$/, '') || '/';
  const store = getStore();
  store.seoOverrides = store.seoOverrides || [];
  const nowIso = new Date().toISOString();
  const existing = store.seoOverrides.find((o) => ((o.path || '/').replace(/\/+$/, '') || '/') === normPath);
  if (existing) {
    existing.seoTitle = parsed.data.seoTitle || undefined;
    existing.metaDescription = parsed.data.metaDescription || undefined;
    existing.canonicalUrl = parsed.data.canonicalUrl || undefined;
    existing.robots = parsed.data.robots;
    existing.h1Override = parsed.data.h1Override || undefined;
    existing.introOverride = parsed.data.introOverride || undefined;
    existing.ogImage = parsed.data.ogImage ? sanitizeAssetOrLinkUrl(parsed.data.ogImage) || undefined : undefined;
    existing.status = parsed.data.status;
    existing.publishAt = parsed.data.publishAt || undefined;
    existing.updatedAt = nowIso;
    saveStore(store);
    res.json({ override: existing });
    return;
  }
  const created = {
    id: `seo-ov-${Date.now().toString(36)}`,
    path: normPath,
    seoTitle: parsed.data.seoTitle || undefined,
    metaDescription: parsed.data.metaDescription || undefined,
    canonicalUrl: parsed.data.canonicalUrl || undefined,
    robots: parsed.data.robots,
    h1Override: parsed.data.h1Override || undefined,
    introOverride: parsed.data.introOverride || undefined,
    ogImage: parsed.data.ogImage ? sanitizeAssetOrLinkUrl(parsed.data.ogImage) || undefined : undefined,
    status: parsed.data.status,
    publishAt: parsed.data.publishAt || undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  store.seoOverrides.unshift(created);
  saveStore(store);
  res.status(201).json({ override: created });
});

app.delete('/api/admin/seo/overrides/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = (store.seoOverrides || []).findIndex((o) => o.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'SEO override not found.' });
    return;
  }
  store.seoOverrides.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/seo/redirects', requireAdmin, (_req, res) => {
  res.json({ redirects: getStore().seoRedirects || [] });
});

app.post('/api/admin/seo/redirects', requireAdmin, (req, res) => {
  const schema = z.object({
    fromPath: z.string().trim().min(1).max(260),
    toPath: z.string().trim().min(1).max(260),
    statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
    isActive: z.boolean().optional(),
    note: z.string().trim().max(300).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid redirect fields.' });
    return;
  }
  const fromPath = (parsed.data.fromPath.startsWith('/') ? parsed.data.fromPath : `/${parsed.data.fromPath}`)
    .replace(/\/+$/, '') || '/';
  const toPath = parsed.data.toPath.startsWith('/') && !parsed.data.toPath.startsWith('//')
    ? parsed.data.toPath.replace(/\/+$/, '') || '/'
    : '';
  if (!toPath) {
    res.status(400).json({ error: 'Target path must be a safe internal path starting with /.' });
    return;
  }
  if (fromPath === toPath) {
    res.status(400).json({ error: 'Source and target paths cannot be identical.' });
    return;
  }
  const store = getStore();
  store.seoRedirects = store.seoRedirects || [];
  const nowIso = new Date().toISOString();
  const existing = store.seoRedirects.find((r) => r.fromPath === fromPath);
  if (existing) {
    existing.toPath = toPath;
    existing.statusCode = parsed.data.statusCode;
    existing.isActive = parsed.data.isActive ?? true;
    existing.note = parsed.data.note || existing.note;
    existing.updatedAt = nowIso;
    saveStore(store);
    res.json({ redirect: existing });
    return;
  }
  const created = {
    id: `redir-${Date.now().toString(36)}`,
    fromPath,
    toPath,
    statusCode: parsed.data.statusCode,
    isActive: parsed.data.isActive ?? true,
    hits: 0,
    note: parsed.data.note || undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  store.seoRedirects.unshift(created);
  saveStore(store);
  res.status(201).json({ redirect: created });
});

app.patch('/api/admin/seo/redirects/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const redir = (store.seoRedirects || []).find((r) => r.id === req.params.id);
  if (!redir) {
    res.status(404).json({ error: 'Redirect rule not found.' });
    return;
  }
  const b = req.body ?? {};
  if (typeof b.isActive === 'boolean') redir.isActive = b.isActive;
  if (b.statusCode === 301 || b.statusCode === 302) redir.statusCode = b.statusCode;
  if (typeof b.toPath === 'string' && b.toPath.startsWith('/') && !b.toPath.startsWith('//')) {
    const cleanTo = b.toPath.replace(/\/+$/, '') || '/';
    if (cleanTo !== redir.fromPath) redir.toPath = cleanTo;
  }
  if (typeof b.note === 'string') redir.note = b.note.trim();
  redir.updatedAt = new Date().toISOString();
  saveStore(store);
  res.json({ redirect: redir });
});

app.delete('/api/admin/seo/redirects/:id', requireAdmin, (req, res) => {
  const store = getStore();
  const idx = (store.seoRedirects || []).findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Redirect rule not found.' });
    return;
  }
  store.seoRedirects.splice(idx, 1);
  saveStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/seo/audit', requireAdmin, (req, res) => {
  const baseUrl = resolvePublicBaseUrl(req);
  const report = runSeoAudit(getStore(), baseUrl);
  res.json({ audit: report });
});

// Technical SEO: Split XML Sitemap Index & robots.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl = resolvePublicBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nAllow: /api/og/\nAllow: /astrologers\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /astrologer$\nDisallow: /astrologer/\nDisallow: /consultations\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get(['/sitemap.xml', '/sitemap_index.xml'], (req, res) => {
  const baseUrl = resolvePublicBaseUrl(req);
  const store = getStore();
  const buckets = buildSitemapBuckets(store);
  const todayIso = new Date().toISOString().slice(0, 10);
  res.type('application/xml').send(renderSitemapIndexXml(baseUrl, buckets, todayIso));
});

app.get('/sitemap-:group.xml', (req, res) => {
  const group = req.params.group as SitemapGroup;
  if (!['core', 'horoscopes', 'panchang', 'guides', 'hi'].includes(group)) {
    res.status(404).type('text/plain').send('Sitemap group not found');
    return;
  }
  const baseUrl = resolvePublicBaseUrl(req);
  const store = getStore();
  const buckets = buildSitemapBuckets(store);
  res.type('application/xml').send(renderUrlsetXml(buckets[group], baseUrl));
});

// Socket.IO Real-Time Chat, Server-Authoritative Session Timer, & WebRTC Signaling
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: false,
  },
});

interface ActiveTimerState {
  sessionId: string;
  startedAtMs: number;
  ratePerMinPaise: number;
  freeIntroSeconds: number;
  interval: NodeJS.Timeout;
}

const activeTimers = new Map<string, ActiveTimerState>();

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (typeof token === 'string' && token) {
      const decoded = await resolveBearerUser(token);
      if (!decoded) return next(new Error('Invalid authentication token'));
      socket.data.uid = decoded.uid;
      socket.data.email = decoded.email;
      socket.data.name = decoded.name;
      socket.data.role = decoded.role;
      socket.data.isStaff = isSupportStaffUser(decoded);
      socket.data.isVisitor = false;
      return next();
    }

    const visitorToken = socket.handshake.auth?.visitorToken;
    if (typeof visitorToken === 'string' && visitorToken) {
      const visitor = verifyVisitorToken(visitorToken);
      if (!visitor) return next(new Error('Invalid support chat visitor token'));
      socket.data.isVisitor = true;
      socket.data.visitor = visitor;
      socket.data.visitorId = visitor.id;
      socket.data.uid = `visitor:${visitor.id}`;
      return next();
    }

    return next(new Error('Authentication required'));
  } catch {
    return next(new Error('Invalid authentication token'));
  }
});

io.on('connection', (socket) => {
  const uid = socket.data.uid as string;
  if (!socket.data.isVisitor) {
    socket.join(`user:${uid}`);
  }
  if (socket.data.isStaff) {
    socket.join('support:staff');
  }

  socket.on('support:join', (payload: { conversationId: string }) => {
    if (!payload?.conversationId) return;
    const conv = getConversationById(payload.conversationId);
    if (!conv) return;
    const allowed = canAccessConversation(conv, {
      visitor: socket.data.visitor ?? null,
      user: socket.data.isVisitor
        ? null
        : {
            uid,
            role: String(socket.data.role || ''),
            email: String(socket.data.email || ''),
          },
    });
    if (!allowed) return;
    socket.join(`support:conv:${conv.id}`);
  });

  socket.on('support:typing', (payload: { conversationId: string; isTyping: boolean }) => {
    if (!payload?.conversationId) return;
    socket.to(`support:conv:${payload.conversationId}`).emit('support:typing', {
      senderType: socket.data.isStaff ? 'agent' : 'visitor',
      senderName: socket.data.isStaff ? String(socket.data.name || 'Support Agent') : 'Visitor',
      isTyping: Boolean(payload.isTyping),
    });
  });

  socket.on('session:join', (payload: { sessionId: string; astrologerId?: string; astrologerName?: string; channel?: 'chat' | 'voice' | 'video'; ratePerMinPaise?: number; freeIntroSeconds?: number }) => {
    if (socket.data.isVisitor) return;
    if (!payload?.sessionId) return;
    socket.join(`session:${payload.sessionId}`);
    socket.to(`session:${payload.sessionId}`).emit('session:peer-joined', { uid });

    const store = getStore();
    if (!store.sessions.some((s) => s.id === payload.sessionId)) {
      const now = new Date().toISOString();
      store.sessions.push({
        id: payload.sessionId,
        userId: uid,
        userName: String(socket.data.name || 'Client'),
        userEmail: String(socket.data.email || ''),
        astrologerId: payload.astrologerId || 'ms-bala',
        astrologerName: payload.astrologerName || 'Astrologer',
        channel: payload.channel || 'chat',
        status: 'active',
        ratePerMinPaise: payload.ratePerMinPaise || 2500,
        freeIntroSeconds: payload.freeIntroSeconds || 180,
        billedSeconds: 0,
        totalChargedPaise: 0,
        createdAt: now,
        updatedAt: now,
      });
      saveStore(store);
    }
  });

  socket.on('chat:typing', (payload: { sessionId: string; isTyping: boolean }) => {
    if (socket.data.isVisitor) return;
    if (!payload?.sessionId) return;
    socket.to(`session:${payload.sessionId}`).emit('chat:typing', { uid, isTyping: Boolean(payload.isTyping) });
  });

  socket.on('chat:message', (payload: { sessionId: string; id: string; text: string; senderRole: string; attachmentName?: string }) => {
    if (socket.data.isVisitor) return;
    if (!payload?.sessionId || !payload?.text) return;
    const text = String(payload.text).slice(0, 4000);
    const attachmentName = payload.attachmentName ? String(payload.attachmentName).slice(0, 160) : undefined;
    const nowIso = new Date().toISOString();
    const store = getStore();
    const sess = store.sessions.find((s) => s.id === payload.sessionId);
    if (sess) {
      if (!Array.isArray(sess.messages)) sess.messages = [];
      sess.messages.push({
        id: payload.id,
        senderUid: uid,
        senderRole: payload.senderRole,
        text,
        attachmentName,
        createdAt: nowIso,
      });
      sess.updatedAt = nowIso;
      saveStore(store);
    }
    const msg = {
      id: payload.id,
      sessionId: payload.sessionId,
      senderUid: uid,
      senderRole: payload.senderRole,
      text,
      attachmentName,
      serverTimestampMs: Date.now(),
      status: 'delivered',
    };
    io.to(`session:${payload.sessionId}`).emit('chat:message', msg);
  });

  socket.on('chat:read', (payload: { sessionId: string; messageId: string }) => {
    if (socket.data.isVisitor) return;
    if (!payload?.sessionId || !payload?.messageId) return;
    socket.to(`session:${payload.sessionId}`).emit('chat:read', { messageId: payload.messageId, readerUid: uid });
  });

  socket.on('session:start-timer', (payload: { sessionId: string; ratePerMinPaise: number; freeIntroSeconds: number }) => {
    if (socket.data.isVisitor) return;
    const sid = payload?.sessionId;
    if (!sid || activeTimers.has(sid)) return;
    const startedAtMs = Date.now();
    const rate = Math.max(0, Number(payload.ratePerMinPaise) || 0);
    const freeSec = Math.max(0, Number(payload.freeIntroSeconds) || 0);

    const interval = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startedAtMs) / 1000);
      const billableSec = Math.max(0, elapsedSec - freeSec);
      const billedMinutes = Math.ceil(billableSec / 60);
      const totalChargedPaise = billedMinutes * rate;
      io.to(`session:${sid}`).emit('session:timer-tick', {
        sessionId: sid,
        elapsedSeconds: elapsedSec,
        billableSeconds: billableSec,
        totalChargedPaise,
        serverTimestampMs: Date.now(),
      });
    }, 1000);

    activeTimers.set(sid, { sessionId: sid, startedAtMs, ratePerMinPaise: rate, freeIntroSeconds: freeSec, interval });
    io.to(`session:${sid}`).emit('session:started', { sessionId: sid, startedAtMs });
  });

  socket.on('session:end', (payload: { sessionId: string }) => {
    if (socket.data.isVisitor) return;
    const sid = payload?.sessionId;
    if (!sid) return;
    const t = activeTimers.get(sid);
    const store = getStore();
    const sess = store.sessions.find((s) => s.id === sid);
    if (t) {
      clearInterval(t.interval);
      activeTimers.delete(sid);
      const elapsedSec = Math.floor((Date.now() - t.startedAtMs) / 1000);
      const billableSec = Math.max(0, elapsedSec - t.freeIntroSeconds);
      const totalChargedPaise = Math.ceil(billableSec / 60) * t.ratePerMinPaise;
      if (sess) {
        sess.status = 'ended';
        sess.billedSeconds = elapsedSec;
        sess.totalChargedPaise = totalChargedPaise;
        sess.updatedAt = new Date().toISOString();
        saveStore(store);
      }
      io.to(`session:${sid}`).emit('session:ended', {
        sessionId: sid,
        elapsedSeconds: elapsedSec,
        billableSeconds: billableSec,
        totalChargedPaise,
      });
    } else {
      if (sess) {
        sess.status = 'ended';
        sess.updatedAt = new Date().toISOString();
        saveStore(store);
      }
      io.to(`session:${sid}`).emit('session:ended', { sessionId: sid, elapsedSeconds: 0, billableSeconds: 0, totalChargedPaise: 0 });
    }
  });

  socket.on('rtc:signal', (payload: { sessionId: string; type: 'offer' | 'answer' | 'ice-candidate' | 'call-request' | 'call-accept' | 'call-reject' | 'call-end'; data?: unknown }) => {
    if (socket.data.isVisitor) return;
    if (!payload?.sessionId) return;
    socket.to(`session:${payload.sessionId}`).emit('rtc:signal', {
      fromUid: uid,
      type: payload.type,
      data: payload.data ?? null,
    });
  });

  socket.on('disconnect', () => {
    // Clients handle reconnection cleanly
  });
});

// Mount Support Chat & Lead Generation System Routes (before Vite SPA fallback)
registerSupportChatRoutes(app, io);

async function startServer() {
  await initPostgresAndHydrateStore(getStore, hydrateStoreCache);

  const getApprovedReviewStats = (store: ReturnType<typeof getStore>) => {
    const approved = store.reviews.filter((r) => r.isApproved);
    if (approved.length === 0) return undefined;
    const total = approved.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
    return { count: approved.length, avgRating: Number((total / approved.length).toFixed(1)) };
  };

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (/\.[a-z0-9]+$/i.test(req.path)) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const baseUrl = resolvePublicBaseUrl(req);
        const search = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
        const store = getStore();
        const seo = resolveRouteSeo(req.path, search, baseUrl, store.cmsSettings.brandName, {
          products: store.products,
          blogPosts: store.blogPosts,
          astrologers: store.astrologers,
          seoOverrides: store.seoOverrides,
          contactPhone: store.cmsSettings.contactPhone,
          approvedReviewStats: getApprovedReviewStats(store),
        });
        const ssrBodyHtml = seo.isNotFound || seo.robots === 'noindex, nofollow'
          ? undefined
          : renderSsrBodyHtml(req.path, {
              brandName: store.cmsSettings.brandName,
              contactPhone: store.cmsSettings.contactPhone,
              serviceArea: store.cmsSettings.serviceArea,
              heroHeadline: store.cmsSettings.heroHeadline,
              heroSubheadline: store.cmsSettings.heroSubheadline,
              astrologers: store.astrologers,
              products: store.products,
              blogPosts: store.blogPosts,
              consultationPackages: store.consultationPackages,
              spiritualServices: store.spiritualServices,
              questionPackages: store.questionPackages,
              vedicHawanPackages: store.vedicHawanPackages,
              baglamukhiHawanPackages: store.baglamukhiHawanPackages,
              seoOverrides: store.seoOverrides,
            });
        const finalHtml = injectSeoIntoHtml(transformed, seo, ssrBodyHtml);
        res.status(seo.isNotFound ? 404 : 200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const distHtmlTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '30d',
        setHeaders: (res, filePath) => {
          if (/[\\/]assets[\\/]/.test(filePath) || /\.(png|jpg|jpeg|webp|svg|woff2|ttf|css|js)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      const baseUrl = resolvePublicBaseUrl(req);
      const search = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      const store = getStore();
      const seo = resolveRouteSeo(req.path, search, baseUrl, store.cmsSettings.brandName, {
        products: store.products,
        blogPosts: store.blogPosts,
        astrologers: store.astrologers,
        seoOverrides: store.seoOverrides,
        contactPhone: store.cmsSettings.contactPhone,
        approvedReviewStats: getApprovedReviewStats(store),
      });
      const ssrBodyHtml = seo.isNotFound || seo.robots === 'noindex, nofollow'
        ? undefined
        : renderSsrBodyHtml(req.path, {
            brandName: store.cmsSettings.brandName,
            contactPhone: store.cmsSettings.contactPhone,
            serviceArea: store.cmsSettings.serviceArea,
            heroHeadline: store.cmsSettings.heroHeadline,
            heroSubheadline: store.cmsSettings.heroSubheadline,
            astrologers: store.astrologers,
            products: store.products,
            blogPosts: store.blogPosts,
            consultationPackages: store.consultationPackages,
            spiritualServices: store.spiritualServices,
            questionPackages: store.questionPackages,
            vedicHawanPackages: store.vedicHawanPackages,
            baglamukhiHawanPackages: store.baglamukhiHawanPackages,
            seoOverrides: store.seoOverrides,
          });
      const finalHtml = injectSeoIntoHtml(distHtmlTemplate, seo, ssrBodyHtml);
      res.status(seo.isNotFound ? 404 : 200).set({ 'Content-Type': 'text/html' }).send(finalHtml);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Dasha Marg server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
