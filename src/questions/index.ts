// Original practice questions written against the AI-200 study guide skill outline
// (https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200).
// They are not real exam questions. Inline `code` in text is rendered as <code>.

import { SKILLS } from '../skills';
import type { Question, QuestionDraft } from '../types';
import { CONTAINERS } from './containers';
import { COSMOS } from './cosmos';
import { FUNCTIONS } from './functions';
import { MESSAGING } from './messaging';
import { MONITORING } from './monitoring';
import { POSTGRES } from './postgres';
import { REDIS } from './redis';
import { SECURITY } from './security';

export { DOMAINS, SKILLS } from '../skills';

const skillDomain = new Map(SKILLS.map((s) => [s.id, s.domain]));

export const DRAFTS: QuestionDraft[] = [
  ...CONTAINERS, ...COSMOS, ...POSTGRES, ...REDIS, ...MESSAGING, ...FUNCTIONS, ...SECURITY, ...MONITORING,
];

export const QUESTIONS: Question[] = DRAFTS.map((q) => {
  const domain = skillDomain.get(q.skill);
  if (!domain) throw new Error(`Question ${q.id} has unknown skill ${q.skill}`);
  return { ...q, domain };
});
