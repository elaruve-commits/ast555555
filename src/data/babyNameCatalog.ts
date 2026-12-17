export interface BabyNakshatraResult {
  moonLongitude: number;
  nakshatraName: string;
  nakshatraHindi: string;
  pada: number;
  ruler: string;
  deity: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  moonSign: string;
  birthSyllable: string;
  allPadaSyllables: string[];
  navamsaSign: string;
}

export interface BabyNameEntry {
  name: string;
  hindiName?: string;
  gender: 'boy' | 'girl' | 'unisex';
  syllable: string;
  meaning: string;
  rashi: string;
  nakshatra: string;
  padaHint?: number;
  numerologyNumber: number;
  deity?: string;
}

export interface NakshatraPadaInfo {
  index: number;
  name: string;
  hindiName: string;
  rashi: string;
  ruler: string;
  deity: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  padas: [
    { pada: 1; syllable: string; rashiNavamsa: string },
    { pada: 2; syllable: string; rashiNavamsa: string },
    { pada: 3; syllable: string; rashiNavamsa: string },
    { pada: 4; syllable: string; rashiNavamsa: string },
  ];
}

export const NAKSHATRA_PADAS_DATA: NakshatraPadaInfo[] = [
  {
    index: 1,
    name: 'Ashwini',
    hindiName: 'अश्विनी',
    rashi: 'Mesha (Aries)',
    ruler: 'Ketu',
    deity: 'Ashwini Kumaras',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Chu', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Che', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Cho', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'La', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 2,
    name: 'Bharani',
    hindiName: 'भरणी',
    rashi: 'Mesha (Aries)',
    ruler: 'Venus (Shukra)',
    deity: 'Yama Dharma Raja',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Li', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Lu', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Le', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Lo', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 3,
    name: 'Krittika',
    hindiName: 'कृत्तिका',
    rashi: 'Mesha / Vrishabha',
    ruler: 'Sun (Surya)',
    deity: 'Agni Dev',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'A', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'I', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'U', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'E', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 4,
    name: 'Rohini',
    hindiName: 'रोहिणी',
    rashi: 'Vrishabha (Taurus)',
    ruler: 'Moon (Chandra)',
    deity: 'Prajapati Brahma',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'O', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Va', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Vi', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Vu', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 5,
    name: 'Mrigashira',
    hindiName: 'मृगशिरा',
    rashi: 'Vrishabha / Mithuna',
    ruler: 'Mars (Mangal)',
    deity: 'Soma',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Ve', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Vo', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Ka', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Ki', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 6,
    name: 'Ardra',
    hindiName: 'आर्द्रा',
    rashi: 'Mithuna (Gemini)',
    ruler: 'Rahu',
    deity: 'Rudra',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Ku', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Gha', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Ng', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Chha', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 7,
    name: 'Punarvasu',
    hindiName: 'पुनर्वसु',
    rashi: 'Mithuna / Karka',
    ruler: 'Jupiter (Guru)',
    deity: 'Aditi (Cosmic Mother)',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Ke', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Ko', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Ha', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Hi', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 8,
    name: 'Pushya',
    hindiName: 'पुष्य',
    rashi: 'Karka (Cancer)',
    ruler: 'Saturn (Shani)',
    deity: 'Brihaspati',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Hu', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'He', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Ho', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Da', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 9,
    name: 'Ashlesha',
    hindiName: 'आश्लेषा',
    rashi: 'Karka (Cancer)',
    ruler: 'Mercury (Budha)',
    deity: 'Nagas (Serpent Deities)',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Di', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Du', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'De', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Do', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 10,
    name: 'Magha',
    hindiName: 'मघा',
    rashi: 'Simha (Leo)',
    ruler: 'Ketu',
    deity: 'Pitrus (Ancestors)',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Ma', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Mi', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Mu', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Me', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 11,
    name: 'Purva Phalguni',
    hindiName: 'पूर्वाफाल्गुनी',
    rashi: 'Simha (Leo)',
    ruler: 'Venus (Shukra)',
    deity: 'Bhaga (Solar God of Wealth)',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Mo', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Ta', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Ti', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Tu', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 12,
    name: 'Uttara Phalguni',
    hindiName: 'उत्तराफाल्गुनी',
    rashi: 'Simha / Kanya',
    ruler: 'Sun (Surya)',
    deity: 'Aryaman',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Te', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'To', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Pa', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Pi', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 13,
    name: 'Hasta',
    hindiName: 'हस्त',
    rashi: 'Kanya (Virgo)',
    ruler: 'Moon (Chandra)',
    deity: 'Savitr (Sun God)',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Pu', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Sha', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Na', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Tha', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 14,
    name: 'Chitra',
    hindiName: 'चित्रा',
    rashi: 'Kanya / Tula',
    ruler: 'Mars (Mangal)',
    deity: 'Twashtar (Divine Architect)',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Pe', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Po', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Ra', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Ri', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 15,
    name: 'Swati',
    hindiName: 'स्वाति',
    rashi: 'Tula (Libra)',
    ruler: 'Rahu',
    deity: 'Vayu (Wind God)',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Ru', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Re', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Ro', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Taa', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 16,
    name: 'Vishakha',
    hindiName: 'विशाखा',
    rashi: 'Tula / Vrishchika',
    ruler: 'Jupiter (Guru)',
    deity: 'Indra & Agni',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Ti', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Tu', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Te', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'To', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 17,
    name: 'Anuradha',
    hindiName: 'अनुराधा',
    rashi: 'Vrishchika (Scorpio)',
    ruler: 'Saturn (Shani)',
    deity: 'Mitra (God of Friendship)',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Na', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Ni', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Nu', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Ne', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 18,
    name: 'Jyeshtha',
    hindiName: 'ज्येष्ठा',
    rashi: 'Vrishchika (Scorpio)',
    ruler: 'Mercury (Budha)',
    deity: 'Indra',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'No', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Ya', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Yi', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Yu', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 19,
    name: 'Mula',
    hindiName: 'मूल',
    rashi: 'Dhanu (Sagittarius)',
    ruler: 'Ketu',
    deity: 'Nirriti (Goddess of Root Transformation)',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Ye', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Yo', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Bha', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Bhi', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 20,
    name: 'Purva Ashadha',
    hindiName: 'पूर्वाषाढ़ा',
    rashi: 'Dhanu (Sagittarius)',
    ruler: 'Venus (Shukra)',
    deity: 'Apas (Water Goddess)',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Bhu', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Dha', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Pha', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Dha', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 21,
    name: 'Uttara Ashadha',
    hindiName: 'उत्तराषाढ़ा',
    rashi: 'Dhanu / Makara',
    ruler: 'Sun (Surya)',
    deity: 'Vishwadevas',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Bhe', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Bho', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Ja', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Ji', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 22,
    name: 'Shravana',
    hindiName: 'श्रवण',
    rashi: 'Makara (Capricorn)',
    ruler: 'Moon (Chandra)',
    deity: 'Lord Vishnu / Saraswati',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'Ju', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'Je', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Jo', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Gha', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 23,
    name: 'Dhanishta',
    hindiName: 'धनिष्ठा',
    rashi: 'Makara / Kumbha',
    ruler: 'Mars (Mangal)',
    deity: 'Eight Ashta Vasus',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Ga', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Gi', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Gu', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Ge', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 24,
    name: 'Shatabhisha',
    hindiName: 'शतभिषा',
    rashi: 'Kumbha (Aquarius)',
    ruler: 'Rahu',
    deity: 'Varuna (God of Cosmic Waters)',
    gana: 'Rakshasa',
    padas: [
      { pada: 1, syllable: 'Go', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Sa', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Si', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Su', rashiNavamsa: 'Pisces' },
    ],
  },
  {
    index: 25,
    name: 'Purva Bhadrapada',
    hindiName: 'पूर्वभाद्रपद',
    rashi: 'Kumbha / Meena',
    ruler: 'Jupiter (Guru)',
    deity: 'Aja Ekapada',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Se', rashiNavamsa: 'Aries' },
      { pada: 2, syllable: 'So', rashiNavamsa: 'Taurus' },
      { pada: 3, syllable: 'Da', rashiNavamsa: 'Gemini' },
      { pada: 4, syllable: 'Di', rashiNavamsa: 'Cancer' },
    ],
  },
  {
    index: 26,
    name: 'Uttara Bhadrapada',
    hindiName: 'उत्तरभाद्रपद',
    rashi: 'Meena (Pisces)',
    ruler: 'Saturn (Shani)',
    deity: 'Ahirbudhnya (Deep Serpent of the Sea)',
    gana: 'Manushya',
    padas: [
      { pada: 1, syllable: 'Du', rashiNavamsa: 'Leo' },
      { pada: 2, syllable: 'Tha', rashiNavamsa: 'Virgo' },
      { pada: 3, syllable: 'Jha', rashiNavamsa: 'Libra' },
      { pada: 4, syllable: 'Na', rashiNavamsa: 'Scorpio' },
    ],
  },
  {
    index: 27,
    name: 'Revati',
    hindiName: 'रेवती',
    rashi: 'Meena (Pisces)',
    ruler: 'Mercury (Budha)',
    deity: 'Pushan (Protector of Travelers & Flocks)',
    gana: 'Deva',
    padas: [
      { pada: 1, syllable: 'De', rashiNavamsa: 'Sagittarius' },
      { pada: 2, syllable: 'Do', rashiNavamsa: 'Capricorn' },
      { pada: 3, syllable: 'Cha', rashiNavamsa: 'Aquarius' },
      { pada: 4, syllable: 'Chi', rashiNavamsa: 'Pisces' },
    ],
  },
];

export const RAW_BABY_NAMES: BabyNameEntry[] = [
  // A / Aa (Krittika Pada 1)
  { name: 'Aarav', gender: 'boy', syllable: 'A', meaning: 'Peaceful; calm sound; noble intellect', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 1, deity: 'Lord Rama' },
  { name: 'Aadya', gender: 'girl', syllable: 'A', meaning: 'First; primal energy; Goddess Durga', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 1, deity: 'Maa Durga' },
  { name: 'Aadi', gender: 'boy', syllable: 'A', meaning: 'Beginning; the Sun; source of light', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 1, deity: 'Surya Narayana' },
  { name: 'Aanya', gender: 'girl', syllable: 'A', meaning: 'Grace; boundless; inexhaustible blessing', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 3, deity: 'Maa Saraswati' },
  { name: 'Aditya', gender: 'boy', syllable: 'A', meaning: 'Son of Aditi; radiant Sun God', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 1, deity: 'Surya Dev' },
  { name: 'Ananya', gender: 'girl', syllable: 'A', meaning: 'Unique; matchless; Goddess Parvati', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 2, deity: 'Maa Parvati' },
  { name: 'Arjun', gender: 'boy', syllable: 'A', meaning: 'White, bright, shining; peerless warrior', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 7, deity: 'Lord Krishna' },
  { name: 'Avani', gender: 'girl', syllable: 'A', meaning: 'The nurturing Earth; fertile landscape', rashi: 'Mesha', nakshatra: 'Krittika', numerologyNumber: 6, deity: 'Bhoomi Devi' },

  // I / Ee (Krittika Pada 2)
  { name: 'Ishaan', gender: 'boy', syllable: 'I', meaning: 'Lord Shiva; ruler of the northeast direction', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 6, deity: 'Lord Shiva' },
  { name: 'Ira', gender: 'girl', syllable: 'I', meaning: 'Earth; wisdom; Goddess Saraswati', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 3, deity: 'Maa Saraswati' },
  { name: 'Indra', gender: 'boy', syllable: 'I', meaning: 'King of deities; cosmic power and lightning', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 5, deity: 'Lord Indra' },
  { name: 'Ishani', gender: 'girl', syllable: 'I', meaning: 'Consort of Ishana; Goddess Parvati', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 9, deity: 'Maa Parvati' },

  // U / Oo (Krittika Pada 3)
  { name: 'Utsav', gender: 'boy', syllable: 'U', meaning: 'Celebration; joyous festival; sacred rejoicing', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 9 },
  { name: 'Uma', gender: 'girl', syllable: 'U', meaning: 'Light; sacred quietude; Goddess Parvati', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 5, deity: 'Maa Uma' },
  { name: 'Utkarsh', gender: 'boy', syllable: 'U', meaning: 'Prosperity; ascent; awakening excellence', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 1 },
  { name: 'Urvashi', gender: 'girl', syllable: 'U', meaning: 'Celestial dancer; enchantingly graceful', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 3 },

  // E / Ai (Krittika Pada 4)
  { name: 'Ekansh', gender: 'boy', syllable: 'E', meaning: 'Complete; undivided whole; single portion', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 1 },
  { name: 'Ekta', gender: 'girl', syllable: 'E', meaning: 'Unity; harmony; oneness', rashi: 'Vrishabha', nakshatra: 'Krittika', numerologyNumber: 8 },

  // O (Rohini Pada 1)
  { name: 'Om', gender: 'boy', syllable: 'O', meaning: 'Primal cosmic vibration; essence of the Vedas', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 7, deity: 'Parabrahman' },
  { name: 'Omkara', gender: 'boy', syllable: 'O', meaning: 'Creation sound; divine manifestation', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 9, deity: 'Lord Shiva' },

  // Va (Rohini Pada 2)
  { name: 'Varun', gender: 'boy', syllable: 'Va', meaning: 'Lord of the oceans and cosmic moral order', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 6, deity: 'Varuna Dev' },
  { name: 'Vanya', gender: 'girl', syllable: 'Va', meaning: 'Gracious gift of God; untamed wild forest', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 4 },
  { name: 'Vasudev', gender: 'boy', syllable: 'Va', meaning: 'Father of Krishna; dwelling within all beings', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 5, deity: 'Lord Krishna' },
  { name: 'Vaani', gender: 'girl', syllable: 'Va', meaning: 'Speech, divine eloquence; Goddess Saraswati', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 3, deity: 'Maa Saraswati' },

  // Vi (Rohini Pada 3)
  { name: 'Vivaan', gender: 'boy', syllable: 'Vi', meaning: 'Full of life; dawn rays of the Sun', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 1, deity: 'Surya Narayana' },
  { name: 'Vidya', gender: 'girl', syllable: 'Vi', meaning: 'Wisdom, sacred learning, illumination', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 4, deity: 'Maa Saraswati' },
  { name: 'Vihaan', gender: 'boy', syllable: 'Vi', meaning: 'Morning dawn; arrival of a luminous era', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 6 },
  { name: 'Vimal', gender: 'boy', syllable: 'Vi', meaning: 'Pure, immaculate, unstained clarity', rashi: 'Vrishabha', nakshatra: 'Rohini', numerologyNumber: 7 },

  // Vu / Ve (Rohini 4 / Mrigashira 1)
  { name: 'Ved', gender: 'boy', syllable: 'Ve', meaning: 'Sacred knowledge; holy scripture', rashi: 'Vrishabha', nakshatra: 'Mrigashira', numerologyNumber: 9, deity: 'Lord Brahma' },
  { name: 'Vedika', gender: 'girl', syllable: 'Ve', meaning: 'Sacred fire altar; sacrificial platform', rashi: 'Vrishabha', nakshatra: 'Mrigashira', numerologyNumber: 2 },
  { name: 'Vedaant', gender: 'boy', syllable: 'Ve', meaning: 'Culmination of Vedic wisdom', rashi: 'Vrishabha', nakshatra: 'Mrigashira', numerologyNumber: 8 },

  // Ka (Mrigashira 3)
  { name: 'Kabir', gender: 'boy', syllable: 'Ka', meaning: 'Great, noble; reverent mystic poet', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 6 },
  { name: 'Kavya', gender: 'girl', syllable: 'Ka', meaning: 'Poetic creation, wisdom, foresight', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 2 },
  { name: 'Karan', gender: 'boy', syllable: 'Ka', meaning: 'Talented, noble ear, generous giver', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 5 },
  { name: 'Kalyani', gender: 'girl', syllable: 'Ka', meaning: 'Auspiciousness, blessed prosperity', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 7, deity: 'Maa Lakshmi' },

  // Ki (Mrigashira 4)
  { name: 'Kiaan', gender: 'boy', syllable: 'Ki', meaning: 'Grace of God; ancient king', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 8 },
  { name: 'Kiran', gender: 'unisex', syllable: 'Ki', meaning: 'Ray of light; morning illumination', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 4, deity: 'Surya Dev' },
  { name: 'Kirtana', gender: 'girl', syllable: 'Ki', meaning: 'Hymn of praise, melodious devotion', rashi: 'Mithuna', nakshatra: 'Mrigashira', numerologyNumber: 3 },

  // Chu / Che / Cho / La (Ashwini)
  { name: 'Chunnilal', gender: 'boy', syllable: 'Chu', meaning: 'Precious gem; beloved jewel', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 6 },
  { name: 'Chetan', gender: 'boy', syllable: 'Che', meaning: 'Consciousness, vitality, awakened spirit', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 1 },
  { name: 'Chetna', gender: 'girl', syllable: 'Che', meaning: 'Inner awareness, luminous perception', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 2 },
  { name: 'Choksha', gender: 'unisex', syllable: 'Cho', meaning: 'Pure, immaculate, righteous', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 4 },
  { name: 'Laksh', gender: 'boy', syllable: 'La', meaning: 'Target, aim, steadfast direction', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 7 },
  { name: 'Lavanya', gender: 'girl', syllable: 'La', meaning: 'Grace, divine beauty, elegance', rashi: 'Mesha', nakshatra: 'Ashwini', numerologyNumber: 5, deity: 'Maa Lakshmi' },

  // Li / Lu / Le / Lo (Bharani)
  { name: 'Lipi', gender: 'girl', syllable: 'Li', meaning: 'Sacred script, written wisdom', rashi: 'Mesha', nakshatra: 'Bharani', numerologyNumber: 9 },
  { name: 'Lokesh', gender: 'boy', syllable: 'Lo', meaning: 'Lord of the worlds, king of mankind', rashi: 'Mesha', nakshatra: 'Bharani', numerologyNumber: 5, deity: 'Lord Brahma' },
  { name: 'Lalit', gender: 'boy', syllable: 'La', meaning: 'Charming, graceful, beloved', rashi: 'Mesha', nakshatra: 'Bharani', numerologyNumber: 3 },

  // Ku / Gha / Chha (Ardra)
  { name: 'Kush', gender: 'boy', syllable: 'Ku', meaning: 'Sacred Dharba grass; son of Lord Rama', rashi: 'Mithuna', nakshatra: 'Ardra', numerologyNumber: 1, deity: 'Lord Rama' },
  { name: 'Kuhu', gender: 'girl', syllable: 'Ku', meaning: 'Sweet singing of cuckoo; New Moon beauty', rashi: 'Mithuna', nakshatra: 'Ardra', numerologyNumber: 8 },
  { name: 'Chhavi', gender: 'girl', syllable: 'Chha', meaning: 'Radiant reflection, beauty, glow', rashi: 'Mithuna', nakshatra: 'Ardra', numerologyNumber: 6 },

  // Ha / Hi / Hu / He / Ho (Punarvasu & Pushya)
  { name: 'Harsh', gender: 'boy', syllable: 'Ha', meaning: 'Joy, celebration, inner delight', rashi: 'Mithuna', nakshatra: 'Punarvasu', numerologyNumber: 7 },
  { name: 'Hansika', gender: 'girl', syllable: 'Ha', meaning: 'Graceful swan; companion of Saraswati', rashi: 'Mithuna', nakshatra: 'Punarvasu', numerologyNumber: 3, deity: 'Maa Saraswati' },
  { name: 'Hitesh', gender: 'boy', syllable: 'Hi', meaning: 'Lord of goodness, benevolent protector', rashi: 'Karka', nakshatra: 'Punarvasu', numerologyNumber: 9 },
  { name: 'Hridya', gender: 'girl', syllable: 'Hi', meaning: 'Heart, compassionate depth', rashi: 'Karka', nakshatra: 'Punarvasu', numerologyNumber: 4 },
  { name: 'Hemant', gender: 'boy', syllable: 'He', meaning: 'Golden dawn; early winter warmth', rashi: 'Karka', nakshatra: 'Pushya', numerologyNumber: 2 },
  { name: 'Hemani', gender: 'girl', syllable: 'He', meaning: 'Golden Goddess; Parvati', rashi: 'Karka', nakshatra: 'Pushya', numerologyNumber: 8, deity: 'Maa Parvati' },

  // Da / De / Do (Pushya & Ashlesha)
  { name: 'Darsh', gender: 'boy', syllable: 'Da', meaning: 'Sight, perception, Lord Krishna', rashi: 'Karka', nakshatra: 'Pushya', numerologyNumber: 5, deity: 'Lord Krishna' },
  { name: 'Damini', gender: 'girl', syllable: 'Da', meaning: 'Lightning; vibrant illumination', rashi: 'Karka', nakshatra: 'Pushya', numerologyNumber: 1 },
  { name: 'Dev', gender: 'boy', syllable: 'De', meaning: 'Divine being; radiant spirit', rashi: 'Karka', nakshatra: 'Ashlesha', numerologyNumber: 4, deity: 'Lord Shiva' },
  { name: 'Deepika', gender: 'girl', syllable: 'De', meaning: 'Little lamp; carrier of light', rashi: 'Karka', nakshatra: 'Ashlesha', numerologyNumber: 9 },

  // Ma / Mi / Mu / Me / Mo (Magha & Purva Phalguni)
  { name: 'Manav', gender: 'boy', syllable: 'Ma', meaning: 'Compassionate human; mindful leader', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 1 },
  { name: 'Madhav', gender: 'boy', syllable: 'Ma', meaning: 'Lord Krishna; sweet as spring', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 6, deity: 'Lord Krishna' },
  { name: 'Malini', gender: 'girl', syllable: 'Ma', meaning: 'Fragrant garland; Goddess Durga', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 5, deity: 'Maa Durga' },
  { name: 'Mira', gender: 'girl', syllable: 'Mi', meaning: 'Prosperous; ocean; devotee of Krishna', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 2, deity: 'Mirabai' },
  { name: 'Mukund', gender: 'boy', syllable: 'Mu', meaning: 'Giver of liberation; Lord Vishnu', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 3, deity: 'Lord Vishnu' },
  { name: 'Meera', gender: 'girl', syllable: 'Me', meaning: 'Devout peace; saintly clarity', rashi: 'Simha', nakshatra: 'Magha', numerologyNumber: 8, deity: 'Maa Radha' },
  { name: 'Mohan', gender: 'boy', syllable: 'Mo', meaning: 'Charming; enchanting Lord Krishna', rashi: 'Simha', nakshatra: 'Purva Phalguni', numerologyNumber: 5, deity: 'Lord Krishna' },
  { name: 'Moksha', gender: 'unisex', syllable: 'Mo', meaning: 'Ultimate spiritual liberation', rashi: 'Simha', nakshatra: 'Purva Phalguni', numerologyNumber: 7 },

  // Ta / Ti / Tu / Te / To (Purva/Uttara Phalguni & Vishakha)
  { name: 'Tanvi', gender: 'girl', syllable: 'Ta', meaning: 'Slender, delicate beauty; Goddess Durga', rashi: 'Simha', nakshatra: 'Purva Phalguni', numerologyNumber: 6, deity: 'Maa Durga' },
  { name: 'Tanish', gender: 'boy', syllable: 'Ta', meaning: 'Ambitious jewel, precious stone', rashi: 'Simha', nakshatra: 'Purva Phalguni', numerologyNumber: 9 },
  { name: 'Tia', gender: 'girl', syllable: 'Ti', meaning: 'Gift of God; radiant joy', rashi: 'Simha', nakshatra: 'Purva Phalguni', numerologyNumber: 3 },
  { name: 'Tejas', gender: 'boy', syllable: 'Te', meaning: 'Luminous radiance, courage, brilliance', rashi: 'Kanya', nakshatra: 'Uttara Phalguni', numerologyNumber: 1, deity: 'Surya Dev' },

  // Pa / Pi / Pu / Pe / Po (Uttara Phalguni, Hasta & Chitra)
  { name: 'Parth', gender: 'boy', syllable: 'Pa', meaning: 'Son of Pritha; righteous prince Arjuna', rashi: 'Kanya', nakshatra: 'Uttara Phalguni', numerologyNumber: 2, deity: 'Lord Krishna' },
  { name: 'Prisha', gender: 'girl', syllable: 'Pr', meaning: 'Beloved; God’s sacred gift', rashi: 'Kanya', nakshatra: 'Uttara Phalguni', numerologyNumber: 4 },
  { name: 'Pooja', gender: 'girl', syllable: 'Pu', meaning: 'Sacred worship, prayer offering', rashi: 'Kanya', nakshatra: 'Hasta', numerologyNumber: 7 },
  { name: 'Punit', gender: 'boy', syllable: 'Pu', meaning: 'Pure, sanctified, sincere', rashi: 'Kanya', nakshatra: 'Hasta', numerologyNumber: 5 },

  // Ra / Ri / Ru / Re / Ro (Chitra & Swati)
  { name: 'Raghav', gender: 'boy', syllable: 'Ra', meaning: 'Descendant of Raghu; Lord Rama', rashi: 'Tula', nakshatra: 'Chitra', numerologyNumber: 1, deity: 'Lord Rama' },
  { name: 'Radhika', gender: 'girl', syllable: 'Ra', meaning: 'Successful; prosperous Goddess Radha', rashi: 'Tula', nakshatra: 'Chitra', numerologyNumber: 6, deity: 'Maa Radha' },
  { name: 'Rohan', gender: 'boy', syllable: 'Ro', meaning: 'Ascending, growing, blooming blossom', rashi: 'Tula', nakshatra: 'Swati', numerologyNumber: 9 },
  { name: 'Rhea', gender: 'girl', syllable: 'Re', meaning: 'Graceful singer, flowing stream', rashi: 'Tula', nakshatra: 'Swati', numerologyNumber: 3 },
  { name: 'Rudra', gender: 'boy', syllable: 'Ru', meaning: 'Mighty destroyer of sorrow; Lord Shiva', rashi: 'Tula', nakshatra: 'Swati', numerologyNumber: 8, deity: 'Lord Shiva' },

  // Na / Ni / Nu / Ne / No (Anuradha & Jyeshtha)
  { name: 'Navya', gender: 'girl', syllable: 'Na', meaning: 'Praiseworthy, fresh, modern grace', rashi: 'Vrishchika', nakshatra: 'Anuradha', numerologyNumber: 5 },
  { name: 'Nakul', gender: 'boy', syllable: 'Na', meaning: 'Handsome; twins of Ashwini; graceful', rashi: 'Vrishchika', nakshatra: 'Anuradha', numerologyNumber: 4 },
  { name: 'Nikhil', gender: 'boy', syllable: 'Ni', meaning: 'Complete, whole, all-encompassing', rashi: 'Vrishchika', nakshatra: 'Anuradha', numerologyNumber: 2 },
  { name: 'Nitya', gender: 'girl', syllable: 'Ni', meaning: 'Eternal, constant, immortal beauty', rashi: 'Vrishchika', nakshatra: 'Anuradha', numerologyNumber: 1, deity: 'Maa Durga' },

  // Bha / Bhi / Bhu / Bhe / Bho (Mula & Purva/Uttara Ashadha)
  { name: 'Bharat', gender: 'boy', syllable: 'Bha', meaning: 'Universal monarch; dedicated seeker', rashi: 'Dhanu', nakshatra: 'Mula', numerologyNumber: 8, deity: 'Lord Rama' },
  { name: 'Bhavna', gender: 'girl', syllable: 'Bha', meaning: 'Pure meditation, emotional feeling', rashi: 'Dhanu', nakshatra: 'Mula', numerologyNumber: 3 },
  { name: 'Bhuvan', gender: 'boy', syllable: 'Bhu', meaning: 'The palace of the world; universe', rashi: 'Dhanu', nakshatra: 'Purva Ashadha', numerologyNumber: 6 },
  { name: 'Bhumika', gender: 'girl', syllable: 'Bhu', meaning: 'Earth foundation; role in life', rashi: 'Dhanu', nakshatra: 'Purva Ashadha', numerologyNumber: 4, deity: 'Bhoomi Devi' },

  // Sa / Si / Su / Se / So (Shatabhisha & Purva Bhadrapada)
  { name: 'Saanvi', gender: 'girl', syllable: 'Sa', meaning: 'Goddess Lakshmi; one who is followed', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 1, deity: 'Maa Lakshmi' },
  { name: 'Samar', gender: 'boy', syllable: 'Sa', meaning: 'Fruit of battle, conversation of the night', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 5 },
  { name: 'Siddharth', gender: 'boy', syllable: 'Si', meaning: 'One who has achieved his goal; Buddha', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 7, deity: 'Lord Buddha' },
  { name: 'Siya', gender: 'girl', syllable: 'Si', meaning: 'White moonlight; Goddess Sita', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 9, deity: 'Maa Sita' },
  { name: 'Surya', gender: 'boy', syllable: 'Su', meaning: 'The supreme Sun, giver of life', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 1, deity: 'Surya Narayana' },
  { name: 'Suhana', gender: 'girl', syllable: 'Su', meaning: 'Charming, pleasant breeze', rashi: 'Kumbha', nakshatra: 'Shatabhisha', numerologyNumber: 6 },

  // Cha / Chi (Revati)
  { name: 'Chaitanya', gender: 'boy', syllable: 'Cha', meaning: 'Pure consciousness; cosmic awareness', rashi: 'Meena', nakshatra: 'Revati', numerologyNumber: 7, deity: 'Chaitanya Mahaprabhu' },
  { name: 'Charvi', gender: 'girl', syllable: 'Cha', meaning: 'Beautiful, graceful woman', rashi: 'Meena', nakshatra: 'Revati', numerologyNumber: 3 },
  { name: 'Chirag', gender: 'boy', syllable: 'Chi', meaning: 'Bright oil lamp, light of the family', rashi: 'Meena', nakshatra: 'Revati', numerologyNumber: 4 },
  { name: 'Chinmayi', gender: 'girl', syllable: 'Chi', meaning: 'Full of divine knowledge; bliss', rashi: 'Meena', nakshatra: 'Revati', numerologyNumber: 9, deity: 'Maa Saraswati' },
];

export interface BabyNameFilterOptions {
  nakshatra?: string;
  pada?: number;
  gender?: 'boy' | 'girl' | 'unisex' | 'all';
  syllable?: string;
  searchQuery?: string;
  limit?: number;
}

export function searchBabyNames(options: BabyNameFilterOptions): BabyNameEntry[] {
  const { nakshatra, pada, gender = 'all', syllable, searchQuery, limit = 60 } = options;
  const q = (searchQuery || '').trim().toLowerCase();

  return RAW_BABY_NAMES.filter((item) => {
    if (gender && gender !== 'all' && item.gender !== gender && item.gender !== 'unisex') {
      return false;
    }
    if (nakshatra && item.nakshatra.toLowerCase() !== nakshatra.toLowerCase()) {
      return false;
    }
    if (syllable && item.syllable.toLowerCase() !== syllable.toLowerCase()) {
      return false;
    }
    if (q) {
      const matchName = item.name.toLowerCase().includes(q);
      const matchMeaning = item.meaning.toLowerCase().includes(q);
      const matchSyllable = item.syllable.toLowerCase().startsWith(q);
      if (!matchName && !matchMeaning && !matchSyllable) return false;
    }
    return true;
  }).slice(0, limit);
}

export function getBabyNakshatraDetails(
  nakIndex: number,
  pada: number,
  moonSign = 'Mesha',
  moonLongitude = 0,
): BabyNakshatraResult {
  const safeNakIndex = Math.max(1, Math.min(27, nakIndex || 1));
  const safePada = Math.max(1, Math.min(4, pada || 1));
  const nakInfo = NAKSHATRA_PADAS_DATA.find((n) => n.index === safeNakIndex) || NAKSHATRA_PADAS_DATA[0];
  const targetPada = nakInfo.padas[safePada - 1] || nakInfo.padas[0];

  return {
    moonLongitude,
    nakshatraName: nakInfo.name,
    nakshatraHindi: nakInfo.hindiName,
    pada: safePada,
    ruler: nakInfo.ruler,
    deity: nakInfo.deity,
    gana: nakInfo.gana,
    moonSign,
    birthSyllable: targetPada.syllable,
    allPadaSyllables: nakInfo.padas.map((p) => p.syllable),
    navamsaSign: targetPada.rashiNavamsa,
  };
}

export const BABY_NAME_TOOL_SEO = {
  path: '/baby-names-by-nakshatra',
  altPath: '/calculators/baby-name-by-nakshatra-calculator',
  eyebrow: 'Nama Samskara · Swiss Ephemeris Janma Akshara',
  h1: 'Baby Name by Nakshatra Calculator — Auspicious Starting Letters & Vedic Names',
  subtitle:
    'Find authentic Vedic baby names by date of birth and birth time. Calculates your baby’s exact Janma Nakshatra, Pada (Quarter), and auspicious starting syllables according to classical Nama Samskara tradition.',
  seoTitle: 'Baby Name by Nakshatra – Auspicious Vedic Names Finder',
  seoDescription:
    'Find auspicious baby names by Nakshatra and birth time: precise Moon Pada, lucky starting syllables, boy/girl meanings, and Chaldean numerology numbers.',
  faqs: [
    {
      question: 'How does Vedic astrology determine a baby’s name starting letter?',
      answer:
        'In classical Grihya Sutras, the exact longitude of the Moon at birth determines the Janma Nakshatra (one of 27) and its specific Pada (1 of 4 quarters). Each 3°20′ Pada vibrates with a distinct phonetic sound (Akshara), creating sonic harmony with the child’s destiny.',
    },
    {
      question: 'Can I name my baby using any letter from the Nakshatra?',
      answer:
        'While using the exact birth Pada letter offers the highest alignment, naming with any of the 4 Pada letters belonging to the child’s Janma Nakshatra is widely accepted and considered auspicious.',
    },
    {
      question: 'Does the tool check Chaldean numerology alongside Nakshatra?',
      answer:
        'Yes. In addition to the Vedic phonetic syllable, our tool provides the Chaldean single root number and meaning for prospective baby boy and girl names to ensure numeric and astrological harmony.',
    },
    {
      question: 'What is the Nama Samskara ceremony in Hinduism?',
      answer:
        'Nama Samskara is one of the 16 sacred Vedic Samskaras, typically held on the 10th, 11th, 12th, or 16th day after birth, where the father whispers the chosen Nakshatra name into the child’s right ear.',
    },
  ],
};

export function buildBabyNameJsonLd(
  brandName = 'Dasha Marg',
  domainUrl = 'https://dashamarg.com',
): Record<string, unknown> {
  const fullUrl = `${domainUrl.replace(/\/+$/, '')}/baby-names-by-nakshatra`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${fullUrl}#webapp`,
        name: BABY_NAME_TOOL_SEO.h1,
        url: fullUrl,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        description: BABY_NAME_TOOL_SEO.seoDescription,
        provider: {
          '@type': 'Organization',
          name: brandName,
          url: domainUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: domainUrl },
          { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${domainUrl}/calculators` },
          { '@type': 'ListItem', position: 3, name: 'Baby Name by Nakshatra', item: fullUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: BABY_NAME_TOOL_SEO.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}
