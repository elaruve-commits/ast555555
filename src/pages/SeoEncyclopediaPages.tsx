import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  FileText,
  MessageSquare,
  Phone,
  Search,
  Sparkles,
  Star,
  Video,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { AnnualCalendarData, CalendarEventCategory } from '../astrology/annualCalendar';
import { CALCULATOR_CATALOG } from '../data/calculatorCatalog';
import { CITY_PANCHANG_LIST } from '../data/cityPanchangCatalog';
import { ENCYCLOPEDIA_GUIDES, type EncyclopediaGuide } from '../data/encyclopediaCatalog';
import { RASHI_SEO_LIST } from '../data/horoscopeSeo';
import {
  ALL_JYOTISH_REF_GUIDES,
  type JyotishHubMeta,
  type JyotishRefGuide,
} from '../data/jyotishReferenceCatalog';
import { NAKSHATRA_SEO_LIST, type NakshatraSeoDefinition } from '../data/nakshatraCatalog';
import { TAROT_SPREADS } from '../data/tarotCatalog';

interface NavProps {
  navigate: (path: string) => void;
}

export const FreeServicesHubPage: React.FC<NavProps> = ({ navigate }) => {
  const { language } = useApp();
  const isHi = language === 'hi';

  const coreTools = [
    {
      title: isHi ? 'फ्री जन्म कुंडली (D1–D60)' : 'Free Janam Kundli (D1–D60)',
      desc: isHi
        ? 'स्विस एफेमेरिस से लग्न, नवमांश, विंशोत्तरी दशा, केपी और अष्टकवर्ग।'
        : 'Swiss Ephemeris Lagna, Navamsa D9, 120-year Vimshottari Dasha, KP & Ashtakvarga.',
      path: '/kundli',
    },
    {
      title: isHi ? 'फ्री कुंडली मिलान (36 गुण)' : 'Kundli Matching (36 Gunas)',
      desc: isHi
        ? 'अष्टकूट गुण मिलान, नाड़ी दोष और मांगलिक दोष परिहार सहित।'
        : 'Ashtakoota score with Nadi Dosha exceptions and Mangal Dosha check.',
      path: '/kundli-matching',
    },
    {
      title: isHi ? 'आज का पंचांग व मुहूर्त' : "Today's Panchang & Muhurta",
      desc: isHi
        ? 'सूर्योदय, तिथि, नक्षत्र, योग, करण, राहु काल और चौघड़िया।'
        : 'Live city Sunrise, Tithi, Nakshatra, Rahu Kalam, Choghadiya & 24 Horas.',
      path: '/panchang',
    },
    {
      title: isHi ? 'दैनिक, साप्ताहिक व वार्षिक राशिफल' : 'Daily, Weekly & Yearly Horoscopes',
      desc: isHi
        ? 'मेष से मीन तक सभी 12 राशियों का लाइव गोचर राशिफल।'
        : 'Sidereal Lahiri Gochara forecasts for all 12 Rashis.',
      path: '/horoscope',
    },
    {
      title: isHi ? 'शनि साढ़े साती व ढैय्या रिपोर्ट' : 'Shani Sade Sati & Dhaiya Report',
      desc: isHi
        ? 'भूत, वर्तमान और भविष्य के तीनों चरण व अष्टकवर्ग विश्लेषण।'
        : 'Past, present & future Saturn phases with Ashtakvarga strength.',
      path: '/sade-sati-report',
    },
    {
      title: isHi ? 'ताजिक वर्षफल (वार्षिक कुंडली)' : 'Varshaphal (Tajika Annual Chart)',
      desc: isHi
        ? 'मुंथा, वर्षेश और मुड्डा दशा आधारित वार्षिक भविष्यफल।'
        : 'Solar return chart with Muntha, Varsheshwara & Mudda Dasha.',
      path: '/varshaphal',
    },
    {
      title: isHi ? 'लाल किताब कुंडली व उपाय' : 'Lal Kitab Kundli & Remedies',
      desc: isHi
        ? 'पक्का घर, ऋण (कर्म) विश्लेषण और सरल सात्विक उपाय।'
        : 'Pakka Ghar positions, Karmic Rins & practical Vedic Upaya.',
      path: '/lal-kitab',
    },
    {
      title: isHi ? '27 नक्षत्र ज्ञानकोश' : '27 Nakshatra Encyclopedia',
      desc: isHi
        ? 'अश्विनी से रेवती तक सभी 27 नक्षत्रों के चरण अक्षर, मंत्र और करियर।'
        : 'Ashwini to Revati Pada syllables, mantras, deities, love & career.',
      path: '/nakshatras',
    },
    {
      title: isHi ? '25 ज्योतिष व अंकशास्त्र कैलकुलेटर' : '25 Astrology & Numerology Tools',
      desc: isHi
        ? 'मांगलिक, काल सर्प, लो शू ग्रिड, नाम, मोबाइल व वाहन अंक कैलकुलेटर।'
        : 'Dosha, Dasha, Lo Shu Grid, Chaldean Name & Love compatibility tools.',
      path: '/calculators',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">
            {isHi ? 'फ्री वैदिक सेवाएं' : 'Free Astrology Services'}
          </span>
        </nav>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Swiss Ephemeris Powered · 100% Free Interactive Tools
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16]">
          {isHi
            ? 'निःशुल्क वैदिक ज्योतिष, कुंडली, पंचांग एवं टैरो सेवाएं'
            : 'Free Vedic Astrology Tools, Nakshatras & Calculators'}
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] max-w-3xl leading-relaxed">
          Every calculator, birth chart, compatibility report, Panchang lookup, and encyclopedia guide on Dasha Marg runs on high-precision Swiss Ephemeris astronomical equations with Chitrapaksha (Lahiri) Ayanamsa.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {coreTools.map((tool) => (
          <a
            key={tool.path}
            href={tool.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(tool.path);
            }}
            className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors group"
          >
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                {tool.title}
              </h2>
              <p className="text-sm text-[#4B3F36] leading-relaxed">{tool.desc}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400]">
              <span>{isHi ? 'खोलें' : 'Open Tool'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>
        ))}
      </section>

      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
              Hindu Calendar 2026 &amp; 2027, Muhurat, Dosha &amp; Gochar Guides
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5E54] mt-1">
              Authoritative Jyotish reference pages covering 2026–2027 Vrat dates, eclipses, yogas, and dosha exceptions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ['9 Grahas', '/grahas'],
              ['12 Houses', '/houses'],
              ['Vedic Gemstones', '/gemstones'],
              ['Rudraksha Guide', '/rudraksha'],
            ].map(([lbl, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(p);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FFF4E5] border border-[#E5D5B8] hover:border-[#D35400] text-xs font-semibold text-[#641E16] transition-colors"
              >
                {lbl}
              </a>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ENCYCLOPEDIA_GUIDES.map((g) => (
            <a
              key={g.slug}
              href={g.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(g.path);
              }}
              className="p-4 rounded-xl border border-[#F0E3CC] hover:border-[#D35400] bg-[#FFFDF9] space-y-1 transition-colors"
            >
              <div className="text-[11px] font-semibold uppercase text-[#D35400]">{g.category}</div>
              <div className="font-display text-lg font-bold text-[#641E16]">{g.h1.split('—')[0].trim()}</div>
            </a>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">78-Card Tarot &amp; Spreads</h2>
            <a
              href="/tarot"
              onClick={(e) => {
                e.preventDefault();
                navigate('/tarot');
              }}
              className="text-xs font-semibold text-[#D35400] hover:underline"
            >
              Open Tarot →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TAROT_SPREADS.map((s) => (
              <a
                key={s.id}
                href={s.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(s.path);
                }}
                className="px-3 py-2.5 rounded-lg border border-[#F0E3CC] hover:border-[#D35400] text-xs font-semibold text-[#641E16]"
              >
                {s.shortTitle}
              </a>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">City Panchang Highlights</h2>
            <a
              href="/panchang"
              onClick={(e) => {
                e.preventDefault();
                navigate('/panchang');
              }}
              className="text-xs font-semibold text-[#D35400] hover:underline"
            >
              Custom City →
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {CITY_PANCHANG_LIST.slice(0, 18).map((c) => (
              <a
                key={c.slug}
                href={c.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(c.path);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#E5D5B8] hover:border-[#D35400] text-xs font-medium text-[#4B3F36] hover:text-[#641E16]"
              >
                {c.city}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">12 Rashi Horoscopes &amp; Calculators</h2>
          <a
            href="/calculators"
            onClick={(e) => {
              e.preventDefault();
              navigate('/calculators');
            }}
            className="text-xs font-semibold text-[#D35400] hover:underline"
          >
            All {CALCULATOR_CATALOG.length} Calculators →
          </a>
        </div>
        <div className="flex flex-wrap gap-2">
          {RASHI_SEO_LIST.map((r) => (
            <a
              key={r.key}
              href={r.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(r.path);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E5D5B8] hover:border-[#D35400] text-xs font-semibold text-[#641E16]"
            >
              {r.sanskritName} ({r.englishName})
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};

export const NakshatrasHubPage: React.FC<NavProps> = ({ navigate }) => {
  const { language } = useApp();
  const isHi = language === 'hi';
  const [query, setQuery] = useState('');
  const [rulerFilter, setRulerFilter] = useState('All');

  const rulers = ['All', 'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NAKSHATRA_SEO_LIST.filter((n) => {
      if (rulerFilter !== 'All' && n.ruler !== rulerFilter) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.hindiName.includes(q) ||
        n.rashiSpan.toLowerCase().includes(q) ||
        n.deity.toLowerCase().includes(q) ||
        n.padaSyllables.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, rulerFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">
            {isHi ? '27 नक्षत्र ज्ञानकोश' : '27 Nakshatras'}
          </span>
        </nav>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Sidereal 360° Zodiac · 13°20′ Per Lunar Mansion
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16]">
          {isHi
            ? '27 वैदिक नक्षत्र — स्वामी ग्रह, देवता, चरण अक्षर व फल'
            : '27 Vedic Nakshatras —Pada Syllables, Rulers, Mantras & Meanings'}
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] max-w-3xl leading-relaxed">
          Explore all 27 lunar mansions from Ashwini to Revati. Look up Janma Nakshatra baby naming Akshara syllables, Vimshottari Mahadasha rulers, Gana, Nadi compatibility, and sacred Upaya.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Nakshatra, Rashi, or Pada syllable (e.g. Chu, Rohini)..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {rulers.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRulerFilter(r)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                rulerFilter === r
                  ? 'bg-[#641E16] text-white border-[#641E16]'
                  : 'bg-[#FFFDF9] text-[#4B3F36] border-[#E5D5B8] hover:border-[#D35400]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((n) => (
          <a
            key={n.slug}
            href={n.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(n.path);
            }}
            className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl p-5 space-y-3 transition-colors group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono uppercase text-[#D35400]">
                  #{n.index} · {n.degreeRange}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                  {n.name} <span className="text-base font-normal text-[#6B5E54]">({n.hindiName})</span>
                </h2>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#FFF4E5] text-[#641E16]">
                {n.ruler}
              </span>
            </div>
            <div className="text-xs text-[#4B3F36] space-y-1">
              <div>
                <strong>Rashi:</strong> {n.rashiSpan}
              </div>
              <div>
                <strong>Deity:</strong> {n.deity}
              </div>
              <div>
                <strong>Pada Aksharas:</strong>{' '}
                <span className="font-mono font-semibold text-[#641E16]">{n.padaSyllables.join(', ')}</span>
              </div>
              <div>
                <strong>Gana / Nadi:</strong> {n.gana} · {n.nadi}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export const NakshatraDetailPage: React.FC<{ nakshatra: NakshatraSeoDefinition; navigate: (path: string) => void }> = ({
  nakshatra,
  navigate,
}) => {
  const { language } = useApp();
  const isHi = language === 'hi';
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const prev = NAKSHATRA_SEO_LIST[(nakshatra.index - 2 + 27) % 27];
  const next = NAKSHATRA_SEO_LIST[nakshatra.index % 27];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/nakshatras"
            onClick={(e) => {
              e.preventDefault();
              navigate('/nakshatras');
            }}
            className="hover:text-[#641E16]"
          >
            27 Nakshatras
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{nakshatra.name}</span>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Nakshatra #{nakshatra.index} of 27 · {nakshatra.degreeRange} · {nakshatra.rashiSpan}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16] text-balance">
          {nakshatra.h1} ({nakshatra.hindiName})
        </h1>
        <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed">{nakshatra.overview}</p>
      </div>

      {/* Attribute Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          ['Ruling Graha', nakshatra.ruler],
          ['Presiding Deity', nakshatra.deity],
          ['Sacred Symbol', nakshatra.symbol],
          ['Gana & Nadi', `${nakshatra.gana} · ${nakshatra.nadi}`],
        ].map(([label, value]) => (
          <div key={label} className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#6B5E54]">{label}</div>
            <div className="font-semibold text-sm text-[#641E16]">{value}</div>
          </div>
        ))}
      </div>

      {/* 4 Padas Table */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">
          {nakshatra.name} Nakshatra 4 Padas &amp; Baby Naming Syllables (Akshara)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {nakshatra.padaSyllables.map((syl, idx) => (
            <div key={syl} className="p-4 rounded-xl bg-[#FFFDF9] border border-[#F0E3CC] text-center space-y-1">
              <div className="text-xs font-semibold text-[#D35400]">Pada {idx + 1} (3°20′)</div>
              <div className="font-display text-3xl font-bold text-[#641E16]">{syl}</div>
              <div className="text-[11px] text-[#6B5E54]">Traditional Starting Sound</div>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-[#FAF4E8] border border-[#E5D5B8] text-xs sm:text-sm text-[#29231F]">
          <strong>Vedic Mantra:</strong> <span className="font-mono text-[#641E16]">{nakshatra.mantra}</span>
        </div>
      </section>

      {/* Deep Guidance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-2">
          <h2 className="font-display text-xl font-bold text-[#641E16]">Career &amp; Talents</h2>
          <p className="text-sm text-[#4B3F36] leading-relaxed">{nakshatra.careerGuidance}</p>
        </div>
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-2">
          <h2 className="font-display text-xl font-bold text-[#641E16]">Love &amp; Marriage Compatibility</h2>
          <p className="text-sm text-[#4B3F36] leading-relaxed">{nakshatra.loveGuidance}</p>
        </div>
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-2">
          <h2 className="font-display text-xl font-bold text-[#641E16]">Traditional Jyotish Remedies</h2>
          <p className="text-sm text-[#4B3F36] leading-relaxed">{nakshatra.remedyNote}</p>
        </div>
      </div>

      {/* Tools CTA */}
      <div className="bg-[#641E16] text-[#FFF9EF] rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold">Check Your Exact Janma Nakshatra &amp; Pada</h2>
          <p className="text-xs sm:text-sm text-[#E8DAC3]">
            Compute arcsecond Moon longitude via Swiss Ephemeris or match partners with 36-point Ashtakoota Milan.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/calculators/nakshatra-calculator"
            onClick={(e) => {
              e.preventDefault();
              navigate('/calculators/nakshatra-calculator');
            }}
            className="px-4 py-2.5 bg-[#D35400] hover:bg-[#FF9933] hover:text-[#29231F] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Nakshatra Calculator
          </a>
          <a
            href="/kundli"
            onClick={(e) => {
              e.preventDefault();
              navigate('/kundli');
            }}
            className="px-4 py-2.5 bg-white text-[#641E16] text-xs font-semibold rounded-lg"
          >
            Free Janam Kundli
          </a>
        </div>
      </div>

      {/* FAQs */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">
          Frequently Asked Questions — {nakshatra.name} Nakshatra
        </h2>
        <div className="divide-y divide-[#F0E3CC]">
          {nakshatra.faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.question} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                >
                  <span className="font-semibold text-sm text-[#29231F]">{f.question}</span>
                  <ChevronDown className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div hidden={!isOpen} className="pt-1.5 text-xs sm:text-sm text-[#4B3F36] leading-relaxed">
                  <p>{f.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <a
          href={prev.path}
          onClick={(e) => {
            e.preventDefault();
            navigate(prev.path);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl text-xs font-semibold text-[#641E16]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Prev: #{prev.index} {prev.name}</span>
        </a>
        <a
          href="/nakshatras"
          onClick={(e) => {
            e.preventDefault();
            navigate('/nakshatras');
          }}
          className="text-xs font-semibold text-[#D35400] hover:underline"
        >
          View All 27 Nakshatras
        </a>
        <a
          href={next.path}
          onClick={(e) => {
            e.preventDefault();
            navigate(next.path);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl text-xs font-semibold text-[#641E16]"
        >
          <span>Next: #{next.index} {next.name}</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

const CALENDAR_CATEGORY_TABS: Array<{ id: CalendarEventCategory | 'all'; label: string }> = [
  { id: 'ekadashi', label: 'Ekadashi (24+)' },
  { id: 'purnima', label: 'Purnima' },
  { id: 'amavasya', label: 'Amavasya' },
  { id: 'pradosh', label: 'Pradosh Vrat' },
  { id: 'sankranti', label: 'Sankranti' },
  { id: 'vivah', label: 'Vivah Muhurat' },
  { id: 'griha_pravesh', label: 'Griha Pravesh' },
  { id: 'eclipse', label: 'Eclipses (Grahan)' },
];

const AnnualCalendarExplorer: React.FC<{
  defaultYear: 2026 | 2027;
  defaultCategory: CalendarEventCategory;
  navigate: (path: string) => void;
}> = ({ defaultYear, defaultCategory, navigate }) => {
  const [year, setYear] = useState<2026 | 2027>(defaultYear);
  const [category, setCategory] = useState<CalendarEventCategory>(defaultCategory);
  const [monthFilter, setMonthFilter] = useState<number>(0);
  const [data, setData] = useState<AnnualCalendarData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setYear(defaultYear);
    setCategory(defaultCategory);
    setMonthFilter(0);
  }, [defaultYear, defaultCategory]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/astrology/annual-calendar?year=${year}`)
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load Swiss Ephemeris calendar.');
        return res.json();
      })
      .then((json: AnnualCalendarData) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load calendar');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [year]);

  const activeRows = useMemo(() => {
    if (!data) return [];
    const list =
      category === 'ekadashi'
        ? data.ekadashis
        : category === 'purnima'
        ? data.purnimas
        : category === 'amavasya'
        ? data.amavasyas
        : category === 'pradosh'
        ? data.pradosh
        : category === 'sankranti'
        ? data.sankrantis
        : category === 'vivah'
        ? data.vivahMuhurats
        : data.grihaPraveshMuhurats;
    return monthFilter === 0 ? list : list.filter((e) => e.month === monthFilter);
  }, [data, category, monthFilter]);

  const filteredEclipses = useMemo(() => {
    if (!data) return [];
    return monthFilter === 0 ? data.eclipses : data.eclipses.filter((e) => e.month === monthFilter);
  }, [data, monthFilter]);

  return (
    <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE3CE] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            Swiss Ephemeris · Lahiri Ayanamsa · IST Sunrise Panchang
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
            Interactive {year} Hindu Calendar, Vrat &amp; Muhurat Table
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {([2026, 2027] as const).map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                year === y
                  ? 'bg-[#641E16] text-white border-[#641E16]'
                  : 'bg-[#FFFDF9] text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
              }`}
            >
              {y} Calendar
            </button>
          ))}
        </div>
      </div>

      {/* Category & Month Controls */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CALENDAR_CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id as CalendarEventCategory)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                category === tab.id
                  ? 'bg-[#D35400] text-white border-[#D35400]'
                  : 'bg-[#FFFDF9] text-[#4B3F36] border-[#E5D5B8] hover:border-[#D35400]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#641E16] shrink-0">
          <span>Month:</span>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-[#D4C3A8] bg-white text-xs text-[#29231F]"
          >
            <option value={0}>All 12 Months ({year})</option>
            {[
              'January',
              'February',
              'March',
              'April',
              'May',
              'June',
              'July',
              'August',
              'September',
              'October',
              'November',
              'December',
            ].map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m} {year}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[#6B5E54]">
          Computing live {year} Panchang dates via Swiss Ephemeris...
        </div>
      ) : error ? (
        <div className="py-6 text-center text-sm text-[#991B1B]">{error}</div>
      ) : category === 'eclipse' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5D5B8] text-left text-[11px] uppercase tracking-wider text-[#6B5E54]">
                <th className="py-2.5 pr-4">Date (IST)</th>
                <th className="py-2.5 pr-4">Eclipse Type</th>
                <th className="py-2.5 pr-4">Rashi &amp; Nakshatra</th>
                <th className="py-2.5">India Visibility &amp; Sutak</th>
              </tr>
            </thead>
            <tbody>
              {filteredEclipses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#6B5E54]">
                    No solar or lunar eclipses occur in this month filter.
                  </td>
                </tr>
              ) : (
                filteredEclipses.map((ec) => (
                  <tr key={`${ec.date}-${ec.kind}`} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-3 pr-4 font-mono font-semibold text-[#641E16] whitespace-nowrap">
                      {ec.date} ({ec.peakIst})
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#29231F]">
                      {ec.kind} · {ec.subType}
                    </td>
                    <td className="py-3 pr-4 text-[#4B3F36]">
                      {ec.rashi} · {ec.nakshatra}
                    </td>
                    <td className="py-3 text-[#4B3F36]">
                      <div>{ec.indiaVisibility}</div>
                      <div className="text-[11px] text-[#6B5E54] mt-0.5">{ec.sutakNote}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E5D5B8] text-left text-[11px] uppercase tracking-wider text-[#6B5E54]">
                <th className="py-2.5 pr-4">Date &amp; Day</th>
                <th className="py-2.5 pr-4">Vrat / Muhurat</th>
                <th className="py-2.5 pr-4">Tithi &amp; Nakshatra</th>
                <th className="py-2.5">Panchang Note</th>
              </tr>
            </thead>
            <tbody>
              {activeRows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#6B5E54]">
                    No dates match this month filter (e.g., Chaturmasya months exclude Vivah Muhurats).
                  </td>
                </tr>
              ) : (
                activeRows.map((row) => (
                  <tr key={`${row.date}-${row.title}`} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-3 pr-4 font-mono font-semibold text-[#641E16] whitespace-nowrap">
                      {row.date} ({row.weekday.slice(0, 3)})
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#29231F]">{row.title}</td>
                    <td className="py-3 pr-4 text-[#4B3F36]">
                      {row.tithi} · {row.nakshatra}
                    </td>
                    <td className="py-3 text-[#4B3F36]">{row.timingNote}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0E3CC] text-xs text-[#6B5E54]">
        <span>
          Need city-exact sunrise for your birthplace? Check local timings across 245+ cities.
        </span>
        <a
          href="/panchang"
          onClick={(e) => {
            e.preventDefault();
            navigate('/panchang');
          }}
          className="font-semibold text-[#D35400] hover:underline"
        >
          Open Live City Panchang →
        </a>
      </div>
    </section>
  );
};

export const EncyclopediaGuidePage: React.FC<{ guide: EncyclopediaGuide; navigate: (path: string) => void }> = ({
  guide,
  navigate,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const otherGuides = ENCYCLOPEDIA_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 6);
  const calendarMeta: { year: 2026 | 2027; cat: CalendarEventCategory } | null =
    guide.slug === 'hindu-calendar-2026'
      ? { year: 2026, cat: 'ekadashi' }
      : guide.slug === 'hindu-calendar-2027'
      ? { year: 2027, cat: 'ekadashi' }
      : guide.slug === 'vivah-muhurat-2026'
      ? { year: 2026, cat: 'vivah' }
      : guide.slug === 'vivah-muhurat-2027'
      ? { year: 2027, cat: 'vivah' }
      : guide.slug === 'griha-pravesh-muhurat-2026'
      ? { year: 2026, cat: 'griha_pravesh' }
      : guide.slug === 'griha-pravesh-muhurat-2027'
      ? { year: 2027, cat: 'griha_pravesh' }
      : null;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/free-services"
            onClick={(e) => {
              e.preventDefault();
              navigate('/free-services');
            }}
            className="hover:text-[#641E16]"
          >
            Vedic Knowledge
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{guide.category}</span>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">{guide.eyebrow}</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16] text-balance">{guide.h1}</h1>
        <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed max-w-3xl">{guide.subtitle}</p>
        <div className="pt-2 flex flex-wrap gap-3">
          <a
            href={guide.ctaPath}
            onClick={(e) => {
              e.preventDefault();
              navigate(guide.ctaPath);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>{guide.ctaLabel}</span>
          </a>
          <a
            href="/astrologers"
            onClick={(e) => {
              e.preventDefault();
              navigate('/astrologers');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] text-xs font-semibold rounded-lg transition-colors"
          >
            <span>Consult Verified Astrologers</span>
          </a>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {guide.sections.map((sec) => (
          <section key={sec.heading} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm text-[#4B3F36] leading-relaxed">
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#29231F] pt-1">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Reference Table */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4 overflow-x-auto">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">{guide.tableTitle}</h2>
        <table className="w-full min-w-[540px] text-sm">
          <thead>
            <tr className="border-b border-[#E5D5B8] text-left text-xs uppercase tracking-wider text-[#6B5E54]">
              {guide.tableColumns.map((col) => (
                <th key={col} className="py-2.5 pr-4">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guide.tableRows.map((row) => (
              <tr key={row.col1} className="border-b border-[#F5EBDC] last:border-none">
                <td className="py-3 pr-4 font-semibold text-[#641E16]">{row.col1}</td>
                <td className="py-3 pr-4 text-[#29231F]">{row.col2}</td>
                <td className="py-3 text-[#4B3F36]">{row.col3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {calendarMeta && (
        <AnnualCalendarExplorer
          defaultYear={calendarMeta.year}
          defaultCategory={calendarMeta.cat}
          navigate={navigate}
        />
      )}

      {/* FAQs */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#F0E3CC]">
          {guide.faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.question} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                >
                  <span className="font-semibold text-sm text-[#29231F]">{f.question}</span>
                  <ChevronDown className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div hidden={!isOpen} className="pt-1.5 text-xs sm:text-sm text-[#4B3F36] leading-relaxed">
                  <p>{f.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Encyclopedia */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">Explore More Vedic Jyotish Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {otherGuides.map((rel) => (
            <a
              key={rel.slug}
              href={rel.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(rel.path);
              }}
              className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 space-y-1 transition-colors"
            >
              <div className="text-[11px] font-semibold uppercase text-[#D35400]">{rel.category}</div>
              <div className="font-display text-lg font-bold text-[#641E16]">{rel.h1.split('—')[0].trim()}</div>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
};

export const AstrologerProfilePage: React.FC<{ slug: string; navigate: (path: string) => void }> = ({
  slug,
  navigate,
}) => {
  const { astrologers } = useApp();
  const astro = astrologers.find((a) => a.slug === slug && a.isActive);

  if (!astro) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#641E16]">Astrologer Not Found</h1>
        <a
          href="/astrologers"
          onClick={(e) => {
            e.preventDefault();
            navigate('/astrologers');
          }}
          className="inline-block px-5 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
        >
          Browse All Verified Astrologers
        </a>
      </div>
    );
  }

  const others = astrologers.filter((a) => a.isActive && a.slug !== astro.slug);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:text-[#641E16]"
        >
          Home
        </a>
        <span aria-hidden="true">/</span>
        <a
          href="/astrologers"
          onClick={(e) => {
            e.preventDefault();
            navigate('/astrologers');
          }}
          className="hover:text-[#641E16]"
        >
          Astrologers
        </a>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[#641E16]">{astro.displayName}</span>
      </nav>

      <div className="bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 bg-[#F5EBD6] min-h-[280px]">
          <img
            src={astro.imageUrl}
            alt={`${astro.displayName} — Vedic Astrologer at Dasha Marg`}
            width={680}
            height={910}
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D35400]">
                Verified Senior Vedic Jyotish Practitioner
              </span>
              <span className={`text-xs font-semibold ${astro.isOnline ? 'text-[#1E6B3A]' : 'text-[#6B5E54]'}`}>
                {astro.isOnline ? 'Available Online Now' : 'Scheduled Sessions'}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">{astro.displayName}</h1>
            <p className="text-sm font-medium text-[#D35400]">{astro.specializations.join(' · ')}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B5E54]">
              <span>Languages: {astro.languages.join(', ')}</span>
              <span>•</span>
              <span>{astro.scheduleNote}</span>
              {astro.ratingAvg ? (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#641E16]">
                    <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                    {astro.ratingAvg.toFixed(1)}/5 ({astro.ratingCount || 150}+ reviews)
                  </span>
                </>
              ) : null}
            </div>
            <p className="text-sm text-[#4B3F36] leading-relaxed">{astro.bio}</p>
          </div>

          <div className="pt-4 border-t border-[#F2E6D0] space-y-4">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs font-bold text-[#29231F]">
              <span>Chat ₹{astro.chatPricePerMin}/min</span>
              <span>Voice ₹{astro.callPricePerMin}/min</span>
              <span>Video ₹{astro.videoPricePerMin}/min</span>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=chat`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold bg-[#D35400] hover:bg-[#641E16] text-white rounded-lg"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Start Chat</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=voice`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Voice Call</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=video`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video Call</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/appointments?astrologer=${astro.id}`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Slot</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/ask-question?astrologer=${astro.id}`)}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ask Written Question</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Consultation Methodology</h2>
          <p className="text-sm text-[#4B3F36] leading-relaxed">
            Sessions begin by verifying your birth details against the Swiss Ephemeris Lagna, Moon Nakshatra, Navamsa (D9), and running Vimshottari Mahadasha-Antardasha. Advice focuses on clear life timing, ethical choices, and calm Vedic remedies without fear-mongering.
          </p>
        </div>
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Prepare Your Free Tools First</h2>
          <div className="flex flex-wrap gap-2">
            {[
              ['Free Kundli', '/kundli'],
              ['36-Gun Matching', '/kundli-matching'],
              ['Sade Sati Report', '/sade-sati-report'],
              ['Varshaphal Tajika', '/varshaphal'],
            ].map(([lbl, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(p);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E5D5B8] hover:border-[#D35400] text-xs font-semibold text-[#641E16]"
              >
                {lbl}
              </a>
            ))}
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">Other Verified Astrologers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {others.map((o) => (
              <a
                key={o.id}
                href={`/astrologers/${o.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/astrologers/${o.slug}`);
                }}
                className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 flex items-center gap-4 transition-colors"
              >
                <img
                  src={o.imageUrl}
                  alt={o.displayName}
                  width={680}
                  height={910}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 rounded-lg object-cover object-top shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-display text-xl font-bold text-[#641E16]">{o.displayName}</div>
                  <div className="text-xs text-[#D35400] truncate">{o.specializations.join(' · ')}</div>
                  <div className="text-xs text-[#6B5E54]">Chat ₹{o.chatPricePerMin}/min</div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export const JyotishRefHubPage: React.FC<{ hub: JyotishHubMeta; navigate: (path: string) => void }> = ({
  hub,
  navigate,
}) => {
  const items = ALL_JYOTISH_REF_GUIDES.filter((g) => g.kind === hub.kind);
  const siblingHubs = [
    { label: '9 Grahas (Navagraha)', path: '/grahas' },
    { label: '12 Kundli Houses', path: '/houses' },
    { label: 'Vedic Gemstones', path: '/gemstones' },
    { label: '1–14 Mukhi Rudraksha', path: '/rudraksha' },
    { label: '27 Nakshatras', path: '/nakshatras' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/free-services"
            onClick={(e) => {
              e.preventDefault();
              navigate('/free-services');
            }}
            className="hover:text-[#641E16]"
          >
            Vedic Knowledge
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{hub.h1.split('—')[0].trim()}</span>
        </nav>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">{hub.eyebrow}</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16] text-balance">{hub.h1}</h1>
        <p className="text-sm sm:text-base text-[#4B3F36] max-w-3xl leading-relaxed">{hub.subtitle}</p>
        <p className="text-sm text-[#4B3F36] max-w-3xl leading-relaxed">{hub.intro}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {siblingHubs.map((s) => (
          <a
            key={s.path}
            href={s.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(s.path);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              hub.path === s.path
                ? 'bg-[#641E16] text-white border-[#641E16]'
                : 'bg-white text-[#641E16] border-[#E5D5B8] hover:border-[#D35400]'
            }`}
          >
            {s.label}
          </a>
        ))}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <a
            key={item.slug}
            href={item.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(item.path);
            }}
            className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors group"
          >
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D35400]">
                {item.eyebrow}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                {item.h1.split('—')[0].trim()}
              </h2>
              <p className="text-sm text-[#4B3F36] leading-relaxed">{item.subtitle}</p>
              <div className="pt-2 space-y-1 text-xs text-[#6B5E54]">
                {item.keyFacts.slice(0, 2).map((kf) => (
                  <div key={kf.label}>
                    <strong>{kf.label}:</strong> {kf.value}
                  </div>
                ))}
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D35400]">
              <span>Read Complete Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>
        ))}
      </section>
    </div>
  );
};

export const JyotishRefDetailPage: React.FC<{
  guide: JyotishRefGuide;
  hub: JyotishHubMeta;
  navigate: (path: string) => void;
}> = ({ guide, hub, navigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const siblings = ALL_JYOTISH_REF_GUIDES.filter((g) => g.kind === guide.kind && g.slug !== guide.slug).slice(0, 6);

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E54]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#641E16]"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={hub.path}
            onClick={(e) => {
              e.preventDefault();
              navigate(hub.path);
            }}
            className="hover:text-[#641E16]"
          >
            {hub.h1.split('—')[0].trim()}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#641E16]">{guide.h1.split('—')[0].trim()}</span>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">{guide.eyebrow}</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#641E16] text-balance">{guide.h1}</h1>
        <p className="text-sm sm:text-base text-[#4B3F36] leading-relaxed max-w-3xl">{guide.subtitle}</p>
        <div className="pt-2 flex flex-wrap gap-3">
          <a
            href={guide.ctaPath}
            onClick={(e) => {
              e.preventDefault();
              navigate(guide.ctaPath);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>{guide.ctaLabel}</span>
          </a>
          <a
            href="/astrologers"
            onClick={(e) => {
              e.preventDefault();
              navigate('/astrologers');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] text-xs font-semibold rounded-lg transition-colors"
          >
            <span>Consult Verified Astrologers</span>
          </a>
        </div>
      </div>

      {/* Key Attributes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {guide.keyFacts.map((kf) => (
          <div key={kf.label} className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1">
            <div className="text-[11px] uppercase tracking-wider text-[#6B5E54]">{kf.label}</div>
            <div className="font-semibold text-sm text-[#641E16]">{kf.value}</div>
          </div>
        ))}
      </div>

      {/* Editorial Sections */}
      <div className="space-y-5">
        {guide.sections.map((sec) => (
          <section key={sec.heading} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">{sec.heading}</h2>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm text-[#4B3F36] leading-relaxed">
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#29231F] pt-1">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Reference Table */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4 overflow-x-auto">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">{guide.tableTitle}</h2>
        <table className="w-full min-w-[540px] text-sm">
          <thead>
            <tr className="border-b border-[#E5D5B8] text-left text-xs uppercase tracking-wider text-[#6B5E54]">
              {guide.tableColumns.map((col) => (
                <th key={col} className="py-2.5 pr-4">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guide.tableRows.map((row) => (
              <tr key={row.col1} className="border-b border-[#F5EBDC] last:border-none">
                <td className="py-3 pr-4 font-semibold text-[#641E16]">{row.col1}</td>
                <td className="py-3 pr-4 text-[#29231F]">{row.col2}</td>
                <td className="py-3 text-[#4B3F36]">{row.col3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* FAQs */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#641E16]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#F0E3CC]">
          {guide.faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.question} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 min-h-[44px]"
                >
                  <span className="font-semibold text-sm text-[#29231F]">{f.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div hidden={!isOpen} className="pt-1.5 text-xs sm:text-sm text-[#4B3F36] leading-relaxed">
                  <p>{f.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sibling Links */}
      {siblings.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">More {hub.h1.split('—')[0].trim()} Guides</h2>
            <a
              href={hub.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(hub.path);
              }}
              className="text-xs font-semibold text-[#D35400] hover:underline"
            >
              View All →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {siblings.map((rel) => (
              <a
                key={rel.slug}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(rel.path);
                }}
                className="bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 space-y-1 transition-colors"
              >
                <div className="text-[11px] font-semibold uppercase text-[#D35400]">{rel.eyebrow}</div>
                <div className="font-display text-lg font-bold text-[#641E16]">{rel.h1.split('—')[0].trim()}</div>
              </a>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

