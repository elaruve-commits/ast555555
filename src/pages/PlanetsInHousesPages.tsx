import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileText,
  Filter,
  HelpCircle,
  Moon,
  Search,
  Sparkles,
  Star,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  PLANET_IN_HOUSE_HUB_META,
  PLANET_IN_HOUSE_LIST,
  PLANETS_ORDER,
  type PlanetInHouseDefinition,
} from '../data/planetInHouseCatalog';

interface NavProps {
  navigate: (path: string) => void;
}

interface DetailProps extends NavProps {
  guide: PlanetInHouseDefinition;
}

export const PlanetsInHousesHubPage: React.FC<NavProps> = ({ navigate }) => {
  const { language } = useApp();
  const isHi = language === 'hi';

  const [selectedPlanet, setSelectedPlanet] = useState<string>('all');
  const [selectedHouse, setSelectedHouse] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredList = useMemo(() => {
    return PLANET_IN_HOUSE_LIST.filter((item) => {
      if (selectedPlanet !== 'all' && item.planet !== selectedPlanet) return false;
      if (selectedHouse !== 'all' && item.house !== selectedHouse) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.h1.toLowerCase().includes(q);
        const matchMeaning = item.coreMeaning.toLowerCase().includes(q);
        const matchSlug = item.slug.includes(q);
        if (!matchTitle && !matchMeaning && !matchSlug) return false;
      }
      return true;
    });
  }, [selectedPlanet, selectedHouse, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#29231F] pb-20">
      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#FFF4E5] to-[#FFF9EF] border-b border-[#E8DAC3] pt-10 pb-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#641E16]/10 text-[#641E16] text-xs font-semibold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-[#D35400]" />
            <span>{PLANET_IN_HOUSE_HUB_META.eyebrow}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#641E16] tracking-tight max-w-4xl mx-auto leading-tight">
            {PLANET_IN_HOUSE_HUB_META.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#6B5E54] max-w-3xl mx-auto leading-relaxed">
            {PLANET_IN_HOUSE_HUB_META.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Interactive Filters Bar */}
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2E6D0] pb-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#D35400]" />
              <span className="text-sm font-bold text-[#641E16]">Filter 108 Astrological Placements:</span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search placement, career, marriage..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#D4C3A8] bg-[#FFFDF9] w-56 sm:w-72 focus:outline-none focus:ring-2 focus:ring-[#D35400]"
              />
            </div>
          </div>

          {/* Planet Buttons */}
          <div>
            <span className="text-xs font-semibold text-[#8A7B6D] block mb-2">Filter by Planet (Graha):</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPlanet('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  selectedPlanet === 'all'
                    ? 'bg-[#641E16] text-white border-[#641E16]'
                    : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                }`}
              >
                All 9 Planets
              </button>
              {PLANETS_ORDER.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPlanet(p)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedPlanet === p
                      ? 'bg-[#641E16] text-white border-[#641E16]'
                      : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* House Buttons */}
          <div>
            <span className="text-xs font-semibold text-[#8A7B6D] block mb-2">Filter by House (Bhava):</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedHouse('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  selectedHouse === 'all'
                    ? 'bg-[#D35400] text-white border-[#D35400]'
                    : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                }`}
              >
                All 12 Houses
              </button>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setSelectedHouse(h)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedHouse === h
                      ? 'bg-[#D35400] text-white border-[#D35400]'
                      : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                  }`}
                >
                  House {h}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 108 Cards Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#8A7B6D]">
            <span>
              Showing <strong>{filteredList.length}</strong> of 108 Planet-in-House Positions
            </span>
            {(selectedPlanet !== 'all' || selectedHouse !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPlanet('all');
                  setSelectedHouse('all');
                  setSearchQuery('');
                }}
                className="text-[#D35400] hover:underline font-semibold"
              >
                Reset All Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredList.map((item) => (
              <div
                key={item.slug}
                className="bg-white border border-[#E5D5B8] hover:border-[#D4AF37] rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#D35400] bg-[#FFF4E5] px-2 py-0.5 rounded border border-[#F2C94C]/40">
                      House {item.house} · {item.planet}
                    </span>
                    <span className="text-xs font-semibold text-[#8A7B6D]">{item.planetName.split(' ')[0]}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#641E16] group-hover:text-[#D35400] transition-colors leading-snug">
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.path);
                      }}
                    >
                      {item.planet} in {item.houseName.split('(')[0].trim()}
                    </a>
                  </h3>

                  <p className="text-xs text-[#4B3F36] leading-relaxed line-clamp-3">{item.coreMeaning}</p>
                </div>

                <div className="pt-3 border-t border-[#F2E6D0] flex items-center justify-between">
                  <span className="text-[11px] text-[#8A7B6D] truncate max-w-[170px]">{item.type}</span>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SHASTRA REFERENCE EDITORIAL */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">
            Understanding Graha Bhava Phala in Vedic Astrology
          </h2>
          <div className="space-y-3 text-sm text-[#4B3F36] leading-relaxed">
            <p>
              In classical Parashari Jyotish, planetary placement in the 12 houses (Bhavas) constitutes the primary engine of life events. While the 12 Rashis show the planetary temperament and elemental flavor, the 12 Bhavas pinpoint the physical life arenas—vitality (1st), assets (2nd), self-effort (3rd), mother and home (4th), intellect and progeny (5th), obstacles and service (6th), marriage (7th), transformation (8th), dharma and father (9th), career and status (10th), gains and networks (11th), and spiritual liberation (12th).
            </p>
            <p>
              When evaluating a planet in a house, an astrologer never isolates the planet alone. Four foundational pillars are synthesized: (1) <strong>Bhaveshwara</strong> (the lord of the house where the planet sits), (2) <strong>Bhava Karaka</strong> (the natural significator, such as Sun for 9th/10th or Venus for 7th), (3) <strong>Directional Strength (Digbala)</strong> (Sun/Mars in 10th, Jupiter/Mercury in 1st, Moon/Venus in 4th, Saturn in 7th), and (4) <strong>Drishti (Aspects)</strong> cast by benefics or malefics.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export const PlanetInHouseDetailPage: React.FC<DetailProps> = ({ guide, navigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Quick navigation helpers
  const siblingHouseLinks = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => i + 1).map((h) => {
      const pSlug = guide.planet.toLowerCase();
      const targetSlug = `${pSlug}-in-${h}${h === 1 ? 'st' : h === 2 ? 'nd' : h === 3 ? 'rd' : 'th'}-house`;
      return {
        house: h,
        path: `/planets-in-houses/${targetSlug}`,
        isCurrent: h === guide.house,
      };
    });
  }, [guide.planet, guide.house]);

  const siblingPlanetLinks = useMemo(() => {
    return PLANETS_ORDER.map((p) => {
      const pSlug = p.toLowerCase();
      const targetSlug = `${pSlug}-in-${guide.house}${guide.house === 1 ? 'st' : guide.house === 2 ? 'nd' : guide.house === 3 ? 'rd' : 'th'}-house`;
      return {
        planet: p,
        path: `/planets-in-houses/${targetSlug}`,
        isCurrent: p === guide.planet,
      };
    });
  }, [guide.planet, guide.house]);

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#29231F] pb-20">
      {/* Breadcrumb Header */}
      <section className="bg-gradient-to-b from-[#FFF4E5] to-[#FFF9EF] border-b border-[#E8DAC3] pt-8 pb-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <nav className="flex items-center gap-2 text-xs text-[#8A7B6D]">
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
            <span>/</span>
            <a
              href="/planets-in-houses"
              onClick={(e) => {
                e.preventDefault();
                navigate('/planets-in-houses');
              }}
              className="hover:text-[#641E16]"
            >
              Planets in Houses
            </a>
            <span>/</span>
            <span className="text-[#641E16] font-semibold">{guide.planet} in House {guide.house}</span>
          </nav>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#641E16]/10 text-[#641E16] text-xs font-semibold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5 text-[#D35400]" />
              <span>{guide.eyebrow}</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#641E16] tracking-tight leading-tight">
              {guide.h1}
            </h1>
            <p className="text-sm sm:text-base text-[#6B5E54] leading-relaxed">{guide.subtitle}</p>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Quick Facts Card */}
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="font-display text-xl font-bold text-[#641E16] border-b border-[#F2E6D0] pb-2">
            Astrological Summary &amp; House Parameters
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {guide.keyFacts.map((fact) => (
              <div key={fact.label} className="p-3 bg-[#FFFDF9] border border-[#E8DAC3] rounded-xl">
                <span className="text-[#8A7B6D] block">{fact.label}</span>
                <span className="font-semibold text-[#29231F] text-sm">{fact.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Core Interpretation */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4 leading-relaxed">
          <h2 className="font-display text-2xl font-bold text-[#641E16]">
            Core Shastric Influence of {guide.planet} in {guide.houseName}
          </h2>
          <p className="text-sm sm:text-base text-[#4B3F36]">{guide.coreMeaning}</p>

          <div className="pt-2">
            <h3 className="font-display text-lg font-bold text-[#641E16] mb-2">Key Temperament Traits</h3>
            <ul className="space-y-2 text-sm text-[#4B3F36]">
              {guide.personalityTraits.map((trait) => (
                <li key={trait} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D35400] shrink-0 mt-0.5" />
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Career & Marriage Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#641E16] flex items-center gap-2">
              <Sun className="w-5 h-5 text-[#D35400]" />
              <span>Career &amp; Wealth Potential</span>
            </h3>
            <p className="text-sm text-[#4B3F36] leading-relaxed">{guide.careerFinance}</p>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#641E16] flex items-center gap-2">
              <Moon className="w-5 h-5 text-[#D35400]" />
              <span>Marriage &amp; Relationship Tone</span>
            </h3>
            <p className="text-sm text-[#4B3F36] leading-relaxed">{guide.loveMarriage}</p>
          </div>
        </div>

        {/* Positive vs Challenging Breakdown */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F4F9F4] border border-[#B4D7B4] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Benefic / Exalted Traits</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
              {guide.positiveManifestations.map((trait) => (
                <li key={trait} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FFF8F5] border border-[#FADBD8] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#8E2A1F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D35400]" />
              <span>Challenging / Afflicted Traits</span>
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#641E16]">
              {guide.challengingManifestations.map((trait) => (
                <li key={trait} className="flex items-start gap-2">
                  <span className="text-[#D35400] font-bold">•</span>
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Classical Shastric Authority */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#641E16] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#D35400]" />
            <span>Classical Shastric Reference</span>
          </h3>
          <blockquote className="p-4 bg-[#FFF9EF] border-l-4 border-[#D4AF37] italic text-sm text-[#4B3F36] rounded-r-xl">
            {guide.classicalQuote}
          </blockquote>
        </section>

        {/* Authentic Vedic Remedies */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#641E16]">
            Practical Vedic Remedies (Upaya) for {guide.planet} in {guide.houseName}
          </h3>
          <p className="text-xs sm:text-sm text-[#6B5E54]">
            Calm, Sattvic remedies to pacify planetary afflictions and amplify natural strengths:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.remedies.map((remedy, i) => (
              <div key={remedy} className="p-3.5 bg-[#FFFDF9] border border-[#E8DAC3] rounded-xl text-xs sm:text-sm text-[#4B3F36] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#641E16] text-[#FFF9EF] text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>{remedy}</span>
              </div>
            ))}
          </div>
        </section>

        {/* QUICK SIBLING NAVIGATION */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-5">
          <div>
            <h4 className="text-xs font-bold text-[#641E16] uppercase tracking-wider mb-2">
              Browse {guide.planet} in other Houses (1 to 12):
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {siblingHouseLinks.map((h) => (
                <a
                  key={h.house}
                  href={h.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(h.path);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    h.isCurrent
                      ? 'bg-[#641E16] text-white border-[#641E16]'
                      : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                  }`}
                >
                  House {h.house}
                </a>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F2E6D0]">
            <h4 className="text-xs font-bold text-[#641E16] uppercase tracking-wider mb-2">
              Browse other Planets in {guide.houseName}:
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {siblingPlanetLinks.map((p) => (
                <a
                  key={p.planet}
                  href={p.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(p.path);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    p.isCurrent
                      ? 'bg-[#D35400] text-white border-[#D35400]'
                      : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                  }`}
                >
                  {p.planet}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FAQS */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#F2E6D0] pb-3">
            <HelpCircle className="w-5 h-5 text-[#D35400]" />
            <h3 className="font-display text-2xl font-bold text-[#641E16]">Frequently Asked Questions</h3>
          </div>

          <div className="space-y-3">
            {guide.faqs.map((faq, idx) => (
              <div key={faq.question} className="border border-[#E8DAC3] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-[#641E16] bg-[#FFFDF9] hover:bg-[#FAF4E8] transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="p-4 bg-white text-xs sm:text-sm text-[#4B3F36] leading-relaxed border-t border-[#E8DAC3]">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* KUNDLI ACTION CTA */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-[#641E16] to-[#8E2A1F] text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h4 className="font-display text-2xl font-bold text-[#FDE68A]">
              Where is {guide.planet} in Your Own Janam Kundli?
            </h4>
            <p className="text-sm text-[#FAD7A0] max-w-xl">
              Generate your free high-precision Swiss Ephemeris birth chart to discover the exact house, sign degrees, Navamsa dignity, and active Mahadasha.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/kundli')}
            className="px-6 py-3 bg-[#D35400] hover:bg-white hover:text-[#641E16] text-white font-semibold text-sm rounded-xl transition-all shadow-md shrink-0"
          >
            Calculate Free Kundli →
          </button>
        </div>
      </div>
    </div>
  );
};
