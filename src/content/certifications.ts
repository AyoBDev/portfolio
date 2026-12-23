import type { Certification } from './types';
import awsAiBusinessStrategistBadge from '../assets/badges/aws-ai-business-strategist.png';
import awsGenAiDeveloperBadge from '../assets/badges/aws-genai-developer-pro.png';
import awsProfessionalBadge from '../assets/badges/aws-saa-pro.png';
import awsAssociateBadge from '../assets/badges/aws-saa-associate.png';

// AWS first, newest to oldest, then other issuers. verifyUrl and badgeImage come from the public Credly profile; Huawei HCIA is not on Credly.
const CREDLY_BADGE_ROOT = 'https://www.credly.com/badges';

export const CERTS: Certification[] = [
  {
    name: 'AWS Certified AI Business Strategist',
    issuer: 'AWS',
    issued: '2026-12',
    verifyUrl: `${CREDLY_BADGE_ROOT}/40aeafab-311a-447a-a191-70bfed91ac29`,
    badgeImage: awsAiBusinessStrategistBadge,
  },
  {
    name: 'AWS Certified Generative AI Developer – Professional',
    issuer: 'AWS',
    issued: '2026-12',
    verifyUrl: `${CREDLY_BADGE_ROOT}/d0f355b1-7f9f-4781-9ae5-e4db93c0910c`,
    badgeImage: awsGenAiDeveloperBadge,
  },
  {
    name: 'AWS Certified Solutions Architect – Professional',
    issuer: 'AWS',
    issued: '2025-11',
    verifyUrl: `${CREDLY_BADGE_ROOT}/5cfc35fc-8383-4e4c-bf75-fef698cecfe6`,
    badgeImage: awsProfessionalBadge,
  },
  {
    name: 'AWS Certified Solutions Architect – Associate',
    issuer: 'AWS',
    issued: '2024-12',
    verifyUrl: `${CREDLY_BADGE_ROOT}/5521815b-36e5-4b7b-88df-68a5791b095d`,
    badgeImage: awsAssociateBadge,
  },
  { name: 'Huawei HCIA-Datacom', issuer: 'Huawei', issued: '2025-06' },
];
