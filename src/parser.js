import {
  STATE_CODES,
  COMPANY_TYPES,
  PRIVATE_LISTING_WARNING_TYPES,
  MIN_PLAUSIBLE_YEAR,
} from './codes.js';

const INVISIBLE_CHAR_RE = /[\u200B\u200C\u200D\uFEFF\u2060\u00AD]/g;
const UNICODE_SPACE_RE = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g;

const HEADER_EXACT_WORDS = new Set([
  'cin',
  'llpin',
  'cin/llpin',
  'cin / llpin',
  'cin & llpin',
  'cin number',
  'cin no',
  'llpin number',
  'llpin no',
  'identifier',
  'identifiers',
  'corporate identity number',
  'corporate identification number',
  'registration number',
  'entity id',
  'company cin',
]);

const CIN_CLEAN_SHAPE_RE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
const LLPIN_CLEAN_SHAPE_RE = /^[A-Z]{3}-\d{4}$/;

/**
 * Splits a raw line into non-empty chunks on whitespace/tabs/commas/semicolons
 * and checks whether the line appears to hold two or more separate identifiers.
 */
function detectMultipleIdentifiers(str) {
  const rawTokens = str
    .split(/[\s,;\t|]+/)
    .map((t) => stripOuterQuotesAndPunctuation(t))
    .filter(Boolean);

  if (rawTokens.length < 2) {
    return { isMultiple: false, tokens: rawTokens };
  }

  const idLikeTokens = rawTokens.filter((tok) => isStandaloneIdCandidate(tok));
  if (idLikeTokens.length >= 2) {
    return { isMultiple: true, tokens: idLikeTokens };
  }

  return { isMultiple: false, tokens: rawTokens };
}

function isStandaloneIdCandidate(token) {
  const up = token.toUpperCase();
  if (CIN_CLEAN_SHAPE_RE.test(up)) return true;
  if (LLPIN_CLEAN_SHAPE_RE.test(up)) return true;
  if (/^[A-Z]{3}\d{4}$/.test(up)) return true;
  if (/^F\d{4,6}$/.test(up)) return true;
  // A long alphanumeric chunk (>= 10 chars with both letters and digits) is likely a full ID, not a fragment
  if (up.length >= 10 && /[A-Z]/.test(up) && /\d/.test(up)) return true;
  // An 8+ char chunk containing a hyphen and digits (e.g. malformed LLPIN)
  if (up.length >= 7 && up.includes('-') && /[A-Z]/.test(up) && /\d/.test(up)) return true;
  return false;
}

function stripOuterQuotesAndPunctuation(str) {
  let out = str.trim();
  // Strip matching or stray outer quotes
  out = out.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  // Strip trailing full stops, commas, or semicolons often attached in emails
  out = out.replace(/[.,;]+$/g, '').trim();
  // Strip leading commas/semicolons
  out = out.replace(/^[,;]+/g, '').trim();
  // Strip quotes again in case punctuation was outside quotes like `"L123...",`
  out = out.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  return out;
}

function looksLikeHeaderRow(rawTrimmed, totalNonEmptyLines) {
  const normalized = rawTrimmed
    .replace(INVISIBLE_CHAR_RE, '')
    .replace(UNICODE_SPACE_RE, ' ')
    .trim();

  if (!normalized) return false;

  // Check multi-column header (tab/comma/pipe/semicolon separated)
  const cells = normalized.split(/[\t,;|]+/).map((c) => stripOuterQuotesAndPunctuation(c).toLowerCase());
  if (cells.length >= 2) {
    const hasIdCandidate = cells.some((c) => isStandaloneIdCandidate(c));
    if (!hasIdCandidate) {
      const hasHeaderWord = cells.some(
        (c) =>
          HEADER_EXACT_WORDS.has(c) ||
          /\b(cin|llpin|company\s*name|entity\s*name|sr\.?\s*no|status)\b/i.test(c),
      );
      if (hasHeaderWord) return true;
    }
  }

  // Single-column header word only when followed by more lines
  if (totalNonEmptyLines >= 2) {
    const single = stripOuterQuotesAndPunctuation(normalized).toLowerCase();
    if (HEADER_EXACT_WORDS.has(single)) return true;
  }

  return false;
}

/**
 * Normalizes and cleans a single input line, tracking every transformation applied.
 */
function preprocessLine(rawLine) {
  const cleanSteps = [];
  let work = rawLine;

  const noInvisible = work.replace(INVISIBLE_CHAR_RE, '');
  if (noInvisible !== work) {
    work = noInvisible;
    cleanSteps.push('removed zero-width/invisible characters');
  }

  const normalizedSpaces = work.replace(UNICODE_SPACE_RE, ' ');
  if (normalizedSpaces !== work) {
    work = normalizedSpaces;
    cleanSteps.push('normalized non-breaking spaces');
  }

  const trimmed = work.trim();
  if (trimmed !== work) {
    cleanSteps.push('trimmed leading/trailing whitespace');
  }
  work = trimmed;

  // Check for multi-column Excel/CSV paste before stripping spaces
  const tabOrCommaCells = work.split(/[\t,;]+/).map((c) => c.trim()).filter(Boolean);
  if (tabOrCommaCells.length >= 2) {
    const cleanedCells = tabOrCommaCells.map((c) => stripOuterQuotesAndPunctuation(c));
    const idCandidates = cleanedCells.filter((c) => isStandaloneIdCandidate(c));

    if (idCandidates.length >= 2) {
      return {
        cleaned: work.toUpperCase(),
        cleanSteps,
        multipleIds: idCandidates,
      };
    }

    if (idCandidates.length === 1) {
      // One column is an identifier and other columns are metadata (e.g. Sr No or Company Name)
      work = idCandidates[0];
      cleanSteps.push('extracted identifier from multi-column row');
    }
  }

  // Check space-separated multiple identifiers BEFORE removing internal spaces
  const multiCheck = detectMultipleIdentifiers(work);
  if (multiCheck.isMultiple) {
    return {
      cleaned: work.toUpperCase(),
      cleanSteps,
      multipleIds: multiCheck.tokens,
    };
  }

  // Strip surrounding quotes and trailing email punctuation
  const unquoted = stripOuterQuotesAndPunctuation(work);
  if (unquoted !== work) {
    if (/^["'“”‘’]|["'“”‘’]$/.test(work)) {
      cleanSteps.push('removed surrounding quotes');
    }
    if (/[.,;]+$/.test(work.replace(/["'“”‘’]+$/g, ''))) {
      cleanSteps.push('removed trailing punctuation');
    }
    work = unquoted;
  }

  // Remove internal stray spaces/tabs within a single identifier
  if (/\s/.test(work)) {
    work = work.replace(/\s+/g, '');
    cleanSteps.push('removed stray spaces');
  }

  // Convert lowercase to uppercase
  const upper = work.toUpperCase();
  if (upper !== work) {
    cleanSteps.push('converted lowercase to uppercase');
  }

  return {
    cleaned: upper,
    cleanSteps,
    multipleIds: null,
  };
}

/**
 * Splits an alphanumeric string into alternating letter/digit runs.
 */
function getAlphaDigitRuns(str) {
  const runs = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    const kind = /[A-Z]/.test(ch) ? 'L' : /\d/.test(ch) ? 'D' : 'O';
    const start = i;
    while (i < str.length) {
      const c = str[i];
      const k = /[A-Z]/.test(c) ? 'L' : /\d/.test(c) ? 'D' : 'O';
      if (k !== kind) break;
      i += 1;
    }
    runs.push({ kind, start, end: i, text: str.slice(start, i), len: i - start });
  }
  return runs;
}

/**
 * Diagnoses a CIN string with wrong length (especially 20 or 22 chars)
 * without emitting a cascade of shifted position errors.
 */
function diagnoseCinLength(cleaned) {
  const len = cleaned.length;
  const diff = len - 21;
  const direction = diff < 0 ? 'Too short' : 'Too long';
  const expectedSpec = [
    { kind: 'L', len: 1, label: "listing status ('L' or 'U')" },
    { kind: 'D', len: 5, label: '5-digit industry code' },
    { kind: 'L', len: 2, label: '2-letter state code' },
    { kind: 'D', len: 4, label: '4-digit incorporation year' },
    { kind: 'L', len: 3, label: '3-letter company type' },
    { kind: 'D', len: 6, label: '6-digit registration number' },
  ];

  // Check if removing 1 unexpected non-alphanumeric character in a 22-char string makes a CIN-shaped string
  if (len === 22) {
    const nonAlnumIdx = [];
    for (let i = 0; i < len; i += 1) {
      if (!/[A-Z0-9]/.test(cleaned[i])) nonAlnumIdx.push(i);
    }
    if (nonAlnumIdx.length === 1) {
      const idx = nonAlnumIdx[0];
      const without = cleaned.slice(0, idx) + cleaned.slice(idx + 1);
      const runs = getAlphaDigitRuns(without);
      if (
        runs.length === 6 &&
        runs.every((r, k) => r.kind === expectedSpec[k].kind && r.len === expectedSpec[k].len)
      ) {
        const ch = cleaned[idx];
        return {
          headline: `Too long (22 characters instead of 21). Most likely caused by an unexpected '${ch}' at position ${idx + 1}.`,
          errors: [
            {
              start: idx,
              end: idx + 1,
              found: ch,
              expected: 'no extra character (21 alphanumeric characters total)',
              message: `Unexpected character '${ch}' at position ${idx + 1} makes the CIN 22 characters long instead of 21.`,
            },
          ],
        };
      }
    }
  }

  // Only attempt block-shift diagnosis when off by 1 character and purely alphanumeric
  if (Math.abs(diff) === 1 && /^[A-Z0-9]+$/.test(cleaned)) {
    const runs = getAlphaDigitRuns(cleaned);

    // Special case: missing leading listing letter (starts directly with 5 digits, 5 runs total)
    if (
      len === 20 &&
      runs.length === 5 &&
      runs.every((r, k) => r.kind === expectedSpec[k + 1].kind && r.len === expectedSpec[k + 1].len)
    ) {
      return {
        headline: "Too short (20 characters instead of 21). Most likely the leading listing status ('L' or 'U') is missing at the start.",
        errors: [
          {
            start: 0,
            end: 1,
            found: cleaned[0],
            expected: "'L' or 'U' at position 1",
            message: "Length is 20 instead of 21; the leading 'L' or 'U' listing character appears to be missing before position 1.",
          },
        ],
      };
    }

    // Standard 6-run alignment: check if exactly 5 of 6 runs match and 1 run is off by `diff`
    if (runs.length === 6) {
      const mismatched = [];
      let allKindsMatch = true;
      for (let k = 0; k < 6; k += 1) {
        if (runs[k].kind !== expectedSpec[k].kind) {
          allKindsMatch = false;
          break;
        }
        if (runs[k].len !== expectedSpec[k].len) {
          mismatched.push(k);
        }
      }

      if (allKindsMatch && mismatched.length === 1) {
        const idx = mismatched[0];
        const run = runs[idx];
        const spec = expectedSpec[idx];
        const posLabel =
          run.len === 1 ? `position ${run.start + 1}` : `positions ${run.start + 1}–${run.end}`;
        const verb = diff < 0 ? 'missing from' : 'added to';
        return {
          headline: `${direction} (${len} characters instead of 21). Most likely 1 character was ${verb} the ${spec.label} (${posLabel}).`,
          errors: [
            {
              start: run.start,
              end: run.end,
              found: `"${run.text}" (${run.len} char${run.len === 1 ? '' : 's'})`,
              expected: `${spec.len} char${spec.len === 1 ? '' : 's'} for ${spec.label}`,
              message: `Length is ${len} instead of 21; ${spec.label} at ${posLabel} has ${run.len} character${run.len === 1 ? '' : 's'} instead of ${spec.len}.`,
            },
          ],
        };
      }
    }
  }

  return {
    headline: `${direction} (${len} characters instead of 21). Unable to pinpoint where the character was ${diff < 0 ? 'omitted' : 'added'} because the pattern does not align cleanly to a CIN.`,
    errors: [
      {
        start: 0,
        end: len,
        found: `${len} characters`,
        expected: '21 characters for a CIN',
        message: `Expected 21 characters for a CIN, found ${len}. Cannot pinpoint a single missing or extra position.`,
      },
    ],
  };
}

/**
 * Diagnoses an LLPIN string with wrong length or missing hyphen.
 */
function diagnoseLlpinLength(cleaned) {
  const len = cleaned.length;

  // Missing hyphen: 3 letters + 4 digits = 7 chars
  if (/^[A-Z]{3}\d{4}$/.test(cleaned)) {
    const suggestion = `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return {
      headline: `Missing hyphen in LLPIN. Did you mean ${suggestion}?`,
      errors: [
        {
          start: 2,
          end: 4,
          found: `"${cleaned.slice(2, 4)}" (no hyphen)`,
          expected: "'-' at position 4 (format AAA-0000)",
          message: `Hyphen '-' is missing between "${cleaned.slice(0, 3)}" and "${cleaned.slice(3)}". Expected 8 characters (${suggestion}).`,
        },
      ],
    };
  }

  const hyphenIdx = cleaned.indexOf('-');
  if (hyphenIdx !== -1 && cleaned.indexOf('-', hyphenIdx + 1) === -1 && (len === 7 || len === 9)) {
    const left = cleaned.slice(0, hyphenIdx);
    const right = cleaned.slice(hyphenIdx + 1);
    const direction = len < 8 ? 'Too short' : 'Too long';

    if (/^[A-Z]+$/.test(left) && /^\d+$/.test(right)) {
      if (left.length !== 3 && right.length === 4) {
        return {
          headline: `${direction} for an LLPIN (${len} characters instead of 8). Most likely ${left.length < 3 ? '1 letter is missing from' : '1 extra letter was added to'} the 3-letter prefix before the hyphen.`,
          errors: [
            {
              start: 0,
              end: hyphenIdx,
              found: `"${left}" (${left.length} letters)`,
              expected: '3 letters before the hyphen',
              message: `Expected 3 letters before '-', found ${left.length} ("${left}").`,
            },
          ],
        };
      }
      if (left.length === 3 && right.length !== 4) {
        return {
          headline: `${direction} for an LLPIN (${len} characters instead of 8). Most likely ${right.length < 4 ? '1 digit is missing from' : '1 extra digit was added to'} the 4-digit number after the hyphen.`,
          errors: [
            {
              start: hyphenIdx + 1,
              end: len,
              found: `"${right}" (${right.length} digits)`,
              expected: '4 digits after the hyphen',
              message: `Expected 4 digits after '-', found ${right.length} ("${right}").`,
            },
          ],
        };
      }
    }
  }

  // Double hyphen e.g. AAB--1234
  if (len === 9 && /^[A-Z]{3}--\d{4}$/.test(cleaned)) {
    return {
      headline: 'Too long for an LLPIN (9 characters instead of 8). There is an extra hyphen at position 5.',
      errors: [
        {
          start: 3,
          end: 5,
          found: "'--'",
          expected: "single '-' at position 4",
          message: "Double hyphen '--' found at positions 4–5; expected a single hyphen.",
        },
      ],
    };
  }

  const direction = len < 8 ? 'Too short' : 'Too long';
  return {
    headline: `${direction} for an LLPIN (${len} characters instead of 8). Unable to pinpoint a single missing or extra character.`,
    errors: [
      {
        start: 0,
        end: len,
        found: `${len} characters`,
        expected: '8 characters (AAA-0000)',
        message: `Expected 8 characters (3 letters, hyphen, 4 digits), found ${len}.`,
      },
    ],
  };
}

function validateCinExact(cleaned, currentYear) {
  const errors = [];
  const warnings = [];

  const listing = cleaned[0];
  const industry = cleaned.slice(1, 6);
  const stateCode = cleaned.slice(6, 8);
  const yearStr = cleaned.slice(8, 12);
  const typeCode = cleaned.slice(12, 15);
  const serial = cleaned.slice(15, 21);

  // 1. Listing status (pos 1)
  if (listing !== 'L' && listing !== 'U') {
    errors.push({
      start: 0,
      end: 1,
      found: listing,
      expected: "'L' (Listed) or 'U' (Unlisted)",
      message: `Listing status at position 1 must be 'L' or 'U', found '${listing}'.`,
    });
  }

  // 2. Industry code (pos 2-6)
  if (!/^\d{5}$/.test(industry)) {
    errors.push({
      start: 1,
      end: 6,
      found: industry,
      expected: '5 digits (00000–99999)',
      message: `Industry code at positions 2–6 must be 5 digits, found "${industry}".`,
    });
  }

  // 3. State / ROC code (pos 7-8)
  let stateDisplay = null;
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push({
      start: 6,
      end: 8,
      found: stateCode,
      expected: '2 uppercase letters',
      message: `State/ROC code at positions 7–8 must be 2 letters, found "${stateCode}".`,
    });
  } else {
    const stateInfo = STATE_CODES[stateCode];
    if (!stateInfo) {
      stateDisplay = `Unrecognised (${stateCode})`;
      warnings.push({
        kind: 'unrecognised-state',
        message: `State/ROC code "${stateCode}" is not in the standard MCA table — confirm on mca.gov.in.`,
      });
    } else if (stateInfo.status === 'alias') {
      stateDisplay = stateInfo.name;
      warnings.push({
        kind: 'alias-state',
        message: `Alternative code for ${stateInfo.name}; confirm on MCA.`,
      });
    } else if (stateInfo.status === 'unconfirmed') {
      stateDisplay = 'Unconfirmed ROC code';
      warnings.push({
        kind: 'unconfirmed-state',
        message: `"${stateCode}" is listed in some third-party guides as a split-ROC code, but is unconfirmed in primary MCA records — verify on mca.gov.in.`,
      });
    } else {
      stateDisplay = stateInfo.name;
    }
  }

  // 4. Year of incorporation (pos 9-12)
  let yearNum = null;
  if (!/^\d{4}$/.test(yearStr)) {
    errors.push({
      start: 8,
      end: 12,
      found: yearStr,
      expected: `4-digit year (1850–${currentYear})`,
      message: `Incorporation year at positions 9–12 must be 4 digits, found "${yearStr}".`,
    });
  } else {
    yearNum = Number(yearStr);
    if (yearNum > currentYear) {
      errors.push({
        start: 8,
        end: 12,
        found: yearStr,
        expected: `year not later than ${currentYear}`,
        message: `Incorporation year ${yearStr} at positions 9–12 is in the future (current year is ${currentYear}).`,
      });
    } else if (yearNum < MIN_PLAUSIBLE_YEAR) {
      warnings.push({
        kind: 'implausible-year',
        message: `Incorporation year ${yearStr} is before ${MIN_PLAUSIBLE_YEAR} (India's first Companies Act) — double-check for a typo.`,
      });
    }
  }

  // 5. Company type (pos 13-15)
  let typeDisplay = null;
  if (!/^[A-Z]{3}$/.test(typeCode)) {
    errors.push({
      start: 12,
      end: 15,
      found: typeCode,
      expected: '3 uppercase letters (e.g. PTC, PLC, OPC)',
      message: `Company type at positions 13–15 must be 3 letters, found "${typeCode}".`,
    });
  } else {
    const typeInfo = COMPANY_TYPES[typeCode];
    if (!typeInfo) {
      typeDisplay = `Unrecognised (${typeCode})`;
      warnings.push({
        kind: 'unrecognised-type',
        message: `Company type "${typeCode}" is not among the 12 standard MCA type codes — verify on mca.gov.in.`,
      });
    } else {
      typeDisplay = typeInfo.name;
      if (listing === 'L' && PRIVATE_LISTING_WARNING_TYPES.has(typeCode)) {
        warnings.push({
          kind: 'private-marked-listed',
          message: `Marked as Listed (L) even though ${typeCode} (${typeInfo.name}) is a private company type — check if it should be Unlisted (U) or PLC.`,
        });
      }
    }
  }

  // 6. Registration serial number (pos 16-21)
  if (!/^\d{6}$/.test(serial)) {
    errors.push({
      start: 15,
      end: 21,
      found: serial,
      expected: '6 digits',
      message: `Registration number at positions 16–21 must be 6 digits, found "${serial}".`,
    });
  }

  const isValid = errors.length === 0;
  const listingLabel = listing === 'L' ? 'Listed' : listing === 'U' ? 'Unlisted' : 'Invalid';

  let headline;
  if (isValid) {
    const typePart = COMPANY_TYPES[typeCode] ? COMPANY_TYPES[typeCode].name : `type ${typeCode}`;
    const statePart = stateDisplay || stateCode;
    headline = `Valid ${listingLabel.toLowerCase()} ${typePart} registered in ${statePart}, incorporated in ${yearStr}.`;
  } else if (errors.length === 1) {
    headline = errors[0].message;
  } else {
    headline = `Invalid CIN (${errors.length} format errors found).`;
  }

  return {
    entityCategory: 'Company',
    formatDetected: 'CIN',
    isValid,
    errors,
    warnings,
    headline,
    fields: {
      listing: listing === 'L' ? 'Listed' : listing === 'U' ? 'Unlisted' : 'Invalid',
      industryCode: /^\d{5}$/.test(industry) ? industry : 'Invalid',
      stateCode: /^[A-Z]{2}$/.test(stateCode) ? stateCode : 'Invalid',
      state: stateDisplay || 'Invalid',
      year: yearNum !== null ? String(yearNum) : 'Invalid',
      companyTypeCode: /^[A-Z]{3}$/.test(typeCode) ? typeCode : 'Invalid',
      companyType: typeDisplay || 'Invalid',
      registrationNumber: /^\d{6}$/.test(serial) ? serial : 'Invalid',
    },
  };
}

function validateLlpinExact(cleaned) {
  const errors = [];
  const warnings = [];

  const prefix = cleaned.slice(0, 3);
  const sep = cleaned[3];
  const digits = cleaned.slice(4, 8);

  if (!/^[A-Z]{3}$/.test(prefix)) {
    errors.push({
      start: 0,
      end: 3,
      found: prefix,
      expected: '3 uppercase letters',
      message: `Prefix at positions 1–3 must be 3 letters, found "${prefix}".`,
    });
  }

  if (sep !== '-') {
    errors.push({
      start: 3,
      end: 4,
      found: sep,
      expected: "hyphen '-'",
      message: `Separator at position 4 must be a hyphen '-', found '${sep}'.`,
    });
  }

  if (!/^\d{4}$/.test(digits)) {
    errors.push({
      start: 4,
      end: 8,
      found: digits,
      expected: '4 digits',
      message: `Numeric suffix at positions 5–8 must be 4 digits, found "${digits}".`,
    });
  }

  const isValid = errors.length === 0;
  let headline;
  if (isValid) {
    headline = 'Valid LLPIN format. LLPINs do not encode state, incorporation year, or listing status.';
  } else if (errors.length === 1) {
    headline = errors[0].message;
  } else {
    headline = `Invalid LLPIN (${errors.length} format errors found).`;
  }

  return {
    entityCategory: 'LLP',
    formatDetected: 'LLPIN',
    isValid,
    errors,
    warnings,
    headline,
    fields: {
      listing: 'Not in LLPIN',
      industryCode: 'Not in LLPIN',
      stateCode: 'Not in LLPIN',
      state: 'Not in LLPIN',
      year: 'Not in LLPIN',
      companyTypeCode: 'Not applicable',
      companyType: 'Limited Liability Partnership (LLP)',
      registrationNumber: /^\d{4}$/.test(digits) ? digits : 'Not applicable',
    },
  };
}

/**
 * Classifies an off-length string as closest to CIN, LLPIN, Foreign FCRN, or unknown.
 */
function classifyAndDiagnoseOther(cleaned) {
  // Foreign Company Registration Number (FCRN), e.g. F01234 or F04662
  if (/^F\d{4,6}$/.test(cleaned)) {
    return {
      entityCategory: 'Unknown',
      formatDetected: 'Foreign (FCRN)',
      isValid: false,
      errors: [
        {
          start: 0,
          end: cleaned.length,
          found: cleaned,
          expected: '21-character Indian CIN or 8-character Indian LLPIN',
          message:
            'This looks like a Foreign Company Registration Number (FCRN). This tool checks Indian CINs and LLPINs only and does not verify foreign company numbers.',
        },
      ],
      warnings: [],
      headline:
        'This looks like a Foreign Company Registration Number (FCRN). This tool checks Indian CINs and LLPINs only.',
    };
  }

  const len = cleaned.length;
  const hasHyphen = cleaned.includes('-');

  // LLPIN-like lengths (5–11 chars, especially 7 chars AAA0000 or hyphenated 7/9 chars)
  if (
    /^[A-Z]{3}\d{4}$/.test(cleaned) ||
    (len >= 5 && len <= 11 && (hasHyphen || /^[A-Z]{2,4}\d{3,5}$/.test(cleaned)))
  ) {
    const diag = diagnoseLlpinLength(cleaned);
    return {
      entityCategory: 'LLP',
      formatDetected: 'LLPIN (malformed)',
      isValid: false,
      errors: diag.errors,
      warnings: [],
      headline: diag.headline,
    };
  }

  // CIN-like lengths (16–26 chars)
  if (len >= 16 && len <= 26) {
    const diag = diagnoseCinLength(cleaned);
    return {
      entityCategory: 'Company',
      formatDetected: 'CIN (malformed)',
      isValid: false,
      errors: diag.errors,
      warnings: [],
      headline: diag.headline,
    };
  }

  return {
    entityCategory: 'Unknown',
    formatDetected: 'Unknown',
    isValid: false,
    errors: [
      {
        start: 0,
        end: len,
        found: `${len} characters`,
        expected: '21 characters (CIN) or 8 characters (LLPIN AAA-0000)',
        message: `Unrecognised format (${len} character${len === 1 ? '' : 's'}). Expected a 21-character CIN or an 8-character LLPIN (AAA-0000).`,
      },
    ],
    warnings: [],
    headline: `Not a valid CIN or LLPIN (${len} character${len === 1 ? '' : 's'}). Expected 21 characters for a CIN or 8 characters (AAA-0000) for an LLPIN.`,
  };
}

/**
 * Parses a single preprocessed identifier string.
 * @param {string} rawLine
 * @param {{ currentYear?: number, lineNumber?: number }} [options]
 */
export function parseIdentifierLine(rawLine, options = {}) {
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const lineNumber = options.lineNumber ?? 1;

  const prep = preprocessLine(rawLine);

  if (prep.multipleIds) {
    const preview = prep.multipleIds.slice(0, 3).join(', ');
    return {
      lineNumber,
      raw: rawLine,
      cleaned: prep.cleaned,
      cleanSteps: prep.cleanSteps,
      entityCategory: 'Unknown',
      formatDetected: 'Multiple',
      isValid: false,
      isDuplicate: false,
      duplicateOfLine: null,
      errors: [
        {
          start: 0,
          end: prep.cleaned.length,
          found: `${prep.multipleIds.length} identifiers on one line`,
          expected: '1 identifier per line',
          message: `Found multiple identifiers on one line (${preview}). Put each identifier on its own line instead of joining them.`,
        },
      ],
      warnings: [],
      headline: `Multiple identifiers found on this line (${preview}). Please enter one identifier per line.`,
      fields: {
        listing: '—',
        industryCode: '—',
        stateCode: '—',
        state: '—',
        year: '—',
        companyTypeCode: '—',
        companyType: '—',
        registrationNumber: '—',
      },
    };
  }

  const cleaned = prep.cleaned;
  let core;

  if (cleaned.length === 21) {
    core = validateCinExact(cleaned, currentYear);
  } else if (cleaned.length === 8) {
    core = validateLlpinExact(cleaned);
  } else {
    const diag = classifyAndDiagnoseOther(cleaned);
    core = {
      ...diag,
      fields: {
        listing: '—',
        industryCode: '—',
        stateCode: '—',
        state: '—',
        year: '—',
        companyTypeCode: '—',
        companyType: '—',
        registrationNumber: '—',
      },
    };
  }

  return {
    lineNumber,
    raw: rawLine,
    cleaned,
    cleanSteps: prep.cleanSteps,
    entityCategory: core.entityCategory,
    formatDetected: core.formatDetected,
    isValid: core.isValid,
    isDuplicate: false,
    duplicateOfLine: null,
    errors: core.errors,
    warnings: core.warnings,
    headline: core.headline,
    fields: core.fields,
  };
}

/**
 * Parses a multi-line text input (one identifier per line, handling Excel/email pastes).
 * @param {string} inputText
 * @param {{ currentYear?: number }} [options]
 */
export function parseBatch(inputText, options = {}) {
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const rawLines = String(inputText ?? '').split(/\r?\n/);

  const nonEmptyEntries = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    const stripped = rawLines[i].replace(INVISIBLE_CHAR_RE, '').replace(UNICODE_SPACE_RE, ' ').trim();
    if (stripped.length > 0) {
      nonEmptyEntries.push({ lineNumber: i + 1, raw: rawLines[i] });
    }
  }

  let skippedHeader = null;
  let entriesToParse = nonEmptyEntries;
  if (nonEmptyEntries.length > 0 && looksLikeHeaderRow(nonEmptyEntries[0].raw, nonEmptyEntries.length)) {
    skippedHeader = nonEmptyEntries[0];
    entriesToParse = nonEmptyEntries.slice(1);
  }

  const seen = new Map();
  const results = [];

  for (const entry of entriesToParse) {
    const parsed = parseIdentifierLine(entry.raw, {
      currentYear,
      lineNumber: entry.lineNumber,
    });

    const dupKey = parsed.cleaned;
    if (dupKey && !dupKey.includes(' ') && parsed.formatDetected !== 'Multiple') {
      if (seen.has(dupKey)) {
        const firstLine = seen.get(dupKey);
        parsed.isDuplicate = true;
        parsed.duplicateOfLine = firstLine;
        parsed.warnings = [
          ...parsed.warnings,
          {
            kind: 'duplicate',
            message: `Duplicate of line ${firstLine}.`,
          },
        ];
      } else {
        seen.set(dupKey, parsed.lineNumber);
      }
    }

    results.push(parsed);
  }

  let validCount = 0;
  let invalidCount = 0;
  let warningCount = 0;
  let companyCount = 0;
  let llpCount = 0;
  let duplicateCount = 0;

  for (const r of results) {
    if (r.isValid) {
      validCount += 1;
      if (r.entityCategory === 'Company') companyCount += 1;
      else if (r.entityCategory === 'LLP') llpCount += 1;
    } else {
      invalidCount += 1;
    }
    if (r.warnings.length > 0) warningCount += 1;
    if (r.isDuplicate) duplicateCount += 1;
  }

  return {
    results,
    skippedHeader,
    summary: {
      total: results.length,
      valid: validCount,
      invalid: invalidCount,
      warnings: warningCount,
      companies: companyCount,
      llps: llpCount,
      duplicates: duplicateCount,
      blankLinesIgnored: rawLines.length - nonEmptyEntries.length,
    },
  };
}
