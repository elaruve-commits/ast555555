import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { CITY_PANCHANG_LIST, type CityPanchangDefinition } from '../data/cityPanchangCatalog';
import { FREE_SERVICES_SEO } from '../data/freeServicesSeo';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import { useApp } from '../contexts/AppContext';
import { trNakshatra, trPanchangTerm, trPlanet } from '../i18n/astrologyHindi';
import type { PanchangResult } from '../astrology/panchang';

export const PanchangPage: React.FC<{ cityPanchang?: CityPanchangDefinition; navigate?: (path: string) => void }> = ({
  cityPanchang,
  navigate,
}) => {
  const { language, t } = useApp();
  const isHi = language === 'hi';
  const panchangSeo = FREE_SERVICES_SEO.panchang;
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('06:00');
  const [place, setPlace] = useState<PlaceSelection>(() =>
    cityPanchang
      ? {
          placeName: cityPanchang.placeLabel,
          city: cityPanchang.city,
          state: cityPanchang.region,
          country: cityPanchang.country,
          latitude: cityPanchang.latitude,
          longitude: cityPanchang.longitude,
          timezone: cityPanchang.timezone,
        }
      : {
          placeName: 'Mohali (SAS Nagar), Punjab, India',
          city: 'Mohali (SAS Nagar)',
          state: 'Punjab',
          country: 'India',
          latitude: 30.7046,
          longitude: 76.7179,
          timezone: 'Asia/Kolkata',
        },
  );
  const [panchang, setPanchang] = useState<PanchangResult | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchPanchang = async (overridePlace?: PlaceSelection) => {
    const activePlace = overridePlace || place;
    setLoading(true);
    try {
      const res = await fetch('/api/astrology/panchang', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          time,
          latitude: activePlace.latitude,
          longitude: activePlace.longitude,
          timezone: activePlace.timezone,
          placeLabel: activePlace.placeName,
        }),
      });
      const data = await res.json();
      if (res.ok && data.panchang) setPanchang(data.panchang);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cityPanchang) {
      const nextPlace: PlaceSelection = {
        placeName: cityPanchang.placeLabel,
        city: cityPanchang.city,
        state: cityPanchang.region,
        country: cityPanchang.country,
        latitude: cityPanchang.latitude,
        longitude: cityPanchang.longitude,
        timezone: cityPanchang.timezone,
      };
      setPlace(nextPlace);
      fetchPanchang(nextPlace);
    } else {
      fetchPanchang();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityPanchang?.slug]);

  const trQuality = (q: string) => {
    if (!isHi) return q;
    if (q === 'Auspicious') return 'शुभ (Auspicious)';
    if (q === 'Inauspicious') return 'अशुभ / टालें (Avoid)';
    return 'सामान्य';
  };

  const trPeriod = (p: string) => {
    if (!isHi) return p;
    return p === 'Day' ? 'दिन' : p === 'Night' ? 'रात्रि' : p;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          {cityPanchang
            ? `${cityPanchang.placeLabel} (${cityPanchang.latitude.toFixed(2)}° N, ${cityPanchang.longitude.toFixed(2)}° E)`
            : t('panchangPageSubtitle')}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
          {cityPanchang
            ? isHi
              ? `${cityPanchang.city} आज का पंचांग — तिथि, नक्षत्र व राहु काल`
              : `Today's Panchang in ${cityPanchang.city} — Tithi, Nakshatra & Rahu Kalam`
            : t('panchangPageTitle')}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchPanchang();
        }}
        className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
      >
        <div className="min-w-0 lg:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            {isHi ? 'तारीख (दिनांक)' : 'Date'}
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
          />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            {isHi ? 'समय' : 'Reference Time'}
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
          />
        </div>
        <div className="min-w-0 sm:col-span-2 lg:col-span-5">
          <PlaceAutocomplete value={place} onChange={setPlace} label={isHi ? 'स्थान (शहर)' : 'Location'} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 lg:col-span-3 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-lg"
        >
          <Calendar className="w-4 h-4" />
          <span>{loading ? t('calculatingBtn') : t('computePanchangBtn')}</span>
        </button>
      </form>

      {panchang && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              [isHi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset', `${panchang.sunrise || '—'} / ${panchang.sunset || '—'}`],
              [isHi ? 'चंद्रोदय / चंद्रास्त' : 'Moonrise / Moonset', `${panchang.moonrise || '—'} / ${panchang.moonset || '—'}`],
              [
                isHi ? 'वार (दिन)' : 'Vara',
                `${trPanchangTerm(panchang.vara.name, 'vara', language)} (${trPlanet(panchang.vara.lord, language)})`,
              ],
              [
                isHi ? 'तिथि व पक्ष' : 'Tithi',
                `${trPanchangTerm(panchang.tithi.name, 'tithi', language)} (${trPanchangTerm(panchang.tithi.paksha, 'paksha', language)})`,
              ],
              [
                isHi ? 'नक्षत्र व चरण' : 'Nakshatra',
                `${trNakshatra(panchang.nakshatra.name, language)} · ${isHi ? 'चरण' : 'Pada'} ${panchang.nakshatra.pada}`,
              ],
              [
                isHi ? 'योग व करण' : 'Yoga & Karana',
                `${trPanchangTerm(panchang.yoga.name, 'yoga', language)} · ${trPanchangTerm(panchang.karana.name, 'karana', language)}`,
              ],
              [
                isHi ? 'मास व ऋतु' : 'Month & Ritu',
                `${trPanchangTerm(panchang.lunarMonthPurnimanta, 'month', language)} · ${trPanchangTerm(panchang.ritu, 'ritu', language)}`,
              ],
              [
                isHi ? 'विक्रम संवत व अयन' : 'Samvat & Aayanam',
                `${isHi ? 'वि.सं.' : 'VS'} ${panchang.vikramSamvat} · ${trPanchangTerm(panchang.aayanam, 'aayanam', language)}`,
              ],
            ].map(([k, v]) => (
              <div key={k} className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                <div className="text-xs text-[#6B5E54]">{k}</div>
                <div className="font-semibold text-[#641E16] text-sm mt-0.5">{v}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#641E16]">
              {isHi ? 'शुभ एवं वर्ज्य मुहूर्त (राहु काल सहित)' : 'Auspicious & Cautionary Muhurtas'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {panchang.muhurtas.map((m) => (
                <div
                  key={m.name}
                  className="p-4 border border-[#F0E3CC] rounded-xl flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#29231F]">
                      {trPanchangTerm(m.name, 'muhurta', language)}
                    </div>
                    <div className="text-xs text-[#6B5E54] mt-0.5">{m.notes}</div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-[#641E16] tabular-nums">
                      {m.startTime} – {m.endTime}
                    </div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        m.quality === 'Auspicious'
                          ? 'text-[#1E6B3A]'
                          : m.quality === 'Inauspicious'
                            ? 'text-[#B03A2E]'
                            : 'text-[#6B5E54]'
                      }`}
                    >
                      {trQuality(m.quality)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-3 overflow-x-auto">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">
                {isHi ? 'दिन व रात्रि चौघड़िया मुहूर्त' : 'Day & Night Choghadiya'}
              </h2>
              <table className="w-full min-w-[460px] text-xs">
                <thead>
                  <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                    <th className="py-2 pr-3">{isHi ? 'प्रहर' : 'Period'}</th>
                    <th className="py-2 pr-3">{isHi ? 'चौघड़िया (स्वामी)' : 'Choghadiya'}</th>
                    <th className="py-2 pr-3">{isHi ? 'समय' : 'Time'}</th>
                    <th className="py-2">{isHi ? 'फल / गुणवत्ता' : 'Quality'}</th>
                  </tr>
                </thead>
                <tbody>
                  {panchang.choghadiya.map((c, idx) => (
                    <tr key={idx} className="border-b border-[#F5EBDC] last:border-none">
                      <td className="py-1.5 pr-3">{trPeriod(c.period)}</td>
                      <td className="py-1.5 pr-3 font-semibold text-[#641E16]">
                        {trPanchangTerm(c.name, 'choghadiyaName', language)} ({trPlanet(c.lord, language)})
                      </td>
                      <td className="py-1.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                        {c.startTime} – {c.endTime}
                      </td>
                      <td className="py-1.5">{trPanchangTerm(c.quality, 'choghadiyaQuality', language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-3 overflow-x-auto">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">
                {isHi ? '24 ग्रह होरा चक्र' : '24 Planetary Horas'}
              </h2>
              <table className="w-full min-w-[420px] text-xs">
                <thead>
                  <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54]">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">{isHi ? 'प्रहर' : 'Period'}</th>
                    <th className="py-2 pr-3">{isHi ? 'होरा स्वामी' : 'Hora Lord'}</th>
                    <th className="py-2">{isHi ? 'समय अवधि' : 'Time Window'}</th>
                  </tr>
                </thead>
                <tbody>
                  {panchang.horas.map((h) => (
                    <tr key={h.hourIndex} className="border-b border-[#F5EBDC] last:border-none">
                      <td className="py-1.5 pr-3 font-mono">{h.hourIndex}</td>
                      <td className="py-1.5 pr-3">{trPeriod(h.period)}</td>
                      <td className="py-1.5 pr-3 font-semibold text-[#641E16]">{trPlanet(h.planet, language)}</td>
                      <td className="py-1.5 font-mono tabular-nums whitespace-nowrap">
                        {h.startTime} – {h.endTime}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-[#6B5E54]">{panchang.traditionNote}</p>
        </div>
      )}

      {/* Crawlable 51 City Panchang & 2026 Muhurat Directory */}
      <section className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#641E16]">
              {isHi ? 'प्रमुख शहरों का दैनिक पंचांग' : 'City-Wise Daily Vedic Panchang Directory'}
            </h2>
            <p className="text-xs text-[#6B5E54]">
              Local sunrise-exact Tithi, Nakshatra, Abhijit Muhurat, and Rahu Kalam across India &amp; NRI cities.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ['Hindu Calendar 2026', '/hindu-calendar-2026'],
              ['Vivah Muhurat 2026', '/vivah-muhurat-2026'],
              ['Griha Pravesh 2026', '/griha-pravesh-muhurat-2026'],
            ].map(([lbl, p]) => (
              <a
                key={p}
                href={p}
                onClick={(e) => {
                  if (navigate) {
                    e.preventDefault();
                    navigate(p);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#FFF4E5] text-[#641E16] text-xs font-semibold hover:bg-[#D35400] hover:text-white transition-colors"
              >
                {lbl}
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {CITY_PANCHANG_LIST.map((c) => {
            const active = cityPanchang?.slug === c.slug;
            return (
              <a
                key={c.slug}
                href={c.path}
                onClick={(e) => {
                  if (navigate) {
                    e.preventDefault();
                    navigate(c.path);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                  active
                    ? 'bg-[#641E16] text-white border-[#641E16] font-semibold'
                    : 'bg-[#FFFDF9] text-[#4B3F36] border-[#E5D5B8] hover:border-[#D35400] hover:text-[#641E16]'
                }`}
              >
                {c.city}
              </a>
            );
          })}
        </div>
      </section>

      <FreeServiceSeoSection
        title={panchangSeo.editorialTitle}
        subtitle={panchangSeo.editorialSubtitle}
        sections={panchangSeo.sections}
        tableTitle={panchangSeo.tableTitle}
        tableColumns={panchangSeo.tableColumns}
        tableRows={panchangSeo.tableRows}
        faqs={panchangSeo.faqs}
        relatedLinks={panchangSeo.relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};
