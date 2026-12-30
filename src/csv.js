/**
 * CSV serialization with spreadsheet formula-injection neutralization.
 */

const FORMULA_TRIGGER_RE = /^[\s\u00A0]*[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (Excel, LibreOffice Calc, Google Sheets)
 * by prefixing cells that begin with =, +, -, @, tab, or carriage return with a single quote.
 */
export function sanitizeCsvCell(value) {
  const str = value == null ? '' : String(value);
  const safe = FORMULA_TRIGGER_RE.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

const CSV_HEADERS = [
  'Line',
  'Original Input',
  'Cleaned Identifier',
  'Status',
  'Entity',
  'Listing Status',
  'State / ROC',
  'Year of Incorporation',
  'Company Type',
  'Industry Code (NIC)',
  'Registration No.',
  'Summary',
  'Details',
  'Cleaning Applied',
  'Warnings',
];

/**
 * Exports parsed results into a UTF-8 CSV string.
 */
export function resultsToCsv(results) {
  const rows = [CSV_HEADERS.map(sanitizeCsvCell).join(',')];

  for (const r of results) {
    const status = r.isValid
      ? r.warnings.length > 0
        ? 'Valid (with warnings)'
        : 'Valid'
      : 'Invalid';

    const details = r.errors.map((e) => e.message).join(' | ');
    const warnings = r.warnings.map((w) => w.message).join(' | ');
    const cleanedSteps = r.cleanSteps.join('; ');

    const row = [
      r.lineNumber,
      r.raw,
      r.cleaned,
      status,
      r.entityCategory,
      r.fields.listing,
      r.fields.state,
      r.fields.year,
      r.fields.companyType,
      r.fields.industryCode,
      r.fields.registrationNumber,
      r.headline,
      details,
      cleanedSteps,
      warnings,
    ];

    rows.push(row.map(sanitizeCsvCell).join(','));
  }

  return `\uFEFF${rows.join('\r\n')}`;
}
