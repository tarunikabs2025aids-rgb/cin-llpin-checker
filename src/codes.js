/**
 * Canonical MCA code tables for CIN state/ROC codes and company type codes.
 * Sources and verification status are documented in README.md.
 */

export const STATE_CODES = Object.freeze({
  // Verified state and union territory codes
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands', status: 'verified' },
  AP: { code: 'AP', name: 'Andhra Pradesh', status: 'verified' },
  AR: { code: 'AR', name: 'Arunachal Pradesh', status: 'verified' },
  AS: { code: 'AS', name: 'Assam', status: 'verified' },
  BR: { code: 'BR', name: 'Bihar', status: 'verified' },
  CH: { code: 'CH', name: 'Chandigarh', status: 'verified' },
  CT: { code: 'CT', name: 'Chhattisgarh', status: 'verified' },
  DD: { code: 'DD', name: 'Daman and Diu (DNH & DD)', status: 'verified' },
  DL: { code: 'DL', name: 'Delhi', status: 'verified' },
  DN: { code: 'DN', name: 'Dadra and Nagar Haveli (DNH & DD)', status: 'verified' },
  GA: { code: 'GA', name: 'Goa', status: 'verified' },
  GJ: { code: 'GJ', name: 'Gujarat', status: 'verified' },
  HP: { code: 'HP', name: 'Himachal Pradesh', status: 'verified' },
  HR: { code: 'HR', name: 'Haryana', status: 'verified' },
  JH: { code: 'JH', name: 'Jharkhand', status: 'verified' },
  JK: { code: 'JK', name: 'Jammu and Kashmir', status: 'verified' },
  KA: { code: 'KA', name: 'Karnataka', status: 'verified' },
  KL: { code: 'KL', name: 'Kerala', status: 'verified' },
  LD: { code: 'LD', name: 'Lakshadweep', status: 'verified' },
  LH: { code: 'LH', name: 'Ladakh', status: 'verified' },
  MH: { code: 'MH', name: 'Maharashtra', status: 'verified' },
  ML: { code: 'ML', name: 'Meghalaya', status: 'verified' },
  MN: { code: 'MN', name: 'Manipur', status: 'verified' },
  MP: { code: 'MP', name: 'Madhya Pradesh', status: 'verified' },
  MZ: { code: 'MZ', name: 'Mizoram', status: 'verified' },
  NL: { code: 'NL', name: 'Nagaland', status: 'verified' },
  OR: { code: 'OR', name: 'Odisha', status: 'verified' },
  PB: { code: 'PB', name: 'Punjab', status: 'verified' },
  PY: { code: 'PY', name: 'Puducherry', status: 'verified' },
  RJ: { code: 'RJ', name: 'Rajasthan', status: 'verified' },
  SK: { code: 'SK', name: 'Sikkim', status: 'verified' },
  TG: { code: 'TG', name: 'Telangana', status: 'verified' },
  TN: { code: 'TN', name: 'Tamil Nadu', status: 'verified' },
  TR: { code: 'TR', name: 'Tripura', status: 'verified' },
  UP: { code: 'UP', name: 'Uttar Pradesh', status: 'verified' },
  UR: { code: 'UR', name: 'Uttarakhand', status: 'verified' },
  WB: { code: 'WB', name: 'West Bengal', status: 'verified' },

  // Verified regional ROC sub-codes
  PN: { code: 'PN', name: 'Maharashtra (ROC Pune)', status: 'verified' },
  TZ: { code: 'TZ', name: 'Tamil Nadu (ROC Coimbatore)', status: 'verified' },

  // Alternate / legacy state code aliases seen in secondary guides
  OD: { code: 'OD', name: 'Odisha', status: 'alias', usualCode: 'OR' },
  TS: { code: 'TS', name: 'Telangana', status: 'alias', usualCode: 'TG' },
  CG: { code: 'CG', name: 'Chhattisgarh', status: 'alias', usualCode: 'CT' },
  UT: { code: 'UT', name: 'Uttarakhand', status: 'alias', usualCode: 'UR' },
  UA: { code: 'UA', name: 'Uttarakhand', status: 'alias', usualCode: 'UR' },
  UK: { code: 'UK', name: 'Uttarakhand', status: 'alias', usualCode: 'UR' },
  LA: { code: 'LA', name: 'Ladakh', status: 'alias', usualCode: 'LH' },

  // Unconfirmed split-ROC codes mentioned by some third-party guides (do not guess state)
  DC: { code: 'DC', name: null, status: 'unconfirmed' },
  MR: { code: 'MR', name: null, status: 'unconfirmed' },
  ME: { code: 'ME', name: null, status: 'unconfirmed' },
  UW: { code: 'UW', name: null, status: 'unconfirmed' },
  WR: { code: 'WR', name: null, status: 'unconfirmed' },
});

export const COMPANY_TYPES = Object.freeze({
  PTC: { code: 'PTC', name: 'Private Limited Company', isPrivate: true },
  PLC: { code: 'PLC', name: 'Public Limited Company', isPrivate: false },
  OPC: { code: 'OPC', name: 'One Person Company', isPrivate: true },
  GOI: { code: 'GOI', name: 'Government of India Company', isPrivate: false },
  SGC: { code: 'SGC', name: 'State Government Company', isPrivate: false },
  FTC: { code: 'FTC', name: 'Subsidiary of a Foreign Company', isPrivate: false },
  NPL: { code: 'NPL', name: 'Not-for-Profit (Section 8) Company', isPrivate: false },
  FLC: { code: 'FLC', name: 'Financial Leasing Company (Public)', isPrivate: false },
  GAP: { code: 'GAP', name: 'Guarantee & Association Company (Public)', isPrivate: false },
  GAT: { code: 'GAT', name: 'Guarantee & Association Company (Private)', isPrivate: false },
  ULL: { code: 'ULL', name: 'Unlimited Liability Company (Public)', isPrivate: false },
  ULT: { code: 'ULT', name: 'Unlimited Liability Company (Private)', isPrivate: false },
});

export const PRIVATE_LISTING_WARNING_TYPES = Object.freeze(new Set(['PTC', 'OPC']));

export const MIN_PLAUSIBLE_YEAR = 1850;
