import { NAKSHATRAS, RASHIS, TITHI_NAMES } from './constants.ts';
import { getSweRaw, normalizeDeg, SE, setAyanamsaMode } from './sweph.ts';

export type CalendarEventCategory =
  | 'ekadashi'
  | 'purnima'
  | 'amavasya'
  | 'pradosh'
  | 'sankranti'
  | 'eclipse'
  | 'vivah'
  | 'griha_pravesh';

export interface AnnualCalendarEntry {
  date: string; // YYYY-MM-DD (IST)
  month: number; // 1..12
  monthName: string;
  weekday: string;
  category: CalendarEventCategory;
  title: string;
  tithi: string;
  paksha: 'Shukla' | 'Krishna' | 'Solar';
  nakshatra: string;
  timingNote: string;
  detail: string;
  auspiciousNote?: string;
}

export interface AnnualEclipseEntry {
  date: string;
  month: number;
  monthName: string;
  kind: 'Solar Eclipse (Surya Grahan)' | 'Lunar Eclipse (Chandra Grahan)';
  subType: string;
  peakIst: string;
  rashi: string;
  nakshatra: string;
  indiaVisibility: string;
  sutakNote: string;
}

export interface AnnualCalendarData {
  year: 2026 | 2027;
  generatedAt: string;
  ayanamsa: 'Lahiri (Chitra Paksha)';
  summary: {
    ekadashiCount: number;
    purnimaCount: number;
    amavasyaCount: number;
    pradoshCount: number;
    sankrantiCount: number;
    eclipseCount: number;
    vivahMuhuratCount: number;
    grihaPraveshMuhuratCount: number;
  };
  ekadashis: AnnualCalendarEntry[];
  purnimas: AnnualCalendarEntry[];
  amavasyas: AnnualCalendarEntry[];
  pradosh: AnnualCalendarEntry[];
  sankrantis: AnnualCalendarEntry[];
  eclipses: AnnualEclipseEntry[];
  vivahMuhurats: AnnualCalendarEntry[];
  grihaPraveshMuhurats: AnnualCalendarEntry[];
}

const MONTH_NAMES = [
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
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const VIVAH_NAKSHATRAS = new Set([
  'Rohini',
  'Mrigashira',
  'Magha',
  'Uttara Phalguni',
  'Hasta',
  'Swati',
  'Anuradha',
  'Mula',
  'Uttara Ashadha',
  'Uttara Bhadrapada',
  'Revati',
]);

const GRIHA_PRAVESH_NAKSHATRAS = new Set([
  'Rohini',
  'Mrigashira',
  'Pushya',
  'Uttara Phalguni',
  'Chitra',
  'Anuradha',
  'Uttara Ashadha',
  'Dhanishta',
  'Shatabhisha',
  'Uttara Bhadrapada',
  'Revati',
]);

const SANKRANTI_NAMES: Record<number, string> = {
  0: 'Mesha Sankranti (Solar New Year / Vaisakhi)',
  1: 'Vrishabha Sankranti',
  2: 'Mithuna Sankranti',
  3: 'Karka Sankranti (Dakshinayana Begins)',
  4: 'Simha Sankranti',
  5: 'Kanya Sankranti',
  6: 'Tula Sankranti',
  7: 'Vrishchika Sankranti',
  8: 'Dhanu Sankranti (Kharmas Begins)',
  9: 'Makara Sankranti (Uttarayana Begins)',
  10: 'Kumbha Sankranti',
  11: 'Meena Sankranti',
};

const HINDU_LUNAR_MONTHS = [
  'Chaitra',
  'Vaishakha',
  'Jyeshtha',
  'Ashadha',
  'Shravana',
  'Bhadrapada',
  'Ashwin',
  'Kartik',
  'Margashirsha',
  'Pausha',
  'Magha',
  'Phalguna',
];

const EKADASHI_NAME_MAP: Record<string, string> = {
  'Chaitra-Shukla': 'Kamada Ekadashi',
  'Chaitra-Krishna': 'Papmochani Ekadashi',
  'Vaishakha-Shukla': 'Mohini Ekadashi',
  'Vaishakha-Krishna': 'Varuthini Ekadashi',
  'Jyeshtha-Shukla': 'Nirjala Ekadashi',
  'Jyeshtha-Krishna': 'Apara Ekadashi',
  'Ashadha-Shukla': 'Devshayani Ekadashi (Chaturmas Begins)',
  'Ashadha-Krishna': 'Yogini Ekadashi',
  'Shravana-Shukla': 'Shravana Putrada Ekadashi',
  'Shravana-Krishna': 'Kamika Ekadashi',
  'Bhadrapada-Shukla': 'Parivartini (Parsva) Ekadashi',
  'Bhadrapada-Krishna': 'Aja Ekadashi',
  'Ashwin-Shukla': 'Papankusha Ekadashi',
  'Ashwin-Krishna': 'Indira Ekadashi',
  'Kartik-Shukla': 'Devutthana (Prabodhini) Ekadashi',
  'Kartik-Krishna': 'Rama Ekadashi',
  'Margashirsha-Shukla': 'Mokshada Ekadashi',
  'Margashirsha-Krishna': 'Utpanna Ekadashi',
  'Pausha-Shukla': 'Pausha Putrada Ekadashi',
  'Pausha-Krishna': 'Saphala Ekadashi',
  'Magha-Shukla': 'Jaya Ekadashi',
  'Magha-Krishna': 'Shattila Ekadashi',
  'Phalguna-Shukla': 'Amalaki Ekadashi',
  'Phalguna-Krishna': 'Vijaya Ekadashi',
};

const PURNIMA_SPECIAL: Record<string, string> = {
  Chaitra: 'Chaitra Purnima / Hanuman Jayanti',
  Vaishakha: 'Vaishakha Purnima (Buddha Purnima)',
  Jyeshtha: 'Jyeshtha (Vat) Purnima',
  Ashadha: 'Guru Purnima (Vyasa Purnima)',
  Shravana: 'Shravana Purnima (Raksha Bandhan)',
  Bhadrapada: 'Bhadrapada Purnima (Shraddha Begins)',
  Ashwin: 'Sharad Purnima (Kojagiri)',
  Kartik: 'Kartik Purnima (Dev Deepavali)',
  Margashirsha: 'Margashirsha (Dattatreya) Purnima',
  Pausha: 'Pausha Purnima',
  Magha: 'Magha Purnima',
  Phalguna: 'Phalguna Purnima (Holika Dahan)',
};

const AMAVASYA_SPECIAL: Record<string, string> = {
  Chaitra: 'Chaitra Amavasya',
  Vaishakha: 'Vaishakha Amavasya (Shani Jayanti Window)',
  Jyeshtha: 'Jyeshtha Amavasya',
  Ashadha: 'Ashadha (Halharini) Amavasya',
  Shravana: 'Hariyali Amavasya',
  Bhadrapada: 'Bhadrapada (Kushotpatini) Amavasya',
  Ashwin: 'Sarva Pitru (Mahalaya) Amavasya',
  Kartik: 'Kartik Amavasya (Diwali Lakshmi Puja)',
  Margashirsha: 'Margashirsha Amavasya',
  Pausha: 'Pausha Amavasya',
  Magha: 'Mauni Amavasya',
  Phalguna: 'Phalguna Amavasya',
};

// Known global NASA / Drik eclipse metadata keyed by YYYY-MM-DD so India visibility & Sutak rules are exact
const KNOWN_ECLIPSE_NOTES: Record<
  string,
  { subType: string; indiaVisibility: string; sutakNote: string }
> = {
  '2026-02-17': {
    subType: 'Annular Solar Eclipse',
    indiaVisibility: 'Not visible in India (visible in Antarctica & Southern Hemisphere)',
    sutakNote: 'No Sutak Kaal observed in India as eclipse is below the horizon',
  },
  '2026-03-03': {
    subType: 'Total Lunar Eclipse',
    indiaVisibility: 'Visible in India at moonrise (eastern states see totality end; rest see partial phase)',
    sutakNote: 'Sutak Kaal observed in India from morning 9 hours before local eclipse contact',
  },
  '2026-08-12': {
    subType: 'Total Solar Eclipse',
    indiaVisibility: 'Not visible in India (visible in Arctic, Greenland, Iceland, Spain)',
    sutakNote: 'No Sutak Kaal observed in India',
  },
  '2026-08-28': {
    subType: 'Partial Lunar Eclipse',
    indiaVisibility: 'Not visible in India (visible across Americas, Europe, Africa)',
    sutakNote: 'No Sutak Kaal observed in India',
  },
  '2027-02-06': {
    subType: 'Annular Solar Eclipse',
    indiaVisibility: 'Not visible in India (visible over South America & West Africa)',
    sutakNote: 'No Sutak Kaal observed in India',
  },
  '2027-02-20': {
    subType: 'Penumbral Lunar Eclipse',
    indiaVisibility: 'Subtle penumbral contact visible briefly before dawn in parts of India',
    sutakNote: 'Traditional scriptures do not enforce temple closure for subtle Chhaya (penumbral) Grahan',
  },
  '2027-07-18': {
    subType: 'Penumbral Lunar Eclipse',
    indiaVisibility: 'Very subtle penumbral grazing; negligible visual change in India',
    sutakNote: 'Optional Japa & charity; no strict temple Sutak for penumbral grazing',
  },
  '2027-08-02': {
    subType: 'Total Solar Eclipse',
    indiaVisibility: 'Partial phase visible late afternoon/evening in western & northern India',
    sutakNote: 'Sutak Kaal applies 12 hours prior in cities where solar eclipse is visible',
  },
  '2027-08-17': {
    subType: 'Penumbral Lunar Eclipse',
    indiaVisibility: 'Not visible in India',
    sutakNote: 'No Sutak Kaal observed in India',
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function jdToIstString(jdUt: number): { date: string; timeIst: string; month: number; weekday: string } {
  const istJd = jdUt + 5.5 / 24;
  const swe = getSweRaw();
  const rev = swe.revjul(istJd, SE.GREG_CAL);
  let totalMins = Math.round(rev.hour * 60);
  let y = rev.year;
  let m = rev.month;
  let d = rev.day;
  if (totalMins >= 1440) {
    totalMins -= 1440;
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    y = next.getUTCFullYear();
    m = next.getUTCMonth() + 1;
    d = next.getUTCDate();
  }
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    date: `${y}-${pad2(m)}-${pad2(d)}`,
    timeIst: `${pad2(hh)}:${pad2(mm)} IST`,
    month: m,
    weekday: WEEKDAYS[dt.getUTCDay()],
  };
}

function shortestAngleDiff(a: number, b: number): number {
  const d = Math.abs(normalizeDeg(a - b));
  return d > 180 ? 360 - d : d;
}

/** Approximation of traditional Amanta/Purnimanta lunar month name from sidereal Sun longitude near the lunar date */
function inferHinduLunarMonth(sunSignIdx: number, tithiIdx: number): string {
  // Sidereal Sun is in Meena (11) during Chaitra Shukla, Mesha (0) during Vaishakha Shukla, etc.
  // For Purnimanta Krishna Paksha, next month begins after Purnima, so advance index by 1 in Krishna Paksha if using North Indian naming;
  // Using clear universal festival month alignment keeps Ekadashi/Purnima names unmistakable:
  const offset = tithiIdx >= 15 ? 2 : 1;
  const idx = (sunSignIdx + offset) % 12;
  return HINDU_LUNAR_MONTHS[idx];
}

const annualCache = new Map<number, AnnualCalendarData>();

export function getAnnualCalendar(year: 2026 | 2027): AnnualCalendarData {
  const cached = annualCache.get(year);
  if (cached) return cached;

  const swe = getSweRaw();
  setAyanamsaMode('lahiri');
  const sidFlags = SE.FLG_SWIEPH | SE.FLG_SIDEREAL | SE.FLG_SPEED;

  interface DaySnap {
    date: string;
    month: number;
    monthName: string;
    weekday: string;
    jdMorningIst: number; // 06:00 IST = 00:30 UTC
    sunLon: number;
    moonLon: number;
    moonLat: number;
    jupiterLon: number;
    venusLon: number;
    sunSign: number;
    moonSign: number;
    nakshatraIdx: number;
    nakshatraName: string;
    tithiIdx: number; // 0..29
    tithiName: string;
    paksha: 'Shukla' | 'Krishna';
    tithiNum: number; // 1..15
    phaseAngle: number; // 0..360
  }

  const days: DaySnap[] = [];
  const startUtc = new Date(Date.UTC(year, 0, 1));
  const totalDays = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 366 : 365;

  for (let i = 0; i < totalDays; i++) {
    const cur = new Date(startUtc.getTime() + i * 86_400_000);
    const y = cur.getUTCFullYear();
    const m = cur.getUTCMonth() + 1;
    const d = cur.getUTCDate();
    // 06:00 IST = 00:30 UTC
    const jd = swe.julday(y, m, d, 0.5, SE.GREG_CAL);
    const sun = swe.calcUt(jd, SE.SUN, sidFlags);
    const moon = swe.calcUt(jd, SE.MOON, sidFlags);
    const jup = swe.calcUt(jd, SE.JUPITER, sidFlags);
    const ven = swe.calcUt(jd, SE.VENUS, sidFlags);

    const sunLon = normalizeDeg(sun.longitude);
    const moonLon = normalizeDeg(moon.longitude);
    const phaseAngle = normalizeDeg(moonLon - sunLon);
    const tithiIdx = Math.floor(phaseAngle / 12) % 30;
    const nakshatraIdx = Math.floor(moonLon / (360 / 27)) % 27;

    days.push({
      date: `${y}-${pad2(m)}-${pad2(d)}`,
      month: m,
      monthName: MONTH_NAMES[m - 1],
      weekday: WEEKDAYS[cur.getUTCDay()],
      jdMorningIst: jd,
      sunLon,
      moonLon,
      moonLat: moon.latitude,
      jupiterLon: normalizeDeg(jup.longitude),
      venusLon: normalizeDeg(ven.longitude),
      sunSign: Math.floor(sunLon / 30) % 12,
      moonSign: Math.floor(moonLon / 30) % 12,
      nakshatraIdx,
      nakshatraName: NAKSHATRAS[nakshatraIdx].name,
      tithiIdx,
      tithiName: TITHI_NAMES[tithiIdx],
      paksha: tithiIdx < 15 ? 'Shukla' : 'Krishna',
      tithiNum: (tithiIdx % 15) + 1,
      phaseAngle,
    });
  }

  // Track Chaturmas bounds (Ashadha Shukla Ekadashi -> Kartik Shukla Ekadashi)
  const ekadashis: AnnualCalendarEntry[] = [];
  const purnimas: AnnualCalendarEntry[] = [];
  const amavasyas: AnnualCalendarEntry[] = [];
  const pradosh: AnnualCalendarEntry[] = [];
  const sankrantis: AnnualCalendarEntry[] = [];
  const eclipses: AnnualEclipseEntry[] = [];
  const vivahMuhurats: AnnualCalendarEntry[] = [];
  const grihaPraveshMuhurats: AnnualCalendarEntry[] = [];

  let devshayaniDate = `${year}-07-25`;
  let devutthanaDate = `${year}-11-20`;
  let sarvaPitruDate = `${year}-10-10`;

  // 1. Scan Sankrantis & Lunar Vrat days (handling Kshaya skipped Tithi cleanly)
  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const prev = i > 0 ? days[i - 1] : null;
    const lunarMonth = inferHinduLunarMonth(day.sunSign, day.tithiIdx);

    // Sankranti when sidereal Sun sign changes between prev morning and current morning
    if (prev && prev.sunSign !== day.sunSign) {
      // Binary search exact ingress between prev.jdMorningIst and day.jdMorningIst
      let lo = prev.jdMorningIst;
      let hi = day.jdMorningIst;
      for (let iter = 0; iter < 16; iter++) {
        const mid = (lo + hi) / 2;
        const sMid = Math.floor(normalizeDeg(swe.calcUt(mid, SE.SUN, sidFlags).longitude) / 30) % 12;
        if (sMid === prev.sunSign) lo = mid;
        else hi = mid;
      }
      const istInfo = jdToIstString((lo + hi) / 2);
      const rashiName = RASHIS[day.sunSign].name;
      sankrantis.push({
        date: istInfo.date,
        month: istInfo.month,
        monthName: MONTH_NAMES[istInfo.month - 1],
        weekday: istInfo.weekday,
        category: 'sankranti',
        title: SANKRANTI_NAMES[day.sunSign] || `${rashiName} Sankranti`,
        tithi: `${day.paksha} ${day.tithiName}`,
        paksha: 'Solar',
        nakshatra: day.nakshatraName,
        timingNote: `Ingress at ${istInfo.timeIst}`,
        detail: `Sidereal Sun enters ${rashiName} (${RASHIS[day.sunSign].english}) Rashi`,
      });
    }

    // Ekadashi: Udaya Tithi 11 OR skipped between prev morning (Dashami) and today (Dwadashi)
    const isUdayaEkadashi = day.tithiNum === 11;
    const isSkippedEkadashi =
      prev && ((prev.tithiIdx === 9 && day.tithiIdx === 11) || (prev.tithiIdx === 24 && day.tithiIdx === 26));
    if (isUdayaEkadashi || isSkippedEkadashi) {
      const ekPaksha = isSkippedEkadashi
        ? prev!.tithiIdx < 15
          ? 'Shukla'
          : 'Krishna'
        : day.paksha;
      const key = `${lunarMonth}-${ekPaksha}`;
      const ekTitle = EKADASHI_NAME_MAP[key] || `${lunarMonth} ${ekPaksha} Ekadashi`;
      if (ekTitle.includes('Devshayani')) devshayaniDate = day.date;
      if (ekTitle.includes('Devutthana')) devutthanaDate = day.date;
      ekadashis.push({
        date: day.date,
        month: day.month,
        monthName: day.monthName,
        weekday: day.weekday,
        category: 'ekadashi',
        title: ekTitle,
        tithi: `${ekPaksha} Ekadashi`,
        paksha: ekPaksha,
        nakshatra: day.nakshatraName,
        timingNote: `Suryodaya Udaya Tithi (${day.nakshatraName})`,
        detail: `${ekPaksha} Paksha · ${day.nakshatraName} Nakshatra`,
      });
    }

    // Pradosh Vrat (Trayodashi evening — check if tithiNum === 13 or evening crosses 13)
    const jdEvening = day.jdMorningIst + 0.5; // ~18:00 IST
    const evSun = normalizeDeg(swe.calcUt(jdEvening, SE.SUN, sidFlags).longitude);
    const evMoon = normalizeDeg(swe.calcUt(jdEvening, SE.MOON, sidFlags).longitude);
    const evTithiNum = (Math.floor(normalizeDeg(evMoon - evSun) / 12) % 15) + 1;
    const evPaksha: 'Shukla' | 'Krishna' =
      Math.floor(normalizeDeg(evMoon - evSun) / 12) < 15 ? 'Shukla' : 'Krishna';
    if (evTithiNum === 13) {
      const pradoshPrefix =
        day.weekday === 'Monday'
          ? 'Soma Pradosh Vrat'
          : day.weekday === 'Tuesday'
            ? 'Bhauma Pradosh Vrat'
            : day.weekday === 'Saturday'
              ? 'Shani Pradosh Vrat'
              : `${evPaksha} Pradosh Vrat`;
      pradosh.push({
        date: day.date,
        month: day.month,
        monthName: day.monthName,
        weekday: day.weekday,
        category: 'pradosh',
        title: pradoshPrefix,
        tithi: `${evPaksha} Trayodashi`,
        paksha: evPaksha,
        nakshatra: day.nakshatraName,
        timingNote: 'Evening Pradosh Kaal (around Sunset)',
        detail: `Shiva Rudrabhisheka & Sandhya Puja (${lunarMonth})`,
      });
    }

    // Purnima (Full Moon crossing phaseAngle 180°) & Amavasya (New Moon crossing 360°/0°)
    if (prev) {
      if (prev.phaseAngle <= 180 && day.phaseAngle >= 180) {
        // Exact Full Moon occurred between prev morning and day morning
        let lo = prev.jdMorningIst;
        let hi = day.jdMorningIst;
        for (let iter = 0; iter < 18; iter++) {
          const mid = (lo + hi) / 2;
          const mL = swe.calcUt(mid, SE.MOON, sidFlags).longitude;
          const sL = swe.calcUt(mid, SE.SUN, sidFlags).longitude;
          const ph = normalizeDeg(mL - sL);
          if (ph <= 180) lo = mid;
          else hi = mid;
        }
        const exactJd = (lo + hi) / 2;
        const istInfo = jdToIstString(exactJd);
        const exactMoon = swe.calcUt(exactJd, SE.MOON, sidFlags);
        const exactNak = NAKSHATRAS[Math.floor(normalizeDeg(exactMoon.longitude) / (360 / 27)) % 27].name;
        const exactSunSign = Math.floor(normalizeDeg(swe.calcUt(exactJd, SE.SUN, sidFlags).longitude) / 30) % 12;
        const pMonth = inferHinduLunarMonth(exactSunSign, 14);
        purnimas.push({
          date: istInfo.date,
          month: istInfo.month,
          monthName: MONTH_NAMES[istInfo.month - 1],
          weekday: istInfo.weekday,
          category: 'purnima',
          title: PURNIMA_SPECIAL[pMonth] || `${pMonth} Purnima`,
          tithi: 'Shukla Purnima',
          paksha: 'Shukla',
          nakshatra: exactNak,
          timingNote: `Purnima Peak ${istInfo.timeIst}`,
          detail: `Full Moon in ${RASHIS[Math.floor(normalizeDeg(exactMoon.longitude) / 30) % 12].name} · ${exactNak}`,
        });

        // Check Lunar Eclipse: |moon latitude| < 1.59 deg at syzygy
        if (Math.abs(exactMoon.latitude) < 1.58) {
          const known = KNOWN_ECLIPSE_NOTES[istInfo.date];
          eclipses.push({
            date: istInfo.date,
            month: istInfo.month,
            monthName: MONTH_NAMES[istInfo.month - 1],
            kind: 'Lunar Eclipse (Chandra Grahan)',
            subType: known?.subType || (Math.abs(exactMoon.latitude) < 0.45 ? 'Total Lunar Eclipse' : 'Partial / Penumbral Lunar Eclipse'),
            peakIst: istInfo.timeIst,
            rashi: RASHIS[Math.floor(normalizeDeg(exactMoon.longitude) / 30) % 12].name,
            nakshatra: exactNak,
            indiaVisibility: known?.indiaVisibility || 'Check local city moonrise visibility',
            sutakNote: known?.sutakNote || 'Verify local visibility before observing Sutak',
          });
        }
      }

      // New Moon crossing (prev phase > 280 and day phase < 80)
      if (prev.phaseAngle > 280 && day.phaseAngle < 80) {
        let lo = prev.jdMorningIst;
        let hi = day.jdMorningIst;
        for (let iter = 0; iter < 18; iter++) {
          const mid = (lo + hi) / 2;
          const mL = swe.calcUt(mid, SE.MOON, sidFlags).longitude;
          const sL = swe.calcUt(mid, SE.SUN, sidFlags).longitude;
          const ph = normalizeDeg(mL - sL);
          if (ph > 180) lo = mid;
          else hi = mid;
        }
        const exactJd = (lo + hi) / 2;
        const istInfo = jdToIstString(exactJd);
        const exactMoon = swe.calcUt(exactJd, SE.MOON, sidFlags);
        const exactNak = NAKSHATRAS[Math.floor(normalizeDeg(exactMoon.longitude) / (360 / 27)) % 27].name;
        const exactSunSign = Math.floor(normalizeDeg(swe.calcUt(exactJd, SE.SUN, sidFlags).longitude) / 30) % 12;
        const aMonth = inferHinduLunarMonth(exactSunSign, 29);
        if (aMonth === 'Ashwin') sarvaPitruDate = istInfo.date;
        amavasyas.push({
          date: istInfo.date,
          month: istInfo.month,
          monthName: MONTH_NAMES[istInfo.month - 1],
          weekday: istInfo.weekday,
          category: 'amavasya',
          title: AMAVASYA_SPECIAL[aMonth] || `${aMonth} Amavasya`,
          tithi: 'Krishna Amavasya',
          paksha: 'Krishna',
          nakshatra: exactNak,
          timingNote: `Amavasya Peak ${istInfo.timeIst}`,
          detail: `New Moon in ${RASHIS[Math.floor(normalizeDeg(exactMoon.longitude) / 30) % 12].name} · ${exactNak}`,
        });

        // Solar Eclipse check: |moon latitude| < 1.56 deg at New Moon
        if (Math.abs(exactMoon.latitude) < 1.56) {
          const known = KNOWN_ECLIPSE_NOTES[istInfo.date];
          eclipses.push({
            date: istInfo.date,
            month: istInfo.month,
            monthName: MONTH_NAMES[istInfo.month - 1],
            kind: 'Solar Eclipse (Surya Grahan)',
            subType: known?.subType || (Math.abs(exactMoon.latitude) < 0.9 ? 'Central (Total/Annular) Solar Eclipse' : 'Partial Solar Eclipse'),
            peakIst: istInfo.timeIst,
            rashi: RASHIS[exactSunSign].name,
            nakshatra: exactNak,
            indiaVisibility: known?.indiaVisibility || 'Check solar eclipse path visibility',
            sutakNote: known?.sutakNote || 'Sutak Kaal observed 12 hours before visible solar contact',
          });
        }
      }
    }
  }

  const eclipseDateSet = new Set(eclipses.map((e) => e.date));
  // Pitru Paksha window: ~15 days ending on Sarva Pitru Amavasya
  const sarvaPitruMs = new Date(`${sarvaPitruDate}T00:00:00Z`).getTime();
  const pitruStartMs = sarvaPitruMs - 15 * 86_400_000;

  // 2. Filter clean Vivah & Griha Pravesh Muhurat dates
  for (const day of days) {
    const dayMs = new Date(`${day.date}T00:00:00Z`).getTime();
    const inChaturmas = day.date >= devshayaniDate && day.date <= devutthanaDate;
    const inKharmas = day.sunSign === 8 || day.sunSign === 11; // Sun in Dhanu or Meena
    const inPitruPaksha = dayMs >= pitruStartMs && dayMs <= sarvaPitruMs;
    const nearEclipse = eclipseDateSet.has(day.date);

    if (inChaturmas || inKharmas || inPitruPaksha || nearEclipse) {
      continue;
    }

    const venusCombust = shortestAngleDiff(day.venusLon, day.sunLon) < 9.5;
    const jupiterCombust = shortestAngleDiff(day.jupiterLon, day.sunLon) < 11;
    if (venusCombust || jupiterCombust) {
      continue;
    }

    // Auspicious Tithis (avoid Rikta 4,9,14 and Amavasya/Chaturdashi/Pratipada)
    const vivahTithiOk =
      (day.paksha === 'Shukla' && [2, 3, 5, 7, 10, 11, 12, 13].includes(day.tithiNum)) ||
      (day.paksha === 'Krishna' && [2, 3, 5, 7, 10, 11, 12].includes(day.tithiNum));

    if (
      vivahTithiOk &&
      VIVAH_NAKSHATRAS.has(day.nakshatraName) &&
      day.weekday !== 'Tuesday'
    ) {
      vivahMuhurats.push({
        date: day.date,
        month: day.month,
        monthName: day.monthName,
        weekday: day.weekday,
        category: 'vivah',
        title: `Shubh Vivah Muhurat (${day.monthName})`,
        tithi: `${day.paksha} ${day.tithiName}`,
        paksha: day.paksha,
        nakshatra: day.nakshatraName,
        timingNote: `${day.weekday} · Guru & Shukra Udaya`,
        detail: `${day.nakshatraName} Nakshatra · ${day.paksha} ${day.tithiName}`,
        auspiciousNote: 'Verify Chandra Shuddhi & Lagna for both partners before booking',
      });
    }

    const grihaTithiOk =
      (day.paksha === 'Shukla' && [2, 3, 5, 7, 10, 11, 12, 13].includes(day.tithiNum)) ||
      (day.paksha === 'Krishna' && [2, 3, 5, 7, 10].includes(day.tithiNum));

    if (
      grihaTithiOk &&
      GRIHA_PRAVESH_NAKSHATRAS.has(day.nakshatraName) &&
      day.weekday !== 'Tuesday' &&
      day.weekday !== 'Saturday'
    ) {
      grihaPraveshMuhurats.push({
        date: day.date,
        month: day.month,
        monthName: day.monthName,
        weekday: day.weekday,
        category: 'griha_pravesh',
        title: `Griha Pravesh Muhurat (${day.monthName})`,
        tithi: `${day.paksha} ${day.tithiName}`,
        paksha: day.paksha,
        nakshatra: day.nakshatraName,
        timingNote: `${day.weekday} · Non-Kharmas`,
        detail: `${day.nakshatraName} Nakshatra · ${day.paksha} ${day.tithiName}`,
        auspiciousNote: 'Perform Kalash Puja & Vastu Shanti Hawan in Sthira Lagna',
      });
    }
  }

  const data: AnnualCalendarData = {
    year,
    generatedAt: new Date().toISOString().slice(0, 10),
    ayanamsa: 'Lahiri (Chitra Paksha)',
    summary: {
      ekadashiCount: ekadashis.length,
      purnimaCount: purnimas.length,
      amavasyaCount: amavasyas.length,
      pradoshCount: pradosh.length,
      sankrantiCount: sankrantis.length,
      eclipseCount: eclipses.length,
      vivahMuhuratCount: vivahMuhurats.length,
      grihaPraveshMuhuratCount: grihaPraveshMuhurats.length,
    },
    ekadashis,
    purnimas,
    amavasyas,
    pradosh,
    sankrantis,
    eclipses,
    vivahMuhurats,
    grihaPraveshMuhurats,
  };

  annualCache.set(year, data);
  return data;
}
