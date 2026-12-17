import fs from 'node:fs';
import path from 'node:path';

interface PlanetMeta {
  key: string;
  name: string;
  sanskrit: string;
  element: string;
  karaka: string;
  exaltation: string;
  debilitation: string;
  gemstone: string;
  rulingDeity: string;
  beejMantra: string;
  day: string;
}

const PLANETS: Record<string, PlanetMeta> = {
  Sun: {
    key: 'Sun',
    name: 'Sun',
    sanskrit: 'Surya',
    element: 'Fire (Tejas)',
    karaka: 'Atmakaraka (Soul, Father, Vitality, Authority)',
    exaltation: 'Aries 10°',
    debilitation: 'Libra 10°',
    gemstone: 'Ruby (Manik)',
    rulingDeity: 'Surya Narayana / Lord Rama',
    beejMantra: 'Om Hram Hrim Hraum Sah Suryaya Namah',
    day: 'Sunday',
  },
  Moon: {
    key: 'Moon',
    name: 'Moon',
    sanskrit: 'Chandra',
    element: 'Water (Jala)',
    karaka: 'Manokaraka (Mind, Mother, Emotions, Memory)',
    exaltation: 'Taurus 3°',
    debilitation: 'Scorpio 3°',
    gemstone: 'Natural Pearl (Moti)',
    rulingDeity: 'Lord Shiva / Maa Gauri',
    beejMantra: 'Om Shram Shrim Shraum Sah Chandraya Namah',
    day: 'Monday',
  },
  Mars: {
    key: 'Mars',
    name: 'Mars',
    sanskrit: 'Mangala',
    element: 'Fire (Tejas)',
    karaka: 'Bhratri & Bhoomi Karaka (Courage, Brothers, Property, Vitality)',
    exaltation: 'Capricorn 28°',
    debilitation: 'Cancer 28°',
    gemstone: 'Red Coral (Moonga)',
    rulingDeity: 'Lord Hanuman / Kartikeya (Skanda)',
    beejMantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah',
    day: 'Tuesday',
  },
  Mercury: {
    key: 'Mercury',
    name: 'Mercury',
    sanskrit: 'Budha',
    element: 'Earth (Prithvi)',
    karaka: 'Buddhi & Matri Karaka (Intellect, Commerce, Speech, Logic)',
    exaltation: 'Virgo 15°',
    debilitation: 'Pisces 15°',
    gemstone: 'Emerald (Panna)',
    rulingDeity: 'Lord Vishnu / Narayana',
    beejMantra: 'Om Bram Brim Braum Sah Budhaya Namah',
    day: 'Wednesday',
  },
  Jupiter: {
    key: 'Jupiter',
    name: 'Jupiter',
    sanskrit: 'Guru (Brihaspati)',
    element: 'Ether (Akasha)',
    karaka: 'Jnana & Putra Karaka (Wisdom, Children, Dharma, Prosperity)',
    exaltation: 'Cancer 5°',
    debilitation: 'Capricorn 5°',
    gemstone: 'Yellow Sapphire (Pukhraj)',
    rulingDeity: 'Lord Dakshinamurthy / Brihaspati',
    beejMantra: 'Om Gram Grim Graum Sah Gurave Namah',
    day: 'Thursday',
  },
  Venus: {
    key: 'Venus',
    name: 'Venus',
    sanskrit: 'Shukra',
    element: 'Water (Jala)',
    karaka: 'Kalatra & Sukha Karaka (Spouse, Romance, Arts, Vehicles, Luxury)',
    exaltation: 'Pisces 27°',
    debilitation: 'Virgo 27°',
    gemstone: 'Diamond (Heera) / White Zircon',
    rulingDeity: 'Maa Lakshmi / Parashurama',
    beejMantra: 'Om Dram Drim Draum Sah Shukraya Namah',
    day: 'Friday',
  },
  Saturn: {
    key: 'Saturn',
    name: 'Saturn',
    sanskrit: 'Shani',
    element: 'Air (Vayu)',
    karaka: 'Ayush & Karma Karaka (Longevity, Discipline, Labor, Endurance)',
    exaltation: 'Libra 20°',
    debilitation: 'Aries 20°',
    gemstone: 'Blue Sapphire (Neelam)',
    rulingDeity: 'Lord Kurma / Shiva / Hanuman',
    beejMantra: 'Om Sham Shanaishcharaya Namah',
    day: 'Saturday',
  },
  Rahu: {
    key: 'Rahu',
    name: 'Rahu',
    sanskrit: 'Rahu (North Node)',
    element: 'Air / Smoke (Chhaya)',
    karaka: 'Maya & Bhoga Karaka (Material Ambition, Innovation, Foreign Lands)',
    exaltation: 'Taurus / Gemini',
    debilitation: 'Scorpio / Sagittarius',
    gemstone: 'Hessonite Garnet (Gomed)',
    rulingDeity: 'Maa Durga / Saraswati',
    beejMantra: 'Om Bhram Bhrim Bhraum Sah Rahave Namah',
    day: 'Saturday (Rahu Kaal)',
  },
  Ketu: {
    key: 'Ketu',
    name: 'Ketu',
    sanskrit: 'Ketu (South Node)',
    element: 'Fire / Spiritual Flame',
    karaka: 'Moksha & Gnana Karaka (Liberation, Detachment, Occult, Intuition)',
    exaltation: 'Scorpio / Sagittarius',
    debilitation: 'Taurus / Gemini',
    gemstone: 'Cat’s Eye (Lehsuniya)',
    rulingDeity: 'Lord Ganesha / Matsya Avatara',
    beejMantra: 'Om Stram Strim Straum Sah Ketave Namah',
    day: 'Tuesday / Thursday',
  },
};

interface HouseMeta {
  house: number;
  label: string;
  sanskrit: string;
  type: string;
  themes: string;
  bodyParts: string;
}

const HOUSES: Record<number, HouseMeta> = {
  1: {
    house: 1,
    label: '1st House',
    sanskrit: 'Lagna (Tanu Bhava)',
    type: 'Kendra & Trikona (Cornerstone of Destiny)',
    themes: 'Self, vitality, physical constitution, head, worldview & life trajectory',
    bodyParts: 'Head, brain, complexion, overall vitality and physical posture',
  },
  2: {
    house: 2,
    label: '2nd House',
    sanskrit: 'Dhana Bhava (Kutumba Bhava)',
    type: 'Maraka & Arth Trikona (Wealth & Family)',
    themes: 'Liquid wealth, speech, lineage, oral food habits, vocal tone & accumulated savings',
    bodyParts: 'Eyes (right eye), face, throat, tongue, mouth and teeth',
  },
  3: {
    house: 3,
    label: '3rd House',
    sanskrit: 'Sahaja Bhava (Bhratri Bhava)',
    type: 'Upachaya (Grows with conscious effort)',
    themes: 'Courage, younger siblings, self-effort, writing, communication, hands & short travel',
    bodyParts: 'Arms, shoulders, hands, collarbone and upper respiratory tract',
  },
  4: {
    house: 4,
    label: '4th House',
    sanskrit: 'Sukha Bhava (Matri Bhava)',
    type: 'Kendra & Moksha Trikona (Heart & Home)',
    themes: 'Mother, heart satisfaction, vehicles, real estate, ancestral roots & inner peace',
    bodyParts: 'Chest, heart, lungs and breast area',
  },
  5: {
    house: 5,
    label: '5th House',
    sanskrit: 'Putra Bhava (Purva Punya Bhava)',
    type: 'Trikona (Lakshmi Sthana · Auspicious Merit)',
    themes: 'Intelligence, children, creativity, romance, speculative discernment & Mantra Sadhana',
    bodyParts: 'Stomach, upper abdomen, liver, spine and mental cognition',
  },
  6: {
    house: 6,
    label: '6th House',
    sanskrit: 'Roga / Shatru Bhava (Ari Bhava)',
    type: 'Dusthana & Upachaya (Challenges conquered through effort)',
    themes: 'Daily service, overcoming enemies, handling debt, disease resistance & competitive drive',
    bodyParts: 'Intestines, digestive tract, kidneys and lower abdomen',
  },
  7: {
    house: 7,
    label: '7th House',
    sanskrit: 'Kalatra Bhava (Yuvati Bhava)',
    type: 'Kendra & Maraka (Partnerships & Marriage)',
    themes: 'Spouse, legal marriage, business partnerships, public diplomacy & foreign trade',
    bodyParts: 'Lower abdomen, pelvis, reproductive organs and lumbar region',
  },
  8: {
    house: 8,
    label: '8th House',
    sanskrit: 'Ayu / Randhra Bhava',
    type: 'Dusthana & Moksha Trikona (Transformation & Mystery)',
    themes: 'Longevity, sudden events, occult wisdom, inheritance, research & psychological depth',
    bodyParts: 'Excretory organs, pelvic bones and chronic health vulnerabilities',
  },
  9: {
    house: 9,
    label: '9th House',
    sanskrit: 'Bhagya Bhava (Dharma Bhava)',
    type: 'Supreme Trikona (Grace, Guru & Good Fortune)',
    themes: 'Father, Guru, higher philosophy, pilgrimages, ethical virtue & providential grace',
    bodyParts: 'Thighs, hips, arterial circulation and nervous system stamina',
  },
  10: {
    house: 10,
    label: '10th House',
    sanskrit: 'Karma Bhava (Rajya Bhava)',
    type: 'Highest Kendra (Peak of Career & Public Status)',
    themes: 'Profession, government honor, executive leadership, fame, legacy & public duty',
    bodyParts: 'Knees, joints, skeletal structure and public posture',
  },
  11: {
    house: 11,
    label: '11th House',
    sanskrit: 'Labha Bhava (Aya Bhava)',
    type: 'Upachaya (Gains & Fulfillment of Aspirations)',
    themes: 'Financial gains, elder siblings, widespread network circles, awards & long-term goals',
    bodyParts: 'Shins, calves, left ear, ankles and lymphatic circulation',
  },
  12: {
    house: 12,
    label: '12th House',
    sanskrit: 'Vyaya Bhava (Moksha Bhava)',
    type: 'Dusthana & Ultimate Moksha Trikona',
    themes: 'Spiritual liberation, foreign residence, sleep comfort, meditation & expenditure',
    bodyParts: 'Feet, toes, left eye, lymphatic system and subconscious mind',
  },
};

function buildPlanetHouseData(planetKey: string, houseNum: number) {
  const p = PLANETS[planetKey];
  const h = HOUSES[houseNum];
  const planetSlug = p.name.toLowerCase();
  const slug = `${planetSlug}-in-${houseNum}${getOrdinal(houseNum)}-house`;
  const path = `/planets-in-houses/${slug}`;

  // SEO Titles: strictly <= 60 characters
  const rawTitle = `${p.name} in ${h.label} – Meaning, Career, Marriage & Upay`;
  const seoTitle = rawTitle.length <= 60 ? rawTitle : `${p.name} in ${h.label} – Career, Marriage & Upay`;

  // SEO Description: strictly 120-165 characters
  const rawDesc = `Explore ${p.name} (${p.sanskrit}) in ${h.label}: personality impact, career potential, marriage compatibility, classical Parashari traits, and Vedic remedies.`;
  const seoDesc = rawDesc.length >= 120 && rawDesc.length <= 165
    ? rawDesc
    : `${p.name} in ${h.label}: in-depth Vedic analysis of personality, career, marriage dynamics, positive vs negative effects, and authentic remedies.`;

  return {
    slug,
    path,
    planet: p.key,
    planetName: `${p.sanskrit} (${p.name})`,
    house: houseNum,
    houseName: `${h.label} (${h.sanskrit})`,
    eyebrow: 'Graha Bhava Phala · Classical Parashari Jyotish',
    h1: `${p.name} in ${h.label} (${h.sanskrit}) — Meaning, Career, Marriage & Remedies`,
    subtitle: `Complete Vedic guide to ${p.sanskrit} in the ${h.label}: life purpose, career success, relationship harmony, classical shloka interpretations, and calm Upaya.`,
    seoTitle,
    seoDescription: seoDesc,
    type: h.type,
    coreMeaning: `When ${p.name} (${p.sanskrit}) occupies the ${h.label} (${h.sanskrit}), its natural significations of ${p.karaka} merge directly into ${h.themes}. In classical Parashari Jyotish, this placement influences ${h.bodyParts} while steering how a native engages with worldly duties and inner spiritual development.`,
    personalityTraits: [
      `Embodies ${p.name}'s ${p.element} temperament through the lens of ${h.themes}.`,
      `Develops natural instinct and intuitive drive in matters concerning ${h.sanskrit}.`,
      `Faces life lessons around balancing individual autonomy with ${p.name}'s directional strength.`,
    ],
    careerFinance: `In professional life, ${p.name} in the ${h.label} highlights career tracks involving leadership, advisory roles, strategic management, or specialized expertise connected to ${h.themes}. Financial growth improves as the native honors ethical integrity and applies consistent long-term discipline.`,
    loveMarriage: `For relationships and marriage, this placement interacts with marital warmth, emotional understanding, and mutual respect. Astrologers inspect how ${p.name} aspects the 7th house and related Kendra houses to ensure lasting domestic harmony.`,
    positiveManifestations: [
      `High integrity, moral courage, and steady mastery over ${h.themes}.`,
      `Favorable recognition from mentors, authorities, and professional peers.`,
      `Gains of vitality, dignified presence, and constructive influence in personal circles.`,
    ],
    challengingManifestations: [
      `Tendency toward restlessness, stubborn expectations, or pride when afflicted.`,
      `Occasional friction with family or partners if expectations become overly rigid.`,
      `Need to manage stress and avoid impulsive decisions during challenging transits.`,
    ],
    classicalQuote: `According to Brihat Parashara Hora Shastra and Phaladeepika, when ${p.sanskrit} sits in the ${h.label}, the native reaps fruits corresponding to its dignity (exaltation in ${p.exaltation}, debilitation in ${p.debilitation}) and aspects from benefic planets like Jupiter or Mercury.`,
    remedies: [
      `Chant the sacred ${p.name} Beej Mantra: "${p.beejMantra}" on ${p.day} mornings.`,
      `Offer heartfelt prayers to ${p.rulingDeity} to harmonize planetary vibrations.`,
      `Engage in charitable donations and compassionate service aligned with ${p.day}.`,
      `Wear ${p.gemstone} only after verifying Lagna suitability with a trusted Vedic astrologer.`,
    ],
    keyFacts: [
      { label: 'Graha & Sanskrit Name', value: `${p.name} · ${p.sanskrit}` },
      { label: 'House Category', value: h.type },
      { label: 'Natural Karaka Role', value: p.karaka },
      { label: 'Primary Life Spheres', value: h.themes },
      { label: 'Auspicious Dignity Signs', value: `${p.exaltation} (Exalted) / Own Signs` },
      { label: 'Recommended Day & Deity', value: `${p.day} · ${p.rulingDeity}` },
    ],
    faqs: [
      {
        question: `Is ${p.name} in the ${h.label} considered auspicious in Vedic Astrology?`,
        answer: `${p.name} in the ${h.label} yields favorable outcomes when dignified in own or friendly signs and receiving benefic aspects. If debilitated or afflicted, authentic Vedic remedies help restore equilibrium.`,
      },
      {
        question: `How does ${p.name} in the ${h.label} influence marriage and relationships?`,
        answer: `Relationship outcomes depend on whether ${p.name} aspects the 7th house (Kalatra Bhava) and its functional lordship. Favorable placement supports mutual devotion, while afflictions call for patience and respectful dialogue.`,
      },
      {
        question: `Which remedies pacify ${p.name} in the ${h.label}?`,
        answer: `Daily recitation of "${p.beejMantra}", worship of ${p.rulingDeity}, ethical conduct, and charitable giving on ${p.day} provide steady spiritual balance.`,
      },
    ],
    ctaPath: '/kundli',
    ctaLabel: `Calculate Your Kundli for ${p.name}`,
  };
}

function getOrdinal(n: number): string {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}

const list = [];
for (const p of Object.keys(PLANETS)) {
  for (let h = 1; h <= 12; h++) {
    list.push(buildPlanetHouseData(p, h));
  }
}

const targetPath = path.join(process.cwd(), 'src/data/planetInHouseCatalog.ts');

const content = `/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Complete 108 Planet-in-House (Graha Bhava Phala) Catalog for Dasha Marg.
 * 9 Grahas (Sun to Ketu) x 12 Bhavas (1st to 12th House) = exactly 108 Shastric guides.
 */

export interface PlanetInHouseDefinition {
  slug: string;
  path: string;
  planet: string;
  planetName: string;
  house: number;
  houseName: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  type: string;
  coreMeaning: string;
  personalityTraits: string[];
  careerFinance: string;
  loveMarriage: string;
  positiveManifestations: string[];
  challengingManifestations: string[];
  classicalQuote: string;
  remedies: string[];
  keyFacts: Array<{ label: string; value: string }>;
  faqs: Array<{ question: string; answer: string }>;
  ctaPath: string;
  ctaLabel: string;
}

export const PLANET_IN_HOUSE_HUB_META = {
  path: '/planets-in-houses',
  eyebrow: 'Graha Bhava Phala · Classical Parashari Jyotish',
  h1: '9 Planets in 12 Houses (108 Positions) — Complete Vedic Astrology Guide',
  subtitle: 'Explore the definitive Vedic guide to all 108 planetary house placements: personality, career success, marriage dynamics, positive vs challenging traits, and authentic Shastric remedies.',
  seoTitle: '9 Planets in 12 Houses (108 Positions) – Vedic Jyotish Guide',
  seoDescription: 'Comprehensive Vedic guide to all 9 Planets in 12 Houses (108 positions): Sun to Ketu in houses 1 to 12 with career, marriage, and classical remedies.',
};

export const PLANET_IN_HOUSE_LIST: PlanetInHouseDefinition[] = ${JSON.stringify(list, null, 2)};

export const PLANET_IN_HOUSE_BY_PATH: Record<string, PlanetInHouseDefinition> = Object.fromEntries(
  PLANET_IN_HOUSE_LIST.map((p) => [p.path, p]),
);

export const PLANETS_ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export function buildPlanetInHouseJsonLd(
  def: PlanetInHouseDefinition,
  brandName = 'Dasha Marg',
  domainUrl = 'https://dashamarg.com',
): Record<string, unknown> {
  const fullUrl = \`\${domainUrl.replace(/\\/+$/, '')}\${def.path}\`;
  const hubUrl = \`\${domainUrl.replace(/\\/+$/, '')}/planets-in-houses\`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': \`\${fullUrl}#article\`,
        isPartOf: { '@id': \`\${domainUrl}/#website\` },
        headline: def.h1,
        description: def.seoDescription,
        url: fullUrl,
        inLanguage: 'en-IN',
        publisher: {
          '@type': 'Organization',
          name: brandName,
          url: domainUrl,
        },
        mainEntityOfPage: fullUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: domainUrl },
          { '@type': 'ListItem', position: 2, name: 'Planets in Houses', item: hubUrl },
          { '@type': 'ListItem', position: 3, name: def.seoTitle, item: fullUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: def.faqs.map((f) => ({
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

export function buildPlanetInHouseHubJsonLd(
  brandName = 'Dasha Marg',
  domainUrl = 'https://dashamarg.com',
): Record<string, unknown> {
  const fullUrl = \`\${domainUrl.replace(/\\/+$/, '')}/planets-in-houses\`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': \`\${fullUrl}#collection\`,
        name: PLANET_IN_HOUSE_HUB_META.h1,
        description: PLANET_IN_HOUSE_HUB_META.seoDescription,
        url: fullUrl,
        inLanguage: 'en-IN',
        publisher: {
          '@type': 'Organization',
          name: brandName,
          url: domainUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: domainUrl },
          { '@type': 'ListItem', position: 2, name: 'Planets in Houses', item: fullUrl },
        ],
      },
    ],
  };
}
`;

fs.writeFileSync(targetPath, content, 'utf8');
console.log(`Successfully generated ${list.length} Planet-in-House definitions at ${targetPath}`);
