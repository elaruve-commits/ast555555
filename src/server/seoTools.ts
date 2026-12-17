import { CALCULATOR_CATALOG } from '../data/calculatorCatalog.ts';
import { CITY_PANCHANG_LIST } from '../data/cityPanchangCatalog.ts';
import { ENCYCLOPEDIA_GUIDES } from '../data/encyclopediaCatalog.ts';
import { RASHI_SEO_LIST } from '../data/horoscopeSeo.ts';
import { ALL_JYOTISH_REF_GUIDES, JYOTISH_HUBS } from '../data/jyotishReferenceCatalog.ts';
import { NAKSHATRA_SEO_LIST } from '../data/nakshatraCatalog.ts';
import { PLANET_IN_HOUSE_LIST } from '../data/planetInHouseCatalog.ts';
import { HOROSCOPE_PERIOD_SLUGS, resolveRouteSeo } from '../data/seoRoutes.ts';
import { TAROT_CARD_SEO_LIST, TAROT_SPREADS } from '../data/tarotCatalog.ts';
import type { SeoOverrideRecord, StoreDatabase } from './store.ts';

export type SitemapGroup = 'core' | 'horoscopes' | 'panchang' | 'guides' | 'hi';

export interface SitemapUrlEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  lastmod?: string;
  imageUrl?: string;
  imageTitle?: string;
}

export type SitemapBuckets = Record<SitemapGroup, SitemapUrlEntry[]>;

export function createUniqueSlug(rawTitle: string, existingSlugs: Iterable<string>): string {
  const base =
    String(rawTitle || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';
  const taken = new Set(Array.from(existingSlugs, (s) => s.toLowerCase()));
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function resolvePublicBaseUrl(req?: { protocol?: string; get?: (name: string) => string | undefined }): string {
  const envUrl = (
    process.env.PUBLIC_SITE_URL ||
    process.env.CANONICAL_SITE_URL ||
    process.env.APP_URL ||
    ''
  ).trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const host = req?.get?.('host');
  if (host) {
    return `${req?.protocol || 'https'}://${host}`.replace(/\/+$/, '');
  }
  return 'https://dashamarg.com';
}

function isOverrideBlockedFromSitemap(override: SeoOverrideRecord | undefined, nowIso: string): boolean {
  if (!override) return false;
  if (override.robots === 'noindex, nofollow') return true;
  if (override.status === 'draft') return true;
  if (override.status === 'scheduled' && override.publishAt && override.publishAt > nowIso) return true;
  return false;
}

export function buildSitemapBuckets(store: StoreDatabase): SitemapBuckets {
  const nowIso = new Date().toISOString();
  const todayIso = nowIso.slice(0, 10);
  const stableReleaseDate = '2026-03-01';

  const overrideMap = new Map<string, SeoOverrideRecord>();
  for (const ov of store.seoOverrides || []) {
    const norm = (ov.path || '/').replace(/\/+$/, '') || '/';
    overrideMap.set(norm, ov);
  }

  const filterEntry = (entry: SitemapUrlEntry): boolean => {
    const norm = (entry.path || '/').replace(/\/+$/, '') || '/';
    if (norm === '/calculators/baby-name-by-nakshatra-calculator') return false;
    if (norm === '/hi/calculators/baby-name-by-nakshatra-calculator') return false;
    return !isOverrideBlockedFromSitemap(overrideMap.get(norm), nowIso);
  };

  const publishedBlogs = store.blogPosts.filter(
    (b) => b.published && (!b.publishedAt || b.publishedAt <= todayIso),
  );

  const coreRaw: SitemapUrlEntry[] = [
    {
      path: '/',
      changefreq: 'daily',
      priority: '1.0',
      lastmod: todayIso,
      imageUrl: '/src/assets/images/hero_celestial_mandala_1797346457221.jpg',
      imageTitle: `${store.cmsSettings.brandName} Vedic Astrology & Swiss Ephemeris`,
    },
    { path: '/free-services', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/kundli', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/kundli-matching', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/panchang', changefreq: 'daily', priority: '0.9', lastmod: todayIso },
    { path: '/sade-sati-report', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/varshaphal', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/lal-kitab', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    {
      path: '/hawan',
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: stableReleaseDate,
      imageUrl: '/src/assets/images/hawan_sacred_fire_1797386978942.jpg',
      imageTitle: 'Vedic Navagraha & Griha Pravesh Hawan',
    },
    {
      path: '/baglamukhi-hawan',
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: stableReleaseDate,
      imageUrl: '/src/assets/images/baglamukhi_temple_bankhandi_havan.jpg',
      imageTitle: 'Maa Baglamukhi Pitambara Hawan Bankhandi Vidhi',
    },
    {
      path: '/astrologers',
      changefreq: 'daily',
      priority: '0.9',
      lastmod: todayIso,
      imageUrl: '/src/assets/images/astrologer_ms_bala_1797346457086.jpg',
      imageTitle: 'Verified Vedic Astrologers Ms. Bala and Mr. Rajesh Kaushik',
    },
    ...store.astrologers
      .filter((a) => a.isActive)
      .map((a) => ({
        path: `/astrologers/${a.slug}`,
        changefreq: 'weekly' as const,
        priority: '0.8',
        lastmod: todayIso,
        imageUrl: a.imageUrl,
        imageTitle: `${a.displayName} Vedic Astrologer`,
      })),
    { path: '/ask-question', changefreq: 'weekly', priority: '0.7', lastmod: stableReleaseDate },
    { path: '/appointments', changefreq: 'weekly', priority: '0.7', lastmod: stableReleaseDate },
    { path: '/spiritual-services', changefreq: 'weekly', priority: '0.7', lastmod: stableReleaseDate },
    {
      path: '/shop',
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: stableReleaseDate,
      imageUrl: '/src/assets/images/product_rudraksha_mala_1797346460799.jpg',
      imageTitle: 'Vedic Spiritual Store Rudraksha & Yantras',
    },
    ...store.products
      .filter((p) => p.isActive)
      .map((p) => ({
        path: `/shop/${p.slug}`,
        changefreq: 'weekly' as const,
        priority: '0.7',
        lastmod: stableReleaseDate,
        imageUrl: p.imageUrl,
        imageTitle: p.name,
      })),
    { path: '/blog', changefreq: 'weekly', priority: '0.8', lastmod: todayIso },
    ...publishedBlogs.map((b) => ({
      path: `/blog/${b.slug}`,
      changefreq: 'monthly' as const,
      priority: '0.7',
      lastmod: b.publishedAt || stableReleaseDate,
    })),
    { path: '/astrologer-in-mohali', changefreq: 'monthly', priority: '0.8', lastmod: stableReleaseDate },
    { path: '/astrologer-in-chandigarh', changefreq: 'monthly', priority: '0.8', lastmod: stableReleaseDate },
    { path: '/contact', changefreq: 'monthly', priority: '0.6', lastmod: stableReleaseDate },
    { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4', lastmod: stableReleaseDate },
    { path: '/terms', changefreq: 'monthly', priority: '0.4', lastmod: stableReleaseDate },
    { path: '/refund-policy', changefreq: 'monthly', priority: '0.4', lastmod: stableReleaseDate },
  ];
  const core = coreRaw.filter(filterEntry);

  const horoscopesRaw: SitemapUrlEntry[] = [
    { path: '/horoscope', changefreq: 'daily', priority: '0.9', lastmod: todayIso },
    ...RASHI_SEO_LIST.map((r) => ({
      path: r.path,
      changefreq: 'daily' as const,
      priority: '0.8',
      lastmod: todayIso,
    })),
    ...RASHI_SEO_LIST.flatMap((r) =>
      HOROSCOPE_PERIOD_SLUGS.map((periodSlug) => ({
        path: `${r.path}/${periodSlug}`,
        changefreq: (periodSlug === 'daily' ? 'daily' : periodSlug === 'weekly' ? 'weekly' : 'monthly') as
          | 'daily'
          | 'weekly'
          | 'monthly',
        priority: periodSlug === 'daily' ? '0.8' : '0.7',
        lastmod: todayIso,
      })),
    ),
    ...TAROT_SPREADS.map((s) => ({
      path: s.path,
      changefreq: 'weekly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
    ...TAROT_CARD_SEO_LIST.map((c) => ({
      path: c.path,
      changefreq: 'monthly' as const,
      priority: '0.7',
      lastmod: stableReleaseDate,
    })),
  ];
  const horoscopes = horoscopesRaw.filter(filterEntry);

  const calendarPaths = new Set([
    '/hindu-calendar-2026',
    '/hindu-calendar-2027',
    '/vivah-muhurat-2026',
    '/vivah-muhurat-2027',
    '/griha-pravesh-muhurat-2026',
    '/griha-pravesh-muhurat-2027',
  ]);

  const panchang: SitemapUrlEntry[] = [
    ...CITY_PANCHANG_LIST.map((c) => ({
      path: c.path,
      changefreq: 'daily' as const,
      priority: '0.8',
      lastmod: todayIso,
    })),
    ...ENCYCLOPEDIA_GUIDES.filter((g) => calendarPaths.has(g.path)).map((g) => ({
      path: g.path,
      changefreq: 'monthly' as const,
      priority: '0.85',
      lastmod: stableReleaseDate,
    })),
  ].filter(filterEntry);

  const guidesRaw: SitemapUrlEntry[] = [
    { path: '/nakshatras', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    ...NAKSHATRA_SEO_LIST.map((n) => ({
      path: n.path,
      changefreq: 'monthly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
    ...ENCYCLOPEDIA_GUIDES.filter((g) => !calendarPaths.has(g.path)).map((g) => ({
      path: g.path,
      changefreq: 'monthly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
    ...Object.values(JYOTISH_HUBS).map((hub) => ({
      path: hub.path,
      changefreq: 'weekly' as const,
      priority: '0.9',
      lastmod: stableReleaseDate,
    })),
    ...ALL_JYOTISH_REF_GUIDES.map((j) => ({
      path: j.path,
      changefreq: 'monthly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
    { path: '/calculators', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    ...CALCULATOR_CATALOG.filter((c) => c.path !== '/calculators/baby-name-by-nakshatra-calculator').map((c) => ({
      path: c.path,
      changefreq: 'monthly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
    { path: '/baby-names-by-nakshatra', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    { path: '/planets-in-houses', changefreq: 'weekly', priority: '0.9', lastmod: stableReleaseDate },
    ...PLANET_IN_HOUSE_LIST.map((p) => ({
      path: p.path,
      changefreq: 'monthly' as const,
      priority: '0.8',
      lastmod: stableReleaseDate,
    })),
  ];
  const guides = guidesRaw.filter(filterEntry);

  const hiPathsRaw = [
    '/hi',
    '/hi/free-services',
    '/hi/kundli',
    '/hi/kundli-matching',
    '/hi/panchang',
    '/hi/horoscope',
    '/hi/sade-sati-report',
    '/hi/varshaphal',
    '/hi/lal-kitab',
    '/hi/nakshatras',
    '/hi/calculators',
    '/hi/hawan',
    '/hi/baglamukhi-hawan',
    '/hi/astrologers',
    '/hi/shop',
    '/hi/grahas',
    '/hi/houses',
    '/hi/gemstones',
    '/hi/rudraksha',
    '/hi/hindu-calendar-2026',
    '/hi/hindu-calendar-2027',
    '/hi/vivah-muhurat-2026',
    '/hi/vivah-muhurat-2027',
    '/hi/kaal-sarp-dosh',
    '/hi/mangal-dosha',
    '/hi/baby-names-by-nakshatra',
    '/hi/planets-in-houses',
    ...RASHI_SEO_LIST.map((r) => `/hi${r.path}`),
    ...RASHI_SEO_LIST.flatMap((r) => HOROSCOPE_PERIOD_SLUGS.map((p) => `/hi${r.path}/${p}`)),
    ...NAKSHATRA_SEO_LIST.map((n) => `/hi${n.path}`),
    ...CALCULATOR_CATALOG.filter((c) => c.path !== '/calculators/baby-name-by-nakshatra-calculator').map(
      (c) => `/hi${c.path}`,
    ),
  ];

  const seenHi = new Set<string>();
  const hi: SitemapUrlEntry[] = hiPathsRaw
    .filter((p) => {
      if (seenHi.has(p)) return false;
      seenHi.add(p);
      return true;
    })
    .map((hiPath) => ({
      path: hiPath,
      changefreq: 'weekly' as const,
      priority: hiPath === '/hi' ? '0.9' : '0.8',
      lastmod: todayIso,
    }))
    .filter(filterEntry);

  return { core, horoscopes, panchang, guides, hi };
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderSitemapIndexXml(baseUrl: string, buckets: SitemapBuckets, lastmod: string): string {
  const groups: SitemapGroup[] = ['core', 'horoscopes', 'panchang', 'guides', 'hi'];
  const items = groups
    .map(
      (g) => `  <sitemap>
    <loc>${escapeXml(`${baseUrl}/sitemap-${g}.xml`)}</loc>
    <lastmod>${escapeXml(lastmod)}</lastmod>
  </sitemap>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</sitemapindex>`;
}

export function renderUrlsetXml(entries: SitemapUrlEntry[], baseUrl: string): string {
  const urlsXml = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${baseUrl}${entry.path === '/' ? '/' : entry.path}`)}</loc>
    ${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    ` : ''}<changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${
      entry.imageUrl
        ? `\n    <image:image>
      <image:loc>${escapeXml(
        /^https?:\/\//i.test(entry.imageUrl)
          ? entry.imageUrl
          : `${baseUrl}${entry.imageUrl.startsWith('/') ? '' : '/'}${entry.imageUrl}`,
      )}</image:loc>${
        entry.imageTitle ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>` : ''
      }
    </image:image>`
        : ''
    }
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>`;
}

export interface SeoAuditReport {
  generatedAt: string;
  baseUrl: string;
  totalIndexedUrls: number;
  bucketCounts: Record<SitemapGroup, number>;
  duplicateTitles: Array<{ title: string; paths: string[] }>;
  duplicateDescriptions: Array<{ description: string; paths: string[] }>;
  shortDescriptions: Array<{ path: string; length: number; description: string }>;
  longDescriptions: Array<{ path: string; length: number; description: string }>;
  longTitles: Array<{ path: string; length: number; title: string }>;
  orphanHreflangs: Array<{ sourcePath: string; targetHiPath: string }>;
  noindexOverridesCount: number;
  draftOrScheduledOverridesCount: number;
  activeRedirectsCount: number;
  publishedBlogsCount: number;
  draftOrScheduledBlogsCount: number;
}

export function runSeoAudit(store: StoreDatabase, baseUrl: string): SeoAuditReport {
  const buckets = buildSitemapBuckets(store);
  const allEntries = [
    ...buckets.core,
    ...buckets.horoscopes,
    ...buckets.panchang,
    ...buckets.guides,
    ...buckets.hi,
  ];
  const indexedSet = new Set(allEntries.map((e) => (e.path || '/').replace(/\/+$/, '') || '/'));

  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();
  const shortDescriptions: SeoAuditReport['shortDescriptions'] = [];
  const longDescriptions: SeoAuditReport['longDescriptions'] = [];
  const longTitles: SeoAuditReport['longTitles'] = [];
  const orphanHreflangs: SeoAuditReport['orphanHreflangs'] = [];

  const catalogArg = {
    products: store.products,
    blogPosts: store.blogPosts,
    astrologers: store.astrologers,
    seoOverrides: store.seoOverrides,
    contactPhone: store.cmsSettings.contactPhone,
  };

  for (const entry of allEntries) {
    const resolved = resolveRouteSeo(entry.path, '', baseUrl, store.cmsSettings.brandName, catalogArg);
    const tList = titleMap.get(resolved.title) || [];
    tList.push(entry.path);
    titleMap.set(resolved.title, tList);

    const dList = descMap.get(resolved.description) || [];
    dList.push(entry.path);
    descMap.set(resolved.description, dList);

    if (resolved.title.length > 60) {
      longTitles.push({ path: entry.path, length: resolved.title.length, title: resolved.title });
    }
    if (resolved.description.length < 120) {
      shortDescriptions.push({
        path: entry.path,
        length: resolved.description.length,
        description: resolved.description,
      });
    } else if (resolved.description.length > 165) {
      longDescriptions.push({
        path: entry.path,
        length: resolved.description.length,
        description: resolved.description,
      });
    }
    if (resolved.hiPath && !indexedSet.has(resolved.hiPath.replace(/\/+$/, '') || '/')) {
      orphanHreflangs.push({ sourcePath: entry.path, targetHiPath: resolved.hiPath });
    }
  }

  const duplicateTitles = Array.from(titleMap.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([title, paths]) => ({ title, paths }));

  const duplicateDescriptions = Array.from(descMap.entries())
    .filter(([, paths]) => paths.length > 1)
    .map(([description, paths]) => ({ description, paths }));

  const todayIso = new Date().toISOString().slice(0, 10);
  const publishedBlogsCount = store.blogPosts.filter(
    (b) => b.published && (!b.publishedAt || b.publishedAt <= todayIso),
  ).length;

  return {
    generatedAt: new Date().toISOString(),
    baseUrl,
    totalIndexedUrls: allEntries.length,
    bucketCounts: {
      core: buckets.core.length,
      horoscopes: buckets.horoscopes.length,
      panchang: buckets.panchang.length,
      guides: buckets.guides.length,
      hi: buckets.hi.length,
    },
    duplicateTitles,
    duplicateDescriptions,
    shortDescriptions,
    longDescriptions,
    longTitles,
    orphanHreflangs,
    noindexOverridesCount: (store.seoOverrides || []).filter((o) => o.robots === 'noindex, nofollow').length,
    draftOrScheduledOverridesCount: (store.seoOverrides || []).filter((o) => o.status !== 'published').length,
    activeRedirectsCount: (store.seoRedirects || []).filter((r) => r.isActive).length,
    publishedBlogsCount,
    draftOrScheduledBlogsCount: store.blogPosts.length - publishedBlogsCount,
  };
}
