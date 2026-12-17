import { calculateKundli } from '../astrology/kundli.ts';
import {
  getBabyNakshatraDetails,
  type BabyNakshatraResult,
} from '../data/babyNameCatalog.ts';

export interface ComputeBabyNakshatraParams {
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  name?: string;
}

export function computeBabyNakshatraDetails(params: ComputeBabyNakshatraParams): BabyNakshatraResult {
  const report = calculateKundli({
    name: params.name || 'Baby Born',
    birthDate: params.birthDate,
    birthTime: params.birthTime,
    placeName: params.placeName,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
  });

  const moon = report.planets.find((p) => p.planet === 'Moon');
  const moonLon = moon ? moon.siderealLongitude : 0;
  const nakIndex = moon ? moon.nakshatraIndex : 1;
  const pada = moon ? moon.pada : 1;
  const moonSign = moon ? moon.signName : 'Mesha';

  return getBabyNakshatraDetails(nakIndex, pada, moonSign, moonLon);
}

export type { BabyNakshatraResult };
