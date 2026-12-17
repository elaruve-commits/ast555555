import React, { useMemo, useState } from 'react';
import {
  Baby,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Filter,
  Heart,
  HelpCircle,
  Moon,
  Search,
  Sparkles,
  Star,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import {
  BABY_NAME_TOOL_SEO,
  getBabyNakshatraDetails,
  NAKSHATRA_PADAS_DATA,
  RAW_BABY_NAMES,
  searchBabyNames,
  type BabyNakshatraResult,
  type BabyNameEntry,
} from '../data/babyNameCatalog';

interface BabyNameByNakshatraPageProps {
  navigate: (path: string) => void;
}

export const BabyNameByNakshatraPage: React.FC<BabyNameByNakshatraPageProps> = ({ navigate }) => {
  const { notify, language } = useApp();
  const isHi = language === 'hi';

  const [activeMode, setActiveMode] = useState<'birth' | 'browse'>('birth');

  // Mode 1: Birth Form State
  const [babyName, setBabyName] = useState('');
  const [birthDate, setBirthDate] = useState('2026-03-15');
  const [birthTime, setBirthTime] = useState('10:30');
  const [place, setPlace] = useState<PlaceSelection>({
    placeName: 'Mohali (SAS Nagar), Punjab, India',
    city: 'Mohali (SAS Nagar)',
    state: 'Punjab',
    country: 'India',
    latitude: 30.7046,
    longitude: 76.7179,
    timezone: 'Asia/Kolkata',
  });
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcResult, setCalcResult] = useState<BabyNakshatraResult | null>(() => {
    // Default initial preview: Rohini Nakshatra (index 4), Pada 2 (Vrishabha Moon)
    return getBabyNakshatraDetails(4, 2, 'Vrishabha', 45.2);
  });

  // Filter State
  const [selectedGender, setSelectedGender] = useState<'all' | 'boy' | 'girl'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNakshatra, setSelectedNakshatra] = useState<string>('Rohini');
  const [selectedPada, setSelectedPada] = useState<number | 'all'>('all');
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsCalculating(true);
    try {
      const response = await fetch('/api/astrology/baby-name', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: babyName.trim() || 'Baby Born',
          birthDate,
          birthTime,
          placeName: place.placeName,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.error || 'Unable to calculate Nakshatra for provided birth details.');
      }

      const data = await response.json();
      if (data.result) {
        setCalcResult(data.result);
        setSelectedNakshatra(data.result.nakshatraName);
        setSelectedPada(data.result.pada);
        notify(
          isHi
            ? 'जन्म नक्षत्र और शुभ नामाक्षर की सफल गणना!'
            : 'Nakshatra and auspicious birth syllables calculated successfully!',
          'success',
        );
      } else {
        throw new Error('No calculation result returned.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to calculate Nakshatra for provided birth details.';
      notify(msg, 'error');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleCopyName = (name: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(name);
      setCopiedName(name);
      notify(`Copied "${name}" to clipboard`, 'success');
      setTimeout(() => setCopiedName(null), 2000);
    }
  };

  // Names displayed based on active mode
  const displayedNames = useMemo(() => {
    if (activeMode === 'birth' && calcResult) {
      const targetSyllables = [calcResult.birthSyllable, ...calcResult.allPadaSyllables];
      return RAW_BABY_NAMES.filter((item) => {
        if (selectedGender !== 'all' && item.gender !== selectedGender && item.gender !== 'unisex') {
          return false;
        }
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchName = item.name.toLowerCase().includes(q);
          const matchMeaning = item.meaning.toLowerCase().includes(q);
          if (!matchName && !matchMeaning) return false;
        }
        // Match either exact birth syllable, matching nakshatra, or any of the 4 pada syllables
        const matchesSyllable = targetSyllables.some(
          (s) => s.toLowerCase() === item.syllable.toLowerCase() || item.name.toLowerCase().startsWith(s.toLowerCase()),
        );
        const matchesNak = item.nakshatra.toLowerCase() === calcResult.nakshatraName.toLowerCase();
        return matchesSyllable || matchesNak;
      });
    }

    // Browse Mode
    return searchBabyNames({
      nakshatra: selectedNakshatra,
      pada: selectedPada === 'all' ? undefined : selectedPada,
      gender: selectedGender,
      searchQuery,
      limit: 100,
    });
  }, [activeMode, calcResult, selectedGender, searchQuery, selectedNakshatra, selectedPada]);

  const selectedNakInfo = useMemo(() => {
    return NAKSHATRA_PADAS_DATA.find((n) => n.name === selectedNakshatra) || NAKSHATRA_PADAS_DATA[0];
  }, [selectedNakshatra]);

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#29231F] pb-20">
      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#FFF4E5] to-[#FFF9EF] border-b border-[#E8DAC3] pt-10 pb-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#641E16]/10 text-[#641E16] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#D35400]" />
            <span>{BABY_NAME_TOOL_SEO.eyebrow}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#641E16] tracking-tight max-w-4xl mx-auto leading-tight">
            {BABY_NAME_TOOL_SEO.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#6B5E54] max-w-3xl mx-auto leading-relaxed">
            {BABY_NAME_TOOL_SEO.subtitle}
          </p>

          {/* Mode Switcher Tabs */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex p-1 bg-white border border-[#D4C3A8] rounded-xl shadow-sm text-xs sm:text-sm font-semibold">
              <button
                type="button"
                onClick={() => setActiveMode('birth')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeMode === 'birth'
                    ? 'bg-[#641E16] text-white shadow-sm'
                    : 'text-[#4B3F36] hover:text-[#641E16]'
                }`}
              >
                <Calendar className="w-4 h-4 text-[#D35400]" />
                <span>Calculate from Birth Date &amp; Time</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('browse')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeMode === 'browse'
                    ? 'bg-[#641E16] text-white shadow-sm'
                    : 'text-[#4B3F36] hover:text-[#641E16]'
                }`}
              >
                <Star className="w-4 h-4 text-[#D35400]" />
                <span>Browse by 27 Nakshatras Directly</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {/* MODE 1: BIRTH DETAILS INPUT */}
        {activeMode === 'birth' && (
          <div className="bg-white border border-[#E5D5B8] rounded-2xl shadow-md p-6 sm:p-8">
            <form onSubmit={handleCalculate} className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#F2E6D0] pb-3">
                <div className="flex items-center gap-2">
                  <Baby className="w-5 h-5 text-[#D35400]" />
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#641E16]">
                    Enter Newborn Birth Details
                  </h2>
                </div>
                <span className="text-xs text-[#8A7B6D]">Powered by NASA JPL Swiss Ephemeris</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4B3F36] mb-1">
                    Baby Name / Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={babyName}
                    onChange={(e) => setBabyName(e.target.value)}
                    placeholder="e.g. Baby Girl / Boy"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C3A8] bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#D35400]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4B3F36] mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C3A8] bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#D35400]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4B3F36] mb-1">Time of Birth</label>
                  <input
                    type="time"
                    required
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C3A8] bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#D35400]"
                  />
                </div>
                <div>
                  <PlaceAutocomplete
                    value={place}
                    onChange={setPlace}
                    label="Birth City / Location"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#4B3F36]">Filter Names for:</span>
                  {(['all', 'boy', 'girl'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGender(g)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors capitalize ${
                        selectedGender === g
                          ? 'bg-[#641E16] text-white border-[#641E16]'
                          : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                      }`}
                    >
                      {g === 'all' ? 'All (Boys & Girls)' : g === 'boy' ? 'Baby Boys' : 'Baby Girls'}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isCalculating}
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white bg-[#D35400] hover:bg-[#641E16] transition-colors shadow-md flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isCalculating ? 'Computing Moon Longitude...' : 'Calculate Janma Akshara'}</span>
                </button>
              </div>
            </form>

            {/* Calculated Result Highlight Card */}
            {calcResult && (
              <div className="mt-8 p-5 sm:p-6 bg-[#FFF9EF] border-2 border-[#D4AF37]/50 rounded-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5D5B8] pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D35400]">
                      Auspicious Vedic Birth Details
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#641E16]">
                      {calcResult.nakshatraName} Nakshatra · Pada {calcResult.pada}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-[#8A7B6D]">Moon Sign (Chandra Rashi)</span>
                    <div className="text-sm font-bold text-[#29231F]">{calcResult.moonSign}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-[#E8DAC3]">
                    <span className="text-[#8A7B6D] block">Nakshatra Lord</span>
                    <span className="font-semibold text-[#641E16] text-sm">{calcResult.ruler}</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DAC3]">
                    <span className="text-[#8A7B6D] block">Presiding Deity</span>
                    <span className="font-semibold text-[#641E16] text-sm">{calcResult.deity}</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DAC3]">
                    <span className="text-[#8A7B6D] block">Gana Category</span>
                    <span className="font-semibold text-[#641E16] text-sm">{calcResult.gana} Gana</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DAC3]">
                    <span className="text-[#8A7B6D] block">Navamsa Lagna</span>
                    <span className="font-semibold text-[#641E16] text-sm">{calcResult.navamsaSign}</span>
                  </div>
                </div>

                {/* Syllable Highlight Row */}
                <div className="p-4 bg-white border border-[#D4AF37] rounded-xl flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-[#641E16] block">
                      Golden Janma Akshara (Exact Birth Pada {calcResult.pada}):
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center justify-center min-w-[48px] h-10 px-3 rounded-lg bg-[#641E16] text-[#FDE68A] font-display text-2xl font-bold shadow-md">
                        {calcResult.birthSyllable}
                      </span>
                      <span className="text-xs text-[#6B5E54]">
                        Starting letter carrying the purest phonetic vibration of this birth quarter.
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-[#4B3F36] block">
                      All 4 Acceptable Pada Syllables for {calcResult.nakshatraName}:
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      {calcResult.allPadaSyllables.map((s, idx) => (
                        <span
                          key={s}
                          className={`px-3 py-1 rounded-md text-xs font-bold border ${
                            idx + 1 === calcResult.pada
                              ? 'bg-[#D35400] text-white border-[#D35400]'
                              : 'bg-[#FFFDF9] text-[#641E16] border-[#D4C3A8]'
                          }`}
                        >
                          P{idx + 1}: {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 2: BROWSE BY NAKSHATRA DIRECTLY */}
        {activeMode === 'browse' && (
          <div className="bg-white border border-[#E5D5B8] rounded-2xl shadow-md p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#F2E6D0] pb-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#641E16]">
                Select Any of the 27 Nakshatras &amp; 4 Padas
              </h2>
              <p className="text-xs sm:text-sm text-[#6B5E54]">
                Choose your newborn’s Nakshatra to inspect the 4 Pada letters and discover curated names.
              </p>
            </div>

            {/* Nakshatra Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#4B3F36] mb-1.5">Choose Nakshatra</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5 max-h-48 overflow-y-auto p-2 border border-[#E5D5B8] rounded-xl bg-[#FFFDF9]">
                {NAKSHATRA_PADAS_DATA.map((nak) => (
                  <button
                    key={nak.name}
                    type="button"
                    onClick={() => {
                      setSelectedNakshatra(nak.name);
                      setSelectedPada('all');
                    }}
                    className={`px-2 py-1.5 text-xs rounded-lg text-left transition-colors truncate ${
                      selectedNakshatra === nak.name
                        ? 'bg-[#641E16] text-white font-semibold'
                        : 'text-[#4B3F36] hover:bg-[#FAF4E8]'
                    }`}
                  >
                    <span>{nak.index}. {nak.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Nakshatra Meta Banner */}
            <div className="p-4 bg-[#FFF9EF] border border-[#E8DAC3] rounded-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#D35400] uppercase tracking-wider">
                  {selectedNakInfo.index} of 27 · {selectedNakInfo.rashi}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#641E16]">
                  {selectedNakInfo.name} ({selectedNakInfo.hindiName})
                </h3>
                <span className="text-xs text-[#6B5E54]">
                  Ruler: <strong>{selectedNakInfo.ruler}</strong> · Deity: <strong>{selectedNakInfo.deity}</strong> · Gana: <strong>{selectedNakInfo.gana}</strong>
                </span>
              </div>

              {/* 4 Padas Selector */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedPada('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    selectedPada === 'all'
                      ? 'bg-[#641E16] text-white border-[#641E16]'
                      : 'bg-white text-[#4B3F36] border-[#D4C3A8]'
                  }`}
                >
                  All 4 Padas
                </button>
                {selectedNakInfo.padas.map((p) => (
                  <button
                    key={p.pada}
                    type="button"
                    onClick={() => setSelectedPada(p.pada)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex flex-col items-center leading-tight ${
                      selectedPada === p.pada
                        ? 'bg-[#D35400] text-white border-[#D35400]'
                        : 'bg-white text-[#4B3F36] border-[#D4C3A8] hover:border-[#D35400]'
                    }`}
                  >
                    <span>Pada {p.pada}</span>
                    <span className="text-[10px] font-bold">"{p.syllable}"</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RESULTS SECTION: CURATED BABY NAMES GRID */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DAC3] pb-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#641E16]">
                Matching Auspicious Names ({displayedNames.length})
              </h3>
              <p className="text-xs text-[#6B5E54]">
                Vedic baby names matching auspicious Nakshatra vibrations with meanings and Chaldean numerology numbers.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter name or meaning..."
                  className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#D4C3A8] bg-white w-48 sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#D35400]"
                />
              </div>

              <div className="flex items-center rounded-lg border border-[#D4C3A8] bg-white p-0.5 text-xs">
                {(['all', 'boy', 'girl'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGender(g)}
                    className={`px-2.5 py-1 rounded capitalize ${
                      selectedGender === g ? 'bg-[#641E16] text-white font-semibold' : 'text-[#4B3F36]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {displayedNames.length === 0 ? (
            <div className="p-8 text-center bg-white border border-[#E8DAC3] rounded-2xl space-y-2">
              <p className="text-sm font-semibold text-[#641E16]">No baby names match current filters.</p>
              <p className="text-xs text-[#6B5E54]">Try selecting "All 4 Padas" or clearing the search query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedNames.map((item) => (
                <div
                  key={`${item.name}-${item.syllable}`}
                  className="bg-white border border-[#E5D5B8] hover:border-[#D4AF37] rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-xl font-bold text-[#641E16]">{item.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                            item.gender === 'boy'
                              ? 'bg-blue-100 text-blue-800'
                              : item.gender === 'girl'
                              ? 'bg-pink-100 text-pink-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.gender}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#FFF4E5] border border-[#F2C94C] text-[11px] font-bold text-[#D35400]">
                        "{item.syllable}"
                      </span>
                    </div>

                    <p className="text-xs text-[#4B3F36] leading-snug line-clamp-2">{item.meaning}</p>
                  </div>

                  <div className="pt-2 border-t border-[#F2E6D0] flex items-center justify-between text-[11px] text-[#6B5E54]">
                    <span>
                      Rashi: <strong>{item.rashi}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <span title="Chaldean Numerology Number" className="font-mono font-semibold text-[#D35400]">
                        #{item.numerologyNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyName(item.name)}
                        className="p-1 rounded hover:bg-[#FAF4E8] text-[#8A7B6D] hover:text-[#641E16] transition-colors"
                        title="Copy name"
                      >
                        {copiedName === item.name ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 27 NAKSHATRAS 108 PADAS MASTER REFERENCE TABLE */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="border-b border-[#F2E6D0] pb-3">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">
              27 Nakshatras &amp; All 108 Pada Syllables Quick Chart
            </h3>
            <p className="text-xs text-[#6B5E54]">
              Authentic Vedic phonetic syllables assigned to each quarter of the zodiac according to Shastric Nama Samskara.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF4E8] border-b border-[#E8DAC3] text-[#641E16]">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">Nakshatra</th>
                  <th className="py-2.5 px-3 font-semibold">Rashi</th>
                  <th className="py-2.5 px-3 font-semibold">Pada 1</th>
                  <th className="py-2.5 px-3 font-semibold">Pada 2</th>
                  <th className="py-2.5 px-3 font-semibold">Pada 3</th>
                  <th className="py-2.5 px-3 font-semibold">Pada 4</th>
                  <th className="py-2.5 px-3 font-semibold">Lord</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E6D0]">
                {NAKSHATRA_PADAS_DATA.map((n) => (
                  <tr key={n.name} className="hover:bg-[#FFFDF9]">
                    <td className="py-2 px-3 font-mono text-[#8A7B6D]">{n.index}</td>
                    <td className="py-2 px-3 font-semibold text-[#29231F]">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNakshatra(n.name);
                          setActiveMode('browse');
                          window.scrollTo({ top: 300, behavior: 'smooth' });
                        }}
                        className="hover:text-[#D35400] text-left hover:underline"
                      >
                        {n.name} ({n.hindiName})
                      </button>
                    </td>
                    <td className="py-2 px-3 text-[#6B5E54]">{n.rashi}</td>
                    <td className="py-2 px-3 font-bold text-[#641E16]">{n.padas[0].syllable}</td>
                    <td className="py-2 px-3 font-bold text-[#641E16]">{n.padas[1].syllable}</td>
                    <td className="py-2 px-3 font-bold text-[#641E16]">{n.padas[2].syllable}</td>
                    <td className="py-2 px-3 font-bold text-[#641E16]">{n.padas[3].syllable}</td>
                    <td className="py-2 px-3 text-[#6B5E54]">{n.ruler}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* NAMA SAMSKARA EDITORIAL GUIDE */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#641E16]">
            The Vedic Science of Nama Samskara (Naming the Newborn)
          </h3>
          <div className="space-y-3 text-sm text-[#4B3F36] leading-relaxed">
            <p>
              In authentic Vedic culture, a person’s name is far more than a social label. According to the Grihya Sutras (such as Paraskara and Ashvalayana), sound (Shabda) carries creative vibratory frequency (Spanda). When an infant enters the world and draws its first breath, the Moon’s exact position among the 27 Nakshatras imprints a distinct cosmic keynote upon the soul’s mind (Manas).
            </p>
            <p>
              Each Nakshatra spans exactly 13°20′ of the zodiac and is subdivided into four quarters known as <strong>Padas</strong> (3°20′ each), harmonizing precisely with the 108 Navamsas of the cosmic wheel. Every single Pada carries a specific Sanskrit root vowel or consonant sound (Janma Akshara). Selecting a name that begins with this syllable ensures that every time the child is called, their subtle nervous system and lunar chakra resonate in harmony with their natural Dharma.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#F2E6D0]">
            <div className="p-4 bg-[#FFF9EF] rounded-xl border border-[#E8DAC3]">
              <h4 className="font-semibold text-[#641E16] text-sm mb-1">1. Janma Nama (Secret / Astrological)</h4>
              <p className="text-xs text-[#6B5E54]">
                The exact name derived strictly from the birth Pada syllable, whispered by the father into the infant’s right ear during the 11th-day Samskara.
              </p>
            </div>
            <div className="p-4 bg-[#FFF9EF] rounded-xl border border-[#E8DAC3]">
              <h4 className="font-semibold text-[#641E16] text-sm mb-1">2. Vyavaharika Nama (Daily Name)</h4>
              <p className="text-xs text-[#6B5E54]">
                The name used in modern school, career, and legal records, chosen to maintain numeric harmony with the child’s birth date.
              </p>
            </div>
            <div className="p-4 bg-[#FFF9EF] rounded-xl border border-[#E8DAC3]">
              <h4 className="font-semibold text-[#641E16] text-sm mb-1">3. Ishta / Daiva Nama (Deity Name)</h4>
              <p className="text-xs text-[#6B5E54]">
                A name honoring the family’s Kuladevata, Ishta Devata, or Month Deity to bestow lifelong divine protection.
              </p>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#F2E6D0] pb-3">
            <HelpCircle className="w-5 h-5 text-[#D35400]" />
            <h3 className="font-display text-2xl font-bold text-[#641E16]">
              Frequently Asked Questions About Vedic Baby Names
            </h3>
          </div>

          <div className="space-y-3">
            {BABY_NAME_TOOL_SEO.faqs.map((faq, idx) => (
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

        {/* ASTROLOGER CONSULTATION CTA */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-[#641E16] to-[#8E2A1F] text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h4 className="font-display text-2xl sm:text-3xl font-bold text-[#FDE68A]">
              Need Personal Guidance for Newborn Kundli &amp; Naming?
            </h4>
            <p className="text-sm text-[#FAD7A0] max-w-xl">
              Consult directly with Ms. Bala or Mr. Rajesh Kaushik for complete Janam Kundli analysis, Gandanta checks, and auspicious baby name finalization.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/astrologers')}
            className="px-6 py-3 bg-[#D35400] hover:bg-white hover:text-[#641E16] text-white font-semibold text-sm rounded-xl transition-all shadow-md shrink-0"
          >
            Consult Vedic Astrologers →
          </button>
        </div>
      </div>
    </div>
  );
};
