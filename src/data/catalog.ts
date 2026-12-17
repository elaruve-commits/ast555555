export interface AstrologerProfile {
  id: string;
  slug: string;
  ownerUid?: string;
  displayName: string;
  bio: string;
  imageUrl: string;
  experienceYears?: number;
  specializations: string[];
  languages: string[];
  consultationFormats: Array<'chat' | 'voice' | 'video' | 'in_person'>;
  chatPricePerMin: number;
  callPricePerMin: number;
  videoPricePerMin: number;
  isOnline: boolean;
  isFeatured: boolean;
  isActive: boolean;
  completedConsultations: number;
  ratingAvg: number | null;
  ratingCount: number;
  commissionPercent: number;
  scheduleNote?: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  sku: string;
  description: string;
  priceInr: number;
  discountPriceInr?: number;
  stock: number;
  imageUrl: string;
  material: string;
  origin: string;
  weight: string;
  dimensions: string;
  shippingInfo: string;
  returnPolicy: string;
  isActive: boolean;
}

export interface BlogPostEntry {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  seoTitle?: string;
  metaDescription?: string;
  published: boolean;
  publishedAt: string;
}

export const ASTROLOGER_CATEGORIES: string[] = [
  'Vedic Kundli',
  'Marriage & Matching',
  'Career & Business',
  'KP Astrology',
  'Vastu Shastra',
  'Numerology & Name',
  'Gemstone & Remedies',
  'Tarot & Prashna',
];

export const SHOP_CATEGORIES: string[] = [
  'All',
  'Rudraksha & Malas',
  'Yantras & Pooja',
  'Gemstones & Rings',
];

export const INITIAL_ASTROLOGERS: AstrologerProfile[] = [
  {
    id: 'ms-bala',
    slug: 'ms-bala',
    displayName: 'Ms. Bala',
    bio: 'Senior Vedic Jyotish Acharya with over 18 years guiding families across Mohali, Chandigarh, and NRI households worldwide on Parashari Kundli reading, Ashtakoota marriage matching, Navamsa (D9) compatibility, and Tarot intuition.',
    imageUrl: '/src/assets/images/astrologer_ms_bala_1797346457086.jpg',
    experienceYears: 18,
    specializations: ['Vedic Kundli', 'Marriage & Matching', 'Tarot & Prashna', 'Gemstone & Remedies'],
    languages: ['English', 'Hindi'],
    consultationFormats: ['chat', 'voice', 'video', 'in_person'],
    chatPricePerMin: 25,
    callPricePerMin: 35,
    videoPricePerMin: 45,
    isOnline: true,
    isFeatured: true,
    isActive: true,
    completedConsultations: 1420,
    ratingAvg: 4.9,
    ratingCount: 312,
    commissionPercent: 20,
    scheduleNote: 'Mon–Sat · 10:00 AM – 8:00 PM IST (Mohali & Online)',
  },
  {
    id: 'rajesh-kaushik',
    slug: 'rajesh-kaushik',
    displayName: 'Mr. Rajesh Kaushik',
    bio: 'Renowned Jyotish, KP Sub-Lord, and Vastu Shastra consultant serving Chandigarh Tricity, Mohali, and global clients. Specializes in Vimshottari Dasha career timing, Ashtakvarga transit strength, residential/commercial Vastu, and Shastric Hawan Muhurta.',
    imageUrl: '/src/assets/images/astrologer_rajesh_kaushik_1797346459710.jpg',
    experienceYears: 22,
    specializations: ['KP Astrology', 'Career & Business', 'Vastu Shastra', 'Numerology & Name'],
    languages: ['English', 'Hindi'],
    consultationFormats: ['chat', 'voice', 'video', 'in_person'],
    chatPricePerMin: 30,
    callPricePerMin: 40,
    videoPricePerMin: 55,
    isOnline: true,
    isFeatured: true,
    isActive: true,
    completedConsultations: 1890,
    ratingAvg: 4.9,
    ratingCount: 418,
    commissionPercent: 20,
    scheduleNote: 'Daily · 9:30 AM – 8:30 PM IST (Chandigarh & Online)',
  },
];

export const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod_rudraksha_5m',
    slug: '5-mukhi-nepal-rudraksha-japa-mala',
    name: '5 Mukhi Nepal Rudraksha Japa Mala (108+1 Beads)',
    category: 'Rudraksha & Malas',
    sku: 'DM-RUD-5M-108',
    description:
      'Authentic lab-checked 5 Mukhi Himalayan Nepal Rudraksha Japa Mala (108+1 beads, 7–8 mm) strung traditionally with knotted silk thread for daily Gayatri, Mahamrityunjaya, and Baglamukhi mantra sadhana.',
    priceInr: 1850,
    discountPriceInr: 1499,
    stock: 28,
    imageUrl: '/src/assets/images/product_rudraksha_mala_1797346460799.jpg',
    material: 'Natural Elaeocarpus ganitrus (Nepal 5 Mukhi) & knotted silk thread',
    origin: 'Nepal Himalayas (Packed & Energized in Mohali)',
    weight: '48g',
    dimensions: 'Approx. 82 cm full loop · 7.5 mm bead diameter',
    shippingInfo: 'Dispatched within 24–48 hours across India.',
    returnPolicy: '7-day unopened return with original lab seal.',
    isActive: true,
  },
  {
    id: 'prod_sri_yantra',
    slug: 'ashtadhatu-meru-sri-yantra-prana-pratishtha',
    name: 'Ashtadhatu Meru Sri Yantra (Energized 3D Sacred Geometry)',
    category: 'Yantras & Pooja',
    sku: 'DM-YAN-SRI-03',
    description:
      'Precision-cast 3D Ashtadhatu Sri Chakra Meru Yantra energized through Shastric Sri Suktam chanting and Kumkum Archana to harmonize residential Vastu, workplace prosperity, and Venus-Jupiter planetary balance.',
    priceInr: 3400,
    discountPriceInr: 2890,
    stock: 15,
    imageUrl: '/src/assets/images/product_sri_yantra_1797346460535.jpg',
    material: 'Traditional Ashtadhatu (Eight-Metal Sacred Alloy)',
    origin: 'Varanasi Craft · Energized at Dasha Marg, Chandigarh',
    weight: '320g',
    dimensions: '7.5 cm × 7.5 cm × 5.2 cm',
    shippingInfo: 'Insured courier dispatch within 48 hours.',
    returnPolicy: '7-day unused return policy.',
    isActive: true,
  },
  {
    id: 'prod_pukhraj_ring',
    slug: 'ceylon-yellow-sapphire-pukhraj-panchdhatu-ring',
    name: 'Natural Yellow Sapphire (Pukhraj) Panchdhatu Ring',
    category: 'Gemstones & Rings',
    sku: 'DM-GEM-PUK-425',
    description:
      'Government-lab-certified unheated Ceylon Yellow Sapphire (Guru Ratna, ~4.25 Ratti) mounted in custom-sized Panchdhatu open-back setting for Jupiter strength, education, wisdom, and marital harmony.',
    priceInr: 14500,
    discountPriceInr: 12900,
    stock: 9,
    imageUrl: '/src/assets/images/product_gemstone_ring_1797346458644.jpg',
    material: 'Natural Corundum (Yellow Sapphire) in Panchdhatu',
    origin: 'Sri Lanka (Ceylon) · Certified in India',
    weight: '4.25 Ratti stone · ~6.4g total ring',
    dimensions: 'Adjustable Ring Size (12–24 Indian)',
    shippingInfo: 'Tamper-proof insured delivery with lab certificate.',
    returnPolicy: '7-day return if seal and lab card remain intact.',
    isActive: true,
  },
];

export const INITIAL_BLOG_POSTS: BlogPostEntry[] = [
  {
    id: 'blog_sweph',
    slug: 'why-swiss-ephemeris-matters-for-vedic-kundli',
    title: 'Why Swiss Ephemeris Matters for Vedic Kundli & Dasha Accuracy',
    category: 'Vedic Astronomy',
    excerpt:
      'Learn how arcsecond Swiss Ephemeris planetary longitudes, Lahiri Chitrapaksha Ayanamsa, and Delta-T correction prevent Nakshatra Pada and Navamsa (D9) border errors.',
    content: `In classical Vedic Jyotish, a shift of even two arcminutes in the Moon or Ascendant (Lagna) longitude can change a native’s Janma Nakshatra Pada, flip the Navamsa (D9) ascendant sign, or alter the starting Vimshottari Mahadasha balance by several months. When families base career timing, [Kundli Matching](/kundli-matching), and baby naming Akshara decisions on a birth chart, underlying astronomical precision is non-negotiable.

## Why Consumer Apps Drift Near Border Degrees

Many lightweight horoscope calculators rely on simplified mean-motion polynomials engineered primarily for general Western Sun-sign entertainment. Near sunrise, solar ingress (Sankranti), retrograde planetary stations, or fast lunar perigee transits, those approximations frequently drift by three to fifteen arcminutes. If your Moon sits at 29°54′ of a sign or your Lagna sits near 03°19′, even a small calculation error shifts you into the wrong Navamsa or Dashamsha.

By contrast, the Swiss Ephemeris C library—derived directly from NASA Jet Propulsion Laboratory (JPL) DE431 high-precision ephemerides—computes geocentric and topocentric planetary positions, true vs. mean lunar nodes ([Rahu](/grahas/rahu) and [Ketu](/grahas/ketu)), historical Delta-T (TT − UT) earth-rotation corrections, atmospheric refraction for sunrise/sunset, and Chitrapaksha (Lahiri) Ayanamsa down to sub-arcsecond fidelity.

## Four Areas Where Swiss Ephemeris Protects Your Reading

1. **D9 Navamsa & D10 Dashamsha Boundaries:** Every Navamsa spans exactly 3°20′ (one Nakshatra Pada across the [27 Vedic Nakshatras](/nakshatras)), Dashamsha spans 3°00′, and Shashtiamsha (D60) spans merely 0°30′. True ephemeris longitude ensures divisional charts reflect Parashari classical strength accurately.
2. **Vimshottari Mahadasha Birth Balance:** Because the Moon moves roughly 13°10′ per day (~33 arcminutes per hour), a two-minute birth time inaccuracy or polynomial drift alters Dasha transition dates across an entire 120-year timeline—check yours with our [Mahadasha Calculator](/calculators/vimshottari-dasha-calculator).
3. **KP 249 Sub-Lord Cusps:** Krishnamurti Paddhati practitioners evaluate [12 Bhava House](/houses) cusps down to Star Lord, Sub-Lord, and Sub-Sub-Lord. True Placidus cusps and true Ayanamsa are mandatory before assigning horary or natal significators.
4. **City-Exact Suryodaya, Rahu Kalam & Choghadiya:** [Today's Panchang](/panchang) queries for [Delhi](/panchang/delhi), [Mohali](/panchang/mohali), [Chandigarh](/panchang/chandigarh), [Mumbai](/panchang/mumbai), or international cities compute apparent solar-disk sunrise and sunset at your exact latitude, longitude, and IANA timezone—eliminating generic "Delhi-only" offsets.

### Check Your Chart With Research-Grade Sidereal Math

Every [Free Janam Kundli](/kundli), 36-Point Ashtakoota Matching report, [Shani Sade Sati Report](/sade-sati-report), and City Panchang on Dasha Marg runs natively on our server-side Swiss Ephemeris engine so your chart matches authoritative temple Panchangs and senior Jyotish software. You can also explore our [9 Grahas Encyclopedia](/grahas) or consult [Ms. Bala & Mr. Rajesh Kaushik](/astrologers) directly.`,
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Why Swiss Ephemeris Matters for Vedic Kundli Accuracy',
    metaDescription:
      'Discover how Swiss Ephemeris, Lahiri Ayanamsa, and Delta-T protect Nakshatra Pada, Navamsa D9, KP Sub-Lords, and Vimshottari Dasha precision.',
    published: true,
    publishedAt: '2026-01-12',
  },
  {
    id: 'blog_ashtakoota',
    slug: 'beyond-36-gun-milan-navamsa-mangal-dosha',
    title: 'Beyond 36 Gun Milan: Checking Navamsa (D9) & Mangal Dosha Exceptions',
    category: 'Marriage & Matching',
    excerpt:
      'Why a 28/36 Ashtakoota score is only the first step, and how Nadi cancellations, 7th-house strength, and Mangal Dosha exceptions work in real marriage matching.',
    content: `Families preparing for marriage matching often look solely at the headline [36-Point Ashtakoota Kundli Matching](/kundli-matching) score. While the eight lunar Kootas—Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), [Bhakoot](/bhakoot-dosha) (7), and [Nadi](/nadi-dosha) (8)—capture valuable lunar temperament and physiological resonance, classical Parashari treatises treat Guna Milan as only the opening compatibility screen.

A score of 29/36 with a weak [7th House of Marriage](/houses/7th-house) or clashing Mahadasha periods can feel strained after marriage, whereas an 18.5/36 match with harmonious D9 Navamsa charts, strong [Jupiter (Guru)](/grahas/jupiter) and [Venus (Shukra)](/grahas/venus) support, and cancelled Bhakoot/Nadi can flourish for decades.

## Four Essential Checks Beyond the 36-Point Score

1. **Nadi Dosha Exceptions (Parihara):** Detailed in our [Nadi Dosha Guide](/nadi-dosha), Nadi carries the maximum 8 points out of 36, alarming many families unnecessarily. Classical texts note Nadi Dosha cancellation when both partners share the same Rashi in different Nakshatras, the same Nakshatra in different Padas, different Rashis ruled by friendly lords, or strong benefic Guru drishti on the Moon and Lagna.
2. **Mangal (Kuja) Dosha Cancellation Rules:** Explored fully in our [Mangal Dosha Guide](/mangal-dosha), [Mars (Mangal)](/grahas/mars) in the 1st, 2nd, 4th, 7th, 8th, or 12th house from Lagna, Moon, or Venus triggers a review—not automatic rejection. Own-sign Aries or Scorpio, Capricorn exaltation, friendly signs, Guru drishti, or mutual Mars placement in the partner’s chart neutralize harshness cleanly.
3. **D9 Navamsa & 7th-Lord Dignity:** The Navamsa chart is the dedicated chart of marriage and dharma. Astrologers inspect the D9 Lagna, 7th house, Venus, Jupiter, and Upapada Lagna—alongside auspicious [Vivah Muhurat 2026](/vivah-muhurat-2026) and [2027 dates](/vivah-muhurat-2027).
4. **Synchronized Vimshottari Mahadasha Timelines:** Even compatible charts experience temporary stress if both partners enter difficult 6th/8th/12th Antardashas simultaneously. Mapping Dasha transitions helps couples navigate career moves, parenthood, and family harmony thoughtfully.

### Start With Instant Clarity, Then Consult Without Fear

Generate both charts immediately using Dasha Marg’s [Free Kundli Matching](/kundli-matching) engine and [Mangal Dosha Calculator](/calculators/mangal-dosha-calculator), then book a calm Navamsa couple review with [our verified astrologers](/astrologers).`,
    authorName: 'Ms. Bala',
    seoTitle: 'Beyond 36 Gun Milan: Navamsa & Mangal Dosha Guide',
    metaDescription:
      'Understand Ashtakoota 36 Gun Milan, Nadi Dosha cancellations, Navamsa D9 verification, and Mangal Dosha exceptions in Vedic marriage matching.',
    published: true,
    publishedAt: '2026-01-24',
  },
  {
    id: 'blog_baglamukhi',
    slug: 'shri-maa-baglamukhi-bankhandi-pitambara-hawan-guide',
    title: 'Shri Maa Baglamukhi Temple Bankhandi & Pitambara Hawan Tradition',
    category: 'Vedic Hawan & Sadhana',
    excerpt:
      'Explore the heritage of Maa Baglamukhi Siddha Peeth at Bankhandi (Kangra, Himachal Pradesh) and the role of Haridra, Peela Sarso, and Sankalpa in Stambhana rituals.',
    content: `Among India’s revered Dashamahavidya shrines, Shri Maa Baglamukhi Mandir at Bankhandi in Kangra district (Himachal Pradesh) holds deep devotion across North India, Punjab, [Chandigarh](/astrologer-in-chandigarh), and [Mohali](/astrologer-in-mohali). Revered as Pitambara Devi—the Goddess of Golden Stillness—Maa Baglamukhi embodies stillness of hostile speech, protection from unjust disputes, and steady inner discernment.

## Sacred Heritage of Bankhandi Siddha Peeth

Located along the Chandigarh–Dehra–Kangra corridor, Bankhandi stands alongside Datia (Madhya Pradesh) and Nalkheda as one of India’s premier Pitambara Peethas. Devotees hold that the Pandavas worshipped Shakti here during their Vanavasa, and generations of sadhakas continue to visit the yellow-roofed Havan Kund Mandap for sincere [Baglamukhi Hawan](/baglamukhi-hawan) Sankalpa rituals.

## Three Pillars of Authentic Bankhandi-Lineage Pitambara Hawan Vidhi

1. **Pitambara Samagri & Golden Sattvic Purity:** Everything from the Acharya’s Pitambara Vastra and the Yajman’s Sankalpa cloth to whole dried turmeric rhizomes (Haridra), yellow mustard seeds (Peela Sarso), marigold petals, Chana Dal, and pure desi cow ghee honors golden-yellow Sattvic and Stambhana resonance.
2. **Panchang-Verified Muhurta Selection:** Before lighting the Agni Kund, senior Pandits check lunar Tithi, Janma Nakshatra Tarabala, and Abhijit/Amrit Kaal on our [Hindu Calendar 2026](/hindu-calendar-2026) and [2027 Panchang](/hindu-calendar-2027) while strictly avoiding Rahu Kalam so the Sankalpa remains clean, focused, and auspicious.
3. **Live Online Sankalpa vs. On-Site Tricity Hawan:** Families residing overseas in Canada, the UK, USA, or Australia participate via encrypted two-way video Sankalpa with Gotra and Janma Nakshatra recitation, while families in Mohali, Chandigarh, and Panchkula host verified Pandits via [Vedic Hawan Services](/hawan).

### Dignified, Ethical Sadhana First

Authentic Pitambara Sadhana is never about harming others—it centers on truthful speech, quiet courage during prolonged court or career obstacles, and calming Mars, [Saturn (Shani)](/grahas/saturn), and [Rahu](/grahas/rahu) turbulence in the natal chart alongside energized [Vedic Yantras & Rudraksha](/shop).`,
    authorName: 'Dasha Marg Editorial Desk',
    seoTitle: 'Maa Baglamukhi Bankhandi Temple & Pitambara Hawan Guide',
    metaDescription:
      'Explore Maa Baglamukhi Mandir Bankhandi heritage, Haridra and Peela Sarso Hawan Vidhi, and online or on-site Sankalpa guidelines.',
    published: true,
    publishedAt: '2026-02-05',
  },
  {
    id: 'blog_sade_sati',
    slug: 'shani-sade-sati-three-phases-dhaiya-vedic-guide',
    title: 'Shani Sade Sati & Dhaiya Explained: Rising, Peak & Setting Phases',
    category: 'Planetary Transits',
    excerpt:
      'Learn how Saturn’s 7.5-year Sade Sati and 2.5-year Dhaiya work from your Janam Chandra Rashi, why Ashtakvarga bindus matter, and calm Vedic practices.',
    content: `Few planetary transits evoke as much curiosity—or unnecessary anxiety—as [Shani Sade Sati](/sade-sati-2026). Strictly defined, Sade Sati occurs whenever transiting [Saturn (Shani)](/grahas/saturn) occupies the 12th, 1st (natal Moon sign), or 2nd house from your Janam Chandra Rashi. Because Saturn spends roughly 2.5 years in each sign, crossing those three signs spans approximately 7.5 years.

## Understanding the Three Distinct 2.5-Year Phases

1. **Rising Phase (Udaya — 12th from Moon):** Prompts restructuring of expenses, travel, sleep habits, and quiet behind-the-scenes responsibilities. Unnecessary spending naturally trims down to what truly endures.
2. **Peak Phase (Shikhara — 1st / Janam Rashi):** Brings direct focus onto mental endurance, personal accountability, boundaries, and long-term professional discipline.
3. **Setting Phase (Asta — 2nd from Moon):** Stabilizes family commitments, measured speech, savings recovery, and durable authority earned during the earlier two phases.

## What Is Shani Dhaiya (Panoti)?

Alongside the 7.5-year cycle, Saturn creates two shorter 2.5-year Dhaiya periods whenever Shani transits the [4th House](/houses/4th-house) (Kantaka Shani — home, mother, inner peace, vehicles) or [8th House](/houses/8th-house) (Ashtama Shani — transformation, patience, joint finances) from your natal Moon. You can also explore [Lal Kitab Remedies](/lal-kitab) for calm household discipline.

### Why Sade Sati Is Not Automatically Negative

In genuine Parashari Jyotish, Saturn is the Dharmaraja of karma, not a blind punisher. When Saturn acts as Yogakaraka for Taurus, Libra, Capricorn, or Aquarius Lagnas—or holds 4+ Bhinnashtakvarga bindus in the transited sign—Sade Sati routinely brings promotions, property ownership, judicial victories, and lasting prestige. Verify your live transit phase instantly with our free [Shani Sade Sati Report](/sade-sati-report) or learn about authentic [Blue Sapphire (Neelam)](/gemstones/blue-sapphire-neelam) suitability rules first.`,
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Shani Sade Sati & Dhaiya Phases Explained | Vedic Guide',
    metaDescription:
      'Understand the Rising, Peak, and Setting phases of Shani Sade Sati, 4th/8th Shani Dhaiya, Ashtakvarga bindu strength, and practical Vedic remedies.',
    published: true,
    publishedAt: '2026-02-14',
  },
  {
    id: 'blog_vimshottari_dasha',
    slug: 'vimshottari-dasha-mahadasha-antardasha-timing-guide',
    title: 'Vimshottari Dasha Guide: How Mahadasha & Antardasha Time Life Events',
    category: 'Dasha & Timing',
    excerpt:
      'How the 120-year Parashari Vimshottari Dasha cycle works from your Moon Nakshatra degree, and how to read Mahadasha, Antardasha, and Pratyantardasha together.',
    content: `A static birth chart (D1 Lagna) shows what karmic promises exist in a life, while Dasha systems reveal when those promises ripen. Among dozens of classical timing methods taught by Maharishi Parashara, the 120-year Vimshottari Dasha stands as the universal backbone for timing marriage, career breakthroughs, higher study, relocation, and spiritual growth.

## How Your Birth Balance Is Calculated From the Moon

Every sidereal [Nakshatra](/nakshatras) spans 13°20′ (800 arcminutes) and is ruled by one of the [9 Grahas](/grahas) in fixed sequence: [Ketu](/grahas/ketu) (7 years), [Venus](/grahas/venus) (20 years), [Sun](/grahas/sun) (6 years), [Moon](/grahas/moon) (10 years), [Mars](/grahas/mars) (7 years), [Rahu](/grahas/rahu) (18 years), [Jupiter](/grahas/jupiter) (16 years), [Saturn](/grahas/saturn) (19 years), and [Mercury](/grahas/mercury) (17 years). The percentage of your Janma Nakshatra remaining ahead of the Moon at your exact birth minute determines your opening Mahadasha balance down to the day.

## Reading Nested Dasha Periods Without Confusion

1. **Mahadasha Lord (Major Cycle):** Sets the overarching multi-year backdrop, mood, and [12 Bhavas](/houses) activated by lordship and placement, alongside any active [Rajayoga in Kundli](/rajayoga-in-kundli).
2. **Antardasha / Bhukti Lord (Sub-Period):** Acts as the catalyst delivering concrete milestones—especially when Antardasha and Mahadasha lords sit in Kendra (1-4-7-10) or Trikona (1-5-9) from each other.
3. **Pratyantardasha (Sub-Sub-Period):** Refines event windows down to specific weeks when synchronized with double-transit Guru ([Jupiter Gochar](/guru-gochar-2026)) and Saturn Gochar over the target house.

### Check Your 120-Year Dasha & Yogini Timeline Free

Compute your complete Mahadasha, Antardasha, and Yogini Dasha dates accurately with Swiss Ephemeris longitudes on Dasha Marg’s [Free Kundli](/kundli), [Varshaphal Annual Chart](/varshaphal), and [Vimshottari Dasha Calculator](/calculators/vimshottari-dasha-calculator) pages.`,
    authorName: 'Ms. Bala',
    seoTitle: 'Vimshottari Dasha Mahadasha & Antardasha Timing Guide',
    metaDescription:
      'Learn how the 120-year Vimshottari Dasha cycle calculates birth balance from Moon Nakshatra and how Mahadasha and Antardasha time real events.',
    published: true,
    publishedAt: '2026-02-21',
  },
  {
    id: 'blog_numerology_loshu',
    slug: 'vedic-numerology-mulank-bhagyank-lo-shu-grid-guide',
    title: 'Vedic Numerology: Mulank, Bhagyank, Chaldean Names & Lo Shu Grid',
    category: 'Numerology',
    excerpt:
      'Master the calculation of Mulank (Driver), Bhagyank (Destiny), Chaldean name compound vibrations, and the 3×3 Lo Shu Grid Rajayoga planes.',
    content: `Indian Anka Jyotish blends seamlessly with Chaldean sound vibrations and the classical 3×3 Lo Shu magic square to decode numeric rhythms across birth dates, business names, mobile numbers, and vehicle registration plates.

## Four Core Pillars of Vedic & Chaldean Numerology

1. **Mulank (Psychic / Driver Number):** Sum only the day of birth (1–31) down to a single digit 1–9. Mulank mirrors instinct, outward personality, and its ruling Graha (1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus, 7 Ketu, 8 Saturn, 9 Mars—detailed in our [Navagraha Guide](/grahas)).
2. **Bhagyank (Destiny / Conductor Number):** Sum every single digit across your full DD-MM-YYYY date of birth and reduce to 1–9. Bhagyank governs long-term career architecture and external opportunities; harmonious Mulank-Bhagyank synergy amplifies natural momentum.
3. **Chaldean Name Compound Number:** Unlike modern alphabetical 1–9 tables, authentic [Lucky Name Numerology](/calculators/lucky-name-numerology) assigns phonetic frequencies 1–8 (preserving 9 as sacred) and evaluates the two-digit compound before reduction—such as 19, 23, 24, 32, 37, 41, or 46—for business brands and personal spellings.
4. **Lo Shu Grid Matrix & Planes:** Arranging your DOB digits alongside Mulank, Bhagyank, and Kua into the 4-9-2 / 3-5-7 / 8-1-6 [Lo Shu Grid Calculator](/calculators/lo-shu-grid-calculator) illuminates complete Mental, Emotional, Practical, Will, Golden Rajayoga (4-5-6), and Silver Property (2-5-8) planes, plus missing numbers best supported through daily habits, [1–14 Mukhi Rudraksha](/rudraksha/1-to-14-mukhi-guide), and balanced [Vedic Gemstones](/gemstones).

### Run Instant Numerology Checks Free

Test any birth date, brand spelling, mobile digits, or vehicle plate instantly with Dasha Marg’s free [Numerology Calculator](/calculators/numerology-calculator), [Mobile Number Numerology](/calculators/mobile-number-numerology), and [25+ Vedic Tools](/calculators).`,
    authorName: 'Mr. Rajesh Kaushik',
    seoTitle: 'Vedic Numerology: Mulank, Bhagyank & Lo Shu Grid Guide',
    metaDescription:
      'Learn how to calculate Mulank, Bhagyank, Chaldean lucky name compound numbers, and 3x3 Lo Shu Grid Rajayoga planes in Vedic numerology.',
    published: true,
    publishedAt: '2026-02-28',
  },
];

export interface ConsultationPackageItem {
  id: string;
  title: string;
  subtitle?: string;
  durationMinutes: number;
  priceInr: number;
  originalPriceInr?: number;
  deliveryMode?: string;
  channels?: Array<'video' | 'voice' | 'phone' | 'in_person'>;
  description: string;
  highlights?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionPackageItem {
  code: string;
  title: string;
  sla: string;
  questionCount?: number;
  priceInr: number;
  originalPriceInr?: number;
  description: string;
  highlights?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SpiritualServiceItem {
  id: string;
  title: string;
  category: string;
  priceInr: number;
  originalPriceInr?: number;
  duration: string;
  deliveryMode?: string;
  description: string;
  highlights?: string[];
  ctaLabel?: string;
  isFeatured?: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const CONSULTATION_PACKAGES: ConsultationPackageItem[] = [
  {
    id: 'pkg_15',
    title: '15-Minute Focused Kundli Query',
    subtitle: 'Urgent Transit & Muhurta Check',
    durationMinutes: 15,
    priceInr: 499,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Ideal for one urgent question on career timing, Rahu/Shani transit, or Muhurta check.',
    highlights: ['Single-topic D1 & Gochar review', 'Practical mantra & charity remedy'],
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'pkg_30',
    title: '30-Minute Complete Chart & Dasha Review',
    subtitle: 'Most Popular Personal Session',
    durationMinutes: 30,
    priceInr: 999,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Full D1, D9 Navamsa, Vimshottari Dasha, and practical remedy consultation.',
    highlights: ['D1 Lagna + D9 Navamsa examination', 'Mahadasha / Antardasha timeline', 'Tailored Vedic Upaya notes'],
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'pkg_60',
    title: '60-Minute Family, Marriage & Vastu Deep-Dive',
    subtitle: 'Comprehensive Household & Blueprint Review',
    durationMinutes: 60,
    priceInr: 1899,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    channels: ['video', 'voice', 'phone', 'in_person'],
    description: 'Detailed couple matching or residential/commercial Vastu blueprint analysis with PDF notes.',
    highlights: ['Full Ashtakoota & Manglik comparison', 'Multiple family charts or floor plan audit', 'Summary PDF notes included'],
    isFeatured: false,
    isActive: true,
  },
];

export const QUESTION_PACKAGES: QuestionPackageItem[] = [
  {
    code: 'Q_SINGLE',
    title: 'Single Chart Question',
    sla: 'Written reply within 24 hours',
    questionCount: 1,
    priceInr: 299,
    description: 'Detailed written Jyotish answer covering one life question based on your D1 & Dasha.',
    highlights: ['1 specific question answered in writing', 'D1 Lagna & Vimshottari Dasha check'],
    isFeatured: false,
    isActive: true,
  },
  {
    code: 'Q_CAREER_FINANCE',
    title: 'Career & Dasha Roadmap (2 Questions)',
    sla: 'Written reply within 24 hours',
    questionCount: 2,
    priceInr: 549,
    description: 'Two focused questions examining D10 Dashamsha, Antardasha timing, and Ashtakvarga.',
    highlights: ['2 focused career/finance questions', 'D10 Dashamsha & Ashtakvarga bindus'],
    isFeatured: true,
    isActive: true,
  },
  {
    code: 'Q_MARRIAGE_DEEP',
    title: 'Marriage & Compatibility Report (3 Questions)',
    sla: 'Priority reply within 12 hours',
    questionCount: 3,
    priceInr: 799,
    description: 'In-depth written review of Ashtakoota, D9 Navamsa, and Mangal Dosha exceptions.',
    highlights: ['3 detailed relationship/timing questions', 'Priority 12-hour astrologer turnaround'],
    isFeatured: false,
    isActive: true,
  },
];

export const SPIRITUAL_SERVICES: SpiritualServiceItem[] = [
  {
    id: 'srv_vastu_home',
    title: 'Residential & Plot Vastu Consultation',
    category: 'Vastu Shastra',
    priceInr: 3500,
    duration: '60–90 mins',
    deliveryMode: 'Online Floor Plan + On-Site Tricity',
    description: 'Directional floor-plan evaluation, entrance Pada check, and non-demolition Vastu balancing across India, Mohali, Chandigarh & online.',
    highlights: ['16-zone Vastu Mandala overlay', 'Entrance Pada & kitchen/bedroom audit', 'Non-demolition corrective remedies'],
    ctaLabel: 'Inquire',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'srv_muhurta',
    title: 'Griha Pravesh, Marriage & Business Muhurta',
    category: 'Muhurta',
    priceInr: 1100,
    duration: 'Written report + call',
    deliveryMode: 'Online Worldwide & On-Site',
    description: 'Panchang-verified auspicious date and Lagna windows customized to the family’s Janma Nakshatras.',
    highlights: ['Tarabala & Chandrabala verification', 'Shortlisted auspicious Lagna windows', '15-min follow-up call'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'srv_baby_naming',
    title: 'Vedic Baby Naming & Nakshatra Akshara',
    category: 'Naming & Akshara',
    priceInr: 950,
    duration: '24-hr report',
    deliveryMode: 'Written PDF + Call',
    description: 'Exact Swiss Ephemeris Janma Nakshatra Pada syllables plus harmonious Chaldean name suggestions.',
    highlights: ['Swiss Ephemeris Nakshatra Pada syllables', '15+ curated Vedic & modern names', 'Chaldean vibration alignment'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
  {
    id: 'srv_gemstone',
    title: 'Gemstone (Ratna) & Rudraksha Suitability Audit',
    category: 'Gemstone & Remedies',
    priceInr: 750,
    duration: '30 mins',
    deliveryMode: 'Video / Voice Consultation',
    description: 'Lagna-lord and Yogakaraka verification so you only wear gemstones truly auspicious for your chart.',
    highlights: ['Functional benefic vs malefic test', 'Exact Ratti weight, metal & finger', 'Mantra & wearing Muhurta'],
    ctaLabel: 'Inquire',
    isFeatured: false,
    isActive: true,
  },
];

export interface HoroscopeTemplateContent {
  general: string;
  love: string;
  career: string;
  finance: string;
  family: string;
  education: string;
}

export const INITIAL_HOROSCOPE_TEMPLATES: Record<string, HoroscopeTemplateContent> = {
  Mesha: {
    general:
      'Dynamic Martian energy supports bold starts today. Channel enthusiasm into priority tasks before afternoon Rahu Kalam rather than scattering focus across multiple discussions.',
    love: 'Honest, warm conversation resolves lingering unspoken expectations with your partner. Singles attract confident, straightforward admirers.',
    career: 'Leadership initiative gets noticed in team reviews; double-check technical details before signing proposals.',
    finance: 'Avoid impulsive gadgets or speculative trades; set aside surplus toward long-term systematic savings.',
    family: 'An elder’s practical advice helps settle a domestic scheduling matter smoothly.',
    education: 'Strong focus for competitive exam mock tests and analytical problem-solving.',
  },
  Vrishabha: {
    general:
      'Steady Venusian composure brings tactile clarity to finances, aesthetics, and long-pending practical commitments. Patience pays dividends over haste.',
    love: 'Shared quiet time, good food, and thoughtful gestures deepen emotional trust and warmth.',
    career: 'Consistent follow-through strengthens your standing with senior stakeholders and steady clients.',
    finance: 'Favorable window to audit recurring subscriptions and evaluate tangible asset plans.',
    family: 'Harmonious evening at home; ideal for beautifying your living space or planning family milestones.',
    education: 'Memory retention improves through structured notes and calm morning revision.',
  },
  Mithuna: {
    general:
      'Mercury sharpens curiosity, writing, and networking. Prioritize listening carefully so fast-paced exchanges lead to clear agreements.',
    love: 'Playful banter revives spark; clarify travel or weekend commitments clearly to avoid mix-ups.',
    career: 'Productive day for client calls, sales decks, media drafts, and cross-functional coordination.',
    finance: 'Review invoice figures twice before transfers; modest side-income ideas show promise.',
    family: 'Lively sibling or relative catch-ups bring encouraging news.',
    education: 'Excellent day for languages, coding, communication workshops, and group study.',
  },
  Karka: {
    general:
      'Lunar sensitivity heightens intuition and protective instincts. Ground yourself with morning breathwork and clear boundaries at work.',
    love: 'Emotional reassurance matters more than grand promises; listen with empathy and patience.',
    career: 'Behind-the-scenes planning and mentoring colleagues yield quiet, durable respect.',
    finance: 'Home, property, or family welfare expenses stay manageable when budgeted ahead.',
    family: 'Warm culinary moments and support toward parents bring inner peace.',
    education: 'Deep reading in psychology, medicine, history, or literature flows naturally.',
  },
  Simha: {
    general:
      'Solar vitality bolsters confidence, dignity, and creative visibility. Lead with generosity and leave room for teammates to shine.',
    love: 'Expressive affection rekindles romance; temper pride during minor disagreements.',
    career: 'Public presentations, executive pitches, and mentoring roles favor decisive leadership.',
    finance: 'Balanced gains from steady work; postpone high-risk luxury splurges.',
    family: 'Celebratory or pride-worthy progress from younger family members lifts spirits.',
    education: 'Strong creative confidence for design, governance, and public-speaking assignments.',
  },
  Kanya: {
    general:
      'Methodical Mercury precision helps untangle complex logistics, health routines, and documentation without stress.',
    love: 'Thoughtful acts of care speak loudly; avoid over-analyzing small phrasing nuances.',
    career: 'Audits, engineering reviews, spreadsheets, and clinical accuracy reach peak efficiency.',
    finance: 'Practical budgeting and tax/compliance checks uncover helpful savings.',
    family: 'Organizing household routines brings relief to everyone at home.',
    education: 'Ideal day for precision subjects, data science, law, and medical study.',
  },
  Tula: {
    general:
      'Venusian diplomacy restores balance in partnerships and aesthetic choices. Seek fair compromises without sacrificing core priorities.',
    love: 'Graceful conversation smooths rough edges; singles may meet refined contacts via cultural circles.',
    career: 'Collaborative ventures, design reviews, and client negotiations advance harmoniously.',
    finance: 'Joint investments or partner budgets benefit from transparent written clarity.',
    family: 'Guests or social gatherings add warmth to your home atmosphere.',
    education: 'Law, arts, architecture, and balanced essay writing progress smoothly.',
  },
  Vrishchika: {
    general:
      'Focused transformative energy supports deep research, strategic quietude, and releasing outdated habits.',
    love: 'Deep loyalty and meaningful honesty strengthen intimate bonds when jealousy is kept in check.',
    career: 'Investigative analysis, finance strategy, and confidential projects advance effectively.',
    finance: 'Good time to review insurance, debt reduction, or long-horizon portfolio allocations.',
    family: 'Private heart-to-heart dialogue resolves an old family misunderstanding.',
    education: 'Research scholars and technical specialists uncover key breakthroughs.',
  },
  Dhanu: {
    general:
      'Jovian optimism widens perspective toward higher learning, travel, and ethical purpose. Verify logistics alongside big-picture vision.',
    love: 'Shared philosophy, humor, and honest travel dreams bring couples closer.',
    career: 'Teaching, publishing, advisory, and international collaborations gain momentum.',
    finance: 'Measured growth through upskilling and disciplined long-term holdings.',
    family: 'Spiritual discussions or temple visits uplift the household atmosphere.',
    education: 'Higher-degree applications, philosophy, and competitive prep benefit from mentor guidance.',
  },
  Makara: {
    general:
      'Saturnine discipline rewards steady effort, realistic timelines, and mature responsibility. Pace yourself with rest intervals.',
    love: 'Dependable presence and kept promises build enduring affection even on busy workdays.',
    career: 'Long-term structural responsibilities, operations, and senior trust consolidate in your favor.',
    finance: 'Conservative wealth-building and real-estate or retirement planning stay well-supported.',
    family: 'Supporting elders’ comfort and practical planning strengthens family respect.',
    education: 'Consistent daily hours yield strong mastery in engineering, management, and civil exams.',
  },
  Kumbha: {
    general:
      'Inventive Saturn-Rahu insight sparks original community ideas and unconventional solutions. Keep schedules grounded in practical steps.',
    love: 'Intellectual friendship forms the bedrock of romantic harmony; give partners breathing space.',
    career: 'Technology, systems architecture, social networks, and teamwork benefit from fresh thinking.',
    finance: 'Evaluate collaborative ventures carefully with clear agreements before committing capital.',
    family: 'Flexible attitudes help bridge generational viewpoints at home.',
    education: 'Science, astronomy, computing, and interdisciplinary projects flourish.',
  },
  Meena: {
    general:
      'Compassionate Jupiter wisdom deepens intuition, artistic flow, and spiritual reflection. Anchor creative plans with clear daily checklists.',
    love: 'Gentle empathy and romantic imagination create tender closeness; state practical needs plainly.',
    career: 'Healing arts, counseling, creative media, and advisory roles feel deeply fulfilling.',
    finance: 'Watch unrecorded small outflows; charitable giving brings inner contentment within budget.',
    family: 'Peaceful evening meditation or prayers restore calm across the household.',
    education: 'Music, poetry, marine/life sciences, and contemplative study come effortlessly.',
  },
};

export const INITIAL_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How accurate are Dasha Marg’s Janam Kundli and Panchang calculations?',
    a: 'All planetary longitudes, Lagna degrees, Nakshatra Padas, Divisional Charts (D1–D60), KP 249 Sub-Lords, Ashtakvarga bindus, and Panchang timings are computed directly on our server using the Swiss Ephemeris C library (NASA JPL DE ephemerides) and Lahiri Chitrapaksha Ayanamsa.',
  },
  {
    q: 'Are consultations with Ms. Bala and Mr. Rajesh Kaushik real human sessions?',
    a: 'Yes. Every chat, voice, video, fixed appointment, and written paid question is handled personally by Ms. Bala, Mr. Rajesh Kaushik, or our verified human Jyotish team—never automated bots.',
  },
  {
    q: 'Can I book an online consultation globally or an in-person session?',
    a: 'Yes. Anyone across India and worldwide can join live chat, voice, video, or online Hawan sessions, and in-person appointments or on-site rituals are also available across Mohali (SAS Nagar), Chandigarh, Panchkula, Kharar, and Zirakpur. Call our consultation desk at +91-73801-23661.',
  },
  {
    q: 'Are Free Kundli, Panchang, Matching & Calculators usable without registration?',
    a: 'Yes. All free astrology tools—including Janam Kundli (D1–D60, KP, Ashtakvarga & Dashas), 36-point Kundli Matching, Daily Panchang, Rashi Horoscopes, 25 Calculators, and 78-card Tarot readings—work instantly without login. Free member registration is only required when you choose to download your watermarked multi-page Kundli PDF or save birth charts to your account.',
  },
  {
    q: 'Are Rudraksha malas, Yantras, and gemstones in the store authentic?',
    a: 'Yes. Every Rudraksha, Ashtadhatu Yantra, and gemstone listing includes transparent origin, weight, dimensions, and lab/authenticity details, dispatched cleanly from our Mohali/Chandigarh fulfillment desk.',
  },
];
