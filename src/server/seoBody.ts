import { getAnnualCalendar } from '../astrology/annualCalendar.ts';
import {
  computeDailyOverviewAllSigns,
  computeHoroscopeForSignAndPeriod,
  type HoroscopeForecastEntry,
  type HoroscopePeriodKey,
} from '../astrology/horoscope.ts';
import { calculatePanchang, type PanchangResult } from '../astrology/panchang.ts';
import {
  CONSULTATION_PACKAGES,
  INITIAL_ASTROLOGERS,
  INITIAL_BLOG_POSTS,
  INITIAL_FAQS,
  INITIAL_HOROSCOPE_TEMPLATES,
  INITIAL_PRODUCTS,
  QUESTION_PACKAGES,
  SPIRITUAL_SERVICES,
  type AstrologerProfile,
  type BlogPostEntry,
  type ConsultationPackageItem,
  type QuestionPackageItem,
  type SpiritualServiceItem,
  type StoreProduct,
} from '../data/catalog.ts';
import { CALCULATOR_BY_PATH, CALCULATOR_CATALOG } from '../data/calculatorCatalog.ts';
import { CITY_PANCHANG_BY_PATH, CITY_PANCHANG_LIST } from '../data/cityPanchangCatalog.ts';
import { ENCYCLOPEDIA_BY_PATH, ENCYCLOPEDIA_GUIDES } from '../data/encyclopediaCatalog.ts';
import { FREE_SERVICES_HINDI_SEO } from '../data/freeServicesHindiSeo.ts';
import { FREE_SERVICES_SEO, type FreeServiceKey } from '../data/freeServicesSeo.ts';
import {
  BAGLAMUKHI_HAWAN_FAQS,
  BAGLAMUKHI_HAWAN_PACKAGES,
  BAGLAMUKHI_TEMPLE_HERITAGE,
  HAWAN_VIDHI_STEPS,
  PITAMBARA_SAMAGRI_PILLARS,
  VEDIC_HAWAN_FAQS,
  VEDIC_HAWAN_PACKAGES,
  type HawanRitualPackage,
} from '../data/hawanCatalog.ts';
import { RASHI_BY_PATH, RASHI_SEO_LIST } from '../data/horoscopeSeo.ts';
import {
  ALL_JYOTISH_REF_GUIDES,
  JYOTISH_HUB_BY_PATH,
  JYOTISH_HUBS,
  JYOTISH_REF_BY_PATH,
} from '../data/jyotishReferenceCatalog.ts';
import {
  PLANET_IN_HOUSE_BY_PATH,
  PLANET_IN_HOUSE_HUB_META,
  PLANET_IN_HOUSE_LIST,
  PLANETS_ORDER,
} from '../data/planetInHouseCatalog.ts';
import { BABY_NAME_TOOL_SEO, NAKSHATRA_PADAS_DATA } from '../data/babyNameCatalog.ts';
import { NAKSHATRA_BY_PATH, NAKSHATRA_SEO_LIST } from '../data/nakshatraCatalog.ts';
import {
  TAROT_CARD_BY_PATH,
  TAROT_CARD_SEO_LIST,
  TAROT_SPREAD_BY_PATH,
  TAROT_SPREADS,
} from '../data/tarotCatalog.ts';
import { CALCULATOR_TRANSLATIONS_HI, RASHI_HI } from '../i18n/astrologyHindi.ts';
import { renderArticleMarkdownHtml } from '../utils/articleMarkup.ts';
import type { SeoOverrideRecord } from './store.ts';

export interface SsrStoreContext {
  brandName?: string;
  contactPhone?: string;
  serviceArea?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  astrologers?: AstrologerProfile[];
  products?: StoreProduct[];
  blogPosts?: BlogPostEntry[];
  consultationPackages?: ConsultationPackageItem[];
  spiritualServices?: SpiritualServiceItem[];
  questionPackages?: QuestionPackageItem[];
  vedicHawanPackages?: HawanRitualPackage[];
  baglamukhiHawanPackages?: HawanRitualPackage[];
  seoOverrides?: SeoOverrideRecord[];
}

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderFaqSection(
  heading: string,
  faqs: Array<{ q?: string; question?: string; a?: string; answer?: string }>,
): string {
  const items = faqs
    .map((f) => {
      const q = esc(f.q ?? f.question ?? '');
      const a = esc(f.a ?? f.answer ?? '');
      return `<article><h3>${q}</h3><p>${a}</p></article>`;
    })
    .join('');
  return `<section aria-label="${esc(heading)}"><h2>${esc(heading)}</h2>${items}</section>`;
}

function renderBreadcrumbs(crumbs: Array<{ label: string; href?: string }>): string {
  const parts = crumbs
    .map((c, idx) =>
      c.href && idx < crumbs.length - 1
        ? `<a href="${esc(c.href)}">${esc(c.label)}</a>`
        : `<span>${esc(c.label)}</span>`,
    )
    .join(' / ');
  return `<nav aria-label="Breadcrumb">${parts}</nav>`;
}

const PERIOD_TITLE_MAP: Record<string, string> = {
  daily: 'Daily Horoscope Today',
  weekly: 'Weekly Horoscope',
  monthly: 'Monthly Horoscope',
  yearly: 'Yearly Horoscope 2026',
};

const PERIOD_TITLE_HI_MAP: Record<string, string> = {
  daily: 'आज का राशिफल',
  weekly: 'साप्ताहिक राशिफल',
  monthly: 'मासिक राशिफल',
  yearly: 'वार्षिक राशिफल 2026',
};

// Lightweight daily-keyed SSR caches so crawler SSR responses stay sub-millisecond
const ssrPanchangCache = new Map<string, PanchangResult>();
const ssrHoroscopeCache = new Map<string, HoroscopeForecastEntry>();
const ssrOverviewCache = new Map<string, HoroscopeForecastEntry[]>();

function getTodayIsoInTz(tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback
  }
  return new Date().toISOString().slice(0, 10);
}

function getCachedDailyPanchang(
  cityKey: string,
  placeLabel: string,
  latitude: number,
  longitude: number,
  timezone: string,
): PanchangResult | null {
  const dateIso = getTodayIsoInTz(timezone);
  const cacheKey = `${dateIso}:${cityKey}`;
  const existing = ssrPanchangCache.get(cacheKey);
  if (existing) return existing;
  try {
    if (ssrPanchangCache.size > 400) ssrPanchangCache.clear();
    const res = calculatePanchang({
      date: dateIso,
      placeLabel,
      latitude,
      longitude,
      timezone,
      ayanamsa: 'lahiri',
    });
    ssrPanchangCache.set(cacheKey, res);
    return res;
  } catch {
    return null;
  }
}

function getCachedHoroscope(rashiKey: string, period: HoroscopePeriodKey): HoroscopeForecastEntry | null {
  const todayKey = getTodayIsoInTz('Asia/Kolkata');
  const cacheKey = `${todayKey}:${rashiKey}:${period}`;
  const existing = ssrHoroscopeCache.get(cacheKey);
  if (existing) return existing;
  try {
    if (ssrHoroscopeCache.size > 200) ssrHoroscopeCache.clear();
    const res = computeHoroscopeForSignAndPeriod(rashiKey, period, new Date());
    ssrHoroscopeCache.set(cacheKey, res);
    return res;
  } catch {
    return null;
  }
}

function getCachedDailyOverview(): HoroscopeForecastEntry[] {
  const todayKey = getTodayIsoInTz('Asia/Kolkata');
  const existing = ssrOverviewCache.get(todayKey);
  if (existing) return existing;
  try {
    if (ssrOverviewCache.size > 5) ssrOverviewCache.clear();
    const record = computeDailyOverviewAllSigns(new Date());
    const list = Object.values(record);
    ssrOverviewCache.set(todayKey, list);
    return list;
  } catch {
    return [];
  }
}

function renderLivePanchangSsrBlock(
  label: string,
  p: PanchangResult,
  isHindi: boolean,
): string {
  const abhijit = p.muhurtas.find((m) => m.name.toLowerCase().includes('abhijit'));
  const rahu = p.muhurtas.find((m) => m.name.toLowerCase().includes('rahu'));
  const yama = p.muhurtas.find((m) => m.name.toLowerCase().includes('yamaganda'));
  return `<section aria-label="${esc(label)} Live Panchang">
    <h2>${isHindi ? `आज का लाइव पंचांग (${esc(label)} · ${esc(p.date)})` : `Live Swiss Ephemeris Panchang for ${esc(label)} (${esc(p.date)})`}</h2>
    <table>
      <tbody>
        <tr><th>${isHindi ? 'वार व संवत' : 'Vara & Samvat'}</th><td>${esc(p.vara.name)} · ${esc(p.lunarMonthPurnimanta)} (${esc(p.vikramSamvat)} Vikram Samvat)</td></tr>
        <tr><th>${isHindi ? 'सूर्योदय / सूर्यास्त' : 'Suryodaya / Suryasta'}</th><td>${esc(p.sunrise || 'N/A')} / ${esc(p.sunset || 'N/A')}</td></tr>
        <tr><th>${isHindi ? 'तिथि' : 'Tithi'}</th><td>${esc(p.tithi.paksha)} ${esc(p.tithi.name)}</td></tr>
        <tr><th>${isHindi ? 'नक्षत्र' : 'Nakshatra'}</th><td>${esc(p.nakshatra.name)} (Pada ${esc(p.nakshatra.pada)})</td></tr>
        <tr><th>${isHindi ? 'योग व करण' : 'Yoga & Karana'}</th><td>${esc(p.yoga.name)} · ${esc(p.karana.name)}</td></tr>
        <tr><th>${isHindi ? 'अभिजीत मुहूर्त' : 'Abhijit Muhurat'}</th><td>${abhijit ? `${esc(abhijit.startTime)} – ${esc(abhijit.endTime)}` : isHindi ? 'कोई नहीं' : 'None today'}</td></tr>
        <tr><th>${isHindi ? 'राहु काल / यमगंडम' : 'Rahu Kalam / Yamagandam'}</th><td>${rahu ? `${esc(rahu.startTime)} – ${esc(rahu.endTime)}` : 'N/A'} · ${yama ? `${esc(yama.startTime)} – ${esc(yama.endTime)}` : 'N/A'}</td></tr>
      </tbody>
    </table>
  </section>`;
}

function renderAnnualCalendarSsrSection(slug: string, isHindi: boolean): string {
  const match = slug.match(/^(hindu-calendar|vivah-muhurat|griha-pravesh-muhurat)-(2026|2027)$/);
  if (!match) return '';
  const kind = match[1];
  const year = Number(match[2]) as 2026 | 2027;
  try {
    const cal = getAnnualCalendar(year);
    if (kind === 'hindu-calendar') {
      const ekRows = cal.ekadashis
        .map((e) => `<tr><td>${esc(e.date)} (${esc(e.weekday)})</td><td>${esc(e.title)}</td><td>${esc(e.tithi)} · ${esc(e.nakshatra)}</td></tr>`)
        .join('');
      const puRows = cal.purnimas
        .map((p) => `<tr><td>${esc(p.date)}</td><td>${esc(p.title)}</td><td>${esc(p.timingNote)} (${esc(p.nakshatra)})</td></tr>`)
        .join('');
      const amRows = cal.amavasyas
        .map((a) => `<tr><td>${esc(a.date)}</td><td>${esc(a.title)}</td><td>${esc(a.timingNote)} (${esc(a.nakshatra)})</td></tr>`)
        .join('');
      const skRows = cal.sankrantis
        .map((s) => `<tr><td>${esc(s.date)}</td><td>${esc(s.title)}</td><td>${esc(s.timingNote)}</td></tr>`)
        .join('');
      const ecRows = cal.eclipses
        .map((g) => `<tr><td>${esc(g.date)} (${esc(g.peakIst)})</td><td>${esc(g.kind)} — ${esc(g.subType)}</td><td>${esc(g.indiaVisibility)} · ${esc(g.sutakNote)}</td></tr>`)
        .join('');
      return `
        <section><h2>${isHindi ? `${year} एकादशी व्रत तिथियाँ (${cal.ekadashis.length})` : `${year} Complete Ekadashi Vrat Dates (${cal.ekadashis.length})`}</h2><table><thead><tr><th>Date</th><th>Ekadashi</th><th>Tithi &amp; Nakshatra</th></tr></thead><tbody>${ekRows}</tbody></table></section>
        <section><h2>${isHindi ? `${year} पूर्णिमा तिथियाँ (${cal.purnimas.length})` : `${year} Purnima Full Moon Dates`}</h2><table><thead><tr><th>Date</th><th>Purnima</th><th>Timing &amp; Nakshatra</th></tr></thead><tbody>${puRows}</tbody></table></section>
        <section><h2>${isHindi ? `${year} अमावस्या तिथियाँ (${cal.amavasyas.length})` : `${year} Amavasya New Moon Dates`}</h2><table><thead><tr><th>Date</th><th>Amavasya</th><th>Timing &amp; Nakshatra</th></tr></thead><tbody>${amRows}</tbody></table></section>
        <section><h2>${isHindi ? `${year} सौर संक्रांति (${cal.sankrantis.length})` : `${year} 12 Solar Sankranti Ingresses`}</h2><table><thead><tr><th>Date</th><th>Sankranti</th><th>IST Ingress Time</th></tr></thead><tbody>${skRows}</tbody></table></section>
        <section><h2>${isHindi ? `${year} सूर्य व चंद्र ग्रहण (Eclipses)` : `${year} Surya & Chandra Grahan (Eclipses)`}</h2><table><thead><tr><th>Date &amp; IST Peak</th><th>Eclipse Type</th><th>India Visibility &amp; Sutak</th></tr></thead><tbody>${ecRows}</tbody></table></section>
      `;
    }
    if (kind === 'vivah-muhurat') {
      const rows = cal.vivahMuhurats
        .map((v) => `<tr><td>${esc(v.date)} (${esc(v.weekday)})</td><td>${esc(v.nakshatra)}</td><td>${esc(v.tithi)}</td></tr>`)
        .join('');
      return `<section><h2>${isHindi ? `${year} शुद्ध विवाह मुहूर्त तिथियाँ (${cal.vivahMuhurats.length} शुभ दिन)` : `${year} Swiss Ephemeris Vivah Muhurat Dates (${cal.vivahMuhurats.length} Auspicious Dates)`}</h2><table><thead><tr><th>Date</th><th>Nakshatra</th><th>Tithi</th></tr></thead><tbody>${rows}</tbody></table></section>`;
    }
    const rows = cal.grihaPraveshMuhurats
      .map((g) => `<tr><td>${esc(g.date)} (${esc(g.weekday)})</td><td>${esc(g.nakshatra)}</td><td>${esc(g.tithi)}</td></tr>`)
      .join('');
    return `<section><h2>${isHindi ? `${year} गृह प्रवेश शुभ तिथियाँ (${cal.grihaPraveshMuhurats.length} दिन)` : `${year} Auspicious Griha Pravesh Dates (${cal.grihaPraveshMuhurats.length} Dates)`}</h2><table><thead><tr><th>Date</th><th>Nakshatra</th><th>Tithi</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  } catch {
    return '';
  }
}

export function renderSsrBodyHtml(rawPathname: string, ctx: SsrStoreContext = {}): string {
  const fullPath = (rawPathname || '/').replace(/\/+$/, '') || '/';
  const isHindi = fullPath === '/hi' || fullPath.startsWith('/hi/');
  const pathname = isHindi ? fullPath.slice(3) || '/' : fullPath;
  const pfx = (p: string) => (isHindi ? (p === '/' ? '/hi' : `/hi${p}`) : p);

  const brandName = ctx.brandName || 'Dasha Marg';
  const contactPhone = ctx.contactPhone || '+91-73801-23661';
  const serviceArea = ctx.serviceArea || 'India & Worldwide Online';
  const astrologers = (ctx.astrologers?.length ? ctx.astrologers : INITIAL_ASTROLOGERS).filter((a) => a.isActive);
  const products = (ctx.products?.length ? ctx.products : INITIAL_PRODUCTS).filter((p) => p.isActive);
  const todayIst = getTodayIsoInTz('Asia/Kolkata');
  const blogPosts = (ctx.blogPosts?.length ? ctx.blogPosts : INITIAL_BLOG_POSTS).filter(
    (b) => b.published && (!b.publishedAt || b.publishedAt <= todayIst),
  );
  const consultationPackages = (ctx.consultationPackages ?? CONSULTATION_PACKAGES).filter((c) => c.isActive !== false);
  const spiritualServices = (ctx.spiritualServices ?? SPIRITUAL_SERVICES).filter((s) => s.isActive !== false);
  const questionPackages = (ctx.questionPackages ?? QUESTION_PACKAGES).filter((q) => q.isActive !== false);
  const vedicHawanPackages = (ctx.vedicHawanPackages ?? VEDIC_HAWAN_PACKAGES).filter((h) => h.isActive !== false);
  const baglamukhiHawanPackages = (ctx.baglamukhiHawanPackages ?? BAGLAMUKHI_HAWAN_PACKAGES).filter((h) => h.isActive !== false);

  const headerHtml = `<header>
    <a href="${pfx('/')}">${esc(brandName)} — ${isHindi ? 'वैदिक ज्योतिष और स्विस एफेमेरिस' : 'Vedic Astrology & Swiss Ephemeris'}</a>
    <nav aria-label="Primary Navigation">
      <a href="${pfx('/kundli')}">${isHindi ? 'फ्री कुंडली' : 'Free Kundli'}</a>
      <a href="${pfx('/kundli-matching')}">${isHindi ? 'कुंडली मिलान' : 'Kundli Matching'}</a>
      <a href="${pfx('/panchang')}">${isHindi ? 'आज का पंचांग' : "Today's Panchang"}</a>
      <a href="${pfx('/horoscope')}">${isHindi ? 'दैनिक राशिफल' : 'Zodiac Horoscopes'}</a>
      <a href="${pfx('/nakshatras')}">${isHindi ? '27 नक्षत्र' : '27 Nakshatras'}</a>
      <a href="${pfx('/grahas')}">${isHindi ? 'नवग्रह' : '9 Grahas'}</a>
      <a href="${pfx('/houses')}">${isHindi ? '12 भाव' : '12 Houses'}</a>
      <a href="${pfx('/gemstones')}">${isHindi ? 'वैदिक रत्न' : 'Gemstones'}</a>
      <a href="${pfx('/rudraksha')}">${isHindi ? 'रुद्राक्ष' : 'Rudraksha'}</a>
      <a href="${pfx('/sade-sati-report')}">${isHindi ? 'साढ़े साती रिपोर्ट' : 'Sade Sati Report'}</a>
      <a href="${pfx('/varshaphal')}">${isHindi ? 'ताजिक वर्षफल' : 'Varshaphal Tajika'}</a>
      <a href="${pfx('/lal-kitab')}">${isHindi ? 'लाल किताब' : 'Lal Kitab'}</a>
      <a href="/tarot">Free Tarot Reading</a>
      <a href="${pfx('/calculators')}">${isHindi ? '25 कैलकुलेटर' : '25 Calculators'}</a>
      <a href="${pfx('/hindu-calendar-2026')}">${isHindi ? 'हिन्दू कैलेंडर 2026' : 'Hindu Calendar 2026'}</a>
      <a href="${pfx('/hawan')}">${isHindi ? 'वैदिक हवन' : 'Vedic Hawan'}</a>
      <a href="${pfx('/baglamukhi-hawan')}">${isHindi ? 'माँ बगलामुखी हवन' : 'Maa Baglamukhi Hawan'}</a>
      <a href="${pfx('/astrologers')}">${isHindi ? 'ज्योतिषी परामर्श' : 'Talk to Astrologers'}</a>
      <a href="${pfx('/shop')}">${isHindi ? 'आध्यात्मिक स्टोर' : 'Spiritual Store'}</a>
      <a href="/blog">${isHindi ? 'ज्योतिष ब्लॉग' : 'Astrology Blog'}</a>
    </nav>
  </header>`;

  const footerHtml = `<footer>
    <p>${esc(brandName)} · ${esc(serviceArea)} · ${esc(contactPhone)}</p>
    <nav aria-label="Footer Navigation">
      <a href="${pfx('/kundli')}">${isHindi ? 'फ्री कुंडली' : 'Free Kundli'}</a>
      <a href="${pfx('/kundli-matching')}">${isHindi ? 'कुंडली मिलान' : 'Kundli Matching'}</a>
      <a href="${pfx('/panchang')}">${isHindi ? 'पंचांग' : 'Panchang'}</a>
      <a href="${pfx('/horoscope')}">${isHindi ? 'राशिफल' : 'Horoscopes'}</a>
      <a href="${pfx('/nakshatras')}">${isHindi ? '27 नक्षत्र' : '27 Nakshatras'}</a>
      <a href="${pfx('/grahas')}">${isHindi ? 'नवग्रह' : '9 Grahas'}</a>
      <a href="${pfx('/houses')}">${isHindi ? '12 भाव' : '12 Houses'}</a>
      <a href="${pfx('/gemstones')}">${isHindi ? 'रत्न गाइड' : 'Gemstones'}</a>
      <a href="${pfx('/hindu-calendar-2026')}">${isHindi ? 'कैलेंडर 2026' : 'Hindu Calendar 2026'}</a>
      <a href="/hindu-calendar-2027">Hindu Calendar 2027</a>
      <a href="${pfx('/vivah-muhurat-2026')}">${isHindi ? 'विवाह मुहूर्त 2026' : 'Vivah Muhurat 2026'}</a>
      <a href="${pfx('/kaal-sarp-dosh')}">${isHindi ? 'काल सर्प दोष' : 'Kaal Sarp Dosh'}</a>
      <a href="${pfx('/mangal-dosha')}">${isHindi ? 'मांगलिक दोष' : 'Mangal Dosha'}</a>
      <a href="/astrologer-in-mohali">Astrologer in Mohali</a>
      <a href="/astrologer-in-chandigarh">Astrologer in Chandigarh</a>
      <a href="${isHindi ? (pathname === '/' ? '/' : pathname) : (pathname === '/' ? '/hi' : `/hi${pathname}`)}">${isHindi ? 'English Version' : 'हिन्दी संस्करण (Hindi)'}</a>
      <a href="/contact">Contact</a>
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/terms">Terms</a>
      <a href="/refund-policy">Refund Policy</a>
    </nav>
  </footer>`;

  let mainHtml = '';

  const calc = CALCULATOR_BY_PATH[pathname];
  const rashi = RASHI_BY_PATH[pathname];
  const nakshatra = NAKSHATRA_BY_PATH[pathname];
  const cityPanchang = CITY_PANCHANG_BY_PATH[pathname];
  const guide = ENCYCLOPEDIA_BY_PATH[pathname];
  const jHub = JYOTISH_HUB_BY_PATH[pathname];
  const jGuide = JYOTISH_REF_BY_PATH[pathname];
  const spread = TAROT_SPREAD_BY_PATH[pathname];
  const tarotCard = TAROT_CARD_BY_PATH[pathname];
  const horoscopePeriodMatch = pathname.match(/^(\/horoscope\/[a-z-]+)\/(daily|weekly|monthly|yearly)$/);

  if (pathname === '/') {
    const rashiLinks = RASHI_SEO_LIST.map(
      (r) =>
        `<li><a href="${esc(pfx(r.path))}">${esc(isHindi ? `${RASHI_HI[r.key] || r.sanskritName} राशिफल` : `${r.sanskritName} (${r.englishName}) Horoscope`)}</a></li>`,
    ).join('');
    const calcLinks = CALCULATOR_CATALOG.slice(0, 12)
      .map((c) => `<li><a href="${esc(pfx(c.path))}">${esc(isHindi ? CALCULATOR_TRANSLATIONS_HI[c.id]?.title || c.title : c.title)}</a></li>`)
      .join('');
    const nakLinks = NAKSHATRA_SEO_LIST.slice(0, 9)
      .map((n) => `<li><a href="${esc(pfx(n.path))}">${esc(n.name)} (${esc(n.hindiName)})</a></li>`)
      .join('');
    const astroHtml = astrologers
      .map(
        (a) =>
          `<article><h3><a href="/astrologers/${esc(a.slug)}">${esc(a.displayName)}</a></h3><p>${esc(a.bio)}</p><p>${isHindi ? 'रेटिंग' : 'Rating'}: ${(a.ratingAvg ?? 4.9).toFixed(1)}/5 (${a.ratingCount || 50} ${isHindi ? 'समीक्षाएँ' : 'reviews'}) · Chat ₹${a.chatPricePerMin}/min</p></article>`,
      )
      .join('');
    const prodHtml = products
      .map(
        (p) =>
          `<article><h3><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a></h3><p>${esc(p.description)}</p><p>${isHindi ? 'मूल्य' : 'Price'}: ₹${p.discountPriceInr ?? p.priceInr}</p></article>`,
      )
      .join('');
    const blogHtml = blogPosts
      .slice(0, 6)
      .map(
        (b) =>
          `<article><h3><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></h3><p>${esc(b.excerpt)}</p></article>`,
      )
      .join('');

    mainHtml = `<main>
      <section>
        <h1>${esc(isHindi ? 'स्विस एफेमेरिस पर आधारित प्रामाणिक वैदिक ज्योतिष एवं जन्म कुंडली' : ctx.heroHeadline || 'Authentic Vedic Jyotish Powered by Swiss Ephemeris')}</h1>
        <p>${esc(isHindi ? 'अपनी निःशुल्क D1–D60 जन्म कुंडली, 36 गुण अष्टकूट मिलान, दैनिक पंचांग, 12 राशियों का वैदिक राशिफल, 27 नक्षत्र ज्ञानकोश और सत्यापित ज्योतिषियों Ms. Bala एवं Mr. Rajesh Kaushik से लाइव परामर्श प्राप्त करें।' : ctx.heroSubheadline || 'Generate your free D1–D60 Janam Kundli, 36-point Ashtakoota matching, Daily Panchang, Rashi Horoscopes, 25 deterministic calculators, and consult live with verified Vedic astrologers Ms. Bala and Mr. Rajesh Kaushik.')}</p>
        <p><a href="${pfx('/kundli')}">${isHindi ? 'फ्री जन्म कुंडली बनाएं' : 'Generate Free Janam Kundli'}</a> · <a href="${pfx('/kundli-matching')}">${isHindi ? 'कुंडली मिलान' : 'Free Kundli Matching'}</a> · <a href="${pfx('/panchang')}">${isHindi ? 'आज का पंचांग' : "Today's Panchang"}</a> · <a href="${pfx('/astrologers')}">${isHindi ? 'ज्योतिषी परामर्श' : 'Consult Astrologers'}</a></p>
      </section>
      <section><h2>${isHindi ? '12 राशियों का वैदिक राशिफल' : '12 Zodiac Rashi Horoscopes'}</h2><ul>${rashiLinks}</ul></section>
      <section><h2>${isHindi ? '27 वैदिक नक्षत्र' : '27 Vedic Nakshatras'}</h2><ul>${nakLinks}</ul><p><a href="${pfx('/nakshatras')}">${isHindi ? 'सभी 27 नक्षत्र देखें' : 'Explore All 27 Nakshatras'}</a></p></section>
      <section><h2>${isHindi ? 'वैदिक ज्ञानकोश: नवग्रह, 12 भाव, रत्न व 2026–2027 कैलेंडर' : 'Jyotish Reference Guides & 2026–2027 Calendars'}</h2><ul><li><a href="${pfx('/grahas')}">${isHindi ? 'नवग्रह ज्ञानकोश (9 ग्रह)' : '9 Grahas (Navagraha Guide)'}</a></li><li><a href="${pfx('/houses')}">${isHindi ? 'कुंडली के 12 भाव' : '12 Houses (Bhavas) Guide'}</a></li><li><a href="${pfx('/gemstones')}">${isHindi ? 'वैदिक रत्न (पुखराज, नीलम, पन्ना)' : 'Vedic Gemstones (Ratna) Guide'}</a></li><li><a href="${pfx('/rudraksha')}">${isHindi ? '1–14 मुखी रुद्राक्ष गाइड' : '1 to 14 Mukhi Rudraksha Guide'}</a></li><li><a href="${pfx('/hindu-calendar-2026')}">${isHindi ? 'हिन्दू कैलेंडर 2026' : 'Hindu Calendar 2026'}</a></li><li><a href="/hindu-calendar-2027">Hindu Calendar 2027</a></li></ul></section>
      <section><h2>${isHindi ? '25 फ्री वैदिक व अंकज्योतिष कैलकुलेटर' : '25 Free Vedic & Numerology Calculators'}</h2><ul>${calcLinks}</ul><p><a href="${pfx('/calculators')}">${isHindi ? 'सभी 25 कैलकुलेटर देखें' : 'View All 25 Calculators'}</a></p></section>
      <section><h2>${isHindi ? 'सत्यापित वैदिक ज्योतिषी (4.9★ रेटिंग)' : 'Verified Vedic Astrologers (4.9★ Rated)'}</h2>${astroHtml}</section>
      <section><h2>${isHindi ? 'आध्यात्मिक स्टोर व शुद्ध रत्न-रुद्राक्ष' : 'Spiritual Store & Sacred Remedies'}</h2>${prodHtml}</section>
      <section><h2>${isHindi ? 'वैदिक ज्योतिष लेख व गाइड' : 'Vedic Astrology Journal & Guides'}</h2>${blogHtml}</section>
      ${renderFaqSection(isHindi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions', INITIAL_FAQS)}
    </main>`;
  } else if (pathname === '/free-services') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? 'निःशुल्क वैदिक ज्योतिष सेवाएँ' : 'Free Vedic Astrology Services' }])}
      <h1>${isHindi ? 'निःशुल्क वैदिक ज्योतिष सेवाएँ — कुंडली, पंचांग, मिलान व टैरो' : 'Free Vedic Astrology Services — Kundli, Panchang, Matching & Tarot'}</h1>
      <p>${isHindi ? 'स्विस एफेमेरिस पर आधारित भारत और विश्व भर के श्रद्धालुओं के लिए पूर्णतः निःशुल्क वैदिक उपकरण।' : 'Deterministic Swiss Ephemeris tools built for India and worldwide devotees—completely free to explore.'}</p>
      <ul>
        <li><a href="${pfx('/kundli')}">${isHindi ? 'फ्री जन्म कुंडली (D1–D60, षड्बल, दशा व PDF)' : 'Free Janam Kundli (D1–D60, Shadbala, Dashas)'}</a></li>
        <li><a href="${pfx('/kundli-matching')}">${isHindi ? 'फ्री कुंडली मिलान (36 गुण मिलान व मांगलिक जांच)' : 'Free Kundli Matching (36 Gun Milan & Mangal Check)'}</a></li>
        <li><a href="${pfx('/panchang')}">${isHindi ? 'आज का पंचांग (सूर्योदय, राहु काल, चौघड़िया)' : "Today's Panchang (Suryodaya, Rahu Kalam, Choghadiya)"}</a></li>
        <li><a href="${pfx('/horoscope')}">${isHindi ? 'दैनिक, साप्ताहिक, मासिक व वार्षिक राशिफल' : 'Daily, Weekly, Monthly & Yearly Zodiac Horoscopes'}</a></li>
        <li><a href="${pfx('/sade-sati-report')}">${isHindi ? 'शनि साढ़े साती व ढैया रिपोर्ट' : 'Shani Sade Sati & Dhaiya Report'}</a></li>
        <li><a href="${pfx('/varshaphal')}">${isHindi ? 'ताजिक वर्षफल (वार्षिक कुंडली)' : 'Varshaphal (Tajika Annual Chart)'}</a></li>
        <li><a href="${pfx('/lal-kitab')}">${isHindi ? 'लाल किताब कुंडली व ऋण उपाय' : 'Lal Kitab Horoscope & Debts'}</a></li>
        <li><a href="${pfx('/nakshatras')}">${isHindi ? '27 वैदिक नक्षत्र व नामाक्षर' : '27 Nakshatras Encyclopedia & Pada Syllables'}</a></li>
        <li><a href="${pfx('/grahas')}">${isHindi ? 'नवग्रह (9 ग्रह) ज्ञानकोश' : 'Navagraha — 9 Planets Guide'}</a></li>
        <li><a href="${pfx('/houses')}">${isHindi ? 'कुंडली के 12 भाव' : '12 Houses (Bhavas) Guide'}</a></li>
        <li><a href="/tarot">Free 78-Card Tarot Reading</a></li>
        <li><a href="${pfx('/calculators')}">${isHindi ? '25 फ्री ज्योतिष व अंकज्योतिष कैलकुलेटर' : '25 Free Astrology & Numerology Calculators'}</a></li>
      </ul>
    </main>`;
  } else if (
    pathname === '/kundli' ||
    pathname === '/kundli-matching' ||
    pathname === '/panchang' ||
    pathname === '/horoscope' ||
    pathname === '/sade-sati-report' ||
    pathname === '/varshaphal' ||
    pathname === '/lal-kitab'
  ) {
    const keyMap: Record<string, FreeServiceKey> = {
      '/kundli': 'kundli',
      '/kundli-matching': 'kundli-matching',
      '/panchang': 'panchang',
      '/horoscope': 'horoscope',
      '/sade-sati-report': 'sade-sati',
      '/varshaphal': 'varshaphal',
      '/lal-kitab': 'lal-kitab',
    };
    const key = keyMap[pathname];
    const seoEn = FREE_SERVICES_SEO[key];
    const seoHi = isHindi ? FREE_SERVICES_HINDI_SEO[key] : null;
    const h1Text = seoHi?.h1 || seoEn.h1;
    const editorialTitle = seoHi?.editorialTitle || seoEn.editorialTitle;
    const editorialSubtitle = seoHi?.editorialSubtitle || seoEn.editorialSubtitle;
    const sectionsList = seoHi?.sections || seoEn.sections;
    const tableTitle = seoHi?.tableTitle || seoEn.tableTitle;
    const tableColumns = seoHi?.tableColumns || seoEn.tableColumns;
    const tableRows = seoHi?.tableRows || seoEn.tableRows;
    const faqsList = seoHi?.faqs || seoEn.faqs;
    const faqsHeading = seoHi?.faqsHeading || `${seoEn.h1} FAQs`;
    const relatedHeading = seoHi?.relatedHeading || 'Related Astrology Tools';

    const sections = sectionsList
      .map(
        (s) =>
          `<article><h3>${esc(s.heading)}</h3>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${
            s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }</article>`,
      )
      .join('');
    const rows = tableRows
      .map((r) => `<tr><td>${esc(r.col1)}</td><td>${esc(r.col2)}</td><td>${esc(r.col3)}</td></tr>`)
      .join('');

    let liveDataBlock = '';
    if (pathname === '/panchang') {
      const liveP = getCachedDailyPanchang('mohali', 'Mohali, Punjab, India', 30.7046, 76.7179, 'Asia/Kolkata');
      if (liveP) liveDataBlock = renderLivePanchangSsrBlock(isHindi ? 'मोहाली / भारत' : 'Mohali / IST Reference', liveP, isHindi);
    } else if (pathname === '/horoscope') {
      const overview = getCachedDailyOverview();
      if (overview.length > 0) {
        const rowsHtml = overview
          .map((item) => {
            const rDef = RASHI_SEO_LIST.find((r) => r.key === item.sign);
            const signLabel = isHindi ? `${RASHI_HI[item.sign] || item.sign}` : `${item.sign} (${item.englishName || rDef?.englishName || ''})`;
            const text = isHindi ? item.hi?.general || item.general : item.general;
            const color = isHindi ? item.hi?.luckyColor || item.luckyColor : item.luckyColor;
            const win = isHindi ? item.hi?.luckyWindow || item.luckyWindow : item.luckyWindow;
            return `<tr><td><a href="${esc(pfx(rDef?.path || '/horoscope'))}">${esc(signLabel)}</a></td><td>${esc(text)}</td><td>${esc(color)} · ${esc(win)}</td></tr>`;
          })
          .join('');
        liveDataBlock = `<section><h2>${isHindi ? 'आज का लाइव वैदिक राशिफल (12 राशियाँ)' : "Today's Live Swiss Ephemeris Rashifal (All 12 Signs)"}</h2><table><thead><tr><th>${isHindi ? 'राशि' : 'Rashi'}</th><th>${isHindi ? 'दैनिक फल' : 'Daily Forecast'}</th><th>${isHindi ? 'शुभ रंग व समय' : 'Lucky'}</th></tr></thead><tbody>${rowsHtml}</tbody></table></section>`;
      }
    }

    const rashiNav =
      pathname === '/horoscope'
        ? `<nav aria-label="12 Zodiac Rashis"><ul>${RASHI_SEO_LIST.map(
            (r) =>
              `<li><a href="${esc(pfx(r.path))}">${esc(isHindi ? `${RASHI_HI[r.key] || r.sanskritName} (${r.englishName})` : `${r.sanskritName} (${r.englishName})`)}</a></li>`,
          ).join('')}</ul></nav>`
        : '';
    const cityPanchangNav =
      pathname === '/panchang'
        ? `<nav aria-label="City Panchang Pages"><h2>${isHindi ? 'प्रमुख शहरों का आज का पंचांग' : "City-Wise Today's Panchang"}</h2><ul>${CITY_PANCHANG_LIST.slice(0, 36)
            .map((c) => `<li><a href="${esc(c.path)}">${esc(c.city)} Panchang (${esc(c.region)})</a></li>`)
            .join('')}</ul></nav>`
        : '';
    const links = seoEn.relatedLinks
      .map((l) => `<li><a href="${esc(pfx(l.path))}">${esc(l.label)} — ${esc(l.subtitle)}</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: h1Text }])}
      <h1>${esc(h1Text)}</h1>
      <p>${esc(editorialSubtitle)}</p>
      ${liveDataBlock}
      ${rashiNav}
      ${cityPanchangNav}
      <section><h2>${esc(editorialTitle)}</h2>${sections}</section>
      <section><h2>${esc(tableTitle)}</h2><table><thead><tr><th>${esc(tableColumns[0])}</th><th>${esc(tableColumns[1])}</th><th>${esc(tableColumns[2])}</th></tr></thead><tbody>${rows}</tbody></table></section>
      ${renderFaqSection(faqsHeading, faqsList)}
      <section><h2>${esc(relatedHeading)}</h2><ul>${links}</ul></section>
    </main>`;
  } else if (cityPanchang) {
    const liveCityPanchang = getCachedDailyPanchang(
      cityPanchang.slug,
      cityPanchang.placeLabel,
      cityPanchang.latitude,
      cityPanchang.longitude,
      cityPanchang.timezone,
    );
    const sameCountry = CITY_PANCHANG_LIST.filter((c) => c.slug !== cityPanchang.slug && c.country === cityPanchang.country).slice(0, 12);
    const otherCities = (sameCountry.length ? sameCountry : CITY_PANCHANG_LIST.filter((c) => c.slug !== cityPanchang.slug).slice(0, 12))
      .map((c) => `<li><a href="${esc(c.path)}">${esc(c.city)} Today&apos;s Panchang</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([
        { label: 'Home', href: '/' },
        { label: 'Panchang', href: '/panchang' },
        { label: `${cityPanchang.city} Panchang` },
      ])}
      <h1>Today&apos;s Panchang in ${esc(cityPanchang.city)} (${esc(cityPanchang.region)}, ${esc(cityPanchang.country)})</h1>
      <p>Live Swiss Ephemeris Drik Panchang for ${esc(cityPanchang.placeLabel)} (Latitude ${cityPanchang.latitude.toFixed(4)}°, Longitude ${cityPanchang.longitude.toFixed(4)}°, Timezone ${esc(cityPanchang.timezone)}). Inspect exact local Suryodaya (Sunrise), Chandrodaya, Tithi, Nakshatra, Yoga, Karana, Abhijit Muhurat, Rahu Kalam, Day &amp; Night Choghadiya, and 24 Planetary Horas.</p>
      ${liveCityPanchang ? renderLivePanchangSsrBlock(cityPanchang.city, liveCityPanchang, false) : ''}
      <section><h2>Related City Panchangs</h2><ul>${otherCities}</ul></section>
    </main>`;
  } else if (horoscopePeriodMatch && RASHI_BY_PATH[horoscopePeriodMatch[1]]) {
    const rashiDef = RASHI_BY_PATH[horoscopePeriodMatch[1]];
    const periodSlug = horoscopePeriodMatch[2] as HoroscopePeriodKey;
    const pTitle = isHindi ? PERIOD_TITLE_HI_MAP[periodSlug] || 'राशिफल' : PERIOD_TITLE_MAP[periodSlug] || 'Horoscope';
    const liveForecast = getCachedHoroscope(rashiDef.key, periodSlug);
    const template = INITIAL_HOROSCOPE_TEMPLATES[rashiDef.key];
    const generalTxt = isHindi ? liveForecast?.hi?.general || template?.general : liveForecast?.general || template?.general;
    const loveTxt = isHindi ? liveForecast?.hi?.love || template?.love : liveForecast?.love || template?.love;
    const careerTxt = isHindi ? liveForecast?.hi?.career || template?.career : liveForecast?.career || template?.career;
    const financeTxt = isHindi ? liveForecast?.hi?.finance || template?.finance : liveForecast?.finance || template?.finance;
    const familyTxt = isHindi ? liveForecast?.hi?.family : liveForecast?.family;
    const periodLinks = (['daily', 'weekly', 'monthly', 'yearly'] as const)
      .map(
        (p) =>
          `<li><a href="${esc(pfx(`${rashiDef.path}/${p}`))}">${esc(isHindi ? `${RASHI_HI[rashiDef.key] || rashiDef.sanskritName} ${PERIOD_TITLE_HI_MAP[p]}` : `${rashiDef.sanskritName} ${PERIOD_TITLE_MAP[p]}`)}</a></li>`,
      )
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([
        { label: isHindi ? 'होम' : 'Home', href: pfx('/') },
        { label: isHindi ? 'वैदिक राशिफल' : 'Vedic Horoscopes', href: pfx('/horoscope') },
        { label: isHindi ? RASHI_HI[rashiDef.key] || rashiDef.sanskritName : `${rashiDef.sanskritName} (${rashiDef.englishName})`, href: pfx(rashiDef.path) },
        { label: pTitle },
      ])}
      <h1>${esc(isHindi ? `${RASHI_HI[rashiDef.key] || rashiDef.sanskritName} — ${pTitle}` : `${rashiDef.sanskritName} (${rashiDef.englishName}) ${pTitle}`)}</h1>
      <p>${esc(liveForecast ? (isHindi ? liveForecast.hi?.keyTransitSummary || rashiDef.overview : liveForecast.keyTransitSummary) : rashiDef.overview)}</p>
      ${
        generalTxt
          ? `<section><h2>${esc(pTitle)}</h2><p><strong>${isHindi ? 'सामान्य:' : 'General:'}</strong> ${esc(generalTxt)}</p><p><strong>${isHindi ? 'प्रेम व संबंध:' : 'Love:'}</strong> ${esc(loveTxt)}</p><p><strong>${isHindi ? 'करियर:' : 'Career:'}</strong> ${esc(careerTxt)}</p><p><strong>${isHindi ? 'वित्त:' : 'Finance:'}</strong> ${esc(financeTxt)}</p>${familyTxt ? `<p><strong>${isHindi ? 'परिवार:' : 'Family:'}</strong> ${esc(familyTxt)}</p>` : ''}</section>`
          : ''
      }
      <section><h2>${esc(isHindi ? 'अन्य अवधि राशिफल' : `More ${rashiDef.sanskritName} Forecasts`)}</h2><ul>${periodLinks}</ul></section>
      ${renderFaqSection(`${rashiDef.sanskritName} Horoscope FAQs`, rashiDef.faqs)}
    </main>`;
  } else if (rashi) {
    const liveDaily = getCachedHoroscope(rashi.key, 'daily');
    const template = INITIAL_HOROSCOPE_TEMPLATES[rashi.key];
    const generalTxt = isHindi ? liveDaily?.hi?.general || template?.general : liveDaily?.general || template?.general;
    const loveTxt = isHindi ? liveDaily?.hi?.love || template?.love : liveDaily?.love || template?.love;
    const careerTxt = isHindi ? liveDaily?.hi?.career || template?.career : liveDaily?.career || template?.career;
    const financeTxt = isHindi ? liveDaily?.hi?.finance || template?.finance : liveDaily?.finance || template?.finance;
    const allRashiLinks = RASHI_SEO_LIST.map(
      (r) => `<li><a href="${esc(pfx(r.path))}">${esc(isHindi ? `${RASHI_HI[r.key] || r.sanskritName} (${r.englishName})` : `${r.sanskritName} (${r.englishName})`)}</a></li>`,
    ).join('');
    const periodLinks = (['daily', 'weekly', 'monthly', 'yearly'] as const)
      .map(
        (p) =>
          `<li><a href="${esc(pfx(`${rashi.path}/${p}`))}">${esc(isHindi ? `${RASHI_HI[rashi.key] || rashi.sanskritName} ${PERIOD_TITLE_HI_MAP[p]}` : `${rashi.sanskritName} ${PERIOD_TITLE_MAP[p]}`)}</a></li>`,
      )
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? 'वैदिक राशिफल' : 'Vedic Horoscopes', href: pfx('/horoscope') }, { label: isHindi ? RASHI_HI[rashi.key] || rashi.sanskritName : `${rashi.sanskritName} (${rashi.englishName})` }])}
      <h1>${esc(isHindi ? `${RASHI_HI[rashi.key] || rashi.sanskritName} राशिफल — दैनिक, साप्ताहिक व वार्षिक` : rashi.h1)}</h1>
      <p>${esc(liveDaily?.keyTransitSummary ? (isHindi ? liveDaily.hi?.keyTransitSummary || rashi.overview : `${rashi.overview} (${liveDaily.keyTransitSummary})`) : rashi.overview)}</p>
      ${
        generalTxt
          ? `<section><h2>${esc(isHindi ? `आज का ${RASHI_HI[rashi.key] || rashi.sanskritName} राशिफल` : `Today's ${rashi.sanskritName} Rashifal`)}</h2><p><strong>${isHindi ? 'सामान्य:' : 'General:'}</strong> ${esc(generalTxt)}</p><p><strong>${isHindi ? 'प्रेम:' : 'Love:'}</strong> ${esc(loveTxt)}</p><p><strong>${isHindi ? 'करियर:' : 'Career:'}</strong> ${esc(careerTxt)}</p><p><strong>${isHindi ? 'वित्त:' : 'Finance:'}</strong> ${esc(financeTxt)}</p></section>`
          : ''
      }
      <section><h2>${esc(isHindi ? 'राशिफल अवधियाँ' : `${rashi.sanskritName} Forecast Periods`)}</h2><ul>${periodLinks}</ul></section>
      <section><h2>${esc(rashi.sanskritName)} Love, Career &amp; Vedic Remedies</h2><p>${esc(rashi.loveGuidance)}</p><p>${esc(rashi.careerGuidance)}</p><p><strong>Ruling Graha:</strong> ${esc(rashi.rulingGraha)} · <strong>Nakshatras:</strong> ${esc(rashi.nakshatras)} · <strong>Lucky Day:</strong> ${esc(rashi.luckyDay)} · <strong>Mantra:</strong> ${esc(rashi.mantra)}</p><p>${esc(rashi.remedyNote)}</p></section>
      ${renderFaqSection(`${rashi.sanskritName} Horoscope FAQs`, rashi.faqs)}
      <nav aria-label="All 12 Rashis"><h2>${isHindi ? 'सभी 12 राशियाँ देखें' : 'Explore All 12 Rashis'}</h2><ul>${allRashiLinks}</ul></nav>
    </main>`;
  } else if (pathname === '/nakshatras') {
    const items = NAKSHATRA_SEO_LIST.map(
      (n) =>
        `<li><a href="${esc(pfx(n.path))}">${n.index}. ${esc(n.name)} (${esc(n.hindiName)})</a> — Ruler: ${esc(n.ruler)} · Pada Letters: ${esc(n.padaSyllables.join(', '))}</li>`,
    ).join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? '27 वैदिक नक्षत्र' : '27 Vedic Nakshatras' }])}
      <h1>${isHindi ? '27 वैदिक नक्षत्र — चरण नामाक्षर, स्वामी ग्रह, देवता व मंत्र' : '27 Vedic Nakshatras — Pada Syllables, Ruling Planets, Deities & Remedies'}</h1>
      <p>${isHindi ? 'अश्विनी से रेवती तक सभी 27 चंद्र नक्षत्रों का सम्पूर्ण वैदिक ज्ञानकोश: नामकरण अक्षर, गुण मिलान और उपाय।' : 'Complete encyclopedia of the 27 lunar mansions (Ashwini to Revati) used in Vedic Janam Kundli, baby naming (Akshara), and 36-point Ashtakoota matching.'}</p>
      <ul>${items}</ul>
    </main>`;
  } else if (nakshatra) {
    const relatedNaks = NAKSHATRA_SEO_LIST.filter((n) => n.slug !== nakshatra.slug)
      .slice(Math.max(0, nakshatra.index - 4), Math.max(0, nakshatra.index - 4) + 8)
      .map((n) => `<li><a href="${esc(pfx(n.path))}">${esc(n.name)} (${esc(n.hindiName)})</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([
        { label: isHindi ? 'होम' : 'Home', href: pfx('/') },
        { label: isHindi ? '27 नक्षत्र' : '27 Nakshatras', href: pfx('/nakshatras') },
        { label: `${nakshatra.name} (${nakshatra.hindiName})` },
      ])}
      <h1>${esc(isHindi ? `${nakshatra.hindiName} (${nakshatra.name}) नक्षत्र — चरण अक्षर, देवता व मंत्र` : nakshatra.h1)}</h1>
      <p>${esc(nakshatra.overview)}</p>
      <section><h2>Pada Syllables &amp; Classical Attributes</h2><ul><li><strong>Rashi Span:</strong> ${esc(nakshatra.rashiSpan)}</li><li><strong>Ruling Planet:</strong> ${esc(nakshatra.ruler)}</li><li><strong>Deity:</strong> ${esc(nakshatra.deity)}</li><li><strong>Symbol:</strong> ${esc(nakshatra.symbol)}</li><li><strong>Gana / Nadi:</strong> ${esc(nakshatra.gana)} / ${esc(nakshatra.nadi)}</li><li><strong>4 Pada Naming Letters:</strong> ${esc(nakshatra.padaSyllables.join(', '))}</li><li><strong>Mantra:</strong> ${esc(nakshatra.mantra)}</li></ul></section>
      <section><h2>Career, Relationships &amp; Remedies</h2><p><strong>Career:</strong> ${esc(nakshatra.careerGuidance)}</p><p><strong>Relationships:</strong> ${esc(nakshatra.loveGuidance)}</p><p><strong>Remedy:</strong> ${esc(nakshatra.remedyNote)}</p></section>
      ${renderFaqSection(`${nakshatra.name} Nakshatra FAQs`, nakshatra.faqs)}
      <section><h2>Nearby Nakshatras</h2><ul>${relatedNaks}</ul></section>
    </main>`;
  } else if (jHub) {
    const items = ALL_JYOTISH_REF_GUIDES.filter((g) => g.kind === jHub.kind);
    const hiHubCopy: Record<string, { crumb: string; h1: string; intro: string }> = {
      graha: {
        crumb: 'नवग्रह ज्ञानकोश',
        h1: 'नवग्रह ज्ञानकोश — 9 वैदिक ग्रह, फल, मंत्र व उपाय',
        intro:
          'सूर्य, चंद्र, मंगल, बुध, बृहस्पति, शुक्र, शनि, राहु और केतु की उच्च-नीच राशि, दशा अवधि, कारकत्व और प्रामाणिक वैदिक उपाय विस्तार से पढ़ें।',
      },
      house: {
        crumb: 'कुंडली के 12 भाव',
        h1: 'जन्म कुंडली के 12 भाव (भाव फल) — तनु से मोक्ष भाव',
        intro:
          'प्रथम भाव से द्वादश भाव तक केंद्र, त्रिकोण, उपचय व त्रिक भावों का संपूर्ण वैदिक विश्लेषण, प्रत्येक भाव के कारक ग्रह और फल जानें।',
      },
      gemstone: {
        crumb: 'वैदिक रत्न गाइड',
        h1: 'वैदिक रत्न गाइड — पुखराज, नीलम, पन्ना, माणिक व मोती',
        intro:
          'जन्म लग्न के अनुसार शुभ रत्न चयन, रत्ती भार, अंगुली, धातु (सोना/चांदी/अष्टधातु), वार व प्राण-प्रतिष्ठा मंत्र की शास्त्रीय विधि पढ़ें।',
      },
      rudraksha: {
        crumb: 'रुद्राक्ष गाइड',
        h1: '1 से 14 मुखी रुद्राक्ष गाइड — स्वामी ग्रह, देवता व बीज मंत्र',
        intro:
          'एक मुखी से चौदह मुखी नेपाल रुद्राक्ष के ग्रह-देवता संबंध, धारण विधि, लाभ और प्रमाणित बीज मंत्र की संपूर्ण जानकारी।',
      },
    };
    const hubTitle = isHindi ? hiHubCopy[jHub.kind]?.h1 || jHub.h1 : jHub.h1;
    const hubIntro = isHindi ? hiHubCopy[jHub.kind]?.intro || jHub.intro : jHub.intro;
    const hubCrumb = isHindi ? hiHubCopy[jHub.kind]?.crumb || jHub.h1.split('—')[0].trim() : jHub.h1.split('—')[0].trim();
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: hubCrumb }])}
      <h1>${esc(hubTitle)}</h1>
      <p>${esc(hubIntro)}</p>
      <ul>${items
        .map(
          (it) =>
            `<li><a href="${esc(it.path)}">${esc(it.h1.split('—')[0].trim())}</a> — ${esc(it.subtitle)}</li>`,
        )
        .join('')}</ul>
      <section><h2>${isHindi ? 'संबंधित वैदिक ज्ञानकोश' : 'Explore Related Vedic Guides'}</h2><ul><li><a href="${esc(pfx(JYOTISH_HUBS.graha.path))}">${isHindi ? 'नवग्रह (9 ग्रह)' : 'Navagraha (9 Planets)'}</a></li><li><a href="${esc(pfx(JYOTISH_HUBS.house.path))}">${isHindi ? '12 भाव' : '12 Houses (Bhavas)'}</a></li><li><a href="${esc(pfx(JYOTISH_HUBS.gemstone.path))}">${isHindi ? 'वैदिक रत्न' : 'Vedic Gemstones (Ratna)'}</a></li><li><a href="${esc(pfx(JYOTISH_HUBS.rudraksha.path))}">${isHindi ? 'रुद्राक्ष गाइड' : 'Rudraksha Guide'}</a></li></ul></section>
    </main>`;
  } else if (jGuide) {
    const parentHub = JYOTISH_HUBS[jGuide.kind];
    const siblings = ALL_JYOTISH_REF_GUIDES.filter((g) => g.kind === jGuide.kind && g.slug !== jGuide.slug)
      .map((g) => `<li><a href="${esc(g.path)}">${esc(g.h1.split('—')[0].trim())}</a></li>`)
      .join('');
    const rows = jGuide.tableRows
      .map((r) => `<tr><td>${esc(r.col1)}</td><td>${esc(r.col2)}</td><td>${esc(r.col3)}</td></tr>`)
      .join('');
    const sections = jGuide.sections
      .map(
        (s) =>
          `<article><h2>${esc(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${
            s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }</article>`,
      )
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([
        { label: 'Home', href: '/' },
        { label: parentHub.h1.split('—')[0].trim(), href: parentHub.path },
        { label: jGuide.h1.split('—')[0].trim() },
      ])}
      <h1>${esc(jGuide.h1)}</h1>
      <p>${esc(jGuide.subtitle)}</p>
      <ul>${jGuide.keyFacts.map((kf) => `<li><strong>${esc(kf.label)}:</strong> ${esc(kf.value)}</li>`).join('')}</ul>
      <section>${sections}</section>
      <section><h2>${esc(jGuide.tableTitle)}</h2><table><thead><tr><th>${esc(jGuide.tableColumns[0])}</th><th>${esc(jGuide.tableColumns[1])}</th><th>${esc(jGuide.tableColumns[2])}</th></tr></thead><tbody>${rows}</tbody></table></section>
      ${renderFaqSection(`${jGuide.h1.split('—')[0].trim()} FAQs`, jGuide.faqs)}
      <p><a href="${esc(jGuide.ctaPath)}">${esc(jGuide.ctaLabel)}</a></p>
      ${siblings ? `<section><h2>More in ${esc(parentHub.h1.split('—')[0].trim())}</h2><ul>${siblings}</ul></section>` : ''}
    </main>`;
  } else if (guide) {
    const hiGuideCopy: Record<string, { h1: string; subtitle: string; category: string }> = {
      'hindu-calendar-2026': {
        h1: 'हिन्दू कैलेंडर 2026 — एकादशी, पूर्णिमा, अमावस्या, व्रत व ग्रहण',
        subtitle:
          'स्विस एफेमेरिस और दृक गणित पर आधारित 2026 की सभी 24 एकादशी, पूर्णिमा, अमावस्या, संक्रांति व सूर्य-चंद्र ग्रहण तिथियाँ।',
        category: 'पंचांग एवं व्रत',
      },
      'hindu-calendar-2027': {
        h1: 'हिन्दू कैलेंडर 2027 — एकादशी, पूर्णिमा, अमावस्या, व्रत व ग्रहण',
        subtitle:
          'स्विस एफेमेरिस पर आधारित 2027 की सभी एकादशी व्रत, पूर्णिमा, अमावस्या, सौर संक्रांति और ग्रहण तिथियाँ देखें।',
        category: 'पंचांग एवं व्रत',
      },
      'vivah-muhurat-2026': {
        h1: 'विवाह मुहूर्त 2026 — शुभ हिन्दू शादी तिथियाँ, नक्षत्र व नियम',
        subtitle:
          'गुरु-शुक्र उदय, शुभ नक्षत्र, तिथि शुद्धि और चातुर्मास नियम पर आधारित 2026 के शुद्ध विवाह मुहूर्त।',
        category: 'मुहूर्त 2026',
      },
      'vivah-muhurat-2027': {
        h1: 'विवाह मुहूर्त 2027 — शुभ हिन्दू शादी तिथियाँ, नक्षत्र व नियम',
        subtitle:
          'स्विस एफेमेरिस व वैदिक शास्त्रों के अनुसार 2027 की संपूर्ण शुभ विवाह मुहूर्त सारणी एवं कुंडली मिलान नियम।',
        category: 'मुहूर्त 2027',
      },
      'kaal-sarp-dosh': {
        h1: 'काल सर्प दोष — 12 प्रकार, भंग नियम, प्रभाव व वैदिक उपाय',
        subtitle:
          'अनंत से शेषनाग तक सभी 12 काल सर्प योगों के वास्तविक अंश नियम, निरसन योग और प्रामाणिक शांति उपाय जानें।',
        category: 'दोष विश्लेषण',
      },
      'mangal-dosha': {
        h1: 'मांगलिक दोष (कुज दोष) — भाव, परिहार नियम, विवाह प्रभाव व उपाय',
        subtitle:
          'लग्न व चंद्र कुंडली से 1, 2, 4, 7, 8, 12 भाव में मंगल दोष के नियम, 8 भंग परिहार व शांत वैदिक उपाय पढ़े।',
        category: 'दोष विश्लेषण',
      },
    };
    const gHi = isHindi ? hiGuideCopy[guide.slug] : undefined;
    const gH1 = gHi?.h1 || guide.h1;
    const gSub = gHi?.subtitle || guide.subtitle;
    const gCat = gHi?.category || guide.category;
    const sections = guide.sections
      .map(
        (s) =>
          `<article><h2>${esc(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${
            s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }</article>`,
      )
      .join('');
    const rows = guide.tableRows
      .map((r) => `<tr><td>${esc(r.col1)}</td><td>${esc(r.col2)}</td><td>${esc(r.col3)}</td></tr>`)
      .join('');
    const dynamicCalendarHtml = renderAnnualCalendarSsrSection(guide.slug, isHindi);
    const otherGuides = ENCYCLOPEDIA_GUIDES.filter((g) => g.slug !== guide.slug)
      .map((g) => `<li><a href="${esc(isHindi && hiGuideCopy[g.slug] ? pfx(g.path) : g.path)}">${esc(isHindi && hiGuideCopy[g.slug] ? hiGuideCopy[g.slug].h1.split('—')[0].trim() : g.h1.split('—')[0].trim())}</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: gCat, href: pfx('/calculators') }, { label: gH1.split('—')[0].trim() }])}
      <h1>${esc(gH1)}</h1>
      <p>${esc(gSub)}</p>
      <p><a href="${esc(pfx(guide.ctaPath))}">${esc(guide.ctaLabel)}</a></p>
      ${dynamicCalendarHtml}
      <section>${sections}</section>
      <section><h2>${esc(guide.tableTitle)}</h2><table><thead><tr><th>${esc(guide.tableColumns[0])}</th><th>${esc(guide.tableColumns[1])}</th><th>${esc(guide.tableColumns[2])}</th></tr></thead><tbody>${rows}</tbody></table></section>
      ${renderFaqSection(`${gH1.split('—')[0].trim()} FAQs`, guide.faqs)}
      <section><h2>${isHindi ? 'संबंधित वैदिक गाइड' : 'Related Vedic Guides'}</h2><ul>${otherGuides}</ul></section>
    </main>`;
  } else if (pathname === '/calculators') {
    const items = CALCULATOR_CATALOG.map(
      (c) =>
        `<li><a href="${esc(pfx(c.path))}">${esc(isHindi ? CALCULATOR_TRANSLATIONS_HI[c.id]?.title || c.title : c.title)}</a> — ${esc(isHindi ? CALCULATOR_TRANSLATIONS_HI[c.id]?.subtitle || c.subtitle : c.subtitle)}</li>`,
    ).join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? '25 फ्री कैलकुलेटर' : '25 Free Vedic & Numerology Calculators' }])}
      <h1>${isHindi ? '25 निःशुल्क वैदिक ज्योतिष एवं अंकज्योतिष कैलकुलेटर' : '25 Free Vedic Astrology & Numerology Calculators'}</h1>
      <p>${isHindi ? 'स्विस एफेमेरिस और वैदिक-चल्डियन गणित पर आधारित सटीक कैलकुलेटर — बिना किसी शुल्क के तुरंत चलाएँ।' : 'Instant deterministic calculators powered by Swiss Ephemeris C libraries and Chaldean/Anka Jyotish mathematics—no signup required.'}</p>
      <ul>${items}</ul>
    </main>`;
  } else if (calc) {
    const hiCalc = isHindi ? CALCULATOR_TRANSLATIONS_HI[calc.id] : undefined;
    const siblings = CALCULATOR_CATALOG.filter((c) => c.category === calc.category && c.id !== calc.id)
      .slice(0, 6)
      .map((c) => `<li><a href="${esc(pfx(c.path))}">${esc(isHindi ? CALCULATOR_TRANSLATIONS_HI[c.id]?.title || c.title : c.title)}</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? 'कैलकुलेटर' : 'Calculators', href: pfx('/calculators') }, { label: hiCalc?.shortTitle || calc.shortTitle }])}
      <h1>${esc(hiCalc?.title || calc.title)}</h1>
      <p>${esc(hiCalc?.subtitle || calc.subtitle)}</p>
      <section><h2>How ${esc(calc.shortTitle)} Works</h2><p>${esc(calc.overview)}</p><p>${esc(calc.deepGuide)}</p><ul>${calc.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul><p>${esc(calc.formulaNote)}</p></section>
      ${renderFaqSection(`${calc.shortTitle} FAQs`, calc.faqs)}
      <section><h2>${isHindi ? 'संबंधित कैलकुलेटर' : 'Related Calculators'}</h2><ul>${siblings}</ul></section>
    </main>`;
  } else if (spread) {
    const spreadLinks = TAROT_SPREADS.filter((s) => s.id !== spread.id)
      .map((s) => `<li><a href="${esc(s.path)}">${esc(s.shortTitle)} — ${esc(s.summaryCardText)}</a></li>`)
      .join('');
    const cardLinks =
      spread.id === 'hub'
        ? `<section><h2>78 Tarot Card Meanings</h2><ul>${TAROT_CARD_SEO_LIST.map(
            (c) => `<li><a href="${esc(c.path)}">${esc(c.card.roman)}. ${esc(c.card.name)} Meaning</a></li>`,
          ).join('')}</ul></section>`
        : '';
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Free Tarot Reading', href: '/tarot' }, ...(spread.id === 'hub' ? [] : [{ label: spread.shortTitle }])])}
      <h1>${esc(spread.h1)}</h1>
      <p>${esc(spread.heroSubtitle)}</p>
      <section>${spread.editorialSections.map((s) => `<article><h2>${esc(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</article>`).join('')}</section>
      ${renderFaqSection(spread.faqHeading, spread.faqs)}
      <section><h2>More Tarot Readings</h2><ul>${spreadLinks}</ul></section>
      ${cardLinks}
    </main>`;
  } else if (tarotCard) {
    const { card } = tarotCard;
    const idx = TAROT_CARD_SEO_LIST.findIndex((c) => c.slug === tarotCard.slug);
    const siblings = TAROT_CARD_SEO_LIST.filter((_, i) => i !== idx)
      .slice(Math.max(0, idx - 2), Math.max(0, idx - 2) + 6)
      .map((s) => `<li><a href="${esc(s.path)}">${esc(s.card.name)} Tarot Meaning</a></li>`)
      .join('');
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Free Tarot Reading', href: '/tarot' }, { label: card.name }])}
      <h1>${esc(tarotCard.h1)}</h1>
      <p>${esc(tarotCard.seoDescription)}</p>
      <section><h2>Upright &amp; Reversed Meanings</h2><p><strong>Upright:</strong> ${esc(card.uprightMeaning)}</p><p><strong>Reversed:</strong> ${esc(card.reversedMeaning)}</p></section>
      <section><h2>Love, Career &amp; Yes/No Polarity</h2><p><strong>Love Upright:</strong> ${esc(card.loveUpright)}</p><p><strong>Love Reversed:</strong> ${esc(card.loveReversed)}</p><p><strong>Career:</strong> ${esc(card.careerAdvice)}</p><p>Upright Yes/No: ${esc(card.yesNoUpright)} · Reversed Yes/No: ${esc(card.yesNoReversed)}</p></section>
      ${renderFaqSection(`${card.name} FAQs`, tarotCard.faqs)}
      <section><h2>Related Tarot Cards</h2><ul>${siblings}</ul></section>
    </main>`;
  } else if (pathname === '/hawan' || pathname === '/baglamukhi-hawan') {
    const isBagla = pathname === '/baglamukhi-hawan';
    const pkgs = isBagla ? baglamukhiHawanPackages : vedicHawanPackages;
    const faqs = isBagla ? BAGLAMUKHI_HAWAN_FAQS : VEDIC_HAWAN_FAQS;
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isBagla ? (isHindi ? 'माँ बगलामुखी हवन' : 'Maa Baglamukhi Hawan') : (isHindi ? 'वैदिक हवन' : 'Vedic Hawan') }])}
      <h1>${esc(isBagla ? (isHindi ? 'श्री माँ बगलामुखी पीताम्बरा हवन एवं अनुष्ठान (बनखंडी विधि)' : 'Shri Maa Baglamukhi Pitambara Hawan (Bankhandi Vidhi)') : (isHindi ? 'प्रामाणिक वैदिक हवन, नवग्रह शांति व गृह प्रवेश यज्ञ' : 'Authentic Vedic Hawan, Navagraha Shanti & Griha Pravesh Yagya'))}</h1>
      <p>${esc(isBagla ? 'Authentic Pitambara Hawan rooted in Bankhandi Kangra Vidhi with Haridra, Peela Sarso & live Sankalpa or on-site Pandit ritual in Mohali & Chandigarh.' : 'Book Vedic Navagraha Shanti, Maha Mrityunjaya, Vastu Shanti & Griha Pravesh Hawans online via live video Sankalpa or offline across Mohali & Chandigarh.')}</p>
      <section><h2>${isHindi ? 'हवन पैकेज व दक्षिणा' : 'Hawan Packages & Dakshina'}</h2><ul>${pkgs.map((p) => `<li><strong>${esc(p.title)}</strong> — Online ₹${p.onlinePriceInr} / On-Site ₹${p.offlinePriceInr} (${esc(p.duration)}) — ${esc(p.traditionalPurpose)}</li>`).join('')}</ul></section>
      ${isBagla ? `<section><h2>Bankhandi Temple Heritage &amp; Pitambara Samagri</h2>${BAGLAMUKHI_TEMPLE_HERITAGE.map((h) => `<p><strong>${esc(h.title)}:</strong> ${esc(h.detail)}</p>`).join('')}${PITAMBARA_SAMAGRI_PILLARS.map((s) => `<p><strong>${esc(s.item)}:</strong> ${esc(s.significance)}</p>`).join('')}</section>` : `<section><h2>Vedic Hawan Steps</h2><ol>${HAWAN_VIDHI_STEPS.map((st) => `<li><strong>${esc(st.step)} — ${esc(st.title)}:</strong> ${esc(st.detail)}</li>`).join('')}</ol></section>`}
      ${renderFaqSection(isBagla ? 'Maa Baglamukhi Hawan FAQs' : 'Vedic Hawan FAQs', faqs)}
    </main>`;
  } else if (pathname.startsWith('/astrologers/')) {
    const slug = pathname.slice('/astrologers/'.length);
    const astro = astrologers.find((a) => a.slug === slug);
    if (astro) {
      mainHtml = `<main>
        ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Astrologers', href: '/astrologers' }, { label: astro.displayName }])}
        <h1>${esc(astro.displayName)} — Verified Vedic Astrologer &amp; Jyotish Acharya</h1>
        <p>${esc(astro.bio)}</p>
        <ul>
          <li><strong>Specializations:</strong> ${esc(astro.specializations.join(', '))}</li>
          <li><strong>Languages:</strong> ${esc(astro.languages.join(', '))}</li>
          <li><strong>Experience:</strong> ${astro.experienceYears || 15}+ years · ${astro.completedConsultations}+ consultations completed</li>
          <li><strong>Rating:</strong> ${astro.ratingAvg ?? 4.9}/5 (${astro.ratingCount || 50} verified reviews)</li>
          <li><strong>Consultation Rates:</strong> Chat ₹${astro.chatPricePerMin}/min · Call ₹${astro.callPricePerMin}/min · Video ₹${astro.videoPricePerMin}/min</li>
          <li><strong>Schedule:</strong> ${esc(astro.scheduleNote)}</li>
        </ul>
        <p><a href="/astrologers">Start Live Consultation</a> · <a href="/appointments">Book Scheduled Session</a></p>
      </main>`;
    }
  } else if (pathname === '/astrologers' || pathname === '/astrologer-in-mohali' || pathname === '/astrologer-in-chandigarh') {
    const heading =
      pathname === '/astrologer-in-mohali'
        ? 'Best Vedic Astrologer in Mohali (SAS Nagar) — Ms. Bala & Mr. Rajesh Kaushik'
        : pathname === '/astrologer-in-chandigarh'
        ? 'Best Vedic Astrologer in Chandigarh Tricity — Ms. Bala & Mr. Rajesh Kaushik'
        : isHindi
        ? 'सत्यापित वैदिक ज्योतिषियों से ऑनलाइन परामर्श — चैट, कॉल व वीडियो'
        : 'Talk to Verified Vedic Astrologers Online — Chat, Voice & Video';
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: heading }])}
      <h1>${esc(heading)}</h1>
      <p>Consult verified Vedic astrologers Ms. Bala and Mr. Rajesh Kaushik by live chat, voice, video, or scheduled in-person session across Mohali, Chandigarh, and worldwide. Rated 4.9/5 across 730+ verified consultations. Consultation Line: ${esc(contactPhone)}.</p>
      <section><h2>${isHindi ? 'ज्योतिषी प्रोफ़ाइल' : 'Astrologer Profiles'}</h2>${astrologers
        .map(
          (a) =>
            `<article><h3><a href="/astrologers/${esc(a.slug)}">${esc(a.displayName)}</a></h3><p>${esc(a.bio)}</p><p>Rating: ${(a.ratingAvg ?? 4.9).toFixed(1)}/5 (${a.ratingCount || 50} reviews) · Experience: ${a.experienceYears || 15}+ years · Languages: ${esc(a.languages.join(', '))} · Chat ₹${a.chatPricePerMin}/min · Call ₹${a.callPricePerMin}/min · Video ₹${a.videoPricePerMin}/min</p></article>`,
        )
        .join('')}</section>
    </main>`;
  } else if (pathname === '/shop') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? 'वैदिक आध्यात्मिक स्टोर' : 'Vedic Spiritual Store' }])}
      <h1>${isHindi ? 'वैदिक आध्यात्मिक स्टोर — प्रमाणित रुद्राक्ष, यंत्र व रत्न' : 'Vedic Spiritual Store — Certified Rudraksha, Yantras & Gemstones'}</h1>
      <p>Lab-checked Nepal Rudraksha malas, Ashtadhatu Meru Sri Yantras, and certified Jyotish gemstones shipped across India and worldwide. <a href="/gemstones">Read Gemstone Rules</a> · <a href="/rudraksha">Rudraksha Mukhi Guide</a></p>
      <ul>${products.map((p) => `<li><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a> — ₹${p.discountPriceInr ?? p.priceInr} (${esc(p.category)}) — ${esc(p.description)}</li>`).join('')}</ul>
    </main>`;
  } else if (pathname.startsWith('/shop/')) {
    const slug = pathname.slice('/shop/'.length);
    const product = products.find((p) => p.slug === slug);
    if (product) {
      const price = product.discountPriceInr ?? product.priceInr;
      const related = products
        .filter((p) => p.slug !== product.slug)
        .map((p) => `<li><a href="/shop/${esc(p.slug)}">${esc(p.name)}</a> — ₹${p.discountPriceInr ?? p.priceInr}</li>`)
        .join('');
      mainHtml = `<main>
        ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Spiritual Store', href: '/shop' }, { label: product.name }])}
        <h1>${esc(product.name)}</h1>
        <p>${esc(product.category)} · SKU: ${esc(product.sku)} · Rating: ★ 4.9/5 (38+ verified buyer reviews) · Price: ₹${price} · ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</p>
        <p>${esc(product.description)}</p>
        <ul>
          <li>Material: ${esc(product.material)}</li>
          <li>Origin: ${esc(product.origin)}</li>
          <li>Weight: ${esc(product.weight)}</li>
          <li>Dimensions: ${esc(product.dimensions)}</li>
          <li>Shipping: ${esc(product.shippingInfo)}</li>
          <li>Returns: ${esc(product.returnPolicy)}</li>
        </ul>
        <section><h2>Related Spiritual Remedies</h2><ul>${related}</ul></section>
      </main>`;
    }
  } else if (pathname === '/blog') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Vedic Astrology Blog' }])}
      <h1>Astrology Journal &amp; Vedic Jyotish Guides</h1>
      <p>In-depth articles on Swiss Ephemeris Kundli precision, 36 Gun Milan, Shani Sade Sati, Vimshottari Dasha, Numerology, and Maa Baglamukhi Hawan traditions.</p>
      ${blogPosts
        .map(
          (b) =>
            `<article><h2><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></h2><p>${esc(b.category)} · By ${esc(b.authorName)} · ${esc(b.publishedAt)}</p><p>${esc(b.excerpt)}</p></article>`,
        )
        .join('')}
    </main>`;
  } else if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length);
    const post = blogPosts.find((b) => b.slug === slug);
    if (post) {
      const richBodyHtml = renderArticleMarkdownHtml(post.content);
      const related = blogPosts
        .filter((b) => b.slug !== post.slug)
        .slice(0, 4)
        .map((b) => `<li><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></li>`)
        .join('');
      mainHtml = `<main>
        <article>
          ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: post.title }])}
          <h1>${esc(post.title)}</h1>
          <p>${esc(post.category)} · By ${esc(post.authorName)} · Published ${esc(post.publishedAt)}</p>
          <p>${esc(post.excerpt)}</p>
          ${richBodyHtml}
        </article>
        <section><h2>More Vedic Astrology Guides</h2><ul>${related}</ul></section>
      </main>`;
    }
  } else if (pathname === '/appointments' || pathname === '/ask-question' || pathname === '/spiritual-services') {
    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: pathname.slice(1).replace('-', ' ') }])}
      <h1>${esc(pathname === '/appointments' ? 'Book Vedic Astrology Appointment (Video & In-Person)' : pathname === '/ask-question' ? 'Ask an Astrologer — Written Kundli Question' : 'Vastu, Muhurta, Baby Naming & Gemstone Services')}</h1>
      <ul>
        ${consultationPackages.map((c) => `<li>${esc(c.title)} — ₹${c.priceInr}: ${esc(c.description)}</li>`).join('')}
        ${questionPackages.map((q) => `<li>${esc(q.title)} — ₹${q.priceInr} (${esc(q.sla)}): ${esc(q.description)}</li>`).join('')}
        ${spiritualServices.map((s) => `<li>${esc(s.title)} — ₹${s.priceInr}: ${esc(s.description)}</li>`).join('')}
      </ul>
    </main>`;
  } else if (pathname === '/baby-names-by-nakshatra' || pathname === '/calculators/baby-name-by-nakshatra-calculator') {
    const rows = NAKSHATRA_PADAS_DATA.map(
      (n) => `<tr>
        <td>${n.index}. ${esc(n.name)} (${esc(n.hindiName)})</td>
        <td>${esc(n.rashi)}</td>
        <td><strong>${esc(n.padas[0].syllable)}</strong></td>
        <td><strong>${esc(n.padas[1].syllable)}</strong></td>
        <td><strong>${esc(n.padas[2].syllable)}</strong></td>
        <td><strong>${esc(n.padas[3].syllable)}</strong></td>
        <td>${esc(n.ruler)}</td>
      </tr>`,
    ).join('');

    const bnH1 = isHindi
      ? 'नक्षत्र अनुसार बच्चे का नाम — 108 पाद नामाक्षर एवं वैदिक नामकरण कैलकुलेटर'
      : BABY_NAME_TOOL_SEO.h1;
    const bnSub = isHindi
      ? 'जन्म तिथि, समय व स्थान के अनुसार सटीक चंद्र नक्षत्र, चरण (पाद), शुभ नामाक्षर (अक्षर), नाम का अर्थ और कैल्डियन अंकज्योतिष तुरंत जानें।'
      : BABY_NAME_TOOL_SEO.subtitle;

    mainHtml = `<main>
      ${renderBreadcrumbs([
        { label: isHindi ? 'होम' : 'Home', href: pfx('/') },
        { label: isHindi ? 'कैलकुलेटर' : 'Calculators', href: pfx('/calculators') },
        { label: isHindi ? 'नक्षत्र अनुसार बच्चे का नाम' : 'Baby Name by Nakshatra' },
      ])}
      <h1>${esc(bnH1)}</h1>
      <p>${esc(bnSub)}</p>
      <section>
        <h2>${isHindi ? '27 नक्षत्र और सभी 108 पाद नामाक्षर सारणी' : '27 Nakshatras &amp; All 108 Pada Syllables Chart'}</h2>
        <table>
          <thead>
            <tr><th>Nakshatra</th><th>Rashi</th><th>Pada 1</th><th>Pada 2</th><th>Pada 3</th><th>Pada 4</th><th>Lord</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </section>
      <section>
        <h2>${isHindi ? 'वैदिक नामकरण संस्कार व जन्माक्षर परंपरा' : 'Vedic Nama Samskara &amp; Janma Akshara Tradition'}</h2>
        <p>${isHindi ? 'वैदिक ज्योतिष में शिशु के जन्म समय के चंद्र नक्षत्र और पाद (चरण) से शुभ प्रारंभिक ध्वनि अक्षर (जन्माक्षर) निर्धारित किया जाता है।' : 'In Vedic Jyotish, the child’s exact Janma Nakshatra Pada determines the starting phonetic syllable (Akshara). Each 3°20′ quarter of the Moon aligns the newborn’s nervous system with cosmic vibration.'}</p>
      </section>
      ${renderFaqSection(isHindi ? 'नक्षत्र शिशु नामकरण अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions About Vedic Baby Names', BABY_NAME_TOOL_SEO.faqs)}
    </main>`;
  } else if (pathname === '/planets-in-houses') {
    const listHtml = PLANET_IN_HOUSE_LIST.map(
      (p) => `<li><a href="${esc(p.path)}">${esc(p.h1)}</a> — ${esc(p.type)}: ${esc(p.subtitle)}</li>`,
    ).join('');
    const phH1 = isHindi
      ? 'कुंडली के 12 भावों में 9 ग्रह — 108 ग्रह स्थिति वैदिक ज्ञानकोश'
      : PLANET_IN_HOUSE_HUB_META.h1;
    const phSub = isHindi
      ? 'सूर्य, चंद्र, मंगल, बुध, बृहस्पति, शुक्र, शनि, राहु और केतु का जन्म कुंडली के प्रथम से बारहवें भाव में संपूर्ण फल, करियर, विवाह, योग व उपाय पढ़ें।'
      : PLANET_IN_HOUSE_HUB_META.subtitle;

    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: isHindi ? 'होम' : 'Home', href: pfx('/') }, { label: isHindi ? '12 भावों में 9 ग्रह' : 'Planets in Houses' }])}
      <h1>${esc(phH1)}</h1>
      <p>${esc(phSub)}</p>
      <section>
        <h2>${isHindi ? 'सभी 108 ग्रह-भाव स्थितियों की निर्देशिका (सूर्य से केतु)' : 'Directory of All 108 Planetary Positions (Sun to Ketu)'}</h2>
        <ul>${listHtml}</ul>
      </section>
      <section>
        <h2>${isHindi ? 'पाराशरी ग्रह-भाव फल सिद्धांत' : 'Classical Parashari Graha Bhava Phala Rules'}</h2>
        <p>${isHindi ? 'पाराशरी ज्योतिष में सभी 9 ग्रह कुंडली के केंद्र (1, 4, 7, 10), त्रिकोण (1, 5, 9), उपचय (3, 6, 10, 11) तथा त्रिक (6, 8, 12) भावों के अनुसार फल देते हैं।' : 'In Parashari Jyotish, planets express their karakatwa through the 12 Bhavas: Kendra (1, 4, 7, 10), Trikona (1, 5, 9), Upachaya (3, 6, 10, 11), and Dusthana (6, 8, 12).'}</p>
      </section>
    </main>`;
  } else if (PLANET_IN_HOUSE_BY_PATH[pathname]) {
    const pDef = PLANET_IN_HOUSE_BY_PATH[pathname];
    const factsHtml = pDef.keyFacts.map((f) => `<li><strong>${esc(f.label)}:</strong> ${esc(f.value)}</li>`).join('');
    const personalityHtml = pDef.personalityTraits.map((t) => `<li>${esc(t)}</li>`).join('');
    const positiveHtml = pDef.positiveManifestations.map((t) => `<li>${esc(t)}</li>`).join('');
    const challengingHtml = pDef.challengingManifestations.map((t) => `<li>${esc(t)}</li>`).join('');
    const remediesHtml = pDef.remedies.map((r) => `<li>${esc(r)}</li>`).join('');

    mainHtml = `<main>
      ${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Planets in Houses', href: '/planets-in-houses' }, { label: pDef.seoTitle }])}
      <h1>${esc(pDef.h1)}</h1>
      <p>${esc(pDef.subtitle)}</p>
      <section>
        <h2>Key Astrological Parameters</h2>
        <ul>${factsHtml}</ul>
      </section>
      <section>
        <h2>Core Shastric Influence</h2>
        <p>${esc(pDef.coreMeaning)}</p>
        <h3>Personality &amp; Temperament</h3>
        <ul>${personalityHtml}</ul>
      </section>
      <section>
        <h2>Career, Wealth &amp; Profession</h2>
        <p>${esc(pDef.careerFinance)}</p>
      </section>
      <section>
        <h2>Love, Marriage &amp; Partnerships</h2>
        <p>${esc(pDef.loveMarriage)}</p>
      </section>
      <section>
        <h2>Positive vs Challenging Manifestations</h2>
        <h3>Benefic Traits</h3>
        <ul>${positiveHtml}</ul>
        <h3>Challenging Traits</h3>
        <ul>${challengingHtml}</ul>
      </section>
      <section>
        <h2>Classical Reference</h2>
        <blockquote>${esc(pDef.classicalQuote)}</blockquote>
      </section>
      <section>
        <h2>Vedic Remedies (Upaya)</h2>
        <ul>${remediesHtml}</ul>
      </section>
      ${renderFaqSection('Frequently Asked Questions', pDef.faqs)}
    </main>`;
  }

  if (!mainHtml) {
    mainHtml = `<main><h1>${esc(brandName)}</h1><p><a href="/">Return to Home</a> · <a href="/kundli">Free Kundli</a> · <a href="/calculators">Calculators</a></p></main>`;
  }

  const activeOverride = ctx.seoOverrides?.find((o) => ((o.path || '/').replace(/\/+$/, '') || '/') === fullPath);
  if (activeOverride) {
    if (activeOverride.h1Override?.trim()) {
      mainHtml = mainHtml.replace(/<h1>[\s\S]*?<\/h1>/i, `<h1>${esc(activeOverride.h1Override.trim())}</h1>`);
    }
    if (activeOverride.introOverride?.trim()) {
      mainHtml = mainHtml.replace(
        /(<\/h1>)/i,
        `$1\n      <p data-seo-intro="true">${esc(activeOverride.introOverride.trim())}</p>`,
      );
    }
  }

  return `<div data-ssr-seo="true">${headerHtml}${mainHtml}${footerHtml}</div>`;
}
