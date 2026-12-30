import { parseBatch } from './parser.js';
import { resultsToCsv } from './csv.js';

const PAGE_SIZE = 100;
const DEBOUNCE_MS = 120;
const MIN_INPUT_HEIGHT = 64;
const MAX_INPUT_HEIGHT = 136;

const EXAMPLE_INPUT = [
  'CIN\tCompany Name',
  'L17110MH1973PLC019786\tReliance Industries Ltd',
  'L65993PN2007PLC130076',
  'L29269TZ1962PLC000463',
  'AAB-1234',
  'aca - 1595',
  '  "u74999 tg 2020 ptc 123456".\u200B ',
  'U74999TS2020PTC123456',
  'U74999DC2022PTC123456',
  'L74999MH2022PTC123456',
  'aab1234',
  'L1711MH1973PLC019786',
  'F01234',
  'L17110MH1973PLC019786',
].join('\n');

const elements = {
  input: document.getElementById('identifier-input'),
  lineCounter: document.getElementById('line-counter'),
  exampleBtn: document.getElementById('example-btn'),
  clearBtn: document.getElementById('clear-btn'),
  copyBtn: document.getElementById('copy-btn'),
  exportBtn: document.getElementById('export-btn'),
  actionStatus: document.getElementById('action-status'),
  headerSkipNote: document.getElementById('header-skip-note'),
  filterBar: document.getElementById('filter-bar'),
  allWrongBanner: document.getElementById('all-wrong-banner'),
  emptyState: document.getElementById('empty-state'),
  filterEmptyState: document.getElementById('filter-empty-state'),
  resetFilterBtn: document.getElementById('reset-filter-btn'),
  resultsTableWrap: document.getElementById('results-table-wrap'),
  resultsTbody: document.getElementById('results-tbody'),
  paginationBar: document.getElementById('pagination-bar'),
  prevPageBtn: document.getElementById('prev-page-btn'),
  nextPageBtn: document.getElementById('next-page-btn'),
  pageInfo: document.getElementById('page-info'),
};

const state = {
  batch: parseBatch(''),
  filter: 'all',
  page: 1,
};

let debounceTimer = null;

function resizeTextarea() {
  const el = elements.input;
  el.style.height = 'auto';
  const target = Math.min(Math.max(el.scrollHeight, MIN_INPUT_HEIGHT), MAX_INPUT_HEIGHT);
  el.style.height = `${target}px`;
}

function buildHighlightedIdentifier(result) {
  const container = document.createElement('div');
  container.className = 'id-display';

  const text = result.cleaned || result.raw.trim() || '(empty)';
  const displayLimit = 80;
  const truncated = text.length > displayLimit;
  const visibleText = truncated ? text.slice(0, displayLimit) : text;

  const badRanges = (result.errors || [])
    .filter((e) => typeof e.start === 'number' && typeof e.end === 'number' && e.end > e.start)
    .map((e) => ({ start: Math.max(0, e.start), end: Math.min(visibleText.length, e.end) }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);

  if (badRanges.length === 0) {
    container.textContent = truncated
      ? `${visibleText}… (+${text.length - displayLimit} chars)`
      : visibleText;
    if (truncated) container.title = text;
    return container;
  }

  let cursor = 0;
  for (const range of badRanges) {
    if (range.start > cursor) {
      container.append(document.createTextNode(visibleText.slice(cursor, range.start)));
    }
    const markStart = Math.max(cursor, range.start);
    if (range.end > markStart) {
      const mark = document.createElement('mark');
      mark.className = 'bad-char';
      mark.textContent = visibleText.slice(markStart, range.end);
      container.append(mark);
      cursor = range.end;
    }
  }
  if (cursor < visibleText.length) {
    container.append(document.createTextNode(visibleText.slice(cursor)));
  }
  if (truncated) {
    container.append(document.createTextNode(`… (+${text.length - displayLimit} chars)`));
    container.title = text;
  }
  return container;
}

function buildStatusBadge(result) {
  const span = document.createElement('span');
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');

  if (!result.isValid) {
    span.className = 'status-badge status-invalid';
    icon.textContent = '\u2715';
    span.append(icon, document.createTextNode(' Invalid'));
  } else if (result.warnings.length > 0) {
    span.className = 'status-badge status-warning';
    icon.textContent = '\u26A0';
    span.append(icon, document.createTextNode(' Warning'));
  } else {
    span.className = 'status-badge status-valid';
    icon.textContent = '\u2713';
    span.append(icon, document.createTextNode(' Valid'));
  }
  return span;
}

function buildFindingsCell(result) {
  const td = document.createElement('td');
  td.className = 'col-summary';

  // Clean valid rows: keep Findings very short (columns already state entity, listing, state, year, type)
  if (result.isValid && result.warnings.length === 0) {
    const shortMeta =
      result.entityCategory === 'Company' ? `NIC ${result.fields.industryCode}` : '';

    if (shortMeta) {
      const span = document.createElement('span');
      span.className = 'findings-muted';
      span.textContent = shortMeta;
      td.append(span);
    }

    if (result.cleanSteps.length > 0) {
      const cleanP = document.createElement('p');
      cleanP.className = 'clean-note';
      cleanP.textContent = `Cleaned: ${result.cleanSteps.join(', ')}.`;
      td.append(cleanP);
    }
    return td;
  }

  // Invalid rows: lead with plain-English headline + full error details
  if (!result.isValid) {
    const headline = document.createElement('p');
    headline.className = 'headline-text';
    headline.textContent = result.headline;
    td.append(headline);

    const details = result.errors
      .map((e) => e.message)
      .filter((msg) => msg !== result.headline);

    if (details.length > 0 || result.warnings.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'secondary-list';
      for (const msg of details) {
        const li = document.createElement('li');
        li.textContent = msg;
        ul.append(li);
      }
      for (const warn of result.warnings) {
        const li = document.createElement('li');
        li.className = 'warning-note';
        li.textContent = `Warning: ${warn.message}`;
        ul.append(li);
      }
      td.append(ul);
    }
  } else {
    // Valid with warnings: show full warning text clearly
    const ul = document.createElement('ul');
    ul.className = 'secondary-list';
    ul.style.marginTop = '0';
    for (const warn of result.warnings) {
      const li = document.createElement('li');
      li.className = 'warning-note';
      li.textContent = warn.message;
      ul.append(li);
    }
    td.append(ul);
  }

  if (result.cleanSteps.length > 0) {
    const cleanP = document.createElement('p');
    cleanP.className = 'clean-note';
    cleanP.textContent = `Cleaned: ${result.cleanSteps.join(', ')}.`;
    td.append(cleanP);
  }

  return td;
}

function buildTextCell(className, label, value, subValue) {
  const td = document.createElement('td');
  td.className = className;
  td.setAttribute('data-label', label);
  td.textContent = value;
  if (subValue) {
    const sub = document.createElement('span');
    sub.className = 'meta-sub';
    sub.textContent = subValue;
    td.append(sub);
  }
  return td;
}

function getFilteredResults(results, filter) {
  switch (filter) {
    case 'valid':
      return results.filter((r) => r.isValid);
    case 'invalid':
      return results.filter((r) => !r.isValid);
    case 'warnings':
      return results.filter((r) => r.warnings.length > 0);
    case 'companies':
      return results.filter((r) => r.isValid && r.entityCategory === 'Company');
    case 'llps':
      return results.filter((r) => r.isValid && r.entityCategory === 'LLP');
    case 'duplicates':
      return results.filter((r) => r.isDuplicate);
    default:
      return results;
  }
}

function render() {
  const { results, summary, skippedHeader } = state.batch;

  elements.lineCounter.textContent = `${summary.total} ${summary.total === 1 ? 'line' : 'lines'}`;
  elements.copyBtn.disabled = summary.total === 0;
  elements.exportBtn.disabled = summary.total === 0;

  if (skippedHeader) {
    elements.headerSkipNote.hidden = false;
    elements.headerSkipNote.textContent = `Header row skipped (line ${skippedHeader.lineNumber}).`;
  } else {
    elements.headerSkipNote.hidden = true;
    elements.headerSkipNote.textContent = '';
  }

  const hasResults = summary.total > 0;
  elements.filterBar.hidden = !hasResults;
  elements.emptyState.hidden = hasResults;

  if (!hasResults) {
    elements.allWrongBanner.hidden = true;
    elements.filterEmptyState.hidden = true;
    elements.resultsTableWrap.hidden = true;
    elements.paginationBar.hidden = true;
    elements.resultsTbody.replaceChildren();
    return;
  }

  const pillCounts = {
    all: summary.total,
    valid: summary.valid,
    invalid: summary.invalid,
    warnings: summary.warnings,
    companies: summary.companies,
    llps: summary.llps,
    duplicates: summary.duplicates,
  };
  for (const [key, val] of Object.entries(pillCounts)) {
    const el = document.querySelector(`[data-pill-count="${key}"]`);
    if (el) el.textContent = String(val);
  }

  for (const pill of document.querySelectorAll('.filter-pill')) {
    pill.setAttribute('aria-pressed', String(pill.dataset.filter === state.filter));
  }

  elements.allWrongBanner.hidden = summary.valid > 0;

  const filtered = getFilteredResults(results, state.filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (state.page > totalPages) state.page = totalPages;

  if (filtered.length === 0) {
    elements.filterEmptyState.hidden = false;
    elements.resultsTableWrap.hidden = true;
    elements.paginationBar.hidden = true;
    elements.resultsTbody.replaceChildren();
    return;
  }

  elements.filterEmptyState.hidden = true;
  elements.resultsTableWrap.hidden = false;

  const startIdx = (state.page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const fragment = document.createDocumentFragment();
  for (const r of pageItems) {
    const tr = document.createElement('tr');

    const lineTd = document.createElement('td');
    lineTd.className = 'col-line';
    lineTd.textContent = `#${r.lineNumber}`;

    const idTd = document.createElement('td');
    idTd.className = 'col-id';
    idTd.append(buildHighlightedIdentifier(r));

    const statusTd = document.createElement('td');
    statusTd.className = 'col-status';
    statusTd.append(buildStatusBadge(r));

    const findingsTd = buildFindingsCell(r);
    const entityTd = buildTextCell('col-entity', 'Entity', r.entityCategory);
    const listingTd = buildTextCell('col-listing', 'Listing', r.fields.listing);
    const stateTd = buildTextCell(
      'col-state',
      'State / ROC',
      r.fields.state,
      r.entityCategory === 'Company' && r.fields.stateCode !== 'Invalid' && r.fields.stateCode !== '—'
        ? r.fields.stateCode
        : null,
    );
    const yearTd = buildTextCell('col-year', 'Year', r.fields.year);
    const typeTd = buildTextCell(
      'col-type',
      'Type',
      r.fields.companyType,
      r.entityCategory === 'Company' &&
        r.fields.companyTypeCode !== 'Invalid' &&
        r.fields.companyTypeCode !== '—'
        ? r.fields.companyTypeCode
        : null,
    );

    tr.append(lineTd, idTd, statusTd, findingsTd, entityTd, listingTd, stateTd, yearTd, typeTd);
    fragment.append(tr);
  }
  elements.resultsTbody.replaceChildren(fragment);

  if (totalPages > 1) {
    elements.paginationBar.hidden = false;
    elements.pageInfo.textContent = `Page ${state.page} of ${totalPages} (showing ${startIdx + 1}–${startIdx + pageItems.length} of ${filtered.length})`;
    elements.prevPageBtn.disabled = state.page <= 1;
    elements.nextPageBtn.disabled = state.page >= totalPages;
  } else {
    elements.paginationBar.hidden = true;
  }
}

function runCheck() {
  state.batch = parseBatch(elements.input.value);
  state.page = 1;
  render();
}

function announceAction(message) {
  elements.actionStatus.textContent = message;
}

elements.input.addEventListener('input', () => {
  resizeTextarea();
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(runCheck, DEBOUNCE_MS);
});

elements.exampleBtn.addEventListener('click', () => {
  elements.input.value = EXAMPLE_INPUT;
  resizeTextarea();
  state.filter = 'all';
  runCheck();
  announceAction('Loaded example CINs and LLPINs.');
});

elements.clearBtn.addEventListener('click', () => {
  elements.input.value = '';
  resizeTextarea();
  state.filter = 'all';
  runCheck();
  elements.input.focus();
  announceAction('Cleared input.');
});

elements.filterBar.addEventListener('click', (event) => {
  const pill = event.target.closest('.filter-pill');
  if (!pill) return;
  state.filter = pill.dataset.filter || 'all';
  state.page = 1;
  render();
});

elements.resetFilterBtn.addEventListener('click', () => {
  state.filter = 'all';
  state.page = 1;
  render();
});

elements.prevPageBtn.addEventListener('click', () => {
  if (state.page > 1) {
    state.page -= 1;
    render();
  }
});

elements.nextPageBtn.addEventListener('click', () => {
  const filtered = getFilteredResults(state.batch.results, state.filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (state.page < totalPages) {
    state.page += 1;
    render();
  }
});

elements.copyBtn.addEventListener('click', async () => {
  const { results, summary } = state.batch;
  if (summary.total === 0) return;

  const lines = [
    `Checked ${summary.total} identifier(s): ${summary.valid} valid, ${summary.invalid} invalid, ${summary.warnings} with warnings (${summary.companies} valid companies, ${summary.llps} valid LLPs).`,
    '',
    ...results.slice(0, 500).map((r) => {
      const status = !r.isValid ? 'INVALID' : r.warnings.length > 0 ? 'VALID (WARNING)' : 'VALID';
      return `#${r.lineNumber} | ${r.cleaned || r.raw} | ${status} | ${r.headline}`;
    }),
  ];
  if (results.length > 500) {
    lines.push(`... (${results.length - 500} more lines — use Export CSV for full results)`);
  }

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    const orig = elements.copyBtn.textContent;
    elements.copyBtn.textContent = 'Copied!';
    announceAction('Summary copied to clipboard.');
    window.setTimeout(() => {
      elements.copyBtn.textContent = orig;
    }, 1800);
  } catch {
    announceAction('Clipboard access failed; use Export CSV instead.');
  }
});

elements.exportBtn.addEventListener('click', () => {
  const { results } = state.batch;
  if (results.length === 0) return;
  const csv = resultsToCsv(results);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cin-llpin-check.csv';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  announceAction('Exported CSV file.');
});

resizeTextarea();
render();
