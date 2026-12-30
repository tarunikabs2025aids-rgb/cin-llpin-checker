import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBatch, parseIdentifierLine } from '../src/parser.js';
import { resultsToCsv, sanitizeCsvCell } from '../src/csv.js';

const NOW_YEAR = new Date().getFullYear();

test('valid CINs across all 12 standard company types and verified state/ROC codes', () => {
  const types = ['PTC', 'PLC', 'OPC', 'GOI', 'SGC', 'FTC', 'NPL', 'FLC', 'GAP', 'GAT', 'ULL', 'ULT'];
  for (const type of types) {
    const listing = type === 'PLC' ? 'L' : 'U';
    const cin = `${listing}74999MH2018${type}123456`;
    const res = parseIdentifierLine(cin, { currentYear: NOW_YEAR });
    assert.equal(res.isValid, true, `Expected ${cin} to be valid`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.warnings.length, 0);
    assert.equal(res.entityCategory, 'Company');
    assert.equal(res.fields.state, 'Maharashtra');
    assert.equal(res.fields.year, '2018');
  }

  const pn = parseIdentifierLine('L65993PN2007PLC130076', { currentYear: NOW_YEAR });
  assert.equal(pn.isValid, true);
  assert.equal(pn.fields.state, 'Maharashtra (ROC Pune)');

  const tz = parseIdentifierLine('L29269TZ1962PLC000463', { currentYear: NOW_YEAR });
  assert.equal(tz.isValid, true);
  assert.equal(tz.fields.state, 'Tamil Nadu (ROC Coimbatore)');

  const lh = parseIdentifierLine('U74999LH2021GOI011282', { currentYear: NOW_YEAR });
  assert.equal(lh.isValid, true);
  assert.equal(lh.fields.state, 'Ladakh');
  assert.equal(lh.warnings.length, 0);
});

test('valid LLPINs report Not in LLPIN / Not applicable for company-only fields', () => {
  const res = parseIdentifierLine('AAB-1234');
  assert.equal(res.isValid, true);
  assert.equal(res.entityCategory, 'LLP');
  assert.equal(res.fields.listing, 'Not in LLPIN');
  assert.equal(res.fields.state, 'Not in LLPIN');
  assert.equal(res.fields.year, 'Not in LLPIN');
  assert.equal(res.fields.industryCode, 'Not in LLPIN');
  assert.equal(res.fields.companyTypeCode, 'Not applicable');
  assert.match(res.headline, /Valid LLPIN format/);
});

test('every positional error type on a 21-char CIN is reported with position, found and expected', () => {
  // Bad listing, bad NIC, bad state digits, future year, bad type digits, bad serial
  const futureYear = String(NOW_YEAR + 1);
  const bad = `X1234A99${futureYear}PT112345Z`;
  const res = parseIdentifierLine(bad, { currentYear: NOW_YEAR });
  assert.equal(res.isValid, false);
  assert.equal(res.errors.length, 6);
  assert.equal(res.errors[0].start, 0);
  assert.equal(res.errors[1].start, 1);
  assert.equal(res.errors[2].start, 6);
  assert.equal(res.errors[3].start, 8);
  assert.equal(res.errors[4].start, 12);
  assert.equal(res.errors[5].start, 15);
  for (const err of res.errors) {
    assert.ok(err.found);
    assert.ok(err.expected);
    assert.ok(err.message);
  }
});

test('future year uses current year dynamically and is a hard error; pre-1850 is a warning', () => {
  const nextYear = NOW_YEAR + 1;
  const futureRes = parseIdentifierLine(`U74999MH${nextYear}PTC123456`);
  assert.equal(futureRes.isValid, false);
  assert.equal(futureRes.errors.length, 1);
  assert.match(futureRes.errors[0].message, /future/i);

  const currentYearRes = parseIdentifierLine(`U74999MH${NOW_YEAR}PTC123456`);
  assert.equal(currentYearRes.isValid, true);
  assert.equal(currentYearRes.errors.length, 0);

  const oldRes = parseIdentifierLine('L17120MH1849PLC000001');
  assert.equal(oldRes.isValid, true);
  assert.equal(oldRes.warnings.length, 1);
  assert.equal(oldRes.warnings[0].kind, 'implausible-year');

  const valid1879 = parseIdentifierLine('L17120MH1879PLC000037');
  assert.equal(valid1879.isValid, true);
  assert.equal(valid1879.warnings.length, 0);
});

test('alias state codes, unconfirmed ROC codes, unknown type codes, and L+PTC/OPC warnings', () => {
  const aliasCases = [
    ['OD', 'Odisha', 'OR'],
    ['TS', 'Telangana', 'TG'],
    ['CG', 'Chhattisgarh', 'CT'],
    ['UT', 'Uttarakhand', 'UR'],
    ['UA', 'Uttarakhand', 'UR'],
    ['UK', 'Uttarakhand', 'UR'],
    ['LA', 'Ladakh', 'LH'],
  ];
  for (const [code, stateName] of aliasCases) {
    const res = parseIdentifierLine(`U74999${code}2020PTC123456`);
    assert.equal(res.isValid, true);
    assert.equal(res.fields.state, stateName);
    assert.equal(res.warnings.length, 1);
    assert.equal(res.warnings[0].kind, 'alias-state');
    assert.equal(res.warnings[0].message, `Alternative code for ${stateName}; confirm on MCA.`);
  }

  for (const unconfirmed of ['DC', 'MR', 'ME', 'UW', 'WR']) {
    const res = parseIdentifierLine(`U74999${unconfirmed}2022PTC123456`);
    assert.equal(res.isValid, true);
    assert.equal(res.fields.state, 'Unconfirmed ROC code');
    assert.equal(res.warnings.length, 1);
    assert.equal(res.warnings[0].kind, 'unconfirmed-state');
    assert.doesNotMatch(res.fields.state, /Delhi|Maharashtra|Uttar Pradesh|West Bengal/);
  }

  const unknownType = parseIdentifierLine('U74999MH2020XYZ123456');
  assert.equal(unknownType.isValid, true);
  assert.equal(unknownType.warnings[0].kind, 'unrecognised-type');

  const listedPtc = parseIdentifierLine('L74999MH2020PTC123456');
  assert.equal(listedPtc.isValid, true);
  assert.equal(listedPtc.warnings[0].kind, 'private-marked-listed');

  const listedOpc = parseIdentifierLine('L74999MH2020OPC123456');
  assert.equal(listedOpc.isValid, true);
  assert.equal(listedOpc.warnings[0].kind, 'private-marked-listed');
});

test('missing hyphen LLPIN and foreign company registration numbers', () => {
  const missingHyphen = parseIdentifierLine('aab1234');
  assert.equal(missingHyphen.isValid, false);
  assert.match(missingHyphen.headline, /Missing hyphen/i);
  assert.match(missingHyphen.headline, /AAB-1234/);

  const fcrn = parseIdentifierLine('F01234');
  assert.equal(fcrn.isValid, false);
  assert.match(fcrn.headline, /Foreign Company Registration Number/i);
  assert.match(fcrn.errors[0].message, /does not verify foreign company numbers/i);
});

test('missing character at start, middle, and end plus one extra character across CIN and LLPIN', () => {
  // Missing at start (CIN & LLPIN)
  const missingStartCin = parseIdentifierLine('17110MH1973PLC019786');
  assert.equal(missingStartCin.isValid, false);
  assert.equal(missingStartCin.errors.length, 1);
  assert.match(missingStartCin.headline, /listing status/i);

  const missingStartLlpin = parseIdentifierLine('AB-1234');
  assert.equal(missingStartLlpin.isValid, false);
  assert.equal(missingStartLlpin.errors.length, 1);
  assert.match(missingStartLlpin.headline, /3-letter prefix/i);

  // Missing in middle (NIC, state, year, company type)
  const shortNic = parseIdentifierLine('L1711MH1973PLC019786');
  assert.equal(shortNic.isValid, false);
  assert.equal(shortNic.errors.length, 1);
  assert.match(shortNic.headline, /20 characters instead of 21/i);
  assert.match(shortNic.headline, /industry code/i);

  const shortState = parseIdentifierLine('L17110M1973PLC019786');
  assert.equal(shortState.isValid, false);
  assert.equal(shortState.errors.length, 1);
  assert.match(shortState.headline, /state code/i);

  const shortYear = parseIdentifierLine('L17110MH197PLC019786');
  assert.equal(shortYear.isValid, false);
  assert.equal(shortYear.errors.length, 1);
  assert.match(shortYear.headline, /incorporation year/i);

  const shortType = parseIdentifierLine('L17110MH1973PC019786');
  assert.equal(shortType.isValid, false);
  assert.equal(shortType.errors.length, 1);
  assert.match(shortType.headline, /company type/i);

  // Missing at end (CIN serial & LLPIN digits)
  const missingEndCin = parseIdentifierLine('L17110MH1973PLC01978');
  assert.equal(missingEndCin.isValid, false);
  assert.equal(missingEndCin.errors.length, 1);
  assert.match(missingEndCin.headline, /registration number/i);

  const shortLlpin = parseIdentifierLine('AAB-123');
  assert.equal(shortLlpin.isValid, false);
  assert.equal(shortLlpin.errors.length, 1);
  assert.match(shortLlpin.headline, /4-digit number/i);

  // One extra character (start, middle, end, unexpected hyphen, LLPIN)
  const extraStartCin = parseIdentifierLine('LL17110MH1973PLC019786');
  assert.equal(extraStartCin.isValid, false);
  assert.equal(extraStartCin.errors.length, 1);
  assert.match(extraStartCin.headline, /22 characters instead of 21/i);
  assert.match(extraStartCin.headline, /listing status/i);

  const longType = parseIdentifierLine('L17110MH1973PLLC019786');
  assert.equal(longType.isValid, false);
  assert.equal(longType.errors.length, 1);
  assert.match(longType.headline, /company type/i);

  const longSerial = parseIdentifierLine('L17110MH1973PLC0197869');
  assert.equal(longSerial.isValid, false);
  assert.equal(longSerial.errors.length, 1);
  assert.match(longSerial.headline, /22 characters instead of 21/i);
  assert.match(longSerial.headline, /registration number/i);

  const extraHyphen = parseIdentifierLine('L17110-MH1973PLC019786');
  assert.equal(extraHyphen.isValid, false);
  assert.equal(extraHyphen.errors.length, 1);
  assert.match(extraHyphen.headline, /unexpected '-'/i);

  const extraLlpinPrefix = parseIdentifierLine('AAAB-1234');
  assert.equal(extraLlpinPrefix.isValid, false);
  assert.equal(extraLlpinPrefix.errors.length, 1);
  assert.match(extraLlpinPrefix.headline, /3-letter prefix/i);

  const extraLlpinDigits = parseIdentifierLine('AAB-12345');
  assert.equal(extraLlpinDigits.isValid, false);
  assert.equal(extraLlpinDigits.errors.length, 1);
  assert.match(extraLlpinDigits.headline, /4-digit number/i);

  // Unaligned 20-char string says it cannot pinpoint
  const unaligned = parseIdentifierLine('12345678901234567890');
  assert.equal(unaligned.isValid, false);
  assert.equal(unaligned.errors.length, 1);
  assert.match(unaligned.headline, /Unable to pinpoint/i);

  // Very long line
  const veryLong = parseIdentifierLine('A'.repeat(500));
  assert.equal(veryLong.isValid, false);
  assert.equal(veryLong.errors.length, 1);
  assert.match(veryLong.headline, /500 characters/i);
});

test('two identifiers on one line, header rows, and zero-width spaces', () => {
  // Two identifiers on one line (space, comma, tab) must not be joined
  for (const multiLine of [
    'L17110MH1973PLC019786 U74999DL2015PTC280001',
    'AAB-1234, AAC-5678',
    'L17110MH1973PLC019786\tAAB-1234',
  ]) {
    const res = parseIdentifierLine(multiLine);
    assert.equal(res.isValid, false);
    assert.equal(res.formatDetected, 'Multiple');
    assert.match(res.headline, /Multiple identifiers/i);
  }

  // Standalone single-column header row followed by data lines
  const singleHeaderBatch = parseBatch('CIN\nL17110MH1973PLC019786\nAAB-1234', { currentYear: NOW_YEAR });
  assert.ok(singleHeaderBatch.skippedHeader);
  assert.equal(singleHeaderBatch.skippedHeader.raw, 'CIN');
  assert.equal(singleHeaderBatch.results.length, 2);
  assert.equal(singleHeaderBatch.summary.valid, 2);

  // CSV quoted header row
  const csvHeaderBatch = parseBatch('"LLPIN","Entity"\n"AAB-1234","Acme LLP"', { currentYear: NOW_YEAR });
  assert.ok(csvHeaderBatch.skippedHeader);
  assert.equal(csvHeaderBatch.results.length, 1);
  assert.equal(csvHeaderBatch.results[0].cleaned, 'AAB-1234');

  // Zero-width spaces inside and around CIN & LLPIN
  const zwCin = parseIdentifierLine('\uFEFFL17110\u200BMH1973\u200CPLC019786\u200D');
  assert.equal(zwCin.isValid, true);
  assert.equal(zwCin.cleaned, 'L17110MH1973PLC019786');
  assert.ok(zwCin.cleanSteps.includes('removed zero-width/invisible characters'));

  const zwLlpin = parseIdentifierLine('AAB\u2060-\u200B1234\uFEFF');
  assert.equal(zwLlpin.isValid, true);
  assert.equal(zwLlpin.cleaned, 'AAB-1234');
  assert.ok(zwLlpin.cleanSteps.includes('removed zero-width/invisible characters'));
});

test('messy pastes from Excel and emails, header rows, duplicates, and two IDs on one line', () => {
  const input = [
    'CIN\tCompany Name',
    '  "l17110 mh1973\u00A0plc019786".\u200B  ',
    'U74999DL2015PTC280001\tAcme India Pvt Ltd',
    'L17110MH1973PLC019786',
    'AAB-1234 AAC-5678',
    'L17110MH1973PLC019786, U74999DL2015PTC280001',
    'aca - 1595,',
  ].join('\n');

  const batch = parseBatch(input, { currentYear: NOW_YEAR });
  assert.ok(batch.skippedHeader);
  assert.equal(batch.results.length, 6);

  // Line 2 cleaned
  assert.equal(batch.results[0].isValid, true);
  assert.equal(batch.results[0].cleaned, 'L17110MH1973PLC019786');
  assert.ok(batch.results[0].cleanSteps.length >= 4);

  // Line 3 extracted from tabular Excel row
  assert.equal(batch.results[1].isValid, true);
  assert.equal(batch.results[1].cleaned, 'U74999DL2015PTC280001');
  assert.ok(batch.results[1].cleanSteps.includes('extracted identifier from multi-column row'));

  // Line 4 flagged as duplicate of line 2
  assert.equal(batch.results[2].isValid, true);
  assert.equal(batch.results[2].isDuplicate, true);
  assert.equal(batch.results[2].duplicateOfLine, 2);

  // Line 5 & 6 NOT silently joined
  assert.equal(batch.results[3].isValid, false);
  assert.equal(batch.results[3].formatDetected, 'Multiple');
  assert.equal(batch.results[4].isValid, false);
  assert.equal(batch.results[4].formatDetected, 'Multiple');

  // Line 7 messy LLPIN cleaned
  assert.equal(batch.results[5].isValid, true);
  assert.equal(batch.results[5].cleaned, 'ACA-1595');

  // Companies and LLPs summary counts include valid identifiers only
  assert.equal(batch.summary.valid, 4);
  assert.equal(batch.summary.invalid, 2);
  assert.equal(batch.summary.companies, 3);
  assert.equal(batch.summary.llps, 1);

  // Invalid Company/LLP lines must not increment valid-only entity counts
  const invalidOnly = parseBatch('L1711MH1973PLC019786\nAAB1234', { currentYear: NOW_YEAR });
  assert.equal(invalidOnly.summary.valid, 0);
  assert.equal(invalidOnly.summary.invalid, 2);
  assert.equal(invalidOnly.summary.companies, 0);
  assert.equal(invalidOnly.summary.llps, 0);
});

test('CSV export neutralizes spreadsheet formula injection', () => {
  assert.equal(sanitizeCsvCell('=cmd|"/C calc"!A0'), '"\'=cmd|""/C calc""!A0"');
  assert.equal(sanitizeCsvCell('+SUM(1,2)'), '"\'+SUM(1,2)"');
  assert.equal(sanitizeCsvCell('-1+1'), "'-1+1");
  assert.equal(sanitizeCsvCell('@HYPERLINK("http://evil")'), '"\'@HYPERLINK(""http://evil"")"');
  assert.equal(sanitizeCsvCell('  =1+1'), "'  =1+1");
  assert.equal(sanitizeCsvCell('\t=1+1'), "'\t=1+1");

  const batch = parseBatch('=1+1\nL17110MH1973PLC019786');
  const csv = resultsToCsv(batch.results);
  assert.ok(csv.includes("'=1+1"));
});

test('parses 5,000 lines accurately and quickly', () => {
  const lines = [];
  for (let i = 0; i < 5000; i += 1) {
    const seq = String(i).padStart(6, '0');
    if (i % 5 === 0) {
      const n = String(1000 + (i % 9000));
      lines.push(`AAB-${n}`);
    } else if (i % 7 === 0) {
      lines.push(`U74999MH2020PTC${seq.slice(0, 5)}`); // 20 chars invalid
    } else {
      lines.push(`U74999MH2020PTC${seq}`);
    }
  }

  const start = performance.now();
  const batch = parseBatch(lines.join('\n'), { currentYear: NOW_YEAR });
  const elapsedMs = performance.now() - start;

  assert.equal(batch.results.length, 5000);
  assert.equal(batch.summary.total, 5000);
  assert.ok(batch.summary.valid > 4000);
  assert.ok(batch.summary.invalid > 500);
  assert.ok(elapsedMs < 2000, `Expected 5,000 lines under 2000ms, took ${elapsedMs.toFixed(1)}ms`);
});
