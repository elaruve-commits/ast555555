import { searchPlaces } from '../../data/places.ts';
import { getCachedKnowledgeSnapshot } from './chatKnowledgeBaseService.ts';
import type {
  ChatKnowledgeCategoryRecord,
  ChatKnowledgeEntryRecord,
  CollectedCustomerDetails,
} from './chatTypes.ts';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'may', 'might',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'they', 'their', 'it', 'its',
  'this', 'that', 'these', 'those', 'to', 'of', 'in', 'on', 'at', 'for', 'with',
  'from', 'by', 'and', 'or', 'but', 'if', 'please', 'tell', 'give', 'want', 'need',
  'get', 'have', 'has', 'had', 'what', 'which', 'who', 'where', 'when', 'why', 'how',
  'hi', 'hello', 'hey', 'namaste', 'sir', 'madam', 'provide', 'offer', 'available',
  'explain', 'show', 'know', 'about', 'across', 'around',
]);

// Domain synonym groups so Hinglish, alternative wording, and astrology shorthand match reliably
const SYNONYM_GROUPS: string[][] = [
  ['kundli', 'kundali', 'janam', 'janmapatri', 'janampatri', 'tewa', 'natal', 'birthchart'],
  ['matching', 'milan', 'compatibility', 'ashtakoota', 'guna', 'matchmaking'],
  ['marriage', 'shaadi', 'vivah', 'wedding', 'matrimony', 'spouse', 'marry'],
  ['love', 'relationship', 'romance', 'partner', 'breakup', 'boyfriend', 'girlfriend'],
  ['career', 'job', 'naukri', 'profession', 'employment', 'promotion', 'work'],
  ['business', 'vyapar', 'startup', 'enterprise', 'company', 'venture'],
  ['finance', 'financial', 'money', 'wealth', 'debt', 'loan', 'dhana'],
  ['numerology', 'loshu', 'mulank', 'bhagyank', 'chaldean', 'lifepath'],
  ['vastu', 'vaastu', 'shastra', 'floorplan', 'direction'],
  ['gemstone', 'ratna', 'stone', 'neelam', 'pukhraj', 'panna', 'rudraksha', 'yantra'],
  ['dosha', 'dosh', 'mangal', 'manglik', 'kalsarp', 'sadesati', 'pitra'],
  ['hawan', 'havan', 'puja', 'pooja', 'baglamukhi', 'remedy', 'remedies'],
  ['dasha', 'mahadasha', 'antardasha', 'pratyantardasha', 'vimshottari', 'yogini'],
  ['horoscope', 'rashifal', 'rashi', 'zodiac', 'prediction', 'forecast'],
  ['astrologer', 'jyotish', 'jyotishi', 'pandit', 'acharya', 'consultant'],
  ['price', 'pricing', 'cost', 'fee', 'fees', 'charge', 'charges', 'rate', 'rates', 'package', 'packages', 'tariff'],
  ['talk', 'speak', 'consult', 'consultation', 'book', 'appointment', 'callback', 'enquire', 'enquiry'],
  ['human', 'agent', 'representative', 'person', 'operator', 'executive'],
  ['refund', 'cancel', 'cancellation', 'reschedule', 'return'],
  ['payment', 'pay', 'wallet', 'recharge', 'upi', 'razorpay', 'coupon'],
];

const SYNONYM_CANONICAL_MAP = new Map<string, string>();
for (const group of SYNONYM_GROUPS) {
  const canonical = group[0];
  for (const word of group) {
    SYNONYM_CANONICAL_MAP.set(word, canonical);
  }
}

export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeText(raw: string, keepStopWords = false): string[] {
  const norm = normalizeText(raw);
  if (!norm) return [];
  const words = norm.split(' ').filter(Boolean);
  return keepStopWords ? words : words.filter((w) => !STOP_WORDS.has(w));
}

function canonicalizeToken(token: string): string {
  const exact = SYNONYM_CANONICAL_MAP.get(token);
  if (exact) return exact;
  // Simple plural trimming
  if (token.length > 4 && token.endsWith('s')) {
    const singular = token.slice(0, -1);
    const sExact = SYNONYM_CANONICAL_MAP.get(singular);
    if (sExact) return sExact;
  }
  return token;
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function similarityRatio(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

function tokenMatchesTarget(queryToken: string, targetToken: string): number {
  if (!queryToken || !targetToken) return 0;
  if (queryToken === targetToken) return 1;
  if (canonicalizeToken(queryToken) === canonicalizeToken(targetToken)) return 0.92;
  if (queryToken.length >= 4 && targetToken.length >= 4) {
    const ratio = similarityRatio(queryToken, targetToken);
    if (ratio >= 0.78) return ratio * 0.88;
  }
  return 0;
}

export interface IntentScoreMatch {
  intentName: string;
  score: number;
  matchedTerms: string[];
}

export interface KnowledgeMatchCandidate {
  entry: ChatKnowledgeEntryRecord;
  category?: ChatKnowledgeCategoryRecord;
  score: number;
}

export interface IntentAnalysisResult {
  normalizedInput: string;
  confidenceScore: number;
  confidenceLevel: 'high' | 'medium' | 'low';
  primaryIntent: string | null;
  matchedIntents: IntentScoreMatch[];
  bestKnowledge: KnowledgeMatchCandidate | null;
  candidateKnowledge: KnowledgeMatchCandidate[];
  isGreetingOnly: boolean;
  isConsultationEnquiry: boolean;
  isHumanRequest: boolean;
}

const GREETING_WORDS = new Set([
  'hi', 'hello', 'hey', 'namaste', 'pranam', 'good morning', 'good afternoon', 'good evening',
]);

function hasExactPhrase(normalizedText: string, normalizedPhrase: string): boolean {
  if (!normalizedText || !normalizedPhrase) return false;
  return ` ${normalizedText} `.includes(` ${normalizedPhrase} `);
}

export function analyzeCustomerQuery(
  rawMessage: string,
  previousIntent?: string | null,
  currentTopic?: string | null,
): IntentAnalysisResult {
  const normalized = normalizeText(rawMessage);
  const tokens = tokenizeText(rawMessage, false);
  const allTokens = tokenizeText(rawMessage, true);
  const snapshot = getCachedKnowledgeSnapshot();
  const { intents, entries, categories, settings } = snapshot;

  const isGreetingOnly =
    allTokens.length > 0 &&
    allTokens.length <= 3 &&
    (GREETING_WORDS.has(normalized) || allTokens.every((t) => GREETING_WORDS.has(t)));

  const matchedIntents: IntentScoreMatch[] = [];

  for (const intent of intents) {
    let phraseHits = 0;
    let totalWeight = 0;
    const matchedTerms: string[] = [];

    const allPhrases = [...intent.keywords, ...intent.synonyms];
    for (const phrase of allPhrases) {
      const normPhrase = normalizeText(phrase);
      if (!normPhrase || STOP_WORDS.has(normPhrase)) continue;
      if (hasExactPhrase(normalized, normPhrase) && normPhrase.length >= 3) {
        phraseHits += normPhrase.includes(' ') ? 1.35 : 1.0;
        matchedTerms.push(phrase);
        continue;
      }
      const phraseTokens = tokenizeText(normPhrase, false);
      if (phraseTokens.length === 0) continue;
      let bestPhraseMatch = 0;
      let matchedCount = 0;
      for (const pt of phraseTokens) {
        let bestTok = 0;
        for (const qt of tokens) {
          const m = tokenMatchesTarget(qt, pt);
          if (m > bestTok) bestTok = m;
        }
        if (bestTok >= 0.65) {
          matchedCount += 1;
          bestPhraseMatch += bestTok;
        }
      }
      if (matchedCount === phraseTokens.length) {
        const avg = bestPhraseMatch / phraseTokens.length;
        phraseHits += avg * 0.95;
        matchedTerms.push(phrase);
      }
    }

    if (phraseHits > 0) {
      // Normalize against input complexity + intent priority
      const coverage = Math.min(1, phraseHits / Math.max(1, Math.min(tokens.length, 3)));
      const multiHitBoost = Math.min(0.22, Math.max(0, phraseHits - 1) * 0.09);
      const priorityBoost = (intent.priority / 100) * 0.08;
      totalWeight = Math.min(0.99, 0.56 * coverage + multiHitBoost + priorityBoost + (matchedTerms.some((t) => t.includes(' ')) ? 0.14 : 0));

      // Context boost when follow-up relates to previous intent/topic
      if (previousIntent && intent.intentName === previousIntent) {
        totalWeight = Math.min(0.99, totalWeight + 0.08);
      }

      matchedIntents.push({
        intentName: intent.intentName,
        score: Number(totalWeight.toFixed(3)),
        matchedTerms: Array.from(new Set(matchedTerms)),
      });
    }
  }

  matchedIntents.sort((a, b) => b.score - a.score);

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const kbCandidates: KnowledgeMatchCandidate[] = [];

  for (const entry of entries) {
    let score = 0;
    const cat = catMap.get(entry.categoryId);

    // 1. Exact or near-exact question match
    const questionVariants = [entry.primaryQuestion, ...entry.alternativeQuestions];
    let bestQuestionSim = 0;
    for (const qv of questionVariants) {
      const nq = normalizeText(qv);
      if (!nq) continue;
      if (nq === normalized) {
        bestQuestionSim = 1;
        break;
      }
      if (normalized.length >= 5 && (nq.includes(normalized) || normalized.includes(nq))) {
        bestQuestionSim = Math.max(bestQuestionSim, 0.9);
      }
      const qvTokens = tokenizeText(qv, false);
      if (qvTokens.length > 0 && tokens.length > 0) {
        let sum = 0;
        for (const qt of tokens) {
          let maxT = 0;
          for (const vt of qvTokens) {
            const m = tokenMatchesTarget(qt, vt);
            if (m > maxT) maxT = m;
          }
          sum += maxT;
        }
        const precision = sum / tokens.length;
        const recall = sum / Math.max(1, Math.min(qvTokens.length, 5));
        const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
        bestQuestionSim = Math.max(bestQuestionSim, f1);
      }
    }

    // 2. Keyword & synonym phrase match
    let kwScore = 0;
    const kwList = [...entry.keywords, ...entry.synonyms];
    let kwHits = 0;
    for (const kw of kwList) {
      const nkw = normalizeText(kw);
      if (!nkw || STOP_WORDS.has(nkw)) continue;
      if (hasExactPhrase(normalized, nkw)) {
        kwHits += nkw.includes(' ') ? 1.4 : 1.0;
        continue;
      }
      const kwToks = tokenizeText(nkw, false);
      if (kwToks.length === 1 && tokens.length > 0) {
        const best = Math.max(...tokens.map((qt) => tokenMatchesTarget(qt, kwToks[0])));
        if (best >= 0.72) kwHits += best * 0.92;
      }
    }
    if (kwHits > 0) {
      const kwCoverage = Math.min(1, kwHits / Math.max(1, Math.min(tokens.length, 3)));
      kwScore = Math.min(
        0.95,
        0.34 + kwCoverage * 0.50 + Math.min(0.15, Math.max(0, kwHits - 1) * 0.08),
      );
    }

    // 3. Context boost if entry category matches currentTopic or previousIntent
    let contextBoost = 0;
    if (cat && currentTopic && cat.name.toLowerCase().includes(currentTopic.toLowerCase())) {
      contextBoost = 0.08;
    }

    const priorityBonus = (entry.priority / 100) * 0.06;
    score = Math.min(0.99, Math.max(bestQuestionSim * 0.94, kwScore) + contextBoost + priorityBonus);

    if (score >= 0.28) {
      kbCandidates.push({
        entry,
        category: cat,
        score: Number(score.toFixed(3)),
      });
    }
  }

  kbCandidates.sort((a, b) => b.score - a.score);

  const bestKb = kbCandidates[0] || null;
  const topIntent = matchedIntents[0] || null;

  const mentionsInPersonMode = /\bin[- ]person\b/i.test(rawMessage);
  const isHumanRequest =
    (!mentionsInPersonMode && topIntent?.intentName === 'human_handover') ||
    /\b(talk to (a )?(human|agent|representative|real person|executive)|human support|live agent|real person|customer care executive)\b/i.test(
      normalized,
    );

  const isConsultationEnquiry =
    /\b(book|enquire|enquiry|inquiry|schedule|request (a )?consultation|request callback|talk to (an )?astrologer|i want consultation|appointment)\b/i.test(
      normalized,
    );

  const overallConfidence = Math.max(bestKb?.score ?? 0, topIntent?.score ?? 0);
  const entryThreshold = bestKb?.entry.confidenceThreshold ?? settings.highConfidenceThreshold;
  const highThreshold = Math.min(settings.highConfidenceThreshold, entryThreshold);

  let confidenceLevel: 'high' | 'medium' | 'low' = 'low';
  if (isGreetingOnly || isHumanRequest || overallConfidence >= highThreshold) {
    confidenceLevel = 'high';
  } else if (overallConfidence >= settings.mediumConfidenceThreshold) {
    confidenceLevel = 'medium';
  }

  return {
    normalizedInput: normalized,
    confidenceScore: Number(overallConfidence.toFixed(3)),
    confidenceLevel,
    primaryIntent: topIntent?.intentName ?? null,
    matchedIntents: matchedIntents.slice(0, 4),
    bestKnowledge: bestKb,
    candidateKnowledge: kbCandidates.slice(0, 4),
    isGreetingOnly,
    isConsultationEnquiry,
    isHumanRequest,
  };
}

export function extractCustomerFieldsFromMessage(
  rawMessage: string,
  pendingField?: string,
): Partial<CollectedCustomerDetails> {
  const extracted: Partial<CollectedCustomerDetails> = {};
  const trimmed = rawMessage.trim();
  const lower = trimmed.toLowerCase();

  // Email
  const emailMatch = trimmed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    extracted.email = emailMatch[0].toLowerCase();
  }

  // Phone (10-15 digits allowing +, spaces, hyphens)
  const phoneMatch = trimmed.match(/(?:\+?\d[\d\s-]{8,16}\d)/);
  if (phoneMatch) {
    const digits = phoneMatch[0].replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 15) {
      extracted.phone = phoneMatch[0].trim();
    }
  }

  // Birth date (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, or Month DD YYYY / DD Month YYYY)
  const isoDateMatch = trimmed.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  const dmyDateMatch = trimmed.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/);
  const namedMonthMatch = trimmed.match(
    /\b(\d{1,2})\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+(\d{4})\b/i,
  );
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch;
    extracted.birthDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  } else if (dmyDateMatch) {
    const [, d, m, y] = dmyDateMatch;
    extracted.birthDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  } else if (namedMonthMatch) {
    extracted.birthDate = namedMonthMatch[0];
  }

  // Time of birth
  const timeMatch = trimmed.match(/\b((?:[01]?\d|2[0-3]):[0-5]\d(?:\s*(?:am|pm))?|\b(?:1[0-2]|0?[1-9])\s*(?:am|pm))\b/i);
  if (timeMatch) {
    extracted.birthTime = timeMatch[1].trim().toUpperCase();
  }

  // Gender
  if (/\b(male|man|boy)\b/i.test(lower)) {
    extracted.gender = 'male';
  } else if (/\b(female|woman|girl)\b/i.test(lower)) {
    extracted.gender = 'female';
  }

  // Consultation Method
  if (lower.includes('online consultation') || (pendingField === 'consultationMethod' && /\b(online|video|chat)\b/i.test(lower))) {
    extracted.consultationMethod = 'Online consultation';
  } else if (lower.includes('phone consultation') || (pendingField === 'consultationMethod' && /\b(phone|voice)\b/i.test(lower))) {
    extracted.consultationMethod = 'Phone consultation';
  } else if (lower.includes('request a callback') || lower.includes('callback') || lower.includes('call back')) {
    extracted.consultationMethod = 'Request a callback';
  } else if (lower.includes('need more information') || (pendingField === 'consultationMethod' && /\b(info|information|details)\b/i.test(lower))) {
    extracted.consultationMethod = 'Need more information';
  }

  // Explicit name patterns
  const namePattern = trimmed.match(/(?:my name is|i am|this is|name[:\s]+)\s*([a-zA-Z][a-zA-Z\s.]{1,40}?)(?:,|\.|\band\b|\bphone\b|\bemail\b|\bmobile\b|$)/i);
  if (namePattern && namePattern[1]) {
    const candidate = namePattern[1].trim();
    if (candidate.length >= 2 && !/^(looking|interested|asking|checking|seeking)/i.test(candidate)) {
      extracted.fullName = candidate;
    }
  } else if (pendingField === 'fullName' && !emailMatch && !phoneMatch && trimmed.length >= 2 && trimmed.length <= 50 && /^[a-zA-Z\s.]+$/.test(trimmed)) {
    extracted.fullName = trimmed;
  }

  // City / Place of birth lookup using existing places catalog
  if (pendingField === 'birthPlace' || pendingField === 'city') {
    const cleanedPlace = trimmed.replace(/^(city|place|from|born in)[:\s]+/i, '').trim();
    if (cleanedPlace.length >= 2 && cleanedPlace.length <= 80 && !/^(skip|no|none)$/i.test(cleanedPlace)) {
      const places = searchPlaces(cleanedPlace, 1);
      if (pendingField === 'birthPlace') {
        if (places.length > 0) {
          extracted.birthPlace = `${places[0].city}, ${places[0].state}, ${places[0].country}`;
          extracted.birthTimezone = places[0].timezone;
          extracted.birthLatitude = places[0].latitude;
          extracted.birthLongitude = places[0].longitude;
        } else {
          extracted.birthPlace = cleanedPlace;
        }
      } else {
        if (places.length > 0) {
          extracted.city = places[0].city;
          extracted.country = places[0].country;
        } else {
          extracted.city = cleanedPlace;
        }
      }
    }
  } else {
    const fromMatch = trimmed.match(/\b(?:from|in|city|born in)\s+([A-Z][a-zA-Z\s]{2,30})/);
    if (fromMatch) {
      const found = searchPlaces(fromMatch[1].trim(), 1);
      if (found.length > 0) {
        extracted.city = found[0].city;
        extracted.country = found[0].country;
      }
    }
  }

  // Preferred contact time
  if (pendingField === 'preferredContactTime' && trimmed.length >= 2 && trimmed.length <= 80) {
    extracted.preferredContactTime = trimmed;
  } else {
    const timePref = trimmed.match(/\b(morning|afternoon|evening|weekend|anytime|any time)\b/i);
    if (timePref) {
      extracted.preferredContactTime = timePref[1];
    }
  }

  // Consent
  if (/\b(i agree|agree|yes i consent|consent|accept|yes proceed)\b/i.test(lower)) {
    extracted.consentAccepted = true;
    extracted.consentRecordedAt = new Date().toISOString();
  } else if (pendingField === 'wants_birth_details' && /^(yes|yeah|sure|ok|okay|provide birth details)$/i.test(lower)) {
    extracted.consentAccepted = true;
    extracted.consentRecordedAt = new Date().toISOString();
  } else if (/\b(no thanks|decline|no consent|do not share|skip birth details)\b/i.test(lower)) {
    extracted.consentAccepted = false;
  }

  return extracted;
}
