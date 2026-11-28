import type { DomainId } from '../../../types/resume';
import type { DomainDictionary } from '../types';
import business from './business.json';
import creative from './creative.json';
import education from './education.json';
import freelance from './freelance.json';
import general from './general.json';
import government from './government.json';
import healthcare from './healthcare.json';
import law from './law.json';
import student from './student.json';
import technology from './technology.json';
import trades from './trades.json';

export const DOMAIN_DICTIONARIES: Record<DomainId, DomainDictionary> = {
  general: general as DomainDictionary,
  healthcare: healthcare as DomainDictionary,
  education: education as DomainDictionary,
  business: business as DomainDictionary,
  law: law as DomainDictionary,
  creative: creative as DomainDictionary,
  trades: trades as DomainDictionary,
  student: student as DomainDictionary,
  technology: technology as DomainDictionary,
  government: government as DomainDictionary,
  freelance: freelance as DomainDictionary,
};

export function getDomainDictionary(domain: DomainId): DomainDictionary {
  return DOMAIN_DICTIONARIES[domain] ?? DOMAIN_DICTIONARIES.general;
}

export function getAllKnownTerms(): {
  skills: Set<string>;
  credentials: Set<string>;
} {
  const skills = new Set<string>();
  const credentials = new Set<string>();
  for (const dict of Object.values(DOMAIN_DICTIONARIES)) {
    for (const s of dict.skills) skills.add(s.toLowerCase());
    for (const c of dict.credentials) credentials.add(c.toLowerCase());
  }
  return { skills, credentials };
}
