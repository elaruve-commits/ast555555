export type JyotishRefKind = 'graha' | 'house' | 'gemstone' | 'rudraksha';

export interface JyotishRefGuide {
  kind: JyotishRefKind;
  slug: string;
  path: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  keyFacts: Array<{ label: string; value: string }>;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  tableTitle: string;
  tableColumns: [string, string, string];
  tableRows: Array<{ col1: string; col2: string; col3: string }>;
  faqs: Array<{ question: string; answer: string }>;
  ctaPath: string;
  ctaLabel: string;
}

export interface JyotishHubMeta {
  kind: JyotishRefKind;
  path: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
}

export const JYOTISH_HUBS: Record<JyotishRefKind, JyotishHubMeta> = {
  graha: {
    kind: 'graha',
    path: '/grahas',
    eyebrow: 'Navagraha Encyclopedia · Parashari Jyotish',
    h1: 'Navagraha — The 9 Planets in Vedic Astrology & Shastric Remedies',
    subtitle:
      'Complete guide to Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani, Rahu, and Ketu: exaltation signs, Moolatrikona, mantras, gemstones, and Vedic remedies.',
    seoTitle: 'Navagraha – 9 Planets in Vedic Astrology & Remedies',
    seoDescription:
      'Explore all 9 Grahas (Navagraha) in Vedic astrology: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, and Ketu—exaltation, mantras, and remedies.',
    intro:
      'In Vedic Jyotish, the nine Grahas (“seizers” of karmic resonance) shape temperament, intellect, relationships, career timing, and spiritual evolution. Inspect each Graha alongside its sidereal dignity and active Vimshottari Mahadasha in your Janam Kundli.',
  },
  house: {
    kind: 'house',
    path: '/houses',
    eyebrow: 'Bhava Viveka · 12 Houses of the Kundli',
    h1: '12 Houses (Bhavas) in Vedic Astrology — Significations, Karakas & Strength',
    subtitle:
      'Understand all 12 Houses in a birth chart from Tanu Bhava (1st) to Vyaya Bhava (12th), including Kendra, Trikona, Upachaya, and Dusthana classifications.',
    seoTitle: '12 Houses (Bhavas) in Kundli – Vedic Astrology Guide',
    seoDescription:
      'Explore all 12 Houses (Bhavas) in a Vedic Janam Kundli: Kendra, Trikona, Dusthana, Upachaya, Bhava Karakas, and life areas from Lagna to Moksha.',
    intro:
      'While the 12 Rashis color how a planet behaves, the 12 Houses (Bhavas) define where in human life—body, wealth, courage, home, progeny, service, marriage, longevity, dharma, career, gains, or liberation—that planetary energy unfolds.',
  },
  gemstone: {
    kind: 'gemstone',
    path: '/gemstones',
    eyebrow: 'Ratna Shastra · Jyotish Remedial Guide',
    h1: 'Vedic Gemstones (Navaratna) — Benefits, Wearing Rules & Lagna Suitability',
    subtitle:
      'Authentic Parashari gemstone guide for Yellow Sapphire (Pukhraj), Blue Sapphire (Neelam), Emerald (Panna), Ruby, Pearl, Red Coral, Gomed, and Cat’s Eye.',
    seoTitle: 'Vedic Gemstones (Ratna) Guide – Wearing Rules & Mantra',
    seoDescription:
      'Authentic Vedic Ratna Shastra guide for Pukhraj, Neelam, Emerald, Ruby, Pearl, Coral, Gomed, and Cat Eye: Lagna suitability, metal, finger, and Mantra.',
    intro:
      'In authentic Ratna Shastra, a gemstone acts as an optical amplifier for its ruling Graha. Only well-placed functional benefics (especially Lagna, 5th, or 9th lords) should be strengthened via Ratnas after inspecting your D1 and D9 charts.',
  },
  rudraksha: {
    kind: 'rudraksha',
    path: '/rudraksha',
    eyebrow: 'Shiva Purana & Devi Bhagavatam · Sacred Beads',
    h1: 'Rudraksha Wearing Guide — 1 to 14 Mukhi Benefits, Planets & Beej Mantras',
    subtitle:
      'Authentic guide to Nepal and Indonesian Rudraksha beads from 1 Mukhi to 14 Mukhi: presiding deities, Graha pacification, and energized wearing Vidhi.',
    seoTitle: 'Rudraksha Guide – 1 to 14 Mukhi Benefits & Ruling Deities',
    seoDescription:
      'Explore authentic Nepal Rudraksha guides from 1 to 14 Mukhi: ruling planets, deities, Beej Mantras, energization rules, and Vedic spiritual benefits.',
    intro:
      'Unlike planetary gemstones that require strict Ascendant filtering, Rudraksha beads carry calm, sattvic Shakti suited for nearly every seeker when worn cleanly with morning Beej Mantra meditation.',
  },
};

export const GRAHA_GUIDES: JyotishRefGuide[] = [
  {
    kind: 'graha',
    slug: 'sun',
    path: '/grahas/sun',
    eyebrow: 'Surya · Atmakaraka & King of Navagraha',
    h1: 'Surya (Sun) in Vedic Astrology — Significations, Dignity & Remedies',
    subtitle: 'Soul vitality, father, authority, Dharma, Leo rulership, Aries exaltation, and Sunday Surya Arghya practices.',
    seoTitle: 'Surya (Sun) in Vedic Astrology – Dignity & Remedies',
    seoDescription:
      'Discover Surya (Sun) in Vedic Jyotish: soul, father, authority, Leo rulership, Aries exaltation, Surya Arghya, Gayatri mantra, and Ruby guidance.',
    keyFacts: [
      { label: 'Own Sign / Moolatrikona', value: 'Simha (Leo 0°–20°)' },
      { label: 'Exaltation / Debilitation', value: 'Mesha 10° / Tula 10°' },
      { label: 'Mahadasha Duration', value: '6 Years' },
      { label: 'Day / Gemstone / Metal', value: 'Sunday · Ruby (Manik) · Gold / Copper' },
    ],
    sections: [
      {
        heading: 'Core Role of Surya in a Janam Kundli',
        paragraphs: [
          'Surya represents the luminous Atman (inner self-trust), paternal blessing, government or executive stature, bone/heart vitality, and unshakeable Dharma. A well-placed Sun bestows quiet dignity and ethical leadership without arrogance.',
          'Because planets sitting too close to the Sun enter combustion (Asta), Sun’s degree separation is checked carefully before predicting Venus marriage timing or Jupiter wisdom expression.',
        ],
      },
    ],
    tableTitle: 'Surya Transit & Remedy Essentials',
    tableColumns: ['Aspect', 'Classical Reference', 'Practical Guidance'],
    tableRows: [
      { col1: 'Natural Friends / Enemies', col2: 'Friends: Moon, Mars, Jupiter · Enemies: Venus, Saturn', col3: 'Notice Sun–Saturn opposition or conjunction dynamics' },
      { col1: 'Strong Houses (Digbala)', col2: '10th House (Midday Peak)', col3: 'Career visibility, governance & executive success' },
      { col1: 'Calm Vedic Remedies', col2: 'Copper-vessel Surya Arghya & Aditya Hridayam', col3: 'Practice within 1 hour after local sunrise' },
    ],
    faqs: [
      { question: 'What strengthens a weak Sun without risking excess heat?', answer: 'Morning Surya Arghya facing east, Gayatri Mantra recitation, and honoring your father or mentors before wearing Ruby.' },
      { question: 'Which Ascendants suit Ruby (Manik) best?', answer: 'Aries, Leo, Scorpio, and Sagittarius Ascendants often benefit when the Sun is unafflicted.' },
      { question: 'How long is the Surya (Sun) Vimshottari Mahadasha?', answer: 'Surya Mahadasha lasts 6 years and typically highlights authority, leadership, health discipline, and career independence.' },
    ],
    ctaPath: '/gemstones/ruby-manik',
    ctaLabel: 'Read Ruby (Manik) Guide',
  },
  {
    kind: 'graha',
    slug: 'moon',
    path: '/grahas/moon',
    eyebrow: 'Chandra · Mind, Emotion & Mother',
    h1: 'Chandra (Moon) in Vedic Astrology — Paksha Bala, Mind & Remedies',
    subtitle: 'Emotional resilience, Janma Rashi, Taurus exaltation, Cancer rulership, and Monday Shiva-Chandra calm practices.',
    seoTitle: 'Chandra (Moon) in Vedic Astrology – Mind & Remedies',
    seoDescription:
      'Explore Chandra (Moon) in Vedic astrology: emotional balance, mother, Taurus exaltation, Paksha Bala, Kemadruma checks, Monday Shiva puja, and Pearl.',
    keyFacts: [
      { label: 'Own Sign / Exaltation', value: 'Karka (Cancer) / Vrishabha 3°' },
      { label: 'Debilitation', value: 'Vrishchika 3° (Scorpio)' },
      { label: 'Mahadasha Duration', value: '10 Years' },
      { label: 'Day / Gemstone / Deity', value: 'Monday · Pearl (Moti) · Lord Shiva / Devi' },
    ],
    sections: [
      {
        heading: 'Why Chandra Anchors Vimshottari Dasha & Rashifal',
        paragraphs: [
          'In Parashari Jyotish, your exact Moon Nakshatra degree sets your lifelong Vimshottari Mahadasha sequence and your Janma Rashi (used for Gochar transits, Sade Sati, and Kundli Matching).',
          'A bright waxing Moon (Shukla Paksha) grants steadiness under stress, whereas an isolated Moon without flanking planets (Kemadruma) calls for supportive Jupiterian association and Monday Rudrabhisheka.',
        ],
      },
    ],
    tableTitle: 'Chandra Strength & Remedial Indicators',
    tableColumns: ['Factor', 'High Strength', 'Supportive Remedy'],
    tableRows: [
      { col1: 'Paksha Bala', col2: 'Shukla Ashtami to Krishna Saptami', col3: 'Maintain regular sleep & hydration rhythm' },
      { col1: 'Directional Strength (Digbala)', col2: '4th House (Sukha Bhava)', col3: 'Deep domestic peace & mother’s grace' },
      { col1: 'Monday Upaya', col2: 'Om Namah Shivaya & milk/water Abhisheka', col3: 'Calms anxiety & lunar fluctuation' },
    ],
    faqs: [
      { question: 'Why is Moon strength checked in Kundli Matching?', answer: 'Lunar harmony governs day-to-day emotional comfort, empathy, and resilience between partners.' },
      { question: 'Should everyone wear Pearl (Moti) for stress?', answer: 'Only when Moon is a functional benefic (such as Aries, Cancer, Scorpio, or Pisces Lagna) and free from heavy 6/8/12 rulership.' },
      { question: 'Which Rudraksha bead harmonizes Chandra cleanly?', answer: '2 Mukhi (Do Mukhi) Rudraksha represents Ardhanarishvara and calms lunar stress smoothly across all Ascendants.' },
    ],
    ctaPath: '/gemstones/pearl-moti',
    ctaLabel: 'Read Pearl (Moti) Guide',
  },
  {
    kind: 'graha',
    slug: 'mars',
    path: '/grahas/mars',
    eyebrow: 'Mangal · Bhoomi Putr, Courage & Action',
    h1: 'Mangal (Mars) in Vedic Astrology — Energy, Kuja Dosha & Remedies',
    subtitle: 'Willpower, land/real estate, surgical precision, Aries/Scorpio rulership, Capricorn exaltation, and Tuesday Hanuman Upaya.',
    seoTitle: 'Mangal (Mars) in Vedic Astrology – Energy & Remedies',
    seoDescription:
      'Understand Mangal (Mars) in Vedic Jyotish: courage, property, Capricorn exaltation, Kuja Dosha rules, Hanuman Chalisa remedies, and Red Coral.',
    keyFacts: [
      { label: 'Own Signs / Moolatrikona', value: 'Mesha & Vrishchika / Mesha 0°–12°' },
      { label: 'Exaltation / Debilitation', value: 'Makara 28° / Karka 28°' },
      { label: 'Mahadasha Duration', value: '7 Years' },
      { label: 'Day / Gemstone / Deity', value: 'Tuesday · Red Coral (Moonga) · Hanuman Ji' },
    ],
    sections: [
      {
        heading: 'Channeling Martian Drive Constructively',
        paragraphs: [
          'Mars rules physical stamina, engineering/surgical focus, siblings, real estate (Bhoomi Karaka), and protective courage. For Cancer and Leo Ascendants, Mars is a supreme Yogakaraka uniting Kendra and Trikona houses.',
          'When Mars sits in houses 1, 2, 4, 7, 8, or 12, astrologers inspect Kuja (Mangal) Dosha carefully alongside exaltation, own-sign, and Jupiter-aspect cancellations before advising marriage remedies.',
        ],
      },
    ],
    tableTitle: 'Mangal Houses & Remedies',
    tableColumns: ['Parameter', 'Classical Note', 'Application'],
    tableRows: [
      { col1: 'Directional Strength', col2: '10th House (Karma Bhava)', col3: 'Decisive executive & engineering drive' },
      { col1: 'Special Aspects (Drishti)', col2: '4th, 7th & 8th houses from itself', col3: 'Protects or heats partnerships & transformations' },
      { col1: 'Tuesday Remedy', col2: 'Hanuman Chalisa & red lentil (Masoor) charity', col3: 'Transforms impatience into disciplined action' },
    ],
    faqs: [
      { question: 'Is Mars always negative in the 7th or 8th house?', answer: 'No. In Capricorn, Aries, or Scorpio, or aspected by Jupiter, Mars grants loyalty, protective energy, and shared vitality.' },
      { question: 'How can I check Mangal Dosha cancellations?', answer: 'Use our Free Mangal Dosha Calculator or full Ashtakoota Matching tool.' },
      { question: 'Which Rudraksha calms Mars without overheating the chart?', answer: '3 Mukhi (Teen Mukhi) Rudraksha transforms aggressive Mangal drive into focused, fearless discipline.' },
    ],
    ctaPath: '/mangal-dosha',
    ctaLabel: 'Explore Mangal Dosha Rules',
  },
  {
    kind: 'graha',
    slug: 'mercury',
    path: '/grahas/mercury',
    eyebrow: 'Budha · Intellect, Commerce & Speech',
    h1: 'Budha (Mercury) in Vedic Astrology — Intellect, Commerce & Remedies',
    subtitle: 'Analytical clarity, business acumen, Gemini/Virgo rulership, Virgo exaltation, Budhaditya Yoga, and Emerald rules.',
    seoTitle: 'Budha (Mercury) in Vedic Astrology – Intellect & Trade',
    seoDescription:
      'Learn Budha (Mercury) significance in Vedic astrology: intellect, speech, Virgo exaltation, Budhaditya Yoga, Wednesday remedies, and Emerald guide.',
    keyFacts: [
      { label: 'Own Signs / Exaltation', value: 'Mithuna & Kanya / Kanya 15°' },
      { label: 'Debilitation', value: 'Meena 15° (Pisces)' },
      { label: 'Mahadasha Duration', value: '17 Years' },
      { label: 'Day / Gemstone / Deity', value: 'Wednesday · Emerald (Panna) · Lord Vishnu' },
    ],
    sections: [
      {
        heading: 'Budha as the Prince of Jyotish Intelligence',
        paragraphs: [
          'Mercury governs logic, mathematics, accountancy, articulate writing, nervous system equilibrium, and commercial negotiation. Uniquely among planets, Virgo is simultaneously Mercury’s own sign, Moolatrikona, and deep exaltation sign.',
          'Because Mercury travels close to the Sun, it often joins Surya to create Budhaditya Yoga; astrologers verify Mercury stays outside deep combustion and gains benefic aspects for peak scholarly brilliance.',
        ],
      },
    ],
    tableTitle: 'Budha Highlights & Remedies',
    tableColumns: ['Attribute', 'Detail', 'Effect'],
    tableRows: [
      { col1: 'Directional Strength', col2: '1st House (Lagna)', col3: 'Sharp presence of mind & youthful adaptability' },
      { col1: 'Key Yoga', col2: 'Bhadra Mahapurusha & Budhaditya', col3: 'Advisory, financial, or media leadership' },
      { col1: 'Wednesday Remedy', col2: 'Vishnu Sahasranama & green fodder to cows', col3: 'Steadies communication & decision clarity' },
    ],
    faqs: [
      { question: 'What happens during the 17-year Budha Mahadasha?', answer: 'If Mercury is strong in Kendra/Trikona, education, commerce, writing, and business networks flourish; weak Mercury creates scattered focus.' },
      { question: 'Can weak Mercury in Pisces receive Neecha Bhanga?', answer: 'Yes—especially when Jupiter joins or aspects Pisces or Venus sits exalted in Pisces alongside Mercury.' },
      { question: 'Which Rudraksha supports Budha intelligence?', answer: '4 Mukhi (Chatur Mukhi) Rudraksha supports memory, articulate speech, and analytical commerce.' },
    ],
    ctaPath: '/gemstones/emerald-panna',
    ctaLabel: 'Read Emerald (Panna) Guide',
  },
  {
    kind: 'graha',
    slug: 'jupiter',
    path: '/grahas/jupiter',
    eyebrow: 'Brihaspati (Guru) · Wisdom, Fortune & Grace',
    h1: 'Guru (Jupiter) in Vedic Astrology — Blessings, Hamsa Yoga & Remedies',
    subtitle: 'Dharma, wealth preservation, marriage harmony (Karaka), Cancer exaltation, Gajakesari Yoga, and Thursday Guru Upaya.',
    seoTitle: 'Guru (Jupiter) in Vedic Astrology – Wisdom & Wealth',
    seoDescription:
      'Explore Brihaspati (Jupiter) in Vedic Jyotish: Dharma, marriage, children, Cancer exaltation, Gajakesari Yoga, Thursday remedies, and Pukhraj.',
    keyFacts: [
      { label: 'Own Signs / Exaltation', value: 'Dhanu & Meena / Karka 5°' },
      { label: 'Debilitation', value: 'Makara 5° (Capricorn)' },
      { label: 'Mahadasha Duration', value: '16 Years' },
      { label: 'Day / Gemstone / Deity', value: 'Thursday · Yellow Sapphire (Pukhraj) · Brihaspati' },
    ],
    sections: [
      {
        heading: 'Why Guru’s Aspect (Drishti) Is Called Amrita (Nectar)',
        paragraphs: [
          'Brihaspati is the foremost natural benefic in Vedic astrology. Casting special 5th, 7th, and 9th aspects, a strong Jupiter protects marriage, softens harsh Mangal or Saturn combinations, and expands ethical prosperity.',
          'When Guru sits in a Kendra in Cancer, Sagittarius, or Pisces, it produces Hamsa Mahapurusha Yoga; from the Moon, it builds Gajakesari Yoga.',
        ],
      },
    ],
    tableTitle: 'Guru Dignity & Remedies',
    tableColumns: ['Aspect', 'Detail', 'Guidance'],
    tableRows: [
      { col1: 'Directional Strength', col2: '1st House (Lagna)', col3: 'Respected counsel & optimism even in trials' },
      { col1: 'Combat Asta Window', col2: 'Within 11° of Sun', col3: 'Vivah & sacred starts pause during Guru Asta' },
      { col1: 'Thursday Remedy', col2: 'Chana dal / turmeric charity & Dakshinamurthy mantra', col3: 'Deepens Guru’s grace & long-term wealth' },
    ],
    faqs: [
      { question: 'Does Jupiter’s 5th/9th aspect really cancel Doshas?', answer: 'Yes—classical texts affirm Guru’s benefic aspect reduces Kuja Dosha friction and stabilizes troubled houses.' },
      { question: 'Check Guru’s current transit for my sign?', answer: 'Explore our Guru Gochar 2026 guide and live Rashifal engine.' },
      { question: 'Which Rudraksha resonates with Brihaspati?', answer: '5 Mukhi (Panch Mukhi) Rudraksha carries Kalagni Rudra and Jupiter’s calm, meditative blessings.' },
    ],
    ctaPath: '/guru-gochar-2026',
    ctaLabel: 'View Guru Gochar 2026',
  },
  {
    kind: 'graha',
    slug: 'venus',
    path: '/grahas/venus',
    eyebrow: 'Shukra · Harmony, Arts & Prosperity',
    h1: 'Shukra (Venus) in Vedic Astrology — Love, Luxury & Remedies',
    subtitle: 'Relationships, beauty, artistic refinement, Taurus/Libra rulership, Pisces exaltation, Malavya Yoga, and Friday remedies.',
    seoTitle: 'Shukra (Venus) in Vedic Astrology – Love & Luxury',
    seoDescription:
      'Discover Shukra (Venus) in Vedic astrology: relationships, arts, Pisces exaltation, Malavya Mahapurusha Yoga, Friday Devi worship, and remedies.',
    keyFacts: [
      { label: 'Own Signs / Exaltation', value: 'Vrishabha & Tula / Meena 27°' },
      { label: 'Debilitation', value: 'Kanya 27° (Virgo)' },
      { label: 'Mahadasha Duration', value: '20 Years (Longest)' },
      { label: 'Day / Gemstone / Deity', value: 'Friday · Diamond / White Sapphire · Maa Lakshmi' },
    ],
    sections: [
      {
        heading: 'Shukra’s 20-Year Cycle & Relationship Karaka Role',
        paragraphs: [
          'Shukra governs harmony in marriage, diplomacy, design, comforts, vehicles, and gracious speech. Its 20-year Mahadasha is the longest in Vimshottari and transforms material and artistic destiny when supported by the D9 Navamsa chart.',
          'Just as Guru Asta pauses marriages, Venus combustion (Shukra Asta) is checked carefully in every Vivah Muhurat calculation.',
        ],
      },
    ],
    tableTitle: 'Shukra Classics & Upaya',
    tableColumns: ['Attribute', 'Classical Rule', 'Impact'],
    tableRows: [
      { col1: 'Directional Strength', col2: '4th House (Sukha Bhava)', col3: 'Gracious home comforts & domestic harmony' },
      { col1: 'Key Rajayoga', col2: 'Malavya Mahapurusha Yoga', col3: 'Refinement, charm & creative prosperity' },
      { col1: 'Friday Remedy', col2: 'Sri Suktam / Maa Lakshmi & white sweets charity', col3: 'Cultivates marital tenderness & abundance' },
    ],
    faqs: [
      { question: 'Is Venus always weakened in Virgo?', answer: 'While Virgo is Venus’s sign of debilitation, conjunction or exchange with Mercury (who is exalted in Virgo) often triggers strong Neecha Bhanga Rajayoga.' },
      { question: 'Why is Venus strength vital for marriage besides the 7th house?', answer: 'Because Venus is the natural Kalatra Karaka; a dignified D9 Venus sustains lasting warmth and mutual respect.' },
      { question: 'Which Rudraksha balances Shukra without excess?', answer: '6 Mukhi and 13 Mukhi Rudraksha beads refine artistic harmony and relationship warmth.' },
    ],
    ctaPath: '/kundli-matching',
    ctaLabel: 'Check Relationship Matching',
  },
  {
    kind: 'graha',
    slug: 'saturn',
    path: '/grahas/saturn',
    eyebrow: 'Shani Dev · Karmaphaladata & Timekeeper',
    h1: 'Shani (Saturn) in Vedic Astrology — Karma, Sade Sati & Remedies',
    subtitle: 'Endurance, structural mastery, Capricorn/Aquarius rulership, Libra exaltation, Sade Sati, Dhaiya, and Saturday remedies.',
    seoTitle: 'Shani (Saturn) in Vedic Astrology – Karma & Sade Sati',
    seoDescription:
      'Understand Shani Dev (Saturn) in Vedic Jyotish: karmic discipline, Libra exaltation, Sade Sati, Dhaiya, Saturday oil lamp remedies, and Neelam.',
    keyFacts: [
      { label: 'Own Signs / Exaltation', value: 'Makara & Kumbha / Tula 20°' },
      { label: 'Debilitation', value: 'Mesha 20° (Aries)' },
      { label: 'Mahadasha Duration', value: '19 Years' },
      { label: 'Day / Gemstone / Deity', value: 'Saturday · Blue Sapphire (Neelam) · Shani / Hanuman' },
    ],
    sections: [
      {
        heading: 'Why Shani Rewards Patience, Humility & Honest Effort',
        paragraphs: [
          'Shani is the impartial judge of Karma—never cruel, always sculpting enduring foundations. Taking ~29.5 years to orbit the Zodiac, Saturn transits define Sade Sati (7.5 years over 12th, 1st, 2nd from natal Moon) and Dhaiya (4th and 8th from Moon).',
          'For Taurus and Libra Ascendants, Saturn is Yogakaraka; in Libra, Capricorn, or Aquarius Kendras, Saturn creates Shasha Mahapurusha Yoga granting immense administrative staying power.',
        ],
      },
    ],
    tableTitle: 'Shani Remedies & Ashtakvarga Check',
    tableColumns: ['Aspect', 'Detail', 'Vedic Wisdom'],
    tableRows: [
      { col1: 'Directional Strength', col2: '7th House', col3: 'Enduring partnership accountability & diplomacy' },
      { col1: 'Special Aspects', col2: '3rd, 7th & 10th houses', col3: 'Rewards long-horizon disciplined execution' },
      { col1: 'Saturday Remedy', col2: 'Sesame oil lamp under Peepal & worker Seva', col3: 'Calms Sade Sati strain ethically' },
    ],
    faqs: [
      { question: 'Should everyone in Sade Sati wear Blue Sapphire (Neelam)?', answer: 'No! Blue Sapphire should never be worn blindly during Sade Sati without checking Lagna suitability and conducting a short trial under expert guidance.' },
      { question: 'How do I check my exact Sade Sati phase?', answer: 'Run Dasha Marg’s free Sade Sati Report for Swiss Ephemeris Moon sign and Ashtakvarga bindus.' },
      { question: 'Which Rudraksha helps during Shani Sade Sati safely?', answer: '7 Mukhi (Saat Mukhi) and 14 Mukhi Rudraksha beads pacify Saturn strain cleanly regardless of Ascendant.' },
    ],
    ctaPath: '/sade-sati-report',
    ctaLabel: 'Check Free Sade Sati Report',
  },
  {
    kind: 'graha',
    slug: 'rahu',
    path: '/grahas/rahu',
    eyebrow: 'North Lunar Node · Shadow Amplifier & Ambition',
    h1: 'Rahu in Vedic Astrology — Unconventional Growth, Nodes & Remedies',
    subtitle: 'Foreign travel, technology, sudden breakthroughs, Upachaya strength (3, 6, 10, 11), Kaal Sarp axis, and Maa Durga / Baglamukhi Upaya.',
    seoTitle: 'Rahu in Vedic Astrology – Desires, Karmas & Remedies',
    seoDescription:
      'Explore Rahu (North Lunar Node) in Vedic astrology: ambition, foreign success, Kaal Sarp axis, transit effects, Durga mantra, and Gomed guidance.',
    keyFacts: [
      { label: 'Astronomical Nature', value: 'Ascending Lunar Node (Always Retrograde avg)' },
      { label: 'Traditional Dignity', value: 'Strong in Vrishabha / Mithuna / Kumbha' },
      { label: 'Mahadasha Duration', value: '18 Years' },
      { label: 'Gemstone / Deity', value: 'Hessonite (Gomed) · Maa Durga & Bhairava' },
    ],
    sections: [
      {
        heading: 'Mastering Rahu’s Unconventional Potential',
        paragraphs: [
          'Rahu has no physical mass; as the intersection point of Moon’s upward path and the Sun’s ecliptic, it amplifies curiosity, foreign horizons, research, media, and digital innovation.',
          'Well-placed in the 3rd, 6th, 10th, or 11th house (Upachaya houses) or under benefic Jupiter/Mercury control, Rahu Mahadasha creates meteoric worldly achievement; when clouding Moon or Sun, calm mantra discipline restores clarity.',
        ],
      },
    ],
    tableTitle: 'Rahu Placement & Calm Remedies',
    tableColumns: ['Placement / Yoga', 'Expression', 'Recommended Practice'],
    tableRows: [
      { col1: 'Rahu in 3, 6, 10, 11', col2: 'Competitive edge, tech & global networks', col3: 'Channel bold ambition with ethical clarity' },
      { col1: 'Rahu + Moon / Sun', col2: 'Grahan Yoga (intense thoughts / drive)', col3: 'Chant Durga Chalisa or Rahu Beej Mantra' },
      { col1: 'Severe Rahu Obstacles', col2: 'Legal confusion, sudden anxiety or rivalries', col3: 'Consult chart for Pitambara / Navagraha Hawan' },
    ],
    faqs: [
      { question: 'Does Mean Node vs. True Node matter for Rahu?', answer: 'Yes—Dasha Marg supports both Mean and True Node modes; most Parashari traditions default to Mean Node while KP often checks True Node.' },
      { question: 'Why is Maa Baglamukhi or Durga Sadhana advised for harsh Rahu?', answer: 'Devi’s sattvic power stills mental illusion (Maya) and restores calm clarity during Rahu Antardasha.' },
      { question: 'Which Rudraksha helps stabilize Rahu illusions?', answer: '8 Mukhi (Aath Mukhi) Rudraksha invokes Lord Ganesha to remove sudden obstacles tied to Rahu.' },
    ],
    ctaPath: '/kaal-sarp-dosh',
    ctaLabel: 'Check Kaal Sarp Axis Guide',
  },
  {
    kind: 'graha',
    slug: 'ketu',
    path: '/grahas/ketu',
    eyebrow: 'South Lunar Node · Moksha, Intuition & Past Mastery',
    h1: 'Ketu in Vedic Astrology — Intuition, Detachment & Spiritual Remedies',
    subtitle: 'Mokshakaraka, subtle research, past-life skill, Scorpio affinity, and Ganesha/Ashwini healing remedies.',
    seoTitle: 'Ketu in Vedic Astrology – Moksha, Detachment & Remedy',
    seoDescription:
      'Learn Ketu (South Lunar Node) in Vedic Jyotish: intuition, spirituality, past-life mastery, Ganapati worship, Kaal Sarp axis, and Cat Eye.',
    keyFacts: [
      { label: 'Astronomical Nature', value: 'Descending Lunar Node (180° opposite Rahu)' },
      { label: 'Classical Focus', value: 'Moksha, Meditation, Coding/Research & Healing' },
      { label: 'Mahadasha Duration', value: '7 Years' },
      { label: 'Gemstone / Deity', value: 'Cat’s Eye (Lehsunia) · Lord Ganesha' },
    ],
    sections: [
      {
        heading: 'Ketu as the Teacher of Inner Stillness & Precision',
        paragraphs: [
          'Sitting 180° opposite Rahu, Ketu marks areas where the soul already carries latent mastery and seeks deeper authenticity over superficial noise. In the 12th house, Ketu accelerates meditation and intuitive insight; in the 9th or 5th, it sharpens deep analytical research.',
          'Because Ketu dissolves attachment wherever it sits, anchoring your week with Ganapati Atharvashirsha and truthful introspection transforms sudden detachments into lasting peace.',
        ],
      },
    ],
    tableTitle: 'Ketu Significations & Remedies',
    tableColumns: ['Domain', 'Classical View', 'Remedial Focus'],
    tableRows: [
      { col1: 'Ketu in 5th / 9th / 12th', col2: 'Mysticism, Vedic/mathematical depth & Moksha', col3: 'Daily meditation & Ganesh Vandana' },
      { col1: 'Ketu with Mars (Kuja-Ketu)', col2: 'Intense focus; avoid impulsive cuts/risks', col3: 'Tuesday Hanuman & patience discipline' },
      { col1: 'Seva & Charity', col2: 'Feeding street dogs & two-toned blankets', col3: 'Harmonizes sudden restlessness peacefully' },
    ],
    faqs: [
      { question: 'Is the 7-year Ketu Mahadasha always difficult?', answer: 'Not at all. For seekers, researchers, doctors, and artists whose Ketu receives Jupiter’s aspect or occupies own/Scorpio-Sagittarius signs, Ketu brings breakthroughs in clarity.' },
      { question: 'When is Cat’s Eye (Lehsunia) considered?', answer: 'Only after testing Ketu’s house lordship and Rahu-Ketu axis with a senior astrologer.' },
      { question: 'Which Rudraksha harmonizes Ketu safely?', answer: '9 Mukhi (Nau Mukhi) Rudraksha channels Maa Durga’s fearless protection during Ketu transitions.' },
    ],
    ctaPath: '/gemstones/cats-eye-lehsunia',
    ctaLabel: 'Read Cat Eye (Lehsunia) Guide',
  },
];

const HOUSE_SPECS: Array<{
  num: number;
  ordinal: string;
  sanskrit: string;
  shortTitle: string;
  keywords: string;
  karaka: string;
  group: string;
  summary: string;
  strongSigns: string;
  remedy: string;
}> = [
  {
    num: 1,
    ordinal: '1st',
    sanskrit: 'Tanu Bhava (Lagna)',
    shortTitle: 'Lagna & Health',
    keywords: 'Physical constitution, self-identity, brain, birth circumstances, overall life resilience',
    karaka: 'Surya (Sun)',
    group: 'Kendra & Trikona (Supreme Pillar)',
    summary:
      'The 1st House (Ascendant / Lagna) is the cosmic threshold rising on the eastern horizon at your exact birth minute and place. Its lord sets the baseline health, temperament, and protective shield for every other Yoga in the chart.',
    strongSigns: 'Benefics (Jupiter, Mercury, Moon, Venus) in 1st or 1st lord in Kendra/Trikona',
    remedy: 'Strengthen your Lagna lord via lifestyle rhythm, Sun salutations, and D1–D9 alignment.',
  },
  {
    num: 2,
    ordinal: '2nd',
    sanskrit: 'Dhana & Kutumba Bhava',
    shortTitle: 'Wealth & Speech',
    keywords: 'Accumulated savings, family lineage, speech, early education, facial radiance, diet',
    karaka: 'Brihaspati (Jupiter)',
    group: 'Maraka / Dhana House (Wealth Axis)',
    summary:
      'The 2nd House governs what sustains us—liquid bank reserves, ancestral values, truthful speech, and nourishing food habits. Benefics here sweeten communication and build multi-generational financial stability.',
    strongSigns: '2nd lord linked with 11th/9th/5th lords (Dhana Yoga)',
    remedy: 'Practice mindful speech, honor family elders, and keep sacred cleanliness in household finances.',
  },
  {
    num: 3,
    ordinal: '3rd',
    sanskrit: 'Sahaja & Parakrama Bhava',
    shortTitle: 'Courage & Skills',
    keywords: 'Initiative, younger siblings, hands/writing, media, short journeys, determination',
    karaka: 'Mangal (Mars)',
    group: 'Upachaya (Improves Over Time)',
    summary:
      'The 3rd House reveals self-made grit, communication media, craftsmanship, and willingness to take calculated risks. Even mild malefics perform constructively here by turning effort into competence over age.',
    strongSigns: 'Well-placed Mars, Rahu, or Sun; 3rd lord connected with 10th/11th',
    remedy: 'Cultivate consistent daily skill mastery and cordial support with siblings and teammates.',
  },
  {
    num: 4,
    ordinal: '4th',
    sanskrit: 'Sukha & Bandhu Bhava',
    shortTitle: 'Home & Mother',
    keywords: 'Mother, emotional peace, real estate, ancestral home, vehicles, foundational degrees',
    karaka: 'Chandra (Moon) & Shukra (Vehicles)',
    group: 'Kendra (Angular Pillar)',
    summary:
      'The 4th House sits at the chart’s base (Nadir) and mirrors inner contentment, homeland connection, vehicles, property acquisition, and maternal care. A serene 4th house lets external success translate into peaceful living.',
    strongSigns: 'Moon or Venus in Digbala (4th), or 4th lord in good dignity',
    remedy: 'Honor your mother, maintain a sacred altar at home, and run Vastu Shanti Hawan before moving.',
  },
  {
    num: 5,
    ordinal: '5th',
    sanskrit: 'Putra & Vidya Bhava',
    shortTitle: 'Intellect & Love',
    keywords: 'Higher creativity, Mantras/Poorva Punya, children, romance, speculative wisdom',
    karaka: 'Brihaspati (Jupiter)',
    group: 'Trikona (Auspicious Trine)',
    summary:
      'The 5th House embodies Poorva Punya (merit carried into this lifetime), sharp intelligence, Mantra Siddhi, artistic creation, romance, and blessings through children. Links between 5th and 9th lords generate classical Rajayoga.',
    strongSigns: 'Jupiter, Mercury, or Venus well placed; 5th lord aspected by benefics',
    remedy: 'Engage in daily Ishta Devata Mantra Japa, mentoring youth, and ethical creative expression.',
  },
  {
    num: 6,
    ordinal: '6th',
    sanskrit: 'Ari & Roga Bhava',
    shortTitle: 'Health & Service',
    keywords: 'Daily service, competition, immunity, litigation resolution, debts, maternal uncle',
    karaka: 'Mangal & Shani',
    group: 'Upachaya & Trik (Dusthana)',
    summary:
      'Often misunderstood, the 6th House is both a Dusthana and a powerhouse Upachaya house for doctors, lawyers, civil servants, and disciplined professionals who overcome competition, recover health, and serve society.',
    strongSigns: 'Strong Mars/Saturn/Rahu channeling effort into daily discipline; Vipareeta Rajayoga',
    remedy: 'Maintain clean routines, repay obligations diligently, and seek Hanuman or Maa Baglamukhi protection in legal stress.',
  },
  {
    num: 7,
    ordinal: '7th',
    sanskrit: 'Kalatra & Yuvati Bhava',
    shortTitle: 'Marriage & Trade',
    keywords: 'Spouse, legal marriage, business partnerships, public dealings, travel',
    karaka: 'Shukra (Venus) & Guru (Traditional)',
    group: 'Kendra (Partnership Axis)',
    summary:
      'Directly facing the 1st house, the 7th House mirrors how we bridge self and other—marriage harmony, co-founders, contracts, and public reputation. Always examine 7th house, 7th lord, Venus, and D9 Navamsa together.',
    strongSigns: 'Venus/Jupiter balanced without harsh 8th/6th affliction; D9 7th lord strong',
    remedy: 'Practice attentive listening, check 36-Gun Ashtakoota matching before marriage, and honor शुक्र/गुरु harmony.',
  },
  {
    num: 8,
    ordinal: '8th',
    sanskrit: 'Randhra & Ayur Bhava',
    shortTitle: 'Longevity & Occult',
    keywords: 'Longevity, sudden transformations, inheritance, joint finance, Jyotish & Tantra research',
    karaka: 'Shani (Saturn)',
    group: 'Dusthana / Transformation House',
    summary:
      'The 8th House marks deep metamorphosis, actuarial longevity, unearned inheritance/insurance, psychological depth, and authentic Jyotish/Yogic research. Benefics here buffer turbulence while Saturn strengthens steady endurance.',
    strongSigns: 'Saturn in 8th (longevity), or 8th lord in 8th creating Sarala Vipareeta Rajayoga',
    remedy: 'Practice Maha Mrityunjaya Mantra, maintain transparent joint finances, and cultivate calm equanimity.',
  },
  {
    num: 9,
    ordinal: '9th',
    sanskrit: 'Dharma & Bhagya Bhava',
    shortTitle: 'Fortune & Guru',
    keywords: 'Good fortune, Guru grace, long pilgrimage, higher philosophy, law, paternal blessings',
    karaka: 'Surya & Brihaspati (Jupiter)',
    group: 'Supreme Trikona (Bhagya Pillar)',
    summary:
      'Considered the most auspicious house of Parashari Jyotish, the 9th House governs grace (Bhagya), ethical worldview, higher university/legal scholarship, spiritual teachers, and long-distance sacred journeys.',
    strongSigns: '9th lord in 1st, 5th, 9th, or 10th (Dharma-Karmadhipati Yoga)',
    remedy: 'Respect parents and teachers, give charity quietly, and recite morning Surya/Gayatri prayers.',
  },
  {
    num: 10,
    ordinal: '10th',
    sanskrit: 'Karma & Rajya Bhava',
    shortTitle: 'Career & Status',
    keywords: 'Vocation, public authority, honor, legacy, governance, executive achievement',
    karaka: 'Surya, Budha, Guru & Shani',
    group: 'Highest Kendra (Midheaven)',
    summary:
      'Sitting at the zenith (10th House / Midheaven), Karma Bhava reveals public contribution, career stature, administrative leadership, and reputation. Both the D1 10th house and D10 Dasamsa chart measure professional zenith.',
    strongSigns: 'Sun or Mars in Digbala (10th), or 9th–10th Dharma-Karmadhipati connection',
    remedy: 'Pair technical excellence with ethical accountability in all public commitments.',
  },
  {
    num: 11,
    ordinal: '11th',
    sanskrit: 'Labha & Aaya Bhava',
    shortTitle: 'Gains & Networks',
    keywords: 'Income streams, realized ambitions, elder siblings, influential communities',
    karaka: 'Brihaspati (Jupiter)',
    group: 'Supreme Upachaya (Gains House)',
    summary:
      'Every planet placed in the 11th House is traditionally praised for expanding recurring income, fulfillment of heartfelt aspirations, supportive elder siblings, and broad professional alliances.',
    strongSigns: '11th lord linked with 2nd/9th/10th lords; strong Jupiter/Rahu/Mercury here',
    remedy: 'Share gains through selfless charity so Labha prosperity flows without attachment.',
  },
  {
    num: 12,
    ordinal: '12th',
    sanskrit: 'Vyaya & Moksha Bhava',
    shortTitle: 'Travel & Moksha',
    keywords: 'Foreign settlement, sleep, charity, retreat, hospitals/ashrams, liberation (Moksha)',
    karaka: 'Shani & Ketu',
    group: 'Dusthana / Liberation House',
    summary:
      'Completing the zodiacal circle, the 12th House dissolves ego boundaries through overseas settlement, peaceful sleep, subconscious dreams, charitable giving, and final spiritual Moksha.',
    strongSigns: 'Venus well placed (bed comforts/global arts), Ketu in 12th (meditation), or Vimala Yoga',
    remedy: 'Channel 12th-house expenditure into conscious charity, meditation, and restorative sleep.',
  },
];

export const HOUSE_GUIDES: JyotishRefGuide[] = HOUSE_SPECS.map((h) => ({
  kind: 'house',
  slug: `${h.ordinal}-house`,
  path: `/houses/${h.ordinal}-house`,
  eyebrow: `Bhava ${h.num} of 12 · ${h.group}`,
  h1: `${h.ordinal} House (${h.sanskrit}) in Kundli — Meanings, Planets & Remedies`,
  subtitle: `${h.keywords}. Natural Karaka: ${h.karaka}.`,
  seoTitle: `${h.ordinal} House (${h.sanskrit.split('(')[0].trim().split('&')[0].trim()}) in Kundli – ${h.shortTitle}`,
  seoDescription: `Explore the ${h.ordinal} House (${h.sanskrit}) in Vedic astrology: ${h.keywords.slice(0, 72)}, Karaka ${h.karaka}, and remedies.`,
  keyFacts: [
    { label: 'Vedic Name', value: h.sanskrit },
    { label: 'House Group', value: h.group },
    { label: 'Natural Karaka', value: h.karaka },
    { label: 'Core Domains', value: h.keywords.split(',').slice(0, 3).join(' · ') },
  ],
  sections: [
    {
      heading: `What the ${h.ordinal} House Governs in Parashari Jyotish`,
      paragraphs: [
        h.summary,
        `To evaluate your ${h.ordinal} House accurately, inspect three things together in your Swiss Ephemeris Kundli: (1) planets sitting inside the ${h.ordinal} Bhava, (2) the placement and dignity of the ${h.ordinal} house lord across D1 and Navamsa, and (3) benefic Jupiter or malefic Saturn/Mars aspects hitting this house.`,
      ],
      bullets: [
        `Strong Signatures: ${h.strongSigns}.`,
        `Recommended Balance: ${h.remedy}`,
      ],
    },
  ],
  tableTitle: `${h.ordinal} House Quick Reference`,
  tableColumns: ['Evaluation Pillar', 'What to Check', 'Practical Insight'],
  tableRows: [
    { col1: 'Bhava Resident', col2: 'Exalted, own-sign, or friendly planets inside', col3: 'Direct daily life activation during their Dasha' },
    { col1: 'Bhavesh (House Lord)', col2: 'House where the sign ruler resides', col3: 'Reveals how and where results manifest' },
    { col1: 'Karaka Strength', col2: `${h.karaka} Shadbala & Ashtakvarga`, col3: 'Confirms lasting fulfillment of house themes' },
  ],
  faqs: [
    {
      question: `What if my ${h.ordinal} house has no planets inside it?`,
      answer: `An empty ${h.ordinal} house is completely normal! Results come from the strength and placement of the ${h.ordinal} house lord, aspects cast onto this house, and its natural Karaka (${h.karaka}).`,
    },
    {
      question: `How can I see my ${h.ordinal} house lord in my own chart?`,
      answer: 'Generate your free Swiss Ephemeris Janam Kundli on Dasha Marg to inspect exact house cusps (Whole Sign & Sripati), planetary lords, and Ashtakvarga points.',
    },
    {
      question: `Which periods activate my ${h.ordinal} house most strongly?`,
      answer: `Events tied to the ${h.ordinal} house intensify during the Vimshottari Mahadasha or Antardasha of the ${h.ordinal} lord, planets placed inside the house, or when Jupiter and Saturn transit over this sign.`,
    },
  ],
  ctaPath: '/kundli',
  ctaLabel: 'Check Your Houses in Free Kundli',
}));

export const GEMSTONE_GUIDES: JyotishRefGuide[] = [
  {
    kind: 'gemstone',
    slug: 'yellow-sapphire-pukhraj',
    path: '/gemstones/yellow-sapphire-pukhraj',
    eyebrow: 'Brihaspati Ratna · Golden Corundum',
    h1: 'Yellow Sapphire (Pukhraj) — Jupiter Benefits, Wearing Rules & Finger',
    subtitle: 'Natural Jupiter gemstone supporting wisdom, marriage harmony, prosperity, and Dharma for auspicious Guru Lagna charts.',
    seoTitle: 'Yellow Sapphire (Pukhraj) – Jupiter Benefits & Rules',
    seoDescription:
      'Complete Vedic guide to Yellow Sapphire (Pukhraj): Jupiter benefits for marriage and wealth, suited Ascendants, gold ring finger, and Thursday Mantra.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Brihaspati (Jupiter)' },
      { label: 'Best Ascendants', value: 'Aries, Cancer, Leo, Scorpio, Sagittarius, Pisces' },
      { label: 'Metal & Finger', value: 'Gold · Right Index Finger (Tarjani)' },
      { label: 'Day & Beej Mantra', value: 'Thursday Morning · Om Gram Grim Graum Sah Gurave Namah' },
    ],
    sections: [
      {
        heading: 'When Pukhraj Helps & Who Should Avoid Wearing It',
        paragraphs: [
          'Yellow Sapphire (Pushparaga / Pukhraj) channels Jupiter’s gentle expansion—boosting teaching/advisory recognition, timely marriage prospects, steady wealth, and ethical confidence.',
          'Taurus, Gemini, Virgo, Libra, and Capricorn Ascendants should avoid Pukhraj unless specifically verified by a senior astrologer, as Jupiter rules Dusthana/functional hurdles for these Lagnas.',
        ],
      },
    ],
    tableTitle: 'Pukhraj Wearing Protocol',
    tableColumns: ['Step', 'Traditional Standard', 'Notes'],
    tableRows: [
      { col1: 'Carat & Purity', col2: 'Unheated Natural Ceylon / Thai Yellow Sapphire', col3: 'Skin touch open-back ring in gold' },
      { col1: 'Purification', col2: 'Raw milk + Ganga Jal + honey dip on Shukla Thursday', col3: 'Chant 108 Guru mantra before wearing' },
    ],
    faqs: [
      { question: 'How many carats of Pukhraj is standard?', answer: 'Traditionally 4.25 to 6.25 Ratti scaled to body weight and chart need—always prioritize natural unheated clarity over weight.' },
      { question: 'Can I wear Citrine (Sunela) as a Pukhraj substitute?', answer: 'Yes, natural Yellow Citrine or Yellow Topaz serves as an accessible Upratna when budget or trial testing is preferred.' },
      { question: 'Which finger and metal should Yellow Sapphire use?', answer: 'Wear Pukhraj in gold on the right-hand index finger (Tarjani) on Thursday morning.' },
    ],
    ctaPath: '/shop',
    ctaLabel: 'Browse Lab-Certified Gemstones',
  },
  {
    kind: 'gemstone',
    slug: 'blue-sapphire-neelam',
    path: '/gemstones/blue-sapphire-neelam',
    eyebrow: 'Shani Ratna · Fast-Acting Corundum',
    h1: 'Blue Sapphire (Neelam) — Saturn Benefits, Trial Rules & Precautions',
    subtitle: 'Powerful Saturn gemstone offering career discipline, longevity, and focus—strictly suited only after Ascendant & trial verification.',
    seoTitle: 'Blue Sapphire (Neelam) – Saturn Effects & Wearing Guide',
    seoDescription:
      'Learn authentic Blue Sapphire (Neelam) rules: suited Taurus, Libra, Capricorn, Aquarius Lagnas, mandatory trial test, silver/gold middle finger, and Saturday Vidhi.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Shani Dev (Saturn)' },
      { label: 'Best Ascendants', value: 'Taurus, Gemini, Virgo, Libra, Capricorn, Aquarius' },
      { label: 'Metal & Finger', value: 'Silver or Panchdhatu · Middle Finger (Madhyama)' },
      { label: 'Day & Beej Mantra', value: 'Saturday Sunset · Om Pram Prim Praum Sah Shanaischaraya Namah' },
    ],
    sections: [
      {
        heading: 'Mandatory Trial Test & Ascendant Discipline for Neelam',
        paragraphs: [
          'Blue Sapphire acts swiftly because Saturn governs concrete results. For Taurus and Libra Ascendants (where Saturn is Yogakaraka) and Capricorn/Aquarius Lagnas, well-tested Neelam sharpens discipline, real-estate stability, and executive authority.',
          'Never wear Neelam merely because Shani Sade Sati is running! Wrap the stone briefly in blue cloth for a 3-to-7 day observation test only after an astrologer verifies Saturn is not linked with maraka/conflict houses.',
        ],
      },
    ],
    tableTitle: 'Neelam Safety & Wearing Checklist',
    tableColumns: ['Rule', 'Requirement', 'Reason'],
    tableRows: [
      { col1: 'Ascendant Screening', col2: 'Check D1 & D9 functional benefic status first', col3: 'Avoid amplifying 6/8/12 friction for Fire/Water Lagnas' },
      { col1: 'Trial Period', col2: 'Observe sleep clarity & calm over 3–7 days', col3: 'Proceed to permanent mounting only if peaceful' },
    ],
    faqs: [
      { question: 'Is Amethyst (Katela) a safer alternative to Neelam?', answer: 'Yes—natural Amethyst offers a gentle, non-aggressive way to test Saturn resonance first.' },
      { question: 'Can Neelam and Ruby be worn together?', answer: 'Traditionally avoided on the same hand because Sun and Saturn are natural enemies unless a rare chart exchange warrants it.' },
      { question: 'Which finger is prescribed for Blue Sapphire?', answer: 'Neelam is worn on the middle finger (Madhyama) in silver or Panchdhatu on Saturday evening.' },
    ],
    ctaPath: '/sade-sati-report',
    ctaLabel: 'Check Saturn Status First',
  },
  {
    kind: 'gemstone',
    slug: 'emerald-panna',
    path: '/gemstones/emerald-panna',
    eyebrow: 'Budha Ratna · Green Beryl',
    h1: 'Emerald (Panna) — Mercury Benefits, Suited Rashis & Wearing Rules',
    subtitle: 'Clarity of intellect, persuasive communication, business/trading acumen, and green Beryl wearing Vidhi for Mercury.',
    seoTitle: 'Emerald (Panna) – Mercury Benefits, Finger & Mantra',
    seoDescription:
      'Discover Emerald (Panna) benefits for Mercury in Vedic astrology: suited Gemini, Virgo, Taurus, Libra Lagnas, little finger rules, and Wednesday Mantra.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Budha (Mercury)' },
      { label: 'Best Ascendants', value: 'Taurus, Gemini, Virgo, Libra, Capricorn, Aquarius' },
      { label: 'Metal & Finger', value: 'Gold or Silver · Right Little Finger (Kanishtha)' },
      { label: 'Day & Beej Mantra', value: 'Wednesday Morning · Om Bram Brim Braum Sah Budhaya Namah' },
    ],
    sections: [
      {
        heading: 'Who Gains Most From Natural Emerald (Panna)',
        paragraphs: [
          'Emerald strengthens analytical reasoning, articulate speech, coding/mathematical accuracy, and steady business cash flow. It is deeply prized by finance professionals, teachers, writers, and founders with Virgo or Gemini Lagnas.',
          'Check that Mercury does not rule the 8th/12th as an inimical lord (such as Aries Lagna) before permanent ring mounting.',
        ],
      },
    ],
    tableTitle: 'Panna Selection Standards',
    tableColumns: ['Attribute', 'Ideal Choice', 'Benefit'],
    tableRows: [
      { col1: 'Origin Quality', col2: 'Natural Zambian or Colombian Emerald', col3: 'Clear verdant green saturation without glass filling' },
      { col1: 'Finger & Timing', col2: 'Wednesday morning after sunrise', col3: 'Activates Budha resonance cleanly' },
    ],
    faqs: [
      { question: 'Can Peridot or Green Onyx substitute for Emerald?', answer: 'Natural Peridot is an authentic green Upratna widely used when high-clarity Emerald is out of budget.' },
      { question: 'Which finger wears Emerald?', answer: 'The little finger (Kanishtha) of the working hand in gold or silver.' },
      { question: 'What mantra energizes Panna before wearing?', answer: 'Chant 108 repetitions of "Om Bram Brim Braum Sah Budhaya Namah" on Wednesday morning.' },
    ],
    ctaPath: '/grahas/mercury',
    ctaLabel: 'Explore Budha (Mercury) Guide',
  },
  {
    kind: 'gemstone',
    slug: 'ruby-manik',
    path: '/gemstones/ruby-manik',
    eyebrow: 'Surya Ratna · Crimson Corundum',
    h1: 'Ruby (Manik) — Sun Gemstone Benefits, Ring Finger & Mantra Rules',
    subtitle: 'Boosts self-confidence, leadership presence, fatherly harmony, and vitality for fiery Aries, Leo, and Sagittarius Lagnas.',
    seoTitle: 'Ruby (Manik) – Sun Gemstone Benefits & Wearing Rules',
    seoDescription:
      'Explore Ruby (Manik) in Vedic Ratna Shastra: Sun vitality, leadership benefits, suited Lagnas, gold ring finger protocol, and Sunday Surya Mantra.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Surya (Sun)' },
      { label: 'Best Ascendants', value: 'Aries, Leo, Scorpio, Sagittarius (and Pisces/Cancer select charts)' },
      { label: 'Metal & Finger', value: 'Gold or Copper · Right Ring Finger (Anamika)' },
      { label: 'Day & Beej Mantra', value: 'Sunday Sunrise · Om Hram Hrim Hraum Sah Suryaya Namah' },
    ],
    sections: [
      {
        heading: 'Using Manik Responsibly for Solar Vitality',
        paragraphs: [
          'Manikya (Natural Ruby) concentrates Surya’s radiance—ideal when the Sun is a weak functional benefic (1st, 5th, or 9th lord) needing warmth and leadership stature without aggression.',
          'Avoid wearing Ruby alongside Blue Sapphire or Hessonite on the same hand unless explicitly prescribed after analyzing both charts.',
        ],
      },
    ],
    tableTitle: 'Manik Wearing Guide',
    tableColumns: ['Element', 'Recommendation', 'Purpose'],
    tableRows: [
      { col1: 'Finger', col2: 'Ring Finger (Anamika) in Gold', col3: 'Connects directly with heart & Surya Nadi' },
      { col1: 'Daily Habit', col2: 'Pair with Copper-vessel Surya Arghya', col3: 'Grounds solar confidence with humility' },
    ],
    faqs: [
      { question: 'Is Red Garnet a substitute for Ruby?', answer: 'Natural Red Garnet or Red Spinel acts as a safe Upratna for testing Solar energy.' },
      { question: 'Should high blood pressure individuals be careful with Ruby?', answer: 'Yes—always verify Surya’s house dignity before strengthening fire elements.' },
      { question: 'When is the best muhurta to wear Manik?', answer: 'Sunday within 1 hour of local sunrise during Shukla Paksha after Surya Arghya.' },
    ],
    ctaPath: '/grahas/sun',
    ctaLabel: 'Read Surya (Sun) Guide',
  },
  {
    kind: 'gemstone',
    slug: 'pearl-moti',
    path: '/gemstones/pearl-moti',
    eyebrow: 'Chandra Ratna · South Sea / Basra Tradition',
    h1: 'Pearl (Moti) — Moon Gemstone Benefits, Calmness & Wearing Vidhi',
    subtitle: 'Soothes emotional turbulence, strengthens Moon in Aries, Cancer, Scorpio, and Pisces Ascendants, and nurtures restful focus.',
    seoTitle: 'Pearl (Moti) – Moon Gemstone Calmness & Wearing Rules',
    seoDescription:
      'Discover Natural Pearl (Moti) benefits in Vedic astrology: Moon emotional calm, suited Aries/Cancer/Scorpio Lagnas, silver ring, and Monday Mantra.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Chandra (Moon)' },
      { label: 'Best Ascendants', value: 'Aries, Cancer, Scorpio, Pisces' },
      { label: 'Metal & Finger', value: 'Pure Silver · Little Finger (Kanishtha)' },
      { label: 'Day & Beej Mantra', value: 'Monday Morning (Shukla Paksha) · Om Shram Shrim Shraum Sah Chandraya Namah' },
    ],
    sections: [
      {
        heading: 'How Moti Restores Emotional Equanimity',
        paragraphs: [
          'Natural unbleached South Sea or cultured Pearl embodies cool lunar grace—helpful when a benefic Moon sits waned (Krishna Paksha), afflicted in Kemadruma Yoga, or weakened in Scorpio without harsh Mars friction.',
          'Always mount Pearl in pure silver so the lunar element stays cool and soothing against the skin.',
        ],
      },
    ],
    tableTitle: 'Moti Wearing Checklist',
    tableColumns: ['Rule', 'Standard', 'Notes'],
    tableRows: [
      { col1: 'Metal', col2: 'Pure Silver Ring (Open-back contact)', col3: 'Cool lunar conductor' },
      { col1: 'Paksha Timing', col2: 'Shukla Paksha Monday morning', col3: 'Aligns with waxing Moon vitality' },
    ],
    faqs: [
      { question: 'What is Moonstone as a substitute for Pearl?', answer: 'Natural Rainbow Moonstone is a gentle Upratna supporting calm intuition.' },
      { question: 'Can Pearl and Emerald be worn together?', answer: 'Traditionally Mercury views Moon cautiously, so check your Lagna lordship before combining them.' },
      { question: 'Which finger and metal suit Natural Pearl?', answer: 'Mount Pearl in pure silver and wear on the little finger (Kanishtha) on Shukla Monday.' },
    ],
    ctaPath: '/grahas/moon',
    ctaLabel: 'Read Chandra (Moon) Guide',
  },
  {
    kind: 'gemstone',
    slug: 'red-coral-moonga',
    path: '/gemstones/red-coral-moonga',
    eyebrow: 'Mangal Ratna · Mediterranean Organic Coral',
    h1: 'Red Coral (Moonga) — Mars Energy, Suited Lagnas & Wearing Rules',
    subtitle: 'Builds stamina, decisive courage, and protection for Aries, Cancer, Leo, Scorpio, Sagittarius, and Pisces Ascendants.',
    seoTitle: 'Red Coral (Moonga) – Mars Energy, Benefits & Rules',
    seoDescription:
      'Explore Red Coral (Moonga) in Vedic astrology: Mars vitality, Yogakaraka Cancer/Leo benefits, copper/gold ring finger, and Tuesday Hanuman Mantra.',
    keyFacts: [
      { label: 'Ruling Planet', value: 'Mangal (Mars)' },
      { label: 'Best Ascendants', value: 'Aries, Cancer, Leo, Scorpio, Sagittarius, Pisces' },
      { label: 'Metal & Finger', value: 'Copper or Gold · Ring Finger (Anamika)' },
      { label: 'Day & Beej Mantra', value: 'Tuesday Morning · Om Kram Krim Kraum Sah Bhaumaya Namah' },
    ],
    sections: [
      {
        heading: 'Balancing Courage & Patience With Red Coral',
        paragraphs: [
          'Organic Mediterranean Red Coral (Sindoori Moonga) invigorates a weak Yogakaraka Mars in Cancer or Leo charts—helping overcome lethargy, anemia, or hesitation in real estate and technical ventures.',
          'Important: If Mars already creates strong Kuja Dosha aggression in the 1st, 4th, or 7th house for an incompatible Lagna, pacify Mars with Tuesday charity rather than boosting heat with Coral.',
        ],
      },
    ],
    tableTitle: 'Moonga Practical Protocol',
    tableColumns: ['Aspect', 'Requirement', 'Guidance'],
    tableRows: [
      { col1: 'Cut & Authenticity', col2: 'Untreated Italian/Japanese Red Coral', col3: 'Avoid dyed bamboo coral' },
      { col1: 'Spiritual Pair', col2: 'Tuesday Hanuman Chalisa', col3: 'Keeps Martian energy disciplined' },
    ],
    faqs: [
      { question: 'Does Red Coral cancel Mangal Dosha?', answer: 'No—Coral strengthens Mars rather than suppressing it, so verify Mars’s functional benefic role first.' },
      { question: 'Which weight is recommended?', answer: 'Typically 6 to 9 Ratti mounted in gold or copper.' },
      { question: 'Which finger is best for Red Coral (Moonga)?', answer: 'Wear on the ring finger (Anamika) on Tuesday morning after chanting Hanuman Chalisa.' },
    ],
    ctaPath: '/grahas/mars',
    ctaLabel: 'Read Mangal (Mars) Guide',
  },
  {
    kind: 'gemstone',
    slug: 'hessonite-gomed',
    path: '/gemstones/hessonite-gomed',
    eyebrow: 'Rahu Ratna · Honey-Spessartite Garnet',
    h1: 'Hessonite (Gomed) — Rahu Clarity, Benefits & Caution Guidelines',
    subtitle: 'Natural Ceylon Hessonite garnet guide for Rahu Mahadasha, tech/overseas careers, mental clarity, and Saturday wearing Vidhi.',
    seoTitle: 'Hessonite (Gomed) – Rahu Clarity, Benefits & Rules',
    seoDescription:
      'Learn Hessonite (Gomed) rules in Vedic astrology: Rahu Mahadasha focus, suited Gemini/Virgo/Libra/Aquarius placements, silver ring, and Saturday Mantra.',
    keyFacts: [
      { label: 'Ruling Node', value: 'Rahu (North Lunar Node)' },
      { label: 'Best Signs for Rahu', value: 'Taurus, Gemini, Virgo, Libra, Aquarius (3/6/10/11)' },
      { label: 'Metal & Finger', value: 'Silver or Ashtadhatu · Middle Finger' },
      { label: 'Day & Beej Mantra', value: 'Saturday Evening · Om Bhram Bhrim Bhraum Sah Rahave Namah' },
    ],
    sections: [
      {
        heading: 'When Hessonite Stabilizes Rahu Periods',
        paragraphs: [
          'Ceylon honey-colored Hessonite (Gomed) is considered during active Rahu Mahadasha or Rahu Antardasha ONLY when Rahu occupies supportive friendly signs (3rd, 6th, 10th, or 11th house) and aligns cleanly with the Lagna lord.',
          'Always consult an experienced Vedic astrologer before wearing Rahu or Ketu gemstones, as nodal amplification works intensely.',
        ],
      },
    ],
    tableTitle: 'Gomed Guidelines',
    tableColumns: ['Factor', 'Standard', 'Precaution'],
    tableRows: [
      { col1: 'Color & Clarity', col2: 'Clear honey-amber Ceylon Garnet', col3: 'No black smoky cracks or dull spots' },
      { col1: 'Trial Rule', col2: '3-day observation before permanent setting', col3: 'Do not pair casually with Ruby or Pearl' },
    ],
    faqs: [
      { question: 'Should Gomed be worn for Kaal Sarp Dosh automatically?', answer: 'No! During Kaal Sarp Yoga, gentle Shiva/Durga mantras are safer unless an astrologer confirms Rahu’s house beneficence.' },
      { question: 'How can I check if Rahu Mahadasha is active?', answer: 'Generate your Free Kundli on Dasha Marg to inspect your exact Vimshottari Mahadasha and Antardasha.' },
      { question: 'Which finger and metal hold Hessonite (Gomed)?', answer: 'Mount Gomed in silver or Ashtadhatu and wear on the middle finger on Saturday evening.' },
    ],
    ctaPath: '/grahas/rahu',
    ctaLabel: 'Read Rahu Guide',
  },
  {
    kind: 'gemstone',
    slug: 'cats-eye-lehsunia',
    path: '/gemstones/cats-eye-lehsunia',
    eyebrow: 'Ketu Ratna · Chrysoberyl Chatoyancy',
    h1: 'Cat’s Eye (Lehsunia) — Ketu Benefits, Intuition & Wearing Rules',
    subtitle: 'Natural Chrysoberyl Cat’s Eye guide for Ketu Mahadasha, subtle intuition, spiritual grounding, and middle-finger protocol.',
    seoTitle: 'Cat Eye (Lehsunia) – Ketu Benefits & Wearing Rules',
    seoDescription:
      'Discover Cat Eye (Lehsunia) in Vedic astrology: Chrysoberyl benefits for Ketu Dasha, research intuition, silver middle finger rules, and Ganapati Vidhi.',
    keyFacts: [
      { label: 'Ruling Node', value: 'Ketu (South Lunar Node)' },
      { label: 'Best Placements', value: 'Ketu well placed with Guru/Scorpio/Sagittarius/Pisces' },
      { label: 'Metal & Finger', value: 'Silver or Gold · Middle or Ring Finger' },
      { label: 'Day & Beej Mantra', value: 'Tuesday or Thursday Dawn · Om Stram Strim Straum Sah Ketave Namah' },
    ],
    sections: [
      {
        heading: 'Using Chrysoberyl Lehsunia Mindfully',
        paragraphs: [
          'True Chrysoberyl Cat’s Eye (Vaidurya / Lehsunia) displays a crisp luminous band (Sutravat chatoyancy). When Ketu stands strong in intuitive houses (5th, 9th, 12th) with benefic Guru influence, Lehsunia deepens meditation and medical/technical diagnostics.',
          'Avoid glass-imitation quartz or unverified Ketu stones without checking your D1 and D9 chart.',
        ],
      },
    ],
    tableTitle: 'Lehsunia Verification Points',
    tableColumns: ['Checklist', 'Authentic Standard', 'Tip'],
    tableRows: [
      { col1: 'Mineral', col2: 'Natural Chrysoberyl Cat’s Eye (not quartz)', col3: 'Look for crisp moving milk-ray band' },
      { col1: 'Supportive Devata', col2: 'Lord Ganesha Atharvashirsha', col3: 'Harmonizes sudden restlessness safely' },
    ],
    faqs: [
      { question: 'Is Lehsunia helpful for everyone in Ketu Mahadasha?', answer: 'Only when Ketu sits in compatible signs/houses; otherwise Ganesha worship and charity work wonderfully without stones.' },
      { question: 'Which stone is a gentle substitute?', answer: 'Tiger’s Eye or Tourmaline are milder Upratnas under guidance.' },
      { question: 'How should Cat’s Eye be energized?', answer: 'Rinse with clean water and chant "Om Stram Strim Straum Sah Ketave Namah" on Tuesday or Thursday dawn.' },
    ],
    ctaPath: '/grahas/ketu',
    ctaLabel: 'Read Ketu Guide',
  },
];

export const RUDRAKSHA_GUIDES: JyotishRefGuide[] = [
  {
    kind: 'rudraksha',
    slug: '1-to-14-mukhi-guide',
    path: '/rudraksha/1-to-14-mukhi-guide',
    eyebrow: '1 to 14 Mukhi Complete Reference Chart',
    h1: '1 to 14 Mukhi Rudraksha Chart — Deities, Ruling Planets & Beej Mantras',
    subtitle:
      'Complete Vedic reference from Ek Mukhi (Sun) to Chaudah Mukhi (Saturn): presiding Shiva/Shakti deities, benefits, and authentic Nepal vs. Indonesian wearing rules.',
    seoTitle: '1 to 14 Mukhi Rudraksha Chart – Planets & Beej Mantras',
    seoDescription:
      'Complete 1 to 14 Mukhi Rudraksha reference table with ruling Shiva/Devi deities, Navagraha planets, Beej Mantras, and authentic wearing guidelines.',
    keyFacts: [
      { label: 'Range Covered', value: '1 Mukhi through 14 Mukhi + Gauri Shankar' },
      { label: 'Scriptural Roots', value: 'Shiva Purana (Vidyesvara Samhita) & Devi Bhagavatam' },
      { label: 'Universal Wearing Safety', value: 'Sattvic & soothing for all Ascendants' },
      { label: 'Cleansing & Care', value: 'Pure water rinse, light almond oil twice a year' },
    ],
    sections: [
      {
        heading: 'How to Choose & Energize Your Rudraksha Bead',
        paragraphs: [
          'Every Rudraksha bead carries natural vertical grooves (Mukhis) visible under gentle magnification. While 5 Mukhi Panchamukhi is universally worn for meditation, heart serenity, and daily sadhana, specific Mukhis (such as 7 Mukhi for Saturn/Lakshmi or 8 Mukhi for Rahu/Ganesha) gently harmonize planetary challenges without gemstone side-effects.',
          'Before wearing a new Rudraksha on Monday morning after bathing, rinse gently with Ganga Jal or pure water, apply a trace of sandalwood paste, chant its Beej Mantra 108 times (or Om Namah Shivaya), and wear in clean silk thread or silver cap.',
        ],
      },
    ],
    tableTitle: '1 to 14 Mukhi Rudraksha Master Chart',
    tableColumns: ['Mukhi & Ruling Graha', 'Presiding Deity & Benefits', 'Beej Mantra'],
    tableRows: [
      { col1: '1 Mukhi (Sun)', col2: 'Para Shiva · Higher consciousness & solar leadership', col3: 'Om Hreem Namah' },
      { col1: '2 Mukhi (Moon)', col2: 'Ardhanarishvara · Marital harmony & emotional calm', col3: 'Om Namah' },
      { col1: '3 Mukhi (Mars)', col2: 'Agni · Burns past guilt, restores vital courage', col3: 'Om Kleem Namah' },
      { col1: '4 Mukhi (Mercury)', col2: 'Brahma · Speech clarity, memory & study focus', col3: 'Om Hreem Namah' },
      { col1: '5 Mukhi (Jupiter)', col2: 'Kalagni Rudra · Peace, blood pressure calm & daily Jap', col3: 'Om Hreem Namah' },
      { col1: '6 Mukhi (Venus)', col2: 'Kartikeya · Emotional poise, focus & grounded wealth', col3: 'Om Hreem Hoom Namah' },
      { col1: '7 Mukhi (Saturn)', col2: 'Mahalakshmi · Financial steadiness & Sade Sati calm', col3: 'Om Hoom Namah' },
      { col1: '8 Mukhi (Rahu)', col2: 'Lord Ganesha · Removes sudden blocks & sharpens foresight', col3: 'Om Hoom Namah' },
      { col1: '9 Mukhi (Ketu / Durga)', col2: 'Navadurga · Fearlessness, dynamic Shakti & protection', col3: 'Om Hreem Hoom Namah' },
      { col1: '10 Mukhi (All 9 Planets)', col2: 'Lord Vishnu · Vastu peace & directional protection', col3: 'Om Hreem Namah Namah' },
      { col1: '11 Mukhi (Mars / Ekadasha)', col2: 'Hanuman Ji & 11 Rudras · Fearless meditation & travel', col3: 'Om Hreem Hoom Namah' },
      { col1: '12 Mukhi (Sun)', col2: 'Surya Narayana · Executive radiance & inner vitality', col3: 'Om Kraum Ksaum Raum Namah' },
      { col1: '13 Mukhi (Venus / Moon)', col2: 'Kamadeva & Indra · Persuasive grace & magnetism', col3: 'Om Hreem Namah' },
      { col1: '14 Mukhi (Saturn / Mars)', col2: 'Devamani (Shiva Third Eye) · Intuitive foresight', col3: 'Om Namah' },
    ],
    faqs: [
      {
        question: 'Can men, women, and students wear 5 Mukhi or 7 Mukhi Rudraksha?',
        answer: 'Yes. Classical Shiva Purana permits every sincere seeker regardless of gender, Rashi, or age to wear Rudraksha cleanly.',
      },
      {
        question: 'Should I remove Rudraksha before sleeping or bathing?',
        answer: 'Remove during soapy chemical baths or non-veg consumption to protect the natural wood bead; gentle meditation and sleep with a silk-strung bead are completely fine.',
      },
      {
        question: 'Do Dasha Marg shop Rudrakshas come lab-verified?',
        answer: 'Yes. Every Nepal Rudraksha mala and bead in the Dasha Marg store ships X-ray/lab tested and energized with Vedic Sankalpa.',
      },
    ],
    ctaPath: '/shop',
    ctaLabel: 'Shop Lab-Certified Rudraksha',
  },
];

export const ALL_JYOTISH_REF_GUIDES: JyotishRefGuide[] = [
  ...GRAHA_GUIDES,
  ...HOUSE_GUIDES,
  ...GEMSTONE_GUIDES,
  ...RUDRAKSHA_GUIDES,
];

export const JYOTISH_REF_BY_PATH: Record<string, JyotishRefGuide> = Object.fromEntries(
  ALL_JYOTISH_REF_GUIDES.map((g) => [g.path, g]),
);

export const JYOTISH_HUB_BY_PATH: Record<string, JyotishHubMeta> = {
  '/grahas': JYOTISH_HUBS.graha,
  '/houses': JYOTISH_HUBS.house,
  '/gemstones': JYOTISH_HUBS.gemstone,
  '/rudraksha': JYOTISH_HUBS.rudraksha,
};

export function buildJyotishHubJsonLd(
  hub: JyotishHubMeta,
  items: JyotishRefGuide[],
  brandName: string,
  origin: string,
): Record<string, unknown> {
  const url = `${origin}${hub.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: hub.h1,
        description: hub.seoDescription,
        url,
        publisher: { '@type': 'Organization', name: brandName, url: `${origin}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: hub.h1.split('—')[0].trim(), item: url },
        ],
      },
      {
        '@type': 'ItemList',
        itemListElement: items.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.h1.split('—')[0].trim(),
          url: `${origin}${item.path}`,
        })),
      },
    ],
  };
}

export function buildJyotishRefJsonLd(
  guide: JyotishRefGuide,
  brandName: string,
  origin: string,
): Record<string, unknown> {
  const hub = JYOTISH_HUBS[guide.kind];
  const url = `${origin}${guide.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.seoDescription,
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: brandName },
        publisher: {
          '@type': 'Organization',
          name: brandName,
          url: `${origin}/`,
          logo: { '@type': 'ImageObject', url: `${origin}/assets/aistudio/dashamarg2_66bde574.png` },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: hub.h1.split('—')[0].trim(), item: `${origin}${hub.path}` },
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
