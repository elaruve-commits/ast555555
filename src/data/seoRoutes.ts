import {
  INITIAL_ASTROLOGERS,
  INITIAL_BLOG_POSTS,
  INITIAL_PRODUCTS,
  type AstrologerProfile,
  type BlogPostEntry,
  type StoreProduct,
} from './catalog.ts';
import { buildCalculatorJsonLd, CALCULATOR_BY_PATH, CALCULATOR_CATALOG } from './calculatorCatalog.ts';
import { buildCityPanchangJsonLd, CITY_PANCHANG_BY_PATH } from './cityPanchangCatalog.ts';
import { buildEncyclopediaJsonLd, ENCYCLOPEDIA_BY_PATH } from './encyclopediaCatalog.ts';
import { buildFreeServiceJsonLd, FREE_SERVICES_SEO } from './freeServicesSeo.ts';
import { buildHawanJsonLd } from './hawanCatalog.ts';
import { buildRashiJsonLd, RASHI_BY_PATH } from './horoscopeSeo.ts';
import { buildNakshatraJsonLd, NAKSHATRA_BY_PATH, NAKSHATRA_SEO_LIST } from './nakshatraCatalog.ts';
import { buildTarotCardJsonLd, buildTarotJsonLd, TAROT_CARD_BY_PATH, TAROT_SPREAD_BY_PATH } from './tarotCatalog.ts';
import {
  ALL_JYOTISH_REF_GUIDES,
  buildJyotishHubJsonLd,
  buildJyotishRefJsonLd,
  JYOTISH_HUB_BY_PATH,
  JYOTISH_REF_BY_PATH,
} from './jyotishReferenceCatalog.ts';
import {
  buildPlanetInHouseHubJsonLd,
  buildPlanetInHouseJsonLd,
  PLANET_IN_HOUSE_BY_PATH,
  PLANET_IN_HOUSE_HUB_META,
} from './planetInHouseCatalog.ts';
import { BABY_NAME_TOOL_SEO, buildBabyNameJsonLd } from './babyNameCatalog.ts';
import { CALCULATOR_TRANSLATIONS_HI } from '../i18n/astrologyHindi.ts';

export type HoroscopePeriodSlug = 'daily' | 'weekly' | 'monthly' | 'yearly';

export const HOROSCOPE_PERIOD_SLUGS: HoroscopePeriodSlug[] = ['daily', 'weekly', 'monthly', 'yearly'];

export interface ResolvedSeoMeta {
  pathname: string;
  basePathname?: string;
  language?: 'en' | 'hi';
  enPath?: string;
  hiPath?: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
  ogType: string;
  robots: 'index, follow' | 'noindex, nofollow';
  isNotFound: boolean;
  jsonLd?: Record<string, unknown>;
}

export interface SeoOverrideInput {
  id: string;
  path: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  robots: 'index, follow' | 'noindex, nofollow';
  h1Override?: string;
  introOverride?: string;
  ogImage?: string;
  status: 'published' | 'draft' | 'scheduled';
  publishAt?: string;
}

export interface DynamicSeoCatalog {
  products?: StoreProduct[];
  blogPosts?: BlogPostEntry[];
  astrologers?: AstrologerProfile[];
  seoOverrides?: SeoOverrideInput[];
  contactPhone?: string;
  approvedReviewStats?: { count: number; avgRating: number };
}

const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_celestial_mandala_1797346457221.jpg';

export function clampSeoTitle(rawTitle: string): string {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  const cut = clean.slice(0, 59);
  const lastSpace = cut.lastIndexOf(' ');
  const candidate = lastSpace > 24 ? cut.slice(0, lastSpace) : cut;
  return candidate.replace(/[|–\-·:\s]+$/, '').trim();
}

function trimDescriptionToWordBoundary(text: string, maxLen = 162): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  const base = (lastSpace > 95 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-–—|\s।]+$/, '').trim();
  return `${base}.`;
}

export function clampSeoDescription(rawDescription: string, lang: 'en' | 'hi' = 'en'): string {
  const clean = rawDescription.replace(/\s+/g, ' ').trim();
  if (clean.length >= 120 && clean.length <= 165) return clean;
  if (clean.length > 165) {
    return trimDescriptionToWordBoundary(clean, 162);
  }
  const padSuffix =
    lang === 'hi'
      ? ' स्विस एफेमेरिस व वैदिक ज्योतिष पर आधारित दशामार्ग मार्गदर्शन।'
      : ' Authentic Vedic Jyotish & Swiss Ephemeris guidance by Dasha Marg.';
  const padded = `${clean}${padSuffix}`;
  return padded.length <= 165 ? padded : trimDescriptionToWordBoundary(padded, 162);
}

function toAbsImage(imgPath: string, origin: string): string {
  if (!imgPath) return `${origin}${DEFAULT_OG_IMAGE_PATH}`;
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  return `${origin}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
}

export const CANONICAL_SITE_URL = 'https://dashamarg.com';

const HINDI_RASHI_LABEL: Record<string, string> = {
  Mesha: 'मेष (Aries)',
  Vrishabha: 'वृषभ (Taurus)',
  Mithuna: 'मिथुन (Gemini)',
  Karka: 'कर्क (Cancer)',
  Simha: 'सिंह (Leo)',
  Kanya: 'कन्या (Virgo)',
  Tula: 'तुला (Libra)',
  Vrishchika: 'वृश्चिक (Scorpio)',
  Dhanu: 'धनु (Sagittarius)',
  Makara: 'मकर (Capricorn)',
  Kumbha: 'कुम्भ (Aquarius)',
  Meena: 'मीन (Pisces)',
};

const PERIOD_META_LABEL: Record<HoroscopePeriodSlug, { titleWord: string; hiWord: string; descPhrase: string }> = {
  daily: {
    titleWord: 'Daily Horoscope Today',
    hiWord: 'आज का राशिफल',
    descPhrase: 'today’s live Moon transit, love, career, lucky color & number',
  },
  weekly: {
    titleWord: 'Weekly Horoscope',
    hiWord: 'साप्ताहिक राशिफल',
    descPhrase: 'this week’s 7-day Vedic forecast, career timing, relationships & remedies',
  },
  monthly: {
    titleWord: 'Monthly Horoscope',
    hiWord: 'मासिक राशिफल',
    descPhrase: 'this month’s major planetary transits, finance, love & Vedic guidance',
  },
  yearly: {
    titleWord: 'Yearly Horoscope 2026',
    hiWord: 'वार्षिक राशिफल 2026',
    descPhrase: '2026 yearly Saturn & Jupiter transit forecast for marriage, career & health',
  },
};

function buildOpeningHoursSpec() {
  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '09:00',
      closes: '21:00',
    },
  ];
}

function resolveAuthorNode(authorName: string, origin: string, astrologers: AstrologerProfile[]) {
  const lower = authorName.toLowerCase();
  const matched = astrologers.find((a) => lower.includes(a.displayName.toLowerCase().replace(/^(ms\.|mr\.)\s*/i, '')));
  if (matched) {
    return {
      '@type': 'Person',
      '@id': `${origin}/astrologers/${matched.slug}#person`,
      name: matched.displayName,
      url: `${origin}/astrologers/${matched.slug}`,
    };
  }
  return {
    '@type': 'Person',
    name: authorName,
  };
}

export function resolveRouteSeo(
  rawPathname: string,
  rawSearch: string,
  rawOrigin: string,
  brandName = 'Dasha Marg',
  dynamicCatalog?: DynamicSeoCatalog,
): ResolvedSeoMeta {
  const origin = (rawOrigin || CANONICAL_SITE_URL).replace(/\/+$/, '');
  const fullPathname = (rawPathname || '/').replace(/\/+$/, '') || '/';
  const isHindi = fullPathname === '/hi' || fullPathname.startsWith('/hi/');
  const pathname = isHindi ? fullPathname.slice(3) || '/' : fullPathname;
  const enPath = pathname === '/' ? '/' : pathname;
  const hiPath = pathname === '/' ? '/hi' : `/hi${pathname}`;
  const canonicalUrl = `${origin}${fullPathname === '/' ? '/' : fullPathname}`;

  const params = new URLSearchParams(rawSearch || '');
  const rawPeriod = (params.get('period') || 'daily').toLowerCase();
  const safePeriod = ['daily', 'tomorrow', 'yesterday', 'weekly', 'monthly', 'yearly'].includes(rawPeriod)
    ? rawPeriod
    : 'daily';

  const defaultOgImage = `${origin}${DEFAULT_OG_IMAGE_PATH}`;
  const catalogProducts = dynamicCatalog?.products?.length ? dynamicCatalog.products : INITIAL_PRODUCTS;
  const catalogBlogs = dynamicCatalog?.blogPosts?.length ? dynamicCatalog.blogPosts : INITIAL_BLOG_POSTS;
  const catalogAstrologers = dynamicCatalog?.astrologers?.length ? dynamicCatalog.astrologers : INITIAL_ASTROLOGERS;
  const contactPhone = dynamicCatalog?.contactPhone || '+91-73801-23661';

  const totalRatingCount =
    dynamicCatalog?.approvedReviewStats?.count && dynamicCatalog.approvedReviewStats.count > 0
      ? dynamicCatalog.approvedReviewStats.count
      : catalogAstrologers.reduce((sum, a) => sum + (a.ratingCount || 0), 0) || 730;
  const avgRatingValue =
    dynamicCatalog?.approvedReviewStats?.avgRating && dynamicCatalog.approvedReviewStats.avgRating > 0
      ? Number(dynamicCatalog.approvedReviewStats.avgRating.toFixed(1))
      : 4.9;

  const supportsHindiPath = (p: string): boolean =>
    p === '/' ||
    p === '/free-services' ||
    p === '/kundli' ||
    p === '/kundli-matching' ||
    p === '/panchang' ||
    p === '/horoscope' ||
    p.startsWith('/horoscope/') ||
    p === '/sade-sati-report' ||
    p === '/varshaphal' ||
    p === '/lal-kitab' ||
    p === '/nakshatras' ||
    p.startsWith('/nakshatra/') ||
    p === '/calculators' ||
    p.startsWith('/calculators/') ||
    p === '/hawan' ||
    p === '/baglamukhi-hawan' ||
    p === '/astrologers' ||
    p === '/shop' ||
    p === '/grahas' ||
    p === '/houses' ||
    p === '/gemstones' ||
    p === '/rudraksha' ||
    p === '/hindu-calendar-2026' ||
    p === '/hindu-calendar-2027' ||
    p === '/vivah-muhurat-2026' ||
    p === '/vivah-muhurat-2027' ||
    p === '/kaal-sarp-dosh' ||
    p === '/mangal-dosha' ||
    p === '/baby-names-by-nakshatra' ||
    p === '/planets-in-houses';

  const rawOverride = dynamicCatalog?.seoOverrides?.find((o) => {
    const norm = (o.path || '/').replace(/\/+$/, '') || '/';
    return norm === fullPathname;
  });

  const applySeoOverride = (meta: ResolvedSeoMeta): ResolvedSeoMeta => {
    if (!rawOverride || meta.isNotFound) return meta;
    const nowIso = new Date().toISOString();
    const isScheduledFuture =
      rawOverride.status === 'scheduled' && Boolean(rawOverride.publishAt && rawOverride.publishAt > nowIso);
    const isDraftOrPending = rawOverride.status === 'draft' || isScheduledFuture;
    const lang = meta.language || (isHindi ? 'hi' : 'en');
    return {
      ...meta,
      title: rawOverride.seoTitle?.trim() ? clampSeoTitle(rawOverride.seoTitle) : meta.title,
      description: rawOverride.metaDescription?.trim()
        ? clampSeoDescription(rawOverride.metaDescription, lang)
        : meta.description,
      canonicalUrl: rawOverride.canonicalUrl?.trim() ? rawOverride.canonicalUrl.trim() : meta.canonicalUrl,
      ogImage: rawOverride.ogImage?.trim() ? toAbsImage(rawOverride.ogImage.trim(), origin) : meta.ogImage,
      robots: isDraftOrPending ? 'noindex, nofollow' : rawOverride.robots || meta.robots,
    };
  };

  const localizeMeta = (meta: ResolvedSeoMeta): ResolvedSeoMeta => {
    const hasHiEdition = isHindi || supportsHindiPath(pathname);
    const base: ResolvedSeoMeta = {
      ...meta,
      pathname: fullPathname,
      basePathname: pathname,
      language: isHindi ? 'hi' : 'en',
      enPath,
      hiPath: hasHiEdition ? hiPath : undefined,
    };
    if (!isHindi || meta.isNotFound || meta.robots === 'noindex, nofollow') return applySeoOverride(base);

    const hiOverrides: Record<string, { title: string; description: string }> = {
      '/': {
        title: `दशामार्ग – वैदिक ज्योतिष, फ्री कुंडली व लाइव परामर्श`,
        description: `स्विस एफेमेरिस से फ्री जन्म कुंडली, 36 गुण मिलान, आज का पंचांग, राशिफल और सत्यापित ज्योतिषियों से लाइव परामर्श प्राप्त करें।`,
      },
      '/free-services': {
        title: `निःशुल्क वैदिक ज्योतिष सेवाएँ – कुंडली, पंचांग व मिलान`,
        description: `फ्री जन्म कुंडली, अष्टकूट कुंडली मिलान, आज का पंचांग, दैनिक राशिफल, 27 नक्षत्र, साढ़े साती व 25 ज्योतिष कैलकुलेटर मुफ्त देखें।`,
      },
      '/kundli': {
        title: `फ्री जन्म कुंडली (हिन्दी) – D1–D60, दशा व योग | ${brandName}`,
        description: `स्विस एफेमेरिस और लाहिड़ी अयनांश से अपनी सटीक जन्म कुंडली, नवमांश, विंशोत्तरी दशा, साढ़े साती और मांगलिक योग मुफ्त देखें।`,
      },
      '/kundli-matching': {
        title: `फ्री कुंडली मिलान (36 गुण मिलान) व मांगलिक जांच | ${brandName}`,
        description: `विवाह के लिए वर-वधू का सटीक अष्टकूट 36 गुण मिलान, नाड़ी दोष, भकूट दोष और मंगल दोष विश्लेषण मुफ्त देखें।`,
      },
      '/panchang': {
        title: `आज का पंचांग – तिथि, नक्षत्र, राहु काल व चौघड़िया | ${brandName}`,
        description: `अपने शहर के लिए आज का सटीक वैदिक पंचांग: सूर्योदय, तिथि, नक्षत्र, योग, करण, अभिजीत मुहूर्त, राहु काल और 24 होरा देखें।`,
      },
      '/horoscope': {
        title: `आज का राशिफल – मेष से मीन 12 राशियों का वैदिक फल | ${brandName}`,
        description: `ग्रहों के ताजा गोचर पर आधारित सभी 12 राशियों का दैनिक, साप्ताहिक, मासिक और वार्षिक वैदिक राशिफल व सरल उपाय पढ़े।`,
      },
      '/sade-sati-report': {
        title: `शनि साढ़े साती व ढैया रिपोर्ट – सटीक चरण व उपाय | ${brandName}`,
        description: `अपनी जन्म राशि से जानें कि शनि की साढ़े साती या ढैया चल रही है या नहीं, साथ में अष्टकवर्ग बिंदु और शांत वैदिक उपाय देखें।`,
      },
      '/varshaphal': {
        title: `ताजिक वर्षफल कुंडली व मुंथा वर्ष भविष्य | ${brandName}`,
        description: `सूर्य वर्ष प्रवेश पर आधारित अपना वार्षिक ताजिक वर्षफल चार्ट, मुंथा भाव, वर्षेश और मुख्य सहम गणना मुफ्त निकालें।`,
      },
      '/lal-kitab': {
        title: `लाल किताब कुंडली व ऋण, दोष और सरल उपाय | ${brandName}`,
        description: `लाल किताब के अनुसार 12 भावों की ग्रह स्थिति, पित्र/केतु ऋण, अंधे-सोए ग्रह और सहज घरेलू वैदिक उपाय जानें।`,
      },
      '/nakshatras': {
        title: `27 नक्षत्र ज्ञानकोश – चरण अक्षर, देवता व मंत्र | ${brandName}`,
        description: `अश्विनी से रेवती तक सभी 27 वैदिक नक्षत्रों के स्वामी ग्रह, नामाक्षर, स्वभाव, करियर और वैदिक मंत्र विस्तार से पढ़ें।`,
      },
      '/calculators': {
        title: `25 फ्री वैदिक ज्योतिष व अंकज्योतिष कैलकुलेटर | ${brandName}`,
        description: `जन्म कुंडली, नक्षत्र, दशा, मांगलिक दोष, साढ़े साती, लो शू ग्रिड और प्रेम संगति जैसे 25 सटीक कैलकुलेटर मुफ्त चलाएँ।`,
      },
      '/hawan': {
        title: `वैदिक हवन व नवग्रह शांति यज्ञ – ऑनलाइन व ऑफलाइन`,
        description: `मोहाली, चंडीगढ़ और लाइव वीडियो संकल्प से नवग्रह शांति, गृह प्रवेश, वास्तु शांति व महामृत्युंजय हवन बुक करें।`,
      },
      '/baglamukhi-hawan': {
        title: `माँ बगलामुखी पीताम्बरा हवन – बनखंडी शास्त्रीय विधि`,
        description: `हल्दी, पीली सरसों और शुद्ध घी के साथ माँ बगलामुखी रक्षा व विजय हवन लाइव वीडियो या ऑफलाइन पंडित द्वारा संपन्न कराएँ।`,
      },
      '/astrologers': {
        title: `सत्यापित वैदिक ज्योतिषियों से चैट, कॉल व वीडियो परामर्श`,
        description: `सुश्री बाला व श्री राजेश कौशिक से कुंडली, विवाह, करियर व वास्तु पर लाइव चैट, कॉल और वीडियो परामर्श लें।`,
      },
      '/shop': {
        title: `वैदिक आध्यात्मिक स्टोर – रुद्राक्ष, श्री यंत्र व रत्न`,
        description: `लैब प्रमाणित नेपाल रुद्राक्ष, अष्टधातु मेरु श्री यंत्र और शुद्ध ज्योतिष रत्न पूरे भारत व विदेश में मँगवाएँ।`,
      },
      '/grahas': {
        title: `नवग्रह ज्ञानकोश – 9 ग्रहों का फल, मंत्र व उपाय`,
        description: `सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु की उच्च-नीच राशि, दशा वर्ष व शास्त्रीय वैदिक उपाय पढ़े।`,
      },
      '/houses': {
        title: `कुंडली के 12 भाव – तनु, धन, कर्म, विवाह व मोक्ष भाव`,
        description: `जन्म कुंडली के प्रथम से बारहवें भाव तक प्रत्येक भाव के कारक, केंद्र-त्रिकोण नियम व सरल वैदिक उपाय जानें।`,
      },
      '/gemstones': {
        title: `वैदिक रत्न गाइड – पुखराज, नीलम, पन्ना, माणिक व मोती`,
        description: `लग्न के अनुसार शुभ रत्न चयन, धारण करने की अंगुली, धातु, दिन व बीज मंत्र की प्रामाणिक वैदिक विधि पढ़े।`,
      },
      '/rudraksha': {
        title: `1 से 14 मुखी रुद्राक्ष गाइड – ग्रह, देवता व बीज मंत्र`,
        description: `एक मुखी से चौदह मुखी नेपाल रुद्राक्ष के स्वामी ग्रह, शिव/देवी देवता, धारण नियम व बीज मंत्र विस्तार से जानें।`,
      },
      '/hindu-calendar-2026': {
        title: `हिन्दू कैलेंडर 2026 – एकादशी, पूर्णिमा, व्रत व ग्रहण`,
        description: `स्विस एफेमेरिस से 2026 के सभी एकादशी व्रत, पूर्णिमा, अमावस्या, प्रदोष, संक्रांति व सूर्य-चंद्र ग्रहण तिथियाँ देखें।`,
      },
      '/hindu-calendar-2027': {
        title: `हिन्दू कैलेंडर 2027 – एकादशी, पूर्णिमा, व्रत व ग्रहण`,
        description: `स्विस एफेमेरिस से 2027 के सभी एकादशी व्रत, पूर्णिमा, अमावस्या, प्रदोष, संक्रांति व सूर्य-चंद्र ग्रहण तिथियाँ देखें।`,
      },
      '/vivah-muhurat-2026': {
        title: `विवाह मुहूर्त 2026 – शुभ हिंदू शादी तिथियाँ व नियम`,
        description: `गुरु-शुक्र उदय, शुभ नक्षत्र और चातुर्मास नियमों पर आधारित 2026 के शुद्ध विवाह मुहूर्त व कुंडली मिलान गाइड देखें।`,
      },
      '/vivah-muhurat-2027': {
        title: `विवाह मुहूर्त 2027 – शुभ हिंदू शादी तिथियाँ व नियम`,
        description: `गुरु-शुक्र उदय, शुभ नक्षत्र और चातुर्मास नियमों पर आधारित 2027 के शुद्ध विवाह मुहूर्त व कुंडली मिलान गाइड देखें।`,
      },
      '/kaal-sarp-dosh': {
        title: `काल सर्प दोष – 12 प्रकार, भंग नियम व शांत उपाय`,
        description: `जन्म कुंडली में अनंत से शेषनाग तक 12 काल सर्प योगों के वास्तविक अंश नियम, निरसन व सरल वैदिक उपाय जानें।`,
      },
      '/mangal-dosha': {
        title: `मांगलिक दोष (कुज दोष) – भाव, परिहार व विवाह नियम`,
        description: `लग्न व चंद्र से 1, 2, 4, 7, 8, 12 भाव में मंगल दोष कब बनता है और 8 शास्त्रीय मंगल दोष परिहार नियम जानें।`,
      },
      '/baby-names-by-nakshatra': {
        title: `नक्षत्र अनुसार बच्चे का नाम – 108 पाद अक्षर व वैदिक नाम`,
        description: `जन्म तिथि व समय से सटीक चंद्र नक्षत्र, 108 पाद नामाक्षर, बच्चे का शुभ नाम, अर्थ और कैल्डियन अंकज्योतिष तुरंत जानें।`,
      },
      '/planets-in-houses': {
        title: `कुंडली के 12 भावों में 9 ग्रह – 108 ग्रह स्थिति गाइड`,
        description: `सूर्य से केतु तक सभी 9 ग्रहों का कुंडली के प्रथम से बारहवें भाव में फल, करियर, विवाह, योग व वैदिक उपाय विस्तार से पढ़े।`,
      },
    };

    const hit = hiOverrides[pathname];
    if (hit) {
      return applySeoOverride({
        ...base,
        title: clampSeoTitle(hit.title),
        description: clampSeoDescription(hit.description, 'hi'),
      });
    }

    const rashiHit = RASHI_BY_PATH[pathname];
    if (rashiHit) {
      const hiLabel = HINDI_RASHI_LABEL[rashiHit.key] || rashiHit.sanskritName;
      return applySeoOverride({
        ...base,
        title: clampSeoTitle(`${hiLabel} राशिफल – आज, साप्ताहिक व वार्षिक फल`),
        description: clampSeoDescription(
          `${hiLabel} राशि का दैनिक, साप्ताहिक व वार्षिक वैदिक राशिफल, प्रेम, करियर, शुभ रंग, मंत्र और सरल उपाय पढ़े।`,
          'hi',
        ),
      });
    }

    const nakshatraHit = NAKSHATRA_BY_PATH[pathname];
    if (nakshatraHit) {
      return applySeoOverride({
        ...base,
        title: clampSeoTitle(`${nakshatraHit.hindiName} (${nakshatraHit.name}) नक्षत्र – चरण, देवता व मंत्र`),
        description: clampSeoDescription(
          `${nakshatraHit.hindiName} नक्षत्र के 4 चरण नामाक्षर (${nakshatraHit.padaSyllables.join(', ')}), स्वामी ग्रह ${nakshatraHit.ruler}, स्वभाव, करियर व वैदिक उपाय जानें।`,
          'hi',
        ),
      });
    }

    const calcHit = CALCULATOR_BY_PATH[pathname];
    if (calcHit) {
      const hiCalc = CALCULATOR_TRANSLATIONS_HI[calcHit.id];
      if (hiCalc) {
        return applySeoOverride({
          ...base,
          title: clampSeoTitle(`${hiCalc.title} | ${brandName}`),
          description: clampSeoDescription(
            `${hiCalc.subtitle} स्विस एफेमेरिस और वैदिक-कैल्डियन गणित द्वारा निःशुल्क सटीक ऑनलाइन गणना।`,
            'hi',
          ),
        });
      }
    }

    return applySeoOverride(base);
  };

  // Private / App-only routes -> noindex, nofollow
  if (
    pathname === '/admin' ||
    pathname === '/dashboard' ||
    pathname === '/astrologer' ||
    pathname === '/consultations'
  ) {
    const privateTitles: Record<string, string> = {
      '/admin': `Admin Console | ${brandName}`,
      '/dashboard': `My Account & Saved Kundlis | ${brandName}`,
      '/astrologer': `Astrologer Workbench | ${brandName}`,
      '/consultations': `Live Consultation Room | ${brandName}`,
    };
    return localizeMeta({
      pathname,
      title: clampSeoTitle(privateTitles[pathname] || `${brandName} Workspace`),
      description: clampSeoDescription(
        `Private authenticated workspace for managing your ${brandName} astrology records and live consultations.`,
        isHindi ? 'hi' : 'en',
      ),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'noindex, nofollow',
      isNotFound: false,
    });
  }

  // Dedicated 25 Calculator Pages (canonicalize duplicate baby-name calculator path to primary tool URL)
  const calc = CALCULATOR_BY_PATH[pathname];
  if (calc) {
    const resolvedCanonical =
      calc.id === 'baby_name_by_nakshatra'
        ? `${origin}${isHindi ? '/hi' : ''}/baby-names-by-nakshatra`
        : canonicalUrl;
    return localizeMeta({
      pathname,
      title: clampSeoTitle(calc.seoTitle),
      description: clampSeoDescription(calc.seoDescription),
      canonicalUrl: resolvedCanonical,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildCalculatorJsonLd(calc, brandName, origin),
    });
  }

  // Dedicated 12 Rashi Period URLs: /horoscope/:sign/:period (daily | weekly | monthly | yearly)
  const horoscopePeriodMatch = pathname.match(/^(\/horoscope\/[a-z-]+)\/(daily|weekly|monthly|yearly)$/);
  if (horoscopePeriodMatch) {
    const rashiPath = horoscopePeriodMatch[1];
    const periodSlug = horoscopePeriodMatch[2] as HoroscopePeriodSlug;
    const rashi = RASHI_BY_PATH[rashiPath];
    if (rashi) {
      const pMeta = PERIOD_META_LABEL[periodSlug];
      const title = isHindi
        ? `${HINDI_RASHI_LABEL[rashi.key] || rashi.sanskritName} ${pMeta.hiWord}`
        : `${rashi.sanskritName} (${rashi.englishName}) ${pMeta.titleWord} | ${brandName}`;
      const desc = isHindi
        ? `${HINDI_RASHI_LABEL[rashi.key] || rashi.sanskritName} का ${pMeta.hiWord}: चंद्र गोचर, करियर, प्रेम, स्वास्थ्य और वैदिक उपाय।`
        : `Read ${rashi.sanskritName} (${rashi.englishName}) ${pMeta.titleWord.toLowerCase()} powered by Swiss Ephemeris: ${pMeta.descPhrase}.`;
      return localizeMeta({
        pathname,
        title: clampSeoTitle(title),
        description: clampSeoDescription(desc, isHindi ? 'hi' : 'en'),
        canonicalUrl,
        ogImage: `${origin}/api/og/horoscope.png?sign=${encodeURIComponent(rashi.key)}&period=${encodeURIComponent(periodSlug)}`,
        ogType: 'article',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              name: `${rashi.sanskritName} (${rashi.englishName}) ${pMeta.titleWord}`,
              url: canonicalUrl,
              description: clampSeoDescription(desc),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Horoscopes', item: `${origin}/horoscope` },
                { '@type': 'ListItem', position: 3, name: `${rashi.sanskritName} (${rashi.englishName})`, item: `${origin}${rashi.path}` },
                { '@type': 'ListItem', position: 4, name: pMeta.titleWord, item: canonicalUrl },
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: rashi.faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ],
        },
      });
    }
  }

  // Dedicated 12 Rashi Pages
  const rashi = RASHI_BY_PATH[pathname];
  if (rashi) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(rashi.seoTitle),
      description: clampSeoDescription(rashi.seoDescription),
      canonicalUrl,
      ogImage: `${origin}/api/og/horoscope.png?sign=${encodeURIComponent(rashi.key)}&period=${encodeURIComponent(safePeriod)}`,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildRashiJsonLd(rashi, brandName, origin),
    });
  }

  // Dedicated 27 Nakshatra Pages + Hub
  if (pathname === '/nakshatras') {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(`27 Vedic Nakshatras – Pada Syllables & Meanings | ${brandName}`),
      description: clampSeoDescription(
        'Explore all 27 Vedic lunar Nakshatras from Ashwini to Revati with ruling Graha, deities, 4 Pada baby naming syllables, career, love & remedies.',
      ),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: `27 Vedic Nakshatras | ${brandName}`,
            url: canonicalUrl,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: NAKSHATRA_SEO_LIST.map((n) => ({
                '@type': 'ListItem',
                position: n.index,
                name: `${n.name} Nakshatra (${n.hindiName})`,
                url: `${origin}${n.path}`,
              })),
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: '27 Nakshatras', item: canonicalUrl },
            ],
          },
        ],
      },
    });
  }

  const nakshatra = NAKSHATRA_BY_PATH[pathname];
  if (nakshatra) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(nakshatra.seoTitle),
      description: clampSeoDescription(nakshatra.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildNakshatraJsonLd(nakshatra, brandName, origin),
    });
  }

  // Dedicated 50+ City Panchang Pages
  const cityPanchang = CITY_PANCHANG_BY_PATH[pathname];
  if (cityPanchang) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(cityPanchang.seoTitle),
      description: clampSeoDescription(cityPanchang.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildCityPanchangJsonLd(cityPanchang, brandName, origin),
    });
  }

  // Dedicated Calendar, Muhurat, Dosha, Yoga & Gochar Encyclopedia Guides
  const guide = ENCYCLOPEDIA_BY_PATH[pathname];
  if (guide) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(guide.seoTitle),
      description: clampSeoDescription(guide.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildEncyclopediaJsonLd(guide, brandName, origin),
    });
  }

  // Dedicated 9 Grahas, 12 Houses, Gemstones & Rudraksha Hubs + Guides
  const jHub = JYOTISH_HUB_BY_PATH[pathname];
  if (jHub) {
    const items = ALL_JYOTISH_REF_GUIDES.filter((g) => g.kind === jHub.kind);
    return localizeMeta({
      pathname,
      title: clampSeoTitle(jHub.seoTitle),
      description: clampSeoDescription(jHub.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildJyotishHubJsonLd(jHub, items, brandName, origin),
    });
  }

  const jGuide = JYOTISH_REF_BY_PATH[pathname];
  if (jGuide) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(jGuide.seoTitle),
      description: clampSeoDescription(jGuide.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildJyotishRefJsonLd(jGuide, brandName, origin),
    });
  }

  // Dedicated 5 Tarot Spread Pages
  const spread = TAROT_SPREAD_BY_PATH[pathname];
  if (spread) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(spread.seoTitle),
      description: clampSeoDescription(spread.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildTarotJsonLd(spread, brandName, origin),
    });
  }

  // Dedicated 78 Tarot Card Pages
  const tarotCardEntry = TAROT_CARD_BY_PATH[pathname];
  if (tarotCardEntry) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(tarotCardEntry.seoTitle),
      description: clampSeoDescription(tarotCardEntry.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildTarotCardJsonLd(tarotCardEntry, brandName, origin),
    });
  }

  // Dedicated Baby Name by Nakshatra Tool (/baby-names-by-nakshatra)
  if (pathname === '/baby-names-by-nakshatra') {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(BABY_NAME_TOOL_SEO.seoTitle),
      description: clampSeoDescription(BABY_NAME_TOOL_SEO.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildBabyNameJsonLd(brandName, origin),
    });
  }

  // Dedicated 108 Planet-in-House Hub (/planets-in-houses)
  if (pathname === '/planets-in-houses') {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(PLANET_IN_HOUSE_HUB_META.seoTitle),
      description: clampSeoDescription(PLANET_IN_HOUSE_HUB_META.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildPlanetInHouseHubJsonLd(brandName, origin),
    });
  }

  // Dedicated 108 Planet-in-House Guides (/planets-in-houses/:slug)
  const planetHouseEntry = PLANET_IN_HOUSE_BY_PATH[pathname];
  if (planetHouseEntry) {
    return localizeMeta({
      pathname,
      title: clampSeoTitle(planetHouseEntry.seoTitle),
      description: clampSeoDescription(planetHouseEntry.seoDescription),
      canonicalUrl,
      ogImage: defaultOgImage,
      ogType: 'article',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildPlanetInHouseJsonLd(planetHouseEntry, brandName, origin),
    });
  }

  // Dedicated Astrologer Profile Pages (/astrologers/:slug)
  if (pathname.startsWith('/astrologers/')) {
    const slug = pathname.slice('/astrologers/'.length);
    const astro = catalogAstrologers.find((a) => a.slug === slug && a.isActive);
    if (astro) {
      const astroImg = toAbsImage(astro.imageUrl, origin);
      const ratingCount = astro.ratingCount || 50;
      const ratingAvg = astro.ratingAvg ?? 4.9;
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`${astro.displayName} – Vedic Astrologer Profile | ${brandName}`),
        description: clampSeoDescription(astro.bio),
        canonicalUrl,
        ogImage: astroImg,
        ogType: 'profile',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Person',
              '@id': `${canonicalUrl}#person`,
              name: astro.displayName,
              description: astro.bio,
              image: astroImg,
              url: canonicalUrl,
              jobTitle: 'Vedic Astrologer & Jyotish Acharya',
              knowsAbout: astro.specializations,
              worksFor: {
                '@type': 'Organization',
                name: brandName,
                url: `${origin}/`,
              },
            },
            {
              '@type': 'Service',
              name: `Live Vedic Astrology Consultation with ${astro.displayName}`,
              provider: { '@id': `${canonicalUrl}#person` },
              serviceType: astro.specializations.join(', '),
              offers: {
                '@type': 'Offer',
                priceCurrency: 'INR',
                price: String(astro.chatPricePerMin),
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: String(ratingAvg),
                reviewCount: String(ratingCount),
                bestRating: '5',
                worstRating: '1',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologers', item: `${origin}/astrologers` },
                { '@type': 'ListItem', position: 3, name: astro.displayName, item: canonicalUrl },
              ],
            },
          ],
        },
      });
    }
  }

  // Product Detail Pages (supports both initial & CMS-added products)
  if (pathname.startsWith('/shop/')) {
    const slug = pathname.slice('/shop/'.length);
    const product = catalogProducts.find((p) => p.slug === slug && p.isActive);
    if (product) {
      const price = product.discountPriceInr ?? product.priceInr;
      const productImg = toAbsImage(product.imageUrl, origin);
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`${product.name} | ${brandName}`),
        description: clampSeoDescription(product.description),
        canonicalUrl,
        ogImage: productImg,
        ogType: 'product',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: product.name,
              sku: product.sku,
              category: product.category,
              material: product.material,
              description: product.description,
              image: productImg,
              brand: {
                '@type': 'Brand',
                name: brandName,
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.9',
                reviewCount: '38',
                bestRating: '5',
                worstRating: '1',
              },
              offers: {
                '@type': 'Offer',
                url: canonicalUrl,
                priceCurrency: 'INR',
                price: String(price),
                itemCondition: 'https://schema.org/NewCondition',
                availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                hasMerchantReturnPolicy: {
                  '@type': 'MerchantReturnPolicy',
                  applicableCountry: 'IN',
                  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                  merchantReturnDays: 7,
                },
                shippingDetails: {
                  '@type': 'OfferShippingDetails',
                  shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'IN',
                  },
                },
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Spiritual Store', item: `${origin}/shop` },
                { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
              ],
            },
          ],
        },
      });
    }
  }

  // Blog Post Pages (supports both initial & CMS-added blog posts, respects published & future-scheduled dates)
  if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length);
    const todayIso = new Date().toISOString().slice(0, 10);
    const post = catalogBlogs.find((b) => b.slug === slug && b.published && (!b.publishedAt || b.publishedAt <= todayIso));
    if (post) {
      const wordCount = post.content.trim().split(/\s+/).length;
      return localizeMeta({
        pathname,
        title: clampSeoTitle(post.seoTitle || `${post.title} | ${brandName}`),
        description: clampSeoDescription(post.metaDescription || post.excerpt),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'article',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.metaDescription || post.excerpt,
              articleSection: post.category,
              wordCount,
              datePublished: post.publishedAt,
              dateModified: post.publishedAt,
              author: resolveAuthorNode(post.authorName, origin, catalogAstrologers),
              publisher: {
                '@type': 'Organization',
                name: brandName,
                url: `${origin}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${origin}/assets/aistudio/dashamarg2_66bde574.png`,
                },
              },
              mainEntityOfPage: canonicalUrl,
              image: defaultOgImage,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
                { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
              ],
            },
          ],
        },
      });
    }
  }

  // Free Core Services & Specialized Reports
  const FREE_SERVICE_PATH_MAP: Record<
    string,
    'kundli' | 'kundli-matching' | 'panchang' | 'horoscope' | 'sade-sati' | 'varshaphal' | 'lal-kitab'
  > = {
    '/kundli': 'kundli',
    '/kundli-matching': 'kundli-matching',
    '/panchang': 'panchang',
    '/horoscope': 'horoscope',
    '/sade-sati-report': 'sade-sati',
    '/varshaphal': 'varshaphal',
    '/lal-kitab': 'lal-kitab',
  };
  if (FREE_SERVICE_PATH_MAP[pathname]) {
    const key = FREE_SERVICE_PATH_MAP[pathname];
    const def = FREE_SERVICES_SEO[key];
    return localizeMeta({
      pathname,
      title: clampSeoTitle(def.seoTitle),
      description: clampSeoDescription(def.seoDescription),
      canonicalUrl,
      ogImage:
        key === 'horoscope'
          ? `${origin}/api/og/horoscope.png?sign=all&period=${encodeURIComponent(safePeriod)}`
          : defaultOgImage,
      ogType: 'website',
      robots: 'index, follow',
      isNotFound: false,
      jsonLd: buildFreeServiceJsonLd(key, brandName, origin),
    });
  }

  // Static Indexable Routes
  switch (pathname) {
    case '/':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`${brandName} – Vedic Astrology, Kundli & Consultations`),
        description: clampSeoDescription(
          'Generate your Swiss Ephemeris Kundli, explore Panchang, Tarot & 25 Vedic calculators, and consult live with Ms. Bala and Mr. Rajesh Kaushik.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': `${origin}/#website`,
              name: brandName,
              url: `${origin}/`,
              potentialAction: {
                '@type': 'SearchAction',
                target: `${origin}/calculators?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'ProfessionalService',
              '@id': `${origin}/#organization`,
              name: brandName,
              url: `${origin}/`,
              logo: `${origin}/assets/aistudio/dashamarg2_66bde574.png`,
              image: defaultOgImage,
              telephone: contactPhone,
              priceRange: '₹₹',
              openingHoursSpecification: buildOpeningHoursSpec(),
              areaServed: ['Mohali', 'Chandigarh', 'Panchkula', 'Punjab', 'India', 'Worldwide'],
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: String(avgRatingValue),
                reviewCount: String(totalRatingCount),
                bestRating: '5',
                worstRating: '1',
              },
              description:
                'Vedic Astrology platform powered by Swiss Ephemeris offering Free Janam Kundli, 36-point Kundli Matching, Panchang, Horoscopes, 25 Calculators, and live astrologer consultations.',
            },
          ],
        },
      });
    case '/free-services':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Free Vedic Astrology Tools, Kundli & Panchang | ${brandName}`),
        description: clampSeoDescription(
          'Access free Swiss Ephemeris Janam Kundli, 36-point Kundli Matching, Today’s Panchang, Daily Horoscope, Sade Sati, Varshaphal, Lal Kitab & Tarot.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Free Vedic Astrology Tools & Guides | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Free Janam Kundli', url: `${origin}/kundli` },
                  { '@type': 'ListItem', position: 2, name: 'Kundli Matching (36 Gunas)', url: `${origin}/kundli-matching` },
                  { '@type': 'ListItem', position: 3, name: "Today's Panchang", url: `${origin}/panchang` },
                  { '@type': 'ListItem', position: 4, name: 'Daily & Weekly Horoscopes', url: `${origin}/horoscope` },
                  { '@type': 'ListItem', position: 5, name: '27 Nakshatras Encyclopedia', url: `${origin}/nakshatras` },
                  { '@type': 'ListItem', position: 6, name: '25 Free Astrology Calculators', url: `${origin}/calculators` },
                ],
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Free Services', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/calculators':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`25 Free Vedic & Numerology Calculators | ${brandName}`),
        description: clampSeoDescription(
          'Explore 25 free Swiss Ephemeris and Chaldean calculators including Birth Chart, Nakshatra, Dasha, Mangal Dosha, Sade Sati, Lo Shu Grid & Love.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `25 Free Vedic Astrology & Numerology Calculators | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: CALCULATOR_CATALOG.map((c, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: c.title,
                  url: `${origin}${c.path}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Free Calculators', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/hawan':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Vedic Hawan & Navagraha Yagya Online/Offline | ${brandName}`),
        description: clampSeoDescription(
          'Book authentic Navagraha Shanti, Griha Pravesh, Vastu & Maha Mrityunjaya Hawan live online via video Sankalpa or with Pandits in Mohali & Chandigarh.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/hawan_sacred_fire_1797386978942.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: buildHawanJsonLd('vedic', brandName, origin),
      });
    case '/baglamukhi-hawan':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Maa Baglamukhi Hawan & Pitambara Puja | ${brandName}`),
        description: clampSeoDescription(
          'Book Maa Baglamukhi Pitambara Hawan rooted in Bankhandi Kangra Vidhi with Haridra & Peela Sarso—live online Sankalpa or in Mohali & Chandigarh.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/baglamukhi_temple_bankhandi_havan.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: buildHawanJsonLd('baglamukhi', brandName, origin),
      });
    case '/astrologers':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Verified Vedic Astrologers Online – Chat & Call | ${brandName}`),
        description: clampSeoDescription(
          'Consult live by chat, voice, or video with verified Jyotish practitioners Ms. Bala and Mr. Rajesh Kaushik for Kundli, marriage, career & Vastu.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/astrologer_ms_bala_1797346457086.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Verified Vedic Astrologers | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalogAstrologers.map((a, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: a.displayName,
                  url: `${origin}/astrologers/${a.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologers', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/astrologer-in-mohali':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Best Astrologer in Mohali – Ms. Bala & Rajesh Kaushik`),
        description: clampSeoDescription(
          'Consult Ms. Bala & Mr. Rajesh Kaushik in Mohali (SAS Nagar) for authentic Vedic Kundli, marriage matching, Griha Pravesh Vastu & Hawan Muhurta.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ProfessionalService',
              name: `${brandName} — Vedic Astrologer in Mohali`,
              url: canonicalUrl,
              image: defaultOgImage,
              telephone: contactPhone,
              priceRange: '₹₹',
              openingHoursSpecification: buildOpeningHoursSpec(),
              geo: {
                '@type': 'GeoCoordinates',
                latitude: 30.7046,
                longitude: 76.7179,
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: String(avgRatingValue),
                reviewCount: String(totalRatingCount),
                bestRating: '5',
                worstRating: '1',
              },
              areaServed: ['Mohali', 'SAS Nagar', 'Kharar', 'Zirakpur', 'Punjab'],
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Mohali (SAS Nagar)',
                addressRegion: 'Punjab',
                addressCountry: 'IN',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologer in Mohali', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/astrologer-in-chandigarh':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Best Astrologer in Chandigarh – Kundli & Vastu Desk`),
        description: clampSeoDescription(
          'Authentic Vedic astrology, Navamsa marriage matching, Dasha career timing & Vastu consultations across Chandigarh Tricity, Panchkula & online.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ProfessionalService',
              name: `${brandName} — Vedic Astrologer in Chandigarh`,
              url: canonicalUrl,
              image: defaultOgImage,
              telephone: contactPhone,
              priceRange: '₹₹',
              openingHoursSpecification: buildOpeningHoursSpec(),
              geo: {
                '@type': 'GeoCoordinates',
                latitude: 30.7333,
                longitude: 76.7794,
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: String(avgRatingValue),
                reviewCount: String(totalRatingCount),
                bestRating: '5',
                worstRating: '1',
              },
              areaServed: ['Chandigarh', 'Panchkula', 'Mohali', 'Tricity'],
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Chandigarh',
                addressRegion: 'Chandigarh',
                addressCountry: 'IN',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Astrologer in Chandigarh', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/shop':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Vedic Spiritual Store – Rudraksha & Yantras | ${brandName}`),
        description: clampSeoDescription(
          'Shop lab-verified Nepal Rudraksha malas, Ashtadhatu Sri Yantras & certified gemstones dispatched across India and worldwide.',
        ),
        canonicalUrl,
        ogImage: toAbsImage('/src/assets/images/product_rudraksha_mala_1797346460799.jpg', origin),
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Vedic Spiritual Store | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalogProducts.map((p, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: p.name,
                  url: `${origin}/shop/${p.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Spiritual Store', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/blog':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Vedic Astrology Blog & Jyotish Guides | ${brandName}`),
        description: clampSeoDescription(
          'Read expert articles on Swiss Ephemeris Kundli precision, 36 Gun Milan, Navamsa compatibility, Panchang Muhurta & Maa Baglamukhi Hawan.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `Vedic Astrology Blog & Jyotish Guides | ${brandName}`,
              url: canonicalUrl,
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalogBlogs.map((b, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: b.title,
                  url: `${origin}/blog/${b.slug}`,
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl },
              ],
            },
          ],
        },
      });
    case '/ask-question':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Ask an Astrologer – Written Kundli Question | ${brandName}`),
        description: clampSeoDescription(
          'Submit your birth details and career, marriage, or business question for a detailed written Vedic analysis by Ms. Bala or Mr. Rajesh Kaushik.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/appointments':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Book Astrology Appointment – Video & In-Person | ${brandName}`),
        description: clampSeoDescription(
          'Reserve a fixed 15, 30, or 60-minute Vedic astrology or Vastu appointment with Ms. Bala & Mr. Rajesh Kaushik online worldwide or in person.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/spiritual-services':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Spiritual, Vastu & Muhurta Services | ${brandName}`),
        description: clampSeoDescription(
          'Explore residential Vastu consultations, Griha Pravesh Muhurta selection, Vedic baby naming Nakshatras, and gemstone audits across India & worldwide.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/contact':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Contact ${brandName} – Vedic Consultation Desk`),
        description: clampSeoDescription(
          'Reach Dasha Marg consultation desk on +91-73801-23661 for global online and in-person Vedic astrology, Kundli, Vastu & Hawan inquiries.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/privacy-policy':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Privacy Policy & Birth Data Security | ${brandName}`),
        description: clampSeoDescription(
          'Learn how Dasha Marg protects your birth date, birth time, birthplace coordinates, Kundli charts, and consultation history.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/terms':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Terms of Service & Astrology Disclaimer | ${brandName}`),
        description: clampSeoDescription(
          'Review Dasha Marg terms of service, Swiss Ephemeris calculation standards, consultation policies, and traditional advisory guidelines.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    case '/refund-policy':
      return localizeMeta({
        pathname,
        title: clampSeoTitle(`Refund, Cancellation & Shipping Policy | ${brandName}`),
        description: clampSeoDescription(
          'Read Dasha Marg policies for consultation rescheduling, wallet refunds, Hawan cancellations, and 7-day Spiritual Store product returns.',
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'index, follow',
        isNotFound: false,
      });
    default:
      return {
        pathname: fullPathname,
        basePathname: pathname,
        language: isHindi ? 'hi' : 'en',
        title: clampSeoTitle(`Page Not Found | ${brandName}`),
        description: clampSeoDescription(
          `The requested page could not be found on ${brandName}. Explore Free Janam Kundli, Panchang, Tarot, and Vedic astrology consultations.`,
        ),
        canonicalUrl,
        ogImage: defaultOgImage,
        ogType: 'website',
        robots: 'noindex, nofollow',
        isNotFound: true,
      };
  }
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectSeoIntoHtml(html: string, seo: ResolvedSeoMeta, ssrBodyHtml?: string): string {
  let out = html;
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeUrl = escapeHtmlAttr(seo.canonicalUrl);
  const safeImg = escapeHtmlAttr(seo.ogImage);
  const safeRobots = escapeHtmlAttr(seo.robots);
  const safeType = escapeHtmlAttr(seo.ogType);

  // Sync <html lang="..."> for English vs Hindi routes
  const htmlLang = seo.language === 'hi' ? 'hi-IN' : 'en-IN';
  out = out.replace(/<html([^>]*)lang=["'][^"']*["']/i, `<html$1lang="${htmlLang}"`);

  // Remove any deprecated meta keywords
  out = out.replace(/<meta[^>]*name=["']keywords["'][^>]*>\s*/gi, '');

  // Replace <title>
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
    const regex = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, 'i');
    const tag = `<meta ${attr}="${key}" content="${content}" />`;
    if (regex.test(out)) {
      out = out.replace(regex, tag);
    } else {
      out = out.replace('</head>', `  ${tag}\n  </head>`);
    }
  };

  upsertMeta('name', 'description', safeDesc);
  upsertMeta('name', 'robots', safeRobots);
  upsertMeta('property', 'og:type', safeType);
  upsertMeta('property', 'og:title', safeTitle);
  upsertMeta('property', 'og:description', safeDesc);
  upsertMeta('property', 'og:url', safeUrl);
  upsertMeta('property', 'og:image', safeImg);
  upsertMeta('name', 'twitter:title', safeTitle);
  upsertMeta('name', 'twitter:description', safeDesc);
  upsertMeta('name', 'twitter:image', safeImg);

  // Upsert canonical
  const canonicalTag = `<link rel="canonical" href="${safeUrl}" />`;
  if (/<link[^>]*rel=["']canonical["'][^>]*>/i.test(out)) {
    out = out.replace(/<link[^>]*rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    out = out.replace('</head>', `  ${canonicalTag}\n  </head>`);
  }

  // Optional Google Search Console verification tag from GOOGLE_SITE_VERIFICATION
  const gsv = typeof process !== 'undefined' ? (process.env?.GOOGLE_SITE_VERIFICATION || '').trim() : '';
  if (gsv) {
    upsertMeta('name', 'google-site-verification', escapeHtmlAttr(gsv));
  }

  // Upsert bidirectional hreflang tags pointing to distinct English and Hindi /hi/... URLs
  out = out.replace(/<link[^>]*rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>\s*/gi, '');
  if (!seo.isNotFound && seo.robots === 'index, follow') {
    const canonicalOrigin = (() => {
      try {
        return new URL(seo.canonicalUrl).origin;
      } catch {
        return CANONICAL_SITE_URL;
      }
    })();
    const enHref = escapeHtmlAttr(`${canonicalOrigin}${seo.enPath || seo.basePathname || '/'}`);
    const hiTag = seo.hiPath
      ? `  <link rel="alternate" hreflang="hi-IN" href="${escapeHtmlAttr(`${canonicalOrigin}${seo.hiPath}`)}" />\n`
      : '';
    out = out.replace(
      '</head>',
      `  <link rel="alternate" hreflang="en-IN" href="${enHref}" />\n${hiTag}  <link rel="alternate" hreflang="x-default" href="${enHref}" />\n  </head>`,
    );
  }

  // Replace base static JSON-LD cleanly when a route provides its own structured @graph
  out = out.replace(/<script[^>]*id=["']route-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  if (seo.jsonLd) {
    out = out.replace(/<script[^>]*id=["']base-org-jsonld["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
    const jsonString = JSON.stringify(seo.jsonLd).replace(/<\/script/gi, '<\\/script');
    out = out.replace(
      '</head>',
      `  <script id="route-jsonld" type="application/ld+json">${jsonString}</script>\n  </head>`,
    );
  }

  // Inject pre-rendered semantic HTML body inside #root for crawler visibility
  if (ssrBodyHtml) {
    out = out.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, `<div id="root">${ssrBodyHtml}</div>`);
  }

  return out;
}
