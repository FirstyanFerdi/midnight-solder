import { MysteryCaseSpec } from '../../types/game';
import { CASES_TIER_1 } from './casesTier1';
import { CASES_TIER_2_AND_3 } from './casesTier2And3';
import { COLD_CASES } from './coldCases';

export const MYSTERY_CASES_CATALOG: readonly MysteryCaseSpec[] = [
  ...CASES_TIER_1,
  ...CASES_TIER_2_AND_3,
  ...COLD_CASES,
];

export const MYSTERY_CASES_BY_ID: Record<string, MysteryCaseSpec> = Object.fromEntries(
  MYSTERY_CASES_CATALOG.map((c) => [c.id, c])
);
