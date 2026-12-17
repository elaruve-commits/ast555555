export interface EncyclopediaSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface EncyclopediaTableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface EncyclopediaFaq {
  question: string;
  answer: string;
}

export interface EncyclopediaGuide {
  slug: string;
  path: string;
  category: 'Calendar & Muhurat' | 'Yogas & Doshas' | 'Planetary Transits';
  eyebrow: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  ctaPath: string;
  ctaLabel: string;
  sections: EncyclopediaSection[];
  tableTitle: string;
  tableColumns: [string, string, string];
  tableRows: EncyclopediaTableRow[];
  faqs: EncyclopediaFaq[];
}

export const ENCYCLOPEDIA_GUIDES: EncyclopediaGuide[] = [
  {
    slug: 'hindu-calendar-2026',
    path: '/hindu-calendar-2026',
    category: 'Calendar & Muhurat',
    eyebrow: 'Vikram Samvat 2082–2083 · Swiss Ephemeris Panchang',
    h1: 'Hindu Calendar 2026 — Major Festivals, Ekadashi, Purnima & Grahan Dates',
    subtitle:
      'Authentic Drik Ganita 2026 Hindu festival, Ekadashi Vrat, Purnima, Amavasya, and solar/lunar eclipse guide verified with Swiss Ephemeris planetary longitudes.',
    seoTitle: 'Hindu Calendar 2026 – Festivals, Ekadashi & Purnima Dates',
    seoDescription:
      'Explore the 2026 Hindu Calendar with major Vrat, Ekadashi, Purnima, Amavasya, Navratri, Diwali, and Grahan dates calculated with Vedic Panchang precision.',
    ctaPath: '/panchang',
    ctaLabel: 'Open Live Panchang Engine',
    sections: [
      {
        heading: 'How Drik Ganita Determines Hindu Festivals & Vrat Dates',
        paragraphs: [
          'Traditional Hindu festivals follow the lunar-solar Panchang (Tithi, Nakshatra, and Sankranti) rather than fixed Gregorian dates. Because a lunar Tithi begins and ends based on the exact 12° angular separation between the Sun and Moon, sunrise (Suryodaya) at your city determines the ruling Udaya Tithi.',
          'For Pradosh Vrat, Shivaratri, and Diwali Lakshmi Puja, evening (Pradosh) or midnight (Nishita) Tithi occupancy takes precedence. Always verify your city-specific Suryodaya and Tithi ending time in Today’s Panchang before observing fasts or Sankalpa.',
        ],
        bullets: [
          'Makar Sankranti & Uttarayana: Sun enters sidereal Makara (Capricorn) around 14 January.',
          'Chaitra & Sharad Navratri: Nine sacred nights beginning on Shukla Pratipada of Chaitra and Ashwin.',
          'Shukla & Krishna Ekadashi: Twice-monthly Vishnu Vrat days falling on the 11th lunar Tithi.',
        ],
      },
      {
        heading: 'Purnima, Amavasya & Pitru Paksha Observances',
        paragraphs: [
          'Full Moon (Purnima) dates—including Guru Purnima, Kartik Purnima, and Sharad Purnima—amplify lunar clarity, charity, and Satyanarayan Puja. New Moon (Amavasya) dates support quiet reflection, Pitru Tarpan, and Maa Baglamukhi or Shiva Sadhana.',
        ],
      },
    ],
    tableTitle: 'Key 2026 Vedic Observances & Panchang Anchors',
    tableColumns: ['Observance', 'Lunar / Solar Timing', 'Primary Spiritual Focus'],
    tableRows: [
      { col1: 'Makar Sankranti', col2: 'January (Sidereal Sun enters Makara)', col3: 'Surya Arghya, sesame charity & Uttarayana' },
      { col1: 'Maha Shivaratri', col2: 'Phalguna Krishna Chaturdashi (Nishita)', col3: 'Night-long Shiva Rudrabhisheka & meditation' },
      { col1: 'Chaitra Navratri & Ugadi', col2: 'Chaitra Shukla Pratipada', col3: 'Devi Sadhana & Hindu New Year Samvat' },
      { col1: 'Guru Purnima', col2: 'Ashadha Shukla Purnima', col3: 'Gratitude to Guru lineage & Dakshinamurthy' },
      { col1: 'Sharad Navratri & Dussehra', col2: 'Ashwin Shukla Pratipada – Dashami', col3: 'Nine forms of Durga & Vijayadashami' },
      { col1: 'Diwali (Deepavali)', col2: 'Kartik Amavasya (Pradosh Kaal)', col3: 'Lakshmi-Ganesh Puja & Sri Yantra worship' },
    ],
    faqs: [
      {
        question: 'Why do Ekadashi or festival dates sometimes differ between Delhi, Mumbai, and Toronto?',
        answer: 'Udaya Tithi depends on local sunrise (Suryodaya). Because sunrise in Toronto or London occurs hours after India, a Tithi may begin before sunrise in one city and after sunrise in another.',
      },
      {
        question: 'Does Dasha Marg calculate Panchang for cities outside India?',
        answer: 'Yes. You can select any city worldwide in Today’s Panchang or visit our 50+ dedicated city Panchang pages for exact local Tithi, Rahu Kalam, and Choghadiya.',
      },
      {
        question: 'How should I check auspicious times on festival days?',
        answer: 'Pair Udaya Tithi with Abhijit Muhurat (around solar noon) and Shubh/Amrit/Labh Choghadiya while avoiding Rahu Kalam and Yamaganda.',
      },
    ],
  },
  {
    slug: 'vivah-muhurat-2026',
    path: '/vivah-muhurat-2026',
    category: 'Calendar & Muhurat',
    eyebrow: 'Shubh Vivah Sanskara · Panchang & Kundli Alignment',
    h1: 'Vivah Muhurat 2026 — Auspicious Marriage Dates & Vedic Selection Rules',
    subtitle:
      'Complete Vedic guide to checking 2026 Vivah Muhurat windows using Nakshatra, Tithi, Guru-Shukra Asta (combustion), Chaturmas, and bride-groom Chandra Shuddhi.',
    seoTitle: 'Vivah Muhurat 2026 – Auspicious Hindu Marriage Dates Guide',
    seoDescription:
      'Check auspicious Vivah Muhurat 2026 guidelines: Shubh Nakshatras, Jupiter/Venus combustion rules, Chaturmas breaks, and Lagna Shuddhi for Hindu weddings.',
    ctaPath: '/kundli-matching',
    ctaLabel: 'Check 36-Point Kundli Matching',
    sections: [
      {
        heading: 'Five Classical Pillars of Vivah Muhurat Selection',
        paragraphs: [
          'In classical Muhurta Chintamani and Nirnaya Sindhu, a wedding date is never chosen from a generic calendar alone. Astrologers inspect five core conditions: auspicious Nakshatra (Rohini, Mrigashira, Magha, Uttara Phalguni, Hasta, Swati, Anuradha, Mula, Uttara Ashadha, Uttara Bhadrapada, Revati), clean Tithi avoiding Rikta (4, 9, 14) and Amavasya, and Guru-Shukra Bala.',
          'Whenever Jupiter (Guru) or Venus (Shukra) is combust (Asta) near the Sun, or during the four-month Chaturmas period (Ashadha Shukla Ekadashi to Kartik Shukla Ekadashi), classical Parashari tradition pauses solemnizing new marriages.',
        ],
        bullets: [
          'Chandra Shuddhi & Tara Bala: The wedding Moon must sit favorably from both the bride’s and groom’s Janma Rashi.',
          'Vivah Lagna Shuddhi: Ensuring the 7th house of the wedding chart is free from malefic affliction.',
          'Guna Milan + Navamsa First: Always complete 36-point Ashtakoota matching before locking a banquet date.',
        ],
      },
    ],
    tableTitle: 'Shubh Vivah Nakshatras & Muhurta Checklist',
    tableColumns: ['Muhurta Factor', 'Auspicious Choices', 'Avoid During Vivah'],
    tableRows: [
      { col1: 'Vivah Nakshatras', col2: 'Rohini, Mrigashira, Uttara Phalguni, Hasta, Swati, Anuradha, Revati', col3: 'Ashlesha, Jyeshtha, Ardra, Bharani, Krittika' },
      { col1: 'Lunar Tithi', col2: '2, 3, 5, 7, 10, 11, 12, 13 (Shukla & early Krishna)', col3: 'Amavasya, Rikta (4, 9, 14), Vishti Bhadra' },
      { col1: 'Planetary Strength', col2: 'Direct, non-combust Guru & Shukra', col3: 'Guru Asta, Shukra Asta, Chaturmas, Kharmas' },
      { col1: 'Weekdays (Vara)', col2: 'Monday, Wednesday, Thursday, Friday', col3: 'Saturday & Tuesday (unless special exceptions)' },
    ],
    faqs: [
      {
        question: 'Why should two couples not automatically use the same Vivah Muhurat?',
        answer: 'Each couple has distinct Janma Rashis and Nakshatras. A date auspicious in general may fall on the 4th, 8th, or 12th Moon (Chandra Shuddhi failure) or Vipat/Pratyari Tara for one partner.',
      },
      {
        question: 'Do you provide personalized Vivah Muhurat and Kundli Matching together?',
        answer: 'Yes. You can test compatibility free in Kundli Matching and book a personalized Vivah Muhurat consultation with Ms. Bala or Mr. Rajesh Kaushik.',
      },
      {
        question: 'What is Abhijit or Godhuli Muhurat in Hindu weddings?',
        answer: 'Godhuli (sacred twilight around sunset) and custom Lagna Muhurtas are selected after validating the 7th house and Navamsa strength of the wedding time.',
      },
    ],
  },
  {
    slug: 'griha-pravesh-muhurat-2026',
    path: '/griha-pravesh-muhurat-2026',
    category: 'Calendar & Muhurat',
    eyebrow: 'Vastu Shastra & Griha Pravesh Vidhi',
    h1: 'Griha Pravesh Muhurat 2026 — Auspicious Housewarming Dates & Vastu Rules',
    subtitle:
      'Authentic Vedic guide to 2026 Griha Pravesh Muhurat selection, Sthira Lagna, Vastu Shanti Hawan, and Panchang verification for new homes and offices.',
    seoTitle: 'Griha Pravesh Muhurat 2026 – Housewarming & Vastu Guide',
    seoDescription:
      'Learn how to select an auspicious Griha Pravesh Muhurat in 2026 using Sthira Lagna, Rohini/Pushya/Uttara Nakshatras, and Vastu Shanti Hawan guidelines.',
    ctaPath: '/hawan',
    ctaLabel: 'Book Vastu Shanti & Griha Pravesh Hawan',
    sections: [
      {
        heading: 'Three Types of Griha Pravesh & Core Panchang Rules',
        paragraphs: [
          'Vedic Vastu classifies housewarming into Apoorva (entering a newly built home), Sapoorva (re-entering after long travel or renovation), and Dwandwa (entering after repair from calamity). Newly constructed homes strictly require Apoorva Griha Pravesh during Uttarayana (especially Magh, Phalguna, Vaishakh, and Jyeshtha) with clean Panchaka Shuddhi.',
          'Pandits select a Fixed (Sthira) Lagna—Taurus, Leo, Scorpio, or Aquarius—so the household remains stable and prosperous, while ensuring the 8th house of the Muhurta chart is unoccupied.',
        ],
        bullets: [
          'Best Nakshatras: Rohini, Mrigashira, Uttara Phalguni, Chitra, Anuradha, Uttara Ashadha, Dhanishta, Uttara Bhadrapada, Revati.',
          'Essential Rituals: Kalash Puja, Ganapati Smarana, Vastu Purusha mandala worship, and Navagraha/Vastu Shanti Hawan.',
        ],
      },
    ],
    tableTitle: 'Griha Pravesh 2026 Muhurta Standards',
    tableColumns: ['Element', 'Recommended Standard', 'Why It Matters'],
    tableRows: [
      { col1: 'Ascendant (Lagna)', col2: 'Sthira Lagna (Vrishabha, Simha, Vrishchika, Kumbha)', col3: 'Promotes long-term stability & peace in the home' },
      { col1: 'Nakshatras', col2: 'Rohini, Pushya, Uttara Trio, Anuradha, Revati', col3: 'Nourishing, fixed, and gentle lunar resonance' },
      { col1: 'Lunar Phase', col2: 'Shukla Paksha 2, 3, 5, 7, 10, 11, 12, 13', col3: 'Waxing Moon supports growth and abundance' },
      { col1: 'Hawan Ritual', col2: 'Vastu Shanti + Navagraha Shanti Hawan', col3: 'Harmonizes directional energies & five elements' },
    ],
    faqs: [
      {
        question: 'Can Griha Pravesh be performed during Chaturmas or Pitru Paksha?',
        answer: 'Apoorva (brand-new home) Griha Pravesh is traditionally avoided during Chaturmas, Pitru Paksha, Kharmas, and Rahu Kalam.',
      },
      {
        question: 'Can I book an on-site Pandit for Griha Pravesh in Mohali or Chandigarh?',
        answer: 'Yes. Dasha Marg coordinates verified Vedic Pandits for on-site Griha Pravesh and Vastu Shanti Hawan across Mohali, Chandigarh, and Tricity, or live video Sankalpa globally.',
      },
      {
        question: 'Should boiling milk (Ksheer Ubalna) happen inside the Muhurta window?',
        answer: 'Yes. Lighting the kitchen stove and boiling milk in the Agneya (South-East) zone is performed during the auspicious Muhurta Lagna.',
      },
    ],
  },
  {
    slug: 'hindu-calendar-2027',
    path: '/hindu-calendar-2027',
    category: 'Calendar & Muhurat',
    eyebrow: 'Vikram Samvat 2083–2084 · Swiss Ephemeris Panchang',
    h1: 'Hindu Calendar 2027 — Monthly Ekadashi, Purnima, Sankranti & Grahan Dates',
    subtitle:
      'Complete 2027 Drik Ganita Hindu calendar featuring dynamically calculated monthly Ekadashi Vrat, Purnima, Amavasya, Pradosh, Sankranti, and eclipse timings.',
    seoTitle: 'Hindu Calendar 2027 – Ekadashi, Purnima & Festivals',
    seoDescription:
      'Explore the 2027 Hindu Calendar with exact Ekadashi Vrat, Purnima, Amavasya, Pradosh, Sankranti, Navratri, Diwali, and Grahan dates via Swiss Ephemeris.',
    ctaPath: '/panchang',
    ctaLabel: 'Open Live Panchang Engine',
    sections: [
      {
        heading: '2027 Panchang & Major Festival Anchors',
        paragraphs: [
          'Our 2027 Hindu Calendar is computed directly from sidereal Lahiri Swiss Ephemeris planetary longitudes at Indian Standard Time (06:00 IST Suryodaya reference). Every Shukla and Krishna Ekadashi, Purnima, Amavasya, Pradosh Trayodashi, and Solar Sankranti updates reliably across all 12 months.',
          'For city-specific sunrise variations across Delhi, Mumbai, Mohali, London, Toronto, or New York, always cross-check Udaya Tithi and Rahu Kalam on your local city Panchang page.',
        ],
        bullets: [
          'Includes all 24 Ekadashi fasts, 12 Purnimas, 12 Amavasyas, and 12 Solar Sankrantis.',
          'Tracks all 2027 Surya Grahan and Chandra Grahan syzygy windows with India Sutak clarity.',
        ],
      },
    ],
    tableTitle: '2027 Vedic Calendar Pillars',
    tableColumns: ['Category', 'Astronomical Basis', 'Usage'],
    tableRows: [
      { col1: 'Ekadashi & Pradosh', col2: '11th & 13th Lunar Tithis (12° Sun–Moon arcs)', col3: 'Bi-monthly Vrat & Vishnu/Shiva Sankalpa' },
      { col1: 'Purnima & Amavasya', col2: 'Exact 180° Full Moon & 0° New Moon syzygy', col3: 'Satyanarayan Puja, Tarpan & Devi Sadhana' },
      { col1: '12 Solar Sankrantis', col2: 'Sidereal Sun Rashi ingresses (0°–330°)', col3: 'Makara Uttarayana, Vaisakhi & charity' },
      { col1: '2027 Grahan (Eclipses)', col2: 'Syzygy with Moon latitude inside ecliptic limit', col3: 'Sutak verification, mantra Japa & charity' },
    ],
    faqs: [
      {
        question: 'Are the 2027 Ekadashi and Purnima dates calculated via Swiss Ephemeris?',
        answer: 'Yes. Every 2027 Ekadashi, Purnima, Amavasya, Pradosh, Sankranti, and Eclipse timing on Dasha Marg is computed from Swiss Ephemeris DE/SWIEPH longitudes using Lahiri Ayanamsa.',
      },
      {
        question: 'Do 2027 Solar or Lunar Eclipses require Sutak across India?',
        answer: 'Only eclipses visibly observable from your city trigger traditional Sutak Kaal. Our 2027 Grahan table explicitly notes India visibility for every eclipse.',
      },
      {
        question: 'How do I plan 2027 weddings or housewarming from this calendar?',
        answer: 'Explore our dedicated 2027 Vivah Muhurat and 2027 Griha Pravesh Muhurat tables, then verify personal Chandra Shuddhi via Kundli Matching.',
      },
    ],
  },
  {
    slug: 'vivah-muhurat-2027',
    path: '/vivah-muhurat-2027',
    category: 'Calendar & Muhurat',
    eyebrow: 'Shubh Vivah 2027 · Swiss Ephemeris Selection',
    h1: 'Vivah Muhurat 2027 — Auspicious Marriage Dates & Monthly Filter',
    subtitle:
      'Discover dynamically filtered 2027 Hindu marriage dates checking auspicious Nakshatra, Shukla/Krishna Tithi, non-combust Guru-Shukra, and non-Chaturmas months.',
    seoTitle: 'Vivah Muhurat 2027 – Auspicious Hindu Wedding Dates',
    seoDescription:
      'Check 2027 auspicious Vivah Muhurat dates filtered by Swiss Ephemeris Nakshatra, Tithi, Guru-Shukra strength, Chaturmas breaks, and Kundli Matching rules.',
    ctaPath: '/kundli-matching',
    ctaLabel: 'Run 36-Point Kundli Matching',
    sections: [
      {
        heading: 'How Dasha Marg Filters 2027 Vivah Muhurat Windows',
        paragraphs: [
          'Every candidate wedding date in the 2027 interactive table below passes our strict Panchang screen: excluding Chaturmas (Devshayani Ekadashi to Devutthana Ekadashi), Kharmas (Sun in Dhanu or Meena), Pitru Paksha, eclipse days, and Jupiter or Venus combustion (Asta).',
          'Shortlisted dates honor classical Vivah Nakshatras—Rohini, Mrigashira, Magha, Uttara Trio, Hasta, Swati, Anuradha, Mula, and Revati—giving families an accurate head start before finalizing personalized Lagna.',
        ],
      },
    ],
    tableTitle: '2027 Vivah Muhurat Screening Standards',
    tableColumns: ['Filter Rule', 'Included in 2027 List', 'Excluded Automatically'],
    tableRows: [
      { col1: 'Guru & Shukra Bala', col2: 'Direct brightness beyond Sun combustion orb', col3: 'Venus Asta (<9.5°) & Jupiter Asta (<11°)' },
      { col1: 'Sacred Restraint Windows', col2: 'Magh, Phalguna, Vaishakh, Jyeshtha, Margashirsha', col3: 'Chaturmas, Kharmas, Pitru Paksha, Grahan' },
      { col1: 'Couple Verification', col2: 'Chandra Shuddhi & 7th-house Lagna Shuddhi', col3: 'Nadi Dosha / uncancelled Mangal Dosha' },
    ],
    faqs: [
      {
        question: 'Which months in 2027 have the highest number of Vivah Muhurat dates?',
        answer: 'Late winter through summer (January–June) and post-Devutthana late autumn (November–December) offer the richest Vivah clusters outside Chaturmas and Kharmas.',
      },
      {
        question: 'Is Kundli Matching needed before confirming a 2027 Vivah Muhurat date?',
        answer: 'Yes. Always run 36-point Ashtakoota matching and verify Tara Bala and Chandra Shuddhi for both the bride and groom before locking venues.',
      },
      {
        question: 'Can an astrologer calculate an exact wedding Lagna time in 2027?',
        answer: 'Yes. After shortlisting month candidates, book a consultation with Ms. Bala or Mr. Rajesh Kaushik for Abhijit, Godhuli, or night Saptapadi Lagna.',
      },
    ],
  },
  {
    slug: 'griha-pravesh-muhurat-2027',
    path: '/griha-pravesh-muhurat-2027',
    category: 'Calendar & Muhurat',
    eyebrow: 'Vastu Shastra 2027 · Housewarming Muhurat',
    h1: 'Griha Pravesh Muhurat 2027 — Auspicious Housewarming Dates & Guide',
    subtitle:
      'Monthly 2027 Griha Pravesh Muhurat guide computed via Swiss Ephemeris for Apoorva and Sapoorva housewarming ceremonies with Vastu Shanti Hawan guidelines.',
    seoTitle: 'Griha Pravesh Muhurat 2027 – Auspicious Housewarming Dates',
    seoDescription:
      'Find auspicious Griha Pravesh Muhurat dates in 2027 using Sthira Lagna, Pushya/Rohini Nakshatras, Shukla Tithis, and Vastu Shanti Hawan Panchang rules.',
    ctaPath: '/hawan',
    ctaLabel: 'Book Vastu Shanti Hawan',
    sections: [
      {
        heading: 'Selecting a Peaceful 2027 Housewarming Date',
        paragraphs: [
          'Moving into a new home in 2027 benefits from pairing a clean Shukla Paksha Tithi and Fixed (Sthira) Lagna with gentle Nakshatras like Rohini, Pushya, Anuradha, Uttara Phalguni, or Revati.',
          'Use the dynamic 2027 table below to filter auspicious Griha Pravesh dates by month, and pair your chosen morning with Ganapati Puja, Kalash Sthapana, and Vastu Shanti Hawan.',
        ],
      },
    ],
    tableTitle: '2027 Griha Pravesh Checklist',
    tableColumns: ['Ceremony Pillar', 'Shastric Requirement', 'Benefit'],
    tableRows: [
      { col1: 'Fixed Lagna Window', col2: 'Vrishabha, Simha, Vrishchika, or Kumbha rising', col3: 'Promotes enduring peace & household prosperity' },
      { col1: 'Auspicious Nakshatra', col2: 'Rohini, Mrigashira, Pushya, Uttara Trio, Revati', col3: 'Supports harmony, health & calm transition' },
      { col1: 'Vedic Fire Cleansing', col2: 'Vastu Shanti + Navagraha Hawan on site or live', col3: 'Purifies directional elements before move-in' },
    ],
    faqs: [
      {
        question: 'Can we shift furniture before the 2027 Griha Pravesh Muhurat?',
        answer: 'Essential heavy furniture may be placed earlier, while the auspicious Kalash entry, idol installation, and boiling milk ritual must occur inside the chosen Muhurat.',
      },
      {
        question: 'Which days of the week are avoided for 2027 Griha Pravesh?',
        answer: 'Standard Apoorva Griha Pravesh avoids Tuesdays and Saturdays unless urgent exceptions apply after Nakshatra and Lagna inspection.',
      },
      {
        question: 'Does Dasha Marg provide Pandits for 2027 Griha Pravesh Hawan?',
        answer: 'Yes. Book on-site Pandits across Mohali, Chandigarh, and Tricity, or interactive online Sankalpa guidance worldwide.',
      },
    ],
  },
  {
    slug: 'kaal-sarp-dosh',
    path: '/kaal-sarp-dosh',
    category: 'Yogas & Doshas',
    eyebrow: 'Swiss Ephemeris Rahu-Ketu Axis Check',
    h1: 'Kaal Sarp Dosh — Types, True Degree Rules, Effects & Vedic Remedies',
    subtitle:
      'Clear, non-fear-based Vedic explanation of Kaal Sarp Yoga/Dosha: how the 12 types work, strict longitude containment rules, cancellations, and calm remedies.',
    seoTitle: 'Kaal Sarp Dosh – 12 Types, Cancellation Rules & Remedies',
    seoDescription:
      'Check what Kaal Sarp Dosh really means in Vedic astrology: 12 types from Anant to Sheshnag, strict Rahu-Ketu degree bounds, cancellations, and remedies.',
    ctaPath: '/calculators/kaal-sarp-dosh-calculator',
    ctaLabel: 'Run Free Kaal Sarp Dosh Calculator',
    sections: [
      {
        heading: 'When Is Kaal Sarp Dosh Actually Present in a Kundli?',
        paragraphs: [
          'Kaal Sarp Yoga occurs only when all seven classical planets (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn) lie strictly on one side of the Rahu–Ketu nodal axis by exact astronomical degree—not merely by Rashi sign box.',
          'Even when two planets share the same sign as Rahu or Ketu, if a single planet stands outside the Rahu–Ketu degree arc, it becomes an Ardha (partial) formation rather than full Kaal Sarp.',
        ],
        bullets: [
          'Anant, Kulik, Vasuki, Shankhapal, Padma, Mahapadma, Takshak, Karkotak, Shankhachood, Ghatak, Vishdhar, Sheshnag.',
          'Key Cancellations: Strong Kendra Jupiter, Exalted Lagna Lord, or Budha-Aditya / Gajakesari Yoga frequently converts struggle into extraordinary late-blooming leadership.',
        ],
      },
    ],
    tableTitle: 'Representative Kaal Sarp Types by Rahu–Ketu Houses',
    tableColumns: ['Kaal Sarp Name', 'Rahu / Ketu Axis', 'Primary Life Theme'],
    tableRows: [
      { col1: 'Anant Kaal Sarp', col2: 'House 1 (Rahu) – House 7 (Ketu)', col3: 'Self-identity, independence & partnership balance' },
      { col1: 'Vasuki Kaal Sarp', col2: 'House 3 (Rahu) – House 9 (Ketu)', col3: 'Courage, sibling dynamics & overseas fortune' },
      { col1: 'Padma Kaal Sarp', col2: 'House 5 (Rahu) – House 11 (Ketu)', col3: 'Speculation, intellect, children & networks' },
      { col1: 'Takshak Kaal Sarp', col2: 'House 7 (Rahu) – House 1 (Ketu)', col3: 'Marriage patience & business partnerships' },
      { col1: 'Vishdhar & Sheshnag', col2: 'Houses 11–5 & 12–6', col3: 'Gains, foreign residence & spiritual liberation' },
    ],
    faqs: [
      {
        question: 'Does Kaal Sarp Dosh mean bad luck for life?',
        answer: 'No. Many accomplished leaders, entrepreneurs, and spiritual teachers carry Rahu–Ketu hemmed charts. Timing depends far more on Mahadasha and Ashtakvarga strength.',
      },
      {
        question: 'Does Mean Node vs. True Node change Kaal Sarp results?',
        answer: 'Yes. Near the edge of Rahu or Ketu, switching between Mean Node and True Node in our Kundli engine can determine whether a planet sits inside or outside the nodal arc.',
      },
      {
        question: 'What are calm Vedic remedies for Kaal Sarp Dosh?',
        answer: 'Regular Rudrabhisheka, Maha Mrityunjaya Mantra, Naga-Gayatri recitation, and avoiding impulsive decisions during Rahu Antardasha.',
      },
    ],
  },
  {
    slug: 'mangal-dosha',
    path: '/mangal-dosha',
    category: 'Yogas & Doshas',
    eyebrow: 'Kuja Dosha & Marriage Compatibility',
    h1: 'Mangal Dosha (Kuja Dosha) — Houses, Cancellations & Marriage Matching',
    subtitle:
      'Authentic Parashari analysis of Mangal Dosha from Lagna, Moon, and Venus: when Mars causes friction, 8 classical cancellation rules, and Navamsa (D9) checks.',
    seoTitle: 'Mangal Dosha (Kuja Dosha) – Rules, Cancellations & Remedies',
    seoDescription:
      'Check Mangal Dosha rules in Vedic astrology: houses 1, 2, 4, 7, 8, 12 from Lagna & Moon, classical Kuja Dosha cancellation exceptions, and marriage matching.',
    ctaPath: '/calculators/mangal-dosha-calculator',
    ctaLabel: 'Check Mangal Dosha Free',
    sections: [
      {
        heading: 'Houses That Trigger Mangal Dosha & Why Exceptions Matter',
        paragraphs: [
          'Mars (Mangala) placed in houses 1, 2 (in North Indian tradition), 4, 7, 8, or 12 from the Ascendant (Lagna) or Moon constitutes Mangal Dosha. Because Mars governs assertion, drive, and protective heat, its placement in relationship houses can amplify impatience if unmoderated.',
          'However, classical Jyotish texts emphasize that over half of apparent Mangal Dosha charts are cancelled (Bhanga) by planetary dignity or benefic aspects.',
        ],
        bullets: [
          'Own/Exalted Mars: Mars in Aries, Scorpio, or Capricorn neutralizes harshness.',
          'Jupiter Aspect / Conjunction: Benefic Guru aspecting Mars or the 7th house dissolves Kuja Dosha.',
          'Mutual Matching: Two Manglik charts neutralize each other cleanly.',
        ],
      },
    ],
    tableTitle: 'Mangal Dosha Severity & Cancellation Overview',
    tableColumns: ['Placement', 'Indication', 'Common Cancellation Condition'],
    tableRows: [
      { col1: 'Mars in 1st or 4th', col2: 'Restless domestic drive', col3: 'Cancelled in Cancer/Leo Lagna (Yogakaraka) or Aries/Scorpio' },
      { col1: 'Mars in 7th House', col2: 'Direct, assertive partnership style', col3: 'Cancelled if Capricorn/Aries/Scorpio or aspected by Jupiter' },
      { col1: 'Mars in 8th House', col2: 'Intense emotional & joint-finance themes', col3: 'Neutralized by strong 8th lord, Pisces/Sagittarius, or mutual Manglik' },
      { col1: 'Mars in 12th House', col2: 'High energy & expenditure patterns', col3: 'Cancelled in Taurus/Libra/Pisces/Sagittarius with benefic Venus' },
    ],
    faqs: [
      {
        question: 'Can a Manglik marry a Non-Manglik?',
        answer: 'Yes, if Mangal Dosha is cancelled by own-sign/exaltation dignity, Jupiter’s aspect, Venus strength in D9 Navamsa, or matching Dashas—verified by an experienced astrologer.',
      },
      {
        question: 'Does Mangal Dosha reduce after age 28?',
        answer: 'Maturity and Saturn’s first return (around age 28–30) naturally temper Martian impulsiveness, though the natal house placement remains part of the birth chart.',
      },
      {
        question: 'How does Dasha Marg evaluate Mangal Dosha?',
        answer: 'Our free Kundli Matching and Mangal Dosha Calculator inspect Mars from both Lagna and Moon along with classical cancellation flags.',
      },
    ],
  },
  {
    slug: 'pitra-dosha',
    path: '/pitra-dosha',
    category: 'Yogas & Doshas',
    eyebrow: 'Ancestral Lineage & 9th House Karma',
    h1: 'Pitra Dosha in Kundli — Planetary Combinations, Signs & Peaceful Remedies',
    subtitle:
      'Understand classical Pitra Dosha combinations involving Sun, Rahu, Ketu, Saturn, and the 9th house, along with compassionate Tarpan and Pitri Seva practices.',
    seoTitle: 'Pitra Dosha in Kundli – Causes, Symptoms & Vedic Remedies',
    seoDescription:
      'Learn how Pitra Dosha forms in a Vedic Kundli (Sun-Rahu/Saturn, 9th house afflictions), how to verify it accurately, and peaceful Pitri Tarpan remedies.',
    ctaPath: '/kundli',
    ctaLabel: 'Generate Free Janam Kundli',
    sections: [
      {
        heading: 'Astronomical Signatures of Pitra Dosha in Parashari Jyotish',
        paragraphs: [
          'In Vedic astrology, the 9th house (Dharma, Guru, Pitri) and the Sun (Karaka for father and ancestral vitality) represent paternal and ancestral grace. Pitra Dosha is examined when the Sun or 9th lord is closely conjoined with Rahu, Ketu, or Saturn—or when the 9th house receives severe malefic affliction without Jupiter’s protective aspect.',
          'Rather than viewing Pitra Dosha as a curse, classical texts frame it as unfinished ancestral gratitude or unresolved family responsibilities calling for humility, charity, and Pitri Tarpan.',
        ],
        bullets: [
          'Sun–Rahu or Sun–Ketu Grahan Yoga in the 1st, 5th, 9th, or 10th house.',
          '9th lord placed in 6th, 8th, or 12th house with Rahu/Saturn influence.',
          'Peaceful remedies: Amavasya Tarpan, Pitru Paksha Shraddha, feeding cows/crows/needy elders, and honoring living parents.',
        ],
      },
    ],
    tableTitle: 'Pitra Dosha Indicators & Traditional Remedies',
    tableColumns: ['Chart Factor', 'Classical Significance', 'Balanced Remedy'],
    tableRows: [
      { col1: 'Sun + Rahu / Ketu', col2: 'Eclipsed solar confidence & lineage duty', col3: 'Daily Surya Arghya & Pitri Tarpan on Amavasya' },
      { col1: 'Afflicted 9th House', col2: 'Delayed fortune despite strong effort', col3: 'Donate food/clothes to elders & recite Gayatri' },
      { col1: 'Saturn–Moon / 9th Lord', col2: 'Heavy ancestral accountability', col3: 'Saturday sesame oil lamp & selfless family Seva' },
    ],
    faqs: [
      {
        question: 'Is every Sun–Rahu conjunction Pitra Dosha?',
        answer: 'No. Degree orb, sign dignity, Lagna lord strength, and Jupiter’s aspect determine whether it creates hurdles or boosts unconventional career ambition.',
      },
      {
        question: 'What is the simplest daily remedy for Pitra Dosha?',
        answer: 'Respecting elders, offering morning water to the Sun, and offering food or sesame-water Tarpan on Amavasya.',
      },
      {
        question: 'Can Pitri Shanti or Navagraha Hawan help?',
        answer: 'Yes. Performing Sankalpa-based Vedic Hawan on Amavasya or Pitru Paksha with Gotra recitation brings spiritual clarity and peace.',
      },
    ],
  },
  {
    slug: 'gajakesari-yoga',
    path: '/gajakesari-yoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Parashari Rajayoga & Wealth Formation',
    h1: 'Gajakesari Yoga in Kundli — Rules, Strength Checks & Real Results',
    subtitle:
      'Learn how Jupiter in a Kendra (1, 4, 7, 10) from the Moon creates Gajakesari Yoga, why Shadbala & combustion matter, and when it delivers peak success.',
    seoTitle: 'Gajakesari Yoga in Kundli – Formation, Strength & Effects',
    seoDescription:
      'Discover how Gajakesari Yoga forms when Jupiter occupies a Kendra from the Moon, how Shadbala and Navamsa validate its strength, and when it activates.',
    ctaPath: '/calculators/yoga-calculator',
    ctaLabel: 'Check Yogas in Your Kundli',
    sections: [
      {
        heading: 'How True Gajakesari Yoga Is Verified Beyond Textbook Rules',
        paragraphs: [
          'Gajakesari Yoga—combining the wisdom of an elephant (Gaja) and the courage of a lion (Kesari)—forms when Jupiter (Brihaspati) occupies the 1st, 4th, 7th, or 10th house (Kendra) from the natal Moon.',
          'However, true Parashari strength requires checking whether Jupiter and Moon are free from combustion (Asta), debilitation without Neecha Bhanga, or heavy Rahu/Saturn affliction, and verifying their dignity in the D9 Navamsa chart.',
        ],
        bullets: [
          'Strongest when Jupiter is in Sagittarius, Pisces, or Cancer and Moon is waxing (Shukla Paksha).',
          'Bestows lasting respect, ethical leadership, eloquent speech, and recovery during crises.',
          'Activates most prominently during Jupiter or Moon Mahadasha and Antardasha.',
        ],
      },
    ],
    tableTitle: 'Gajakesari Yoga Strength Matrix',
    tableColumns: ['Condition', 'Effect on Yoga', 'Astrological Insight'],
    tableRows: [
      { col1: 'Jupiter in Cancer/Sagittarius/Pisces', col2: 'Full Rajayoga Expression', col3: 'High wisdom, advisory stature & steady wealth' },
      { col1: 'Waxing Moon + Unafflicted Kendra', col2: 'Emotional & Public Popularity', col3: 'Strong social trust & career resilience' },
      { col1: 'Combust or 6/8/12 from Lagna', col2: 'Moderated Results', col3: 'Success comes later through persistent effort' },
    ],
    faqs: [
      {
        question: 'Does Gajakesari Yoga guarantee instant wealth?',
        answer: 'No Yoga works in isolation. Gajakesari delivers material and reputational growth proportional to Shadbala strength and supportive Dasha timing.',
      },
      {
        question: 'Can Dasha Marg detect Gajakesari Yoga automatically?',
        answer: 'Yes. Both our Free Janam Kundli and Yoga Calculator inspect Jupiter–Moon Kendra geometry along with Shadbala and Navamsa strength.',
      },
      {
        question: 'Which career paths benefit most from Gajakesari Yoga?',
        answer: 'Education, finance, law, medicine, institutional leadership, counseling, and advisory entrepreneurship.',
      },
    ],
  },
  {
    slug: 'shani-gochar-2026',
    path: '/shani-gochar-2026',
    category: 'Planetary Transits',
    eyebrow: 'Live Swiss Ephemeris Saturn Transit',
    h1: 'Shani Gochar 2026 — Saturn Transit Effects, Sade Sati & Dhaiya by Rashi',
    subtitle:
      'Analyze Saturn’s 2026 sidereal transit across all 12 Moon signs: active Sade Sati phases, Kantaka/Ashtama Shani Dhaiya, Ashtakvarga bindus, and steady remedies.',
    seoTitle: 'Shani Gochar 2026 – Saturn Transit Effects on 12 Rashis',
    seoDescription:
      'Check Shani Gochar 2026 sidereal Saturn transit impact on all 12 Moon signs, active Sade Sati and Dhaiya Rashis, Ashtakvarga strength, and Vedic remedies.',
    ctaPath: '/sade-sati-report',
    ctaLabel: 'Generate Free Sade Sati Report',
    sections: [
      {
        heading: 'Sidereal Saturn (Shani) Transit in Meena Rashi',
        paragraphs: [
          'In sidereal Lahiri astrology, Saturn spends roughly 2.5 years in each Rashi, testing structural discipline, patience, and karmic integrity. During Saturn’s sidereal transit in Pisces (Meena Rashi), Aquarius (Kumbha), Pisces (Meena), and Aries (Mesha) Moon signs navigate the Setting, Peak, and Rising phases of Shani Sade Sati respectively.',
          'Meanwhile, Sagittarius (Dhanu) experiences 4th-house Kantaka Shani and Leo (Simha) experiences 8th-house Ashtama Shani Dhaiya. Always inspect Saturn’s Bhinnashtakvarga bindus (4+ bindus indicate constructive growth) before drawing conclusions.',
        ],
      },
    ],
    tableTitle: '2026 Shani Gochar Transit Map (From Chandra Rashi)',
    tableColumns: ['Moon Sign (Chandra Rashi)', 'Saturn Transit House', 'Sade Sati / Dhaiya Status'],
    tableRows: [
      { col1: 'Kumbha (Aquarius)', col2: '2nd from Moon', col3: 'Setting Phase (Last 2.5 yrs of Sade Sati)' },
      { col1: 'Meena (Pisces)', col2: '1st from Moon', col3: 'Peak Phase (Middle 2.5 yrs of Sade Sati)' },
      { col1: 'Mesha (Aries)', col2: '12th from Moon', col3: 'Rising Phase (First 2.5 yrs of Sade Sati)' },
      { col1: 'Dhanu (Sagittarius)', col2: '4th from Moon', col3: 'Kantaka Shani (4th House Dhaiya)' },
      { col1: 'Simha (Leo)', col2: '8th from Moon', col3: 'Ashtama Shani (8th House Dhaiya)' },
    ],
    faqs: [
      {
        question: 'Which Rashis benefit most during Shani Gochar in Pisces?',
        answer: 'Capricorn (3rd house courage), Taurus (11th house steady gains), and Virgo/Libra when natal Saturn is well-placed often see tangible long-term progress.',
      },
      {
        question: 'How do I check my exact Sade Sati phase and Ashtakvarga bindus?',
        answer: 'Use Dasha Marg’s free Sade Sati Report to calculate your exact sidereal Moon degree, live Saturn transit, and 12-house Ashtakvarga bindus.',
      },
      {
        question: 'What are authentic Saturday remedies for Shani Gochar?',
        answer: 'Honoring honest hard work, helping elderly or laboring workers, chanting Hanuman Chalisa, and lighting a sesame oil lamp on Saturday evenings.',
      },
    ],
  },
  {
    slug: 'guru-gochar-2026',
    path: '/guru-gochar-2026',
    category: 'Planetary Transits',
    eyebrow: 'Brihaspati Transit · Sidereal Lahiri Gochar',
    h1: 'Guru Gochar 2026 — Jupiter Transit Effects, Exaltation & Blessings',
    subtitle:
      'Explore Jupiter’s (Brihaspati) 2026 sidereal transit into Cancer (Karka, its exaltation sign) and Gemini, with house-wise effects for career, marriage, and wisdom.',
    seoTitle: 'Guru Gochar 2026 – Jupiter Transit & Exaltation in Cancer',
    seoDescription:
      'Read Guru Gochar 2026 Vedic predictions: Jupiter transiting Gemini and exalted Cancer (Karka), house-by-house blessings for marriage, wealth, and Dharma.',
    ctaPath: '/horoscope',
    ctaLabel: 'View Live Rashi Transits',
    sections: [
      {
        heading: 'Why Jupiter’s Exaltation Transit Is a Major Vedic Milestone',
        paragraphs: [
          'Brihaspati (Jupiter)—the natural Karaka for wisdom, marriage, children, wealth, and spiritual grace—moves through sidereal Mithuna (Gemini) into its sign of supreme exaltation, Karka (Cancer), in 2026.',
          'Whenever exalted Guru occupies the 2nd, 5th, 7th, 9th, or 11th house from your natal Moon (Chandra Rashi) and holds strong Ashtakvarga bindus, it opens golden windows for marriage proposals, educational milestones, home acquisition, and career expansion.',
        ],
      },
    ],
    tableTitle: '2026 Guru Gochar Key Benefic Houses (In Exalted Karka)',
    tableColumns: ['Moon Sign (Chandra Rashi)', 'House from Moon', 'Key Opportunity Window'],
    tableRows: [
      { col1: 'Kanya (Virgo)', col2: '11th House (Labha)', col3: 'Income growth, influential mentors & wishes fulfilled' },
      { col1: 'Vrishchika (Scorpio)', col2: '9th House (Bhagya)', col3: 'Fortune, higher learning, travel & spiritual grace' },
      { col1: 'Makara (Capricorn)', col2: '7th House (Kalatra)', col3: 'Marriage proposals, partnerships & public goodwill' },
      { col1: 'Meena (Pisces)', col2: '5th House (Putra)', col3: 'Creativity, scholarship, children & investments' },
      { col1: 'Mithuna (Gemini)', col2: '2nd House (Dhana)', col3: 'Family harmony, savings & persuasive speech' },
    ],
    faqs: [
      {
        question: 'When does Guru Gochar deliver marriage or career breakthroughs?',
        answer: 'Breakthroughs occur fastest when Jupiter’s transit activates your 1st, 5th, 7th, 9th, or 11th house simultaneously with a supportive Vimshottari Antardasha.',
      },
      {
        question: 'What is Guru Chandal or Jupiter combustion?',
        answer: 'When Jupiter comes very close in longitude to the Sun (Asta), external auspicious ceremonies like Vivah are paused until Jupiter regains brightness.',
      },
      {
        question: 'How can I strengthen Jupiter during Guru Gochar?',
        answer: 'Respect teachers and elders, chant Om Gram Grim Graum Sah Gurave Namah on Thursdays, and check your personalized Varshaphal chart.',
      },
    ],
  },
  {
    slug: 'kemadruma-yoga',
    path: '/kemadruma-yoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Lunar Isolation & Cancellation Rules',
    h1: 'Kemadruma Yoga in Kundli — Rules, 7 Cancellations & Lunar Remedies',
    subtitle:
      'Discover how Kemadruma Yoga forms when houses 2nd and 12th from the Moon are empty, why 90% of charts carry Bhanga (cancellation), and calming Moon remedies.',
    seoTitle: 'Kemadruma Yoga in Kundli – Cancellations & Remedies',
    seoDescription:
      'Understand Kemadruma Yoga in Vedic astrology: empty houses adjacent to Moon, 7 classical cancellation rules (Kemadruma Bhanga), and peaceful Moon remedies.',
    ctaPath: '/calculators/yoga-calculator',
    ctaLabel: 'Check Yogas in Your Kundli',
    sections: [
      {
        heading: 'Why Textbook Kemadruma Is Frequently Cancelled (Bhanga)',
        paragraphs: [
          'Kemadruma Yoga occurs when there are no classical planets (Sun, Rahu, and Ketu excluded) in the 2nd or 12th house from the natal Moon. Textually it signals periods of emotional solitude or self-reliant struggle.',
          'However, Phaladeepika and Brihat Parashara Hora Shastra emphasize that planets in Kendra from Lagna or Moon, or strong Jupiter/Mercury aspects on the Moon, dissolve harshness into focused independent achievement.',
        ],
        bullets: [
          'Bhanga Rule 1: Any planet sitting in a Kendra (1, 4, 7, 10) from Lagna.',
          'Bhanga Rule 2: Benefics Jupiter, Venus, or Mercury conjoining or aspecting the Moon.',
          'Bhanga Rule 3: Full bright Shukla Paksha Moon in Taurus, Cancer, or Pisces.',
        ],
      },
    ],
    tableTitle: 'Kemadruma Bhanga Verification Checklist',
    tableColumns: ['Condition Checked', 'Result', 'Interpretation'],
    tableRows: [
      { col1: 'Planets in 2nd/12th from Moon', col2: 'Zero (excluding Sun/Nodes)', col3: 'Initial Kemadruma trigger present' },
      { col1: 'Jupiter/Venus in Kendra from Moon', col2: 'Active Kemadruma Bhanga', col3: 'Restores support, mentors & emotional resilience' },
      { col1: 'Monday Shiva & Mother Seva', col2: 'Sattvic Remedy', col3: 'Transforms solitude into creative stillness' },
    ],
    faqs: [
      { question: 'Does Kemadruma Yoga cause lifelong poverty?', answer: 'No. When cancelled by Kendra planets or strong Lagna lord, many self-made founders and leaders thrive remarkably.' },
      { question: 'Do Rahu or Ketu next to the Moon prevent Kemadruma?', answer: 'No, nodes and Sun are excluded from classical adjacency counts, though they alter emotional restlessness.' },
      { question: 'How can I check if Kemadruma Yoga is cancelled in my chart?', answer: 'Generate your Free Kundli on Dasha Marg and inspect houses 1, 4, 7, 10 from both Lagna and Moon for supportive planets.' },
    ],
  },
  {
    slug: 'panch-mahapurusha-yoga',
    path: '/panch-mahapurusha-yoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Ruchaka · Bhadra · Hamsa · Malavya · Shasha',
    h1: 'Panch Mahapurusha Yoga — 5 Great Planetary Yogas in Vedic Kundli',
    subtitle:
      'Learn how Mars, Mercury, Jupiter, Venus, and Saturn in Kendra in Own or Exaltation sign form Ruchaka, Bhadra, Hamsa, Malavya, and Shasha Rajayogas.',
    seoTitle: 'Panch Mahapurusha Yoga – 5 Rare Rajayogas & Effects',
    seoDescription:
      'Explore all 5 Panch Mahapurusha Yogas in Vedic astrology: Ruchaka, Bhadra, Hamsa, Malavya, and Shasha—exact Kendra/exaltation rules and career outcomes.',
    ctaPath: '/calculators/yoga-calculator',
    ctaLabel: 'Scan Chart for Mahapurusha Yogas',
    sections: [
      {
        heading: 'The Five Pillars of Classical Parashari Distinction',
        paragraphs: [
          'Unlike ordinary combinations, Panch Mahapurusha Yogas require one of the five physical non-luminary planets (Mars, Mercury, Jupiter, Venus, Saturn) to occupy a Kendra house (1, 4, 7, 10) from Lagna while placed in its own sign, Moolatrikona, or exaltation sign.',
          'For full manifestation, the Yoga-forming planet should avoid combustion (Asta), deep debilitation in Navamsa, or close eclipse by Sun/Rahu.',
        ],
      },
    ],
    tableTitle: 'Five Panch Mahapurusha Yogas',
    tableColumns: ['Yoga & Planet', 'Required Sign in Kendra (1,4,7,10)', 'Core Strengths'],
    tableRows: [
      { col1: 'Ruchaka Yoga (Mars)', col2: 'Aries, Scorpio, or Capricorn', col3: 'Fearless leadership, defense, engineering, vitality' },
      { col1: 'Bhadra Yoga (Mercury)', col2: 'Gemini or Virgo', col3: 'Strategic intellect, commerce, eloquence & scholarship' },
      { col1: 'Hamsa Yoga (Jupiter)', col2: 'Sagittarius, Pisces, or Cancer', col3: 'Ethical wisdom, teaching, wealth & public honor' },
      { col1: 'Malavya Yoga (Venus)', col2: 'Taurus, Libra, or Pisces', col3: 'Arts, luxury, diplomacy & harmonious marriage' },
      { col1: 'Shasha Yoga (Saturn)', col2: 'Capricorn, Aquarius, or Libra', col3: 'Organizational mastery, endurance & administrative rank' },
    ],
    faqs: [
      { question: 'What if Sun or Moon is exalted in a Kendra?', answer: 'Sun and Moon create powerful Raja/Lagna Yogas, though classically Panch Mahapurusha specifically counts Mars through Saturn.' },
      { question: 'Can one Kundli contain more than one Mahapurusha Yoga?', answer: 'Yes—charts with 2 or 3 simultaneous Mahapurusha Yogas often achieve extraordinary institutional or creative stature.' },
      { question: 'When does a Panch Mahapurusha Yoga give its best results?', answer: 'Peak expression unfolds during the Mahadasha or Antardasha of that strong Kendra planet when unobstructed by deep combustion.' },
    ],
  },
  {
    slug: 'budhaditya-yoga',
    path: '/budhaditya-yoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Surya + Budha · Nipuna Intellect Yoga',
    h1: 'Budhaditya Yoga in Kundli — Rules, Combustion & Housewise Results',
    subtitle:
      'Analyze Sun–Mercury conjunction in your birth chart: why degree distance outside deep combustion unlocks sharp leadership, scholarship, and financial skill.',
    seoTitle: 'Budhaditya Yoga in Kundli – Meaning, Combustion & Results',
    seoDescription:
      'Understand Budhaditya Yoga (Sun + Mercury) in Vedic astrology: why combustion degree gap matters, strongest houses (1, 5, 9, 10, 11), and career results.',
    ctaPath: '/kundli',
    ctaLabel: 'Verify Degree Separation in Kundli',
    sections: [
      {
        heading: 'Separation Degree: Separating Common Conjunction From True Yoga',
        paragraphs: [
          'Because Mercury never travels more than ~28° from the Sun, Sun–Mercury conjunction appears in nearly one in three birth charts. Classical astrologers call it true Nipuna / Budhaditya Yoga only when Mercury avoids deep combustion (<3° from Sun), occupies strong houses (1, 4, 5, 9, 10, 11), and sits in Leo, Virgo, Gemini, or Aries.',
        ],
      },
    ],
    tableTitle: 'Budhaditya Yoga Quality Indicators',
    tableColumns: ['Factor', 'High Expression', 'Moderated Expression'],
    tableRows: [
      { col1: 'Sun–Mercury Gap', col2: '5° to 15°+ apart in friendly/own sign', col3: 'Within 1°–2° Cazimi/heavy combustion' },
      { col1: 'Key Houses', col2: '1st, 5th, 9th, 10th, or 11th House', col3: '6th, 8th, or 12th with malefic aspects' },
    ],
    faqs: [
      { question: 'Which careers align with strong Budhaditya Yoga?', answer: 'Finance, advisory law, software architecture, executive communication, research, and institutional management.' },
      { question: 'How do I check if my Mercury is combust?', answer: 'Generate your Swiss Ephemeris Kundli on Dasha Marg—the planetary table marks exact degree difference and Asta flags.' },
      { question: 'Does Budhaditya Yoga still work if Mercury is retrograde?', answer: 'Yes, retrograde Mercury in high Chesta Bala often produces original research ability when sitting outside deep solar eclipse orbs.' },
    ],
  },
  {
    slug: 'chandra-mangal-yoga',
    path: '/chandra-mangal-yoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Chandra + Mangal · Dhana & Drive Yoga',
    h1: 'Chandra Mangal Yoga in Kundli — Wealth, Drive & Emotional Balance',
    subtitle:
      'Explore Moon–Mars conjunction or mutual 7th aspect: when it builds entrepreneurial wealth and real estate, and when to temper impatience.',
    seoTitle: 'Chandra Mangal Yoga – Wealth, Career & Balance Rules',
    seoDescription:
      'Learn how Chandra Mangal Yoga (Moon + Mars) forms in Vedic astrology, how it builds self-made wealth and property, and tips for emotional composure.',
    ctaPath: '/calculators/yoga-calculator',
    ctaLabel: 'Check Your Chart Yogas Free',
    sections: [
      {
        heading: 'Turning Emotional Drive Into Entrepreneurial Success',
        paragraphs: [
          'Chandra Mangal Yoga forms when Moon and Mars conjoin in the same sign or cast mutual 7th aspects across the chart axis. Classically classified as a potent Dhana (wealth) Yoga, it fuels bold financial initiative, commercial trading instincts, and decisive resilience.',
          'For Cancer and Leo Ascendants—or in Capricorn, Taurus, Aries, and Cancer—this Yoga shines brightest; in Scorpio without Jupiter’s cool aspect, mindful breathwork keeps reactions calm.',
        ],
      },
    ],
    tableTitle: 'Chandra Mangal Yoga by Lagna & Sign',
    tableColumns: ['Sign Context', 'Resulting Theme', 'Supportive Habit'],
    tableRows: [
      { col1: 'In Cancer, Taurus, Capricorn, Aries', col2: 'Strong property & enterprise growth', col3: 'Channel bold ambition into long-term assets' },
      { col1: 'With Jupiter Aspect', col2: 'Balanced ethical wealth & wise judgment', col3: 'High public trust in business partnerships' },
    ],
    faqs: [
      { question: 'Does Chandra Mangal Yoga cause relationship friction?', answer: 'Only when Moon–Mars sits unmoderated in the 1st/7th/8th house; Jupiter’s aspect or mature communication turns intensity into loyalty.' },
      { question: 'Is mutual aspect equal to conjunction?', answer: 'Conjunction is the strongest trigger, though Moon–Mars 1/7 opposition also activates entrepreneurial drive.' },
      { question: 'Which planet strengthens Chandra Mangal Yoga harmoniously?', answer: 'A strong waxing Moon or Jupiter’s 5th/9th aspect channels bold financial ambition into steady ethical abundance.' },
    ],
  },
  {
    slug: 'vipareeta-rajayoga',
    path: '/vipareeta-rajayoga',
    category: 'Yogas & Doshas',
    eyebrow: 'Harsha · Sarala · Vimala Rajayoga',
    h1: 'Vipareeta Rajayoga in Kundli — Harsha, Sarala & Vimala Rules',
    subtitle:
      'How lords of Dusthana houses (6, 8, 12) placed in 6th, 8th, or 12th turn adversity into unexpected breakthroughs and resilience.',
    seoTitle: 'Vipareeta Rajayoga – Harsha, Sarala & Vimala Rules',
    seoDescription:
      'Understand Vipareeta Rajayoga in Vedic astrology: Harsha (6th lord in 6/8/12), Sarala (8th lord), and Vimala (12th lord) rules for victory through trials.',
    ctaPath: '/kundli',
    ctaLabel: 'Inspect Your 6/8/12 Lords',
    sections: [
      {
        heading: 'Victory Emerging Out of Adversity',
        paragraphs: [
          'In mathematical logic, two negatives multiply into a positive: when a Dusthana lord (6th, 8th, or 12th house ruler) occupies another Dusthana (6th, 8th, or 12th) while staying unentangled with Lagna/benefics, Harsha, Sarala, or Vimala Vipareeta Rajayoga forms.',
          'People carrying clean Vipareeta Rajayogas often see dramatic breakthroughs immediately after sudden transitions, competitor mistakes, or challenging restructurings—provided the Lagna lord stays reasonably strong.',
        ],
      },
    ],
    tableTitle: 'Three Classical Vipareeta Rajayogas',
    tableColumns: ['Yoga Name', 'Classical Condition', 'Core Gift'],
    tableRows: [
      { col1: 'Harsha Yoga', col2: '6th lord in 6th, 8th, or 12th', col3: 'Victory over rivals, health recovery & steadfastness' },
      { col1: 'Sarala Yoga', col2: '8th lord in 6th, 8th, or 12th', col3: 'Longevity, calm in crisis & sudden legacy/research gains' },
      { col1: 'Vimala Yoga', col2: '12th lord in 6th, 8th, or 12th', col3: 'Financial independence, overseas success & spiritual clarity' },
    ],
    faqs: [
      { question: 'Why is Lagna lord strength still necessary for Vipareeta Rajayoga?', answer: 'Because a strong Lagna ensures the native endures the initial trial smoothly and claims the ensuing rise cleanly.' },
      { question: 'When does Vipareeta Rajayoga trigger?', answer: 'Typically during the Mahadasha or Antardasha of the involved 6th, 8th, or 12th house lord.' },
      { question: 'Which professions thrive under Vipareeta Rajayoga?', answer: 'Turnaround leadership, litigation defense, emergency medicine, crisis management, auditing, and international logistics.' },
    ],
  },
  {
    slug: 'nadi-dosha',
    path: '/nadi-dosha',
    category: 'Yogas & Doshas',
    eyebrow: '8-Point Koota · Ashtakoota Marriage Check',
    h1: 'Nadi Dosha in Kundli Matching — Exceptions, Cancellations & Remedies',
    subtitle:
      'Authentic Ashtakoota analysis of Adi, Madhya, and Antya Nadi matching: why 8 points carry top weight and 4 classical Nadi Dosha cancellations.',
    seoTitle: 'Nadi Dosha in Kundli Matching – Exceptions & Remedies',
    seoDescription:
      'Understand Nadi Dosha (8/36 Ashtakoota points) in Hindu marriage matching: Adi, Madhya, Antya Nadis, classical cancellation exceptions, and practical remedies.',
    ctaPath: '/kundli-matching',
    ctaLabel: 'Run 36-Point Kundli Matching',
    sections: [
      {
        heading: 'Nadi Koota & When Same-Nadi Dosha Is Automatically Cancelled',
        paragraphs: [
          'Nadi Koota carries the highest single score (8 out of 36) in Ashtakoota Guna Milan, reflecting constitutional energy compatibility and progeny vitality across Adi (Vata), Madhya (Pitta), and Antya (Kapha) Nakshatra groups.',
          'Crucially, Muhurta texts forbid blindly rejecting good couples for Nadi Dosha without inspecting classical cancellations (Nadi Dosha Parihara) and checking Jupiter/5th house dignity in both charts.',
        ],
        bullets: [
          'Different Moon Rashi: Same Nakshatra in different Rashis cancels Nadi Dosha in major traditions.',
          'Different Nakshatra Charan/Pada in the same Rashi weakens or cancels friction.',
          'Strong 5th/9th lords and auspicious Tara/Bhakoot soften constitutional overlap.',
        ],
      },
    ],
    tableTitle: 'The Three Nadis Across 27 Nakshatras',
    tableColumns: ['Nadi Group', 'Sample Nakshatras', 'Cancellation Note'],
    tableRows: [
      { col1: 'Adi (Vata)', col2: 'Ashwini, Ardra, Punarvasu, Uttara Phalguni, Hasta, Jyeshtha, Mula', col3: 'Cancelled if Rashis differ or Padas differ cleanly' },
      { col1: 'Madhya (Pitta)', col2: 'Bharani, Mrigashira, Pushya, Purva Phalguni, Chitra, Anuradha', col3: 'Verify 5th house & Jupiter strength before rejecting' },
      { col1: 'Antya (Kapha)', col2: 'Krittika, Rohini, Ashlesha, Magha, Swati, Vishakha, Revati', col3: 'Pairs best with Adi or Madhya Nadi' },
    ],
    faqs: [
      { question: 'Does Dasha Marg detect Nadi Dosha and its cancellations automatically?', answer: 'Yes. Our Free Kundli Matching calculator scores all 8 Ashtakootas including Nadi and highlights exact cancellation conditions.' },
      { question: 'What Vedic remedies support mild Nadi Dosha if marriage proceeds?', answer: 'Maha Mrityunjaya Sankalpa, Swarna/Anna charity before Vivah, and personalized astrologer verification of D9 Navamsa.' },
      { question: 'Why does Nadi carry 8 out of 36 points in Kundli Matching?', answer: 'Nadi reflects subtle Pranic and biological constitution balance (Adi, Madhya, Antya), supporting lasting vitality together.' },
    ],
  },
  {
    slug: 'bhakoot-dosha',
    path: '/bhakoot-dosha',
    category: 'Yogas & Doshas',
    eyebrow: '7-Point Rashi Relationship · Ashtakoota',
    h1: 'Bhakoot Dosha in Kundli Matching — 2/12, 5/9 & 6/8 Rules Explained',
    subtitle:
      'Learn how Janma Rashi geometry affects Bhakoot (7 points), why Rashi Lord friendship cancels Dwirdwadasha or Shadashtaka, and D9 relationship checks.',
    seoTitle: 'Bhakoot Dosha in Kundli Matching – 6/8, 2/12 & Cancellations',
    seoDescription:
      'Explore Bhakoot Dosha (7/36 Ashtakoota points) in Kundli matching: 2/12, 5/9, and 6/8 Rashi pairs, Rashi Lord cancellation exceptions, and Navamsa checks.',
    ctaPath: '/kundli-matching',
    ctaLabel: 'Test Bhakoot & 36-Gun Score',
    sections: [
      {
        heading: 'How Bhakoot Scores Emotional & Lifestyle Alignment',
        paragraphs: [
          'Bhakoot (7 out of 36 points) inspects the zodiacal distance between the bride’s and groom’s Moon signs (Chandra Rashi). Distances of 1/1, 1/7, 3/11, and 4/10 award full 7 points, while 2/12 (Dwirdwadasha), 5/9 (Navapanchama), and 6/8 (Shadashtaka) score zero before cancellation checks.',
          'Whenever both Rashi Lords are identical (e.g., Aries–Scorpio ruled by Mars, or Capricorn–Aquarius ruled by Saturn) or natural friends (like Leo–Capricorn/Aquarius excluded, or Taurus–Libra Venusian pairs), classical Bhakoot Dosha cancels automatically.',
        ],
      },
    ],
    tableTitle: 'Bhakoot Distance & Cancellation Overview',
    tableColumns: ['Rashi Distance', 'Traditional Term', 'Common Cancellation'],
    tableRows: [
      { col1: '1/1, 1/7, 3/11, 4/10', col2: 'Shubha Bhakoot (7/7 Points)', col3: 'Natural domestic harmony & mutual support' },
      { col1: '6/8 Distance', col2: 'Shadashtaka Bhakoot', col3: 'Cancelled if both Rashi lords are same or Mitra (friends)' },
      { col1: '2/12 or 5/9 Distance', col2: 'Dwirdwadasha / Navapanchama', col3: 'Cancelled by Graha Maitri 5/5 & strong Navamsa' },
    ],
    faqs: [
      { question: 'Is 6/8 Shadashtaka Bhakoot always bad for marriage?', answer: 'No—Aries–Scorpio and Taurus–Sagittarius/Libra pairs with identical Rashi lords or strong Graha Maitri score well in practice.' },
      { question: 'Should high Nadi + Graha Maitri override Bhakoot?', answer: 'When Graha Maitri (5/5) and Vasya/Tara hold firm and D9 Navamsa aligns, astrologers evaluate total harmony rather than one score alone.' },
      { question: 'How does Bhakoot differ from Nadi in Ashtakoota matching?', answer: 'Bhakoot inspects emotional and household prosperity harmony between two Moon Rashis, whereas Nadi evaluates Nakshatra constitutional polarity.' },
    ],
  },
  {
    slug: 'guru-chandal-dosha',
    path: '/guru-chandal-dosha',
    category: 'Yogas & Doshas',
    eyebrow: 'Brihaspati + Rahu / Ketu · Degree Check',
    h1: 'Guru Chandal Yoga / Dosha — True Orb Rules, Effects & Remedies',
    subtitle:
      'Clear Parashari analysis of Jupiter–Rahu conjunction: when degree orb blurs traditional counsel and when it sparks unconventional brilliance.',
    seoTitle: 'Guru Chandal Yoga – Jupiter-Rahu Effects & Remedies',
    seoDescription:
      'Check what Guru Chandal Yoga (Jupiter + Rahu/Ketu) means in a Vedic Kundli: exact degree closeness, sign cancellations, career upside, and Thursday remedies.',
    ctaPath: '/kundli',
    ctaLabel: 'Check Jupiter–Rahu Degrees Free',
    sections: [
      {
        heading: 'Evaluating Jupiter–Rahu Conjunction Without Fear',
        paragraphs: [
          'Guru Chandal Yoga occurs when Jupiter and Rahu (or Ketu) share the same sign—especially within a tight 10° longitude orb. Because Jupiter embodies traditional ethics and Rahu breaks conventional boundaries, this pairing creates bold, unorthodox thinkers.',
          'When Jupiter occupies Cancer, Sagittarius, or Pisces—or out-degrees Rahu strongly without 6/8/12 weakness—this very Yoga drives global tech/legal innovation and independent entrepreneurship.',
        ],
      },
    ],
    tableTitle: 'Guru Chandal Assessment Guide',
    tableColumns: ['Chart Detail', 'Challenging Side', 'Constructive Side'],
    tableRows: [
      { col1: 'Tight <6° Orb in Weak Sign', col2: 'Restlessness with mentors or shaky counsel', col3: 'Cultivate truthful integrity & Thursday mantra' },
      { col1: 'Jupiter in Cancer/Sagittarius/Pisces', col2: 'Unconventional path', col3: 'Original research, global advisory & bold vision' },
    ],
    faqs: [
      { question: 'Does Guru Chandal always harm career or marriage?', answer: 'No—only tight orbs in inimical houses during Rahu Dasha test patience; strong Jupiter easily guides Rahu’s creativity.' },
      { question: 'What is a peaceful remedy for Guru Chandal?', answer: 'Chant Vishnu Sahasranama or Gayatri Mantra, respect teachers/elders, and offer yellow chana/turmeric charity on Thursdays.' },
      { question: 'Does Jupiter–Ketu also count as Guru Chandal Yoga?', answer: 'Jupiter–Ketu is often called Ganesha/spiritual Guru Yoga rather than classic Chandal—it inclines toward mystical research and intuition.' },
    ],
  },
  {
    slug: 'grahan-dosha',
    path: '/grahan-dosha',
    category: 'Yogas & Doshas',
    eyebrow: 'Sun/Moon + Rahu/Ketu Conjunction',
    h1: 'Grahan Dosha in Kundli — Solar & Lunar Eclipse Yoga & Remedies',
    subtitle:
      'Understand Sun–Rahu/Ketu and Moon–Rahu/Ketu conjunctions in a birth chart, degree sensitivity, mental clarity, and Shiva-Gayatri remedies.',
    seoTitle: 'Grahan Dosha in Kundli – Causes, Types & Vedic Remedies',
    seoDescription:
      'Learn about Surya and Chandra Grahan Dosha (Sun or Moon with Rahu/Ketu) in a Kundli: exact degree orb rules, emotional effects, and calming remedies.',
    ctaPath: '/kundli',
    ctaLabel: 'Check Sun/Moon Node Distance',
    sections: [
      {
        heading: 'Surya Grahan vs. Chandra Grahan Signatures in Jyotish',
        paragraphs: [
          'When a person is born near an eclipse—or simply with Sun or Moon closely conjoined Rahu/Ketu within ~12°—classical Jyotish calls it Surya Grahan or Chandra Grahan Yoga.',
          'Rather than fearing an eclipse shadow, recognize it as heightened psychic sensitivity and deep drive for authentic recognition. Keeping Guru/Lagna strong and anchoring daily Surya Arghya or Monday Shiva meditation clarifies intuition powerfully.',
        ],
      },
    ],
    tableTitle: 'Grahan Yoga Types & Remedies',
    tableColumns: ['Conjunction', 'Core Sensitivity', 'Steady Vedic Practice'],
    tableRows: [
      { col1: 'Sun + Rahu / Ketu', col2: 'Paternal/authority friction or restless ambition', col3: 'Daily morning Surya Arghya & Gayatri Mantra' },
      { col1: 'Moon + Rahu / Ketu', col2: 'Overthinking or vivid nocturnal worry', col3: 'Monday Shiva Abhisheka, breathwork & silver/water calm' },
    ],
    faqs: [
      { question: 'Does a 20° gap in the same sign still count as severe Grahan Dosha?', answer: 'No—ecliptic shadow intensity fades rapidly beyond 10°–12° orb; always inspect exact degrees.' },
      { question: 'Check upcoming 2026–2027 astronomical eclipses?', answer: 'Explore our dynamic Hindu Calendar 2026 and 2027 Grahan tables.' },
      { question: 'Which Vedic mantra helps both Surya and Chandra Grahan Yoga?', answer: 'Gayatri Mantra at sunrise for Surya–Rahu sensitivity and Maha Mrityunjaya or Om Namah Shivaya on Mondays for Moon–Rahu.' },
    ],
  },
  {
    slug: 'chandra-dosha',
    path: '/chandra-dosha',
    category: 'Yogas & Doshas',
    eyebrow: 'Afflicted Moon · Shani-Moon & Rahu-Moon',
    h1: 'Chandra Dosha (Vish Yoga & Lunar Afflictions) — Causes & Calm Remedies',
    subtitle:
      'Examine Moon–Saturn (Vish Yoga), Moon–Rahu, and waning Moon placements in your Kundli, cancellations by Jupiter, and soothing Monday remedies.',
    seoTitle: 'Chandra Dosha & Vish Yoga in Kundli – Causes & Remedies',
    seoDescription:
      'Explore Chandra Dosha in Vedic astrology: Saturn–Moon (Vish Yoga), Kemadruma, and Rahu–Moon effects on mental peace, plus simple Monday Shiva remedies.',
    ctaPath: '/calculators/moon-phase-calculator',
    ctaLabel: 'Inspect Your Birth Moon Phase',
    sections: [
      {
        heading: 'Transforming Lunar Sensitivity Into Emotional Depth',
        paragraphs: [
          'Chandra Dosha is an umbrella term used when the natal Moon faces tight affliction from Saturn (Vish Yoga), Rahu/Ketu, or sits weak in Amavasya/Scorpio without benefic support. It can manifest as heavy self-doubt or worry during lunar Antardashas.',
          'When aspected by Jupiter or placed in Kendra with a strong Lagna, the same configuration produces unmatched empathy, counseling depth, and resilient research focus.',
        ],
      },
    ],
    tableTitle: 'Lunar Peace & Balancing Guide',
    tableColumns: ['Pattern', 'What Happens', 'Healing Habit'],
    tableRows: [
      { col1: 'Saturn + Moon (Vish Yoga)', col2: 'Cautious temperament & deep responsibility', col3: 'Hanuman Chalisa + Monday milk/rice charity' },
      { col1: 'Weak Waning Moon', col2: 'Fluctuating energy or sleep rhythm', col3: 'Consistent evening wind-down & Chandra Mantra' },
    ],
    faqs: [
      { question: 'Is Vish Yoga (Saturn + Moon) always negative?', answer: 'No! In Taurus, Libra, Capricorn, or Aquarius, or under Jupiter’s 5th/9th aspect, it produces steady realism and deep wisdom.' },
      { question: 'What is the safest universal remedy for Chandra Dosha?', answer: 'Chanting Om Namah Shivaya, caring gently for your mother, and staying hydrated under peaceful daily routines.' },
      { question: 'Can weak Moon be strengthened without gemstones?', answer: 'Yes—Monday Shiva Jalabhisheka, Silver Moon glass water, and peaceful evening pranayama strengthen Chandra gently for all Lagnas.' },
    ],
  },
  {
    slug: 'rajayoga-in-kundli',
    path: '/rajayoga-in-kundli',
    category: 'Yogas & Doshas',
    eyebrow: 'Kendra + Trikona · Dharma-Karmadhipati',
    h1: 'Rajayoga in Kundli — Types, Strength Rules & Activation Timing',
    subtitle:
      'Complete guide to Parashari Rajayogas: Kendra–Trikona connections, Dharma-Karmadhipati (9th–10th), Neecha Bhanga, and Shadbala checks.',
    seoTitle: 'Rajayoga in Kundli – How Kendra-Trikona Yogas Work',
    seoDescription:
      'Learn how Rajayogas form in Vedic astrology: Kendra + Trikona lord links, Dharma-Karmadhipati Yoga, Neecha Bhanga Rajayoga, and Dasha activation timing.',
    ctaPath: '/calculators/yoga-calculator',
    ctaLabel: 'Detect Rajayogas in Your Chart',
    sections: [
      {
        heading: 'How Kendra Action Meets Trikona Grace',
        paragraphs: [
          'In Brihat Parashara Hora Shastra, Kendra houses (1, 4, 7, 10) represent Vishnu Sthana (effort and worldly pillars), while Trikona houses (1, 5, 9) represent Lakshmi Sthana (grace and fortune). Whenever a Kendra lord and Trikona lord conjoin, exchange signs (Parivartana), or mutually aspect each other, a authentic Rajayoga is born.',
          'The crowning example is Dharma–Karmadhipati Yoga (union of 9th and 10th lords), turning principled service into lasting public stature during their Mahadasha–Antardasha.',
        ],
      },
    ],
    tableTitle: 'Premier Rajayoga Signatures',
    tableColumns: ['Rajayoga Type', 'Planetary Mechanism', 'Peak Activation'],
    tableRows: [
      { col1: 'Dharma–Karmadhipati', col2: '9th & 10th lords conjoined, aspecting, or exchanging', col3: 'Career rise, reputation & ethical leadership' },
      { col1: 'Single-Planet Yogakaraka', col2: 'Same planet owns a Kendra & a Trikona (e.g. Mars for Cancer/Leo)', col3: 'Consistent protection across life phases' },
      { col1: 'Neecha Bhanga Rajayoga', col2: 'Debilitated planet cancelled by exaltation/Kendra lord', col3: 'Remarkable rise after overcoming early obstacles' },
    ],
    faqs: [
      { question: 'Why does someone with Rajayoga still wait for results?', answer: 'Rajayoga delivers its peak fruit during the Mahadasha or Antardasha of the Yoga-forming planets, supported by Ashtakvarga transit bindus.' },
      { question: 'Does a 6th, 8th, or 12th lord spoil a Rajayoga?', answer: 'It reduces smoothness unless the planet holds greater Trikona dignity or acts as a Yogakaraka—inspect exact degrees and Shadbala in your Kundli.' },
      { question: 'Can our Yoga Calculator detect Rajayogas automatically?', answer: 'Yes. Run our Free Yoga Calculator or Janam Kundli report to check Dharma-Karmadhipati, Gajakesari, and Mahapurusha Yogas.' },
    ],
  },
];

export const ENCYCLOPEDIA_BY_PATH: Record<string, EncyclopediaGuide> = Object.fromEntries(
  ENCYCLOPEDIA_GUIDES.map((g) => [g.path, g]),
);

export function buildEncyclopediaJsonLd(
  guide: EncyclopediaGuide,
  brandName: string,
  origin: string,
): Record<string, unknown> {
  const url = `${origin}${guide.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.seoDescription,
        articleSection: guide.category,
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: brandName },
        publisher: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${origin}/assets/aistudio/dashamarg2_66bde574.png`,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: guide.category, item: `${origin}/calculators` },
          { '@type': 'ListItem', position: 3, name: guide.h1.split('—')[0].trim(), item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };
}
