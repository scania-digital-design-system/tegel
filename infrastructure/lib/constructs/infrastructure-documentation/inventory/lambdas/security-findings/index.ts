import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import {
  Inspector2Client,
  ListFindingsCommand,
  type FilterCriteria,
} from '@aws-sdk/client-inspector2';

const accountClient = new AccountClient({});

const SEVERITIES = [
  { key: 'CRITICAL', label: 'Critical' },
  { key: 'HIGH', label: 'High' },
  { key: 'MEDIUM', label: 'Medium' },
  { key: 'LOW', label: 'Low' },
  { key: 'INFORMATIONAL', label: 'Informational' },
] as const;

type Severity = (typeof SEVERITIES)[number]['key'];

interface RegionFindingsReport {
  active: Record<Severity, number>;
  suppressed: Record<Severity, number>;
}

interface RegionReport extends RegionFindingsReport {
  region: string;
}

interface FindingsReport extends RegionFindingsReport {
  regions: RegionReport[];
  /** Regions whose findings could not be listed, for example because Inspector is not enabled there. */
  incompleteRegions: string[];
}

const emptyCounts = (): Record<Severity, number> => ({
  CRITICAL: 0,
  HIGH: 0,
  MEDIUM: 0,
  LOW: 0,
  INFORMATIONAL: 0,
});

const sumCounts = (counts: Record<Severity, number>): number =>
  SEVERITIES.reduce((total, { key }) => total + counts[key], 0);

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const format = (n: number): string => n.toLocaleString('en-US');

const getEnabledRegions = async (): Promise<string[]> => {
  const regions: string[] = [];
  let nextToken: string | undefined;

  do {
    const response = await accountClient.send(
      new ListRegionsCommand({
        RegionOptStatusContains: ['ENABLED', 'ENABLED_BY_DEFAULT'],
        NextToken: nextToken,
      }),
    );

    (response.Regions ?? []).forEach(({ RegionName }) => {
      if (RegionName) regions.push(RegionName);
    });

    nextToken = response.NextToken;
  } while (nextToken);

  return regions;
};

/** Lists the findings with the given status in a Region and calls `onFinding` with each severity. */
const listFindings = async (
  client: Inspector2Client,
  findingStatus: string,
  onFinding: (severity: string | undefined) => void,
): Promise<void> => {
  const filterCriteria: FilterCriteria = {
    findingStatus: [{ comparison: 'EQUALS', value: findingStatus }],
  };
  let nextToken: string | undefined;

  do {
    const response = await client.send(
      new ListFindingsCommand({ filterCriteria, maxResults: 100, nextToken }),
    );

    (response.findings ?? []).forEach(({ severity }) => onFinding(severity));

    nextToken = response.nextToken;
  } while (nextToken);
};

const getRegionFindings = async (region: string): Promise<RegionFindingsReport> => {
  const client = new Inspector2Client({ region });
  const report: RegionFindingsReport = { active: emptyCounts(), suppressed: emptyCounts() };

  await Promise.all([
    listFindings(client, 'ACTIVE', (severity) => {
      if (severity && severity in report.active) report.active[severity as Severity]++;
    }),
    listFindings(client, 'SUPPRESSED', (severity) => {
      if (severity && severity in report.suppressed) report.suppressed[severity as Severity]++;
    }),
  ]);

  return report;
};

const getFindings = async (): Promise<FindingsReport> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(getRegionFindings));

  const report: FindingsReport = {
    active: emptyCounts(),
    suppressed: emptyCounts(),
    regions: [],
    incompleteRegions: [],
  };

  results.forEach((result, index) => {
    const region = regions[index];

    if (result.status === 'rejected') {
      // Findings could not be listed for this Region, for example because Inspector is not enabled there.
      report.incompleteRegions.push(region);
      return;
    }

    SEVERITIES.forEach(({ key }) => {
      report.active[key] += result.value.active[key];
      report.suppressed[key] += result.value.suppressed[key];
    });
    report.regions.push({
      region,
      active: result.value.active,
      suppressed: result.value.suppressed,
    });
  });

  return report;
};

const SEVERITY_COLORS: Record<Severity, string> = {
  CRITICAL: '#d13211',
  HIGH: '#ff9900',
  MEDIUM: '#e8b816',
  LOW: '#0972d3',
  INFORMATIONAL: '#8c8c8c',
};

const SEVERITY_CLASS: Record<Severity, string> = {
  CRITICAL: 'severity-critical',
  HIGH: 'severity-high',
  MEDIUM: 'severity-medium',
  LOW: 'severity-low',
  INFORMATIONAL: 'severity-informational',
};

const widgetStyles = `
  .security-findings {
    padding: 8px;
  }

  .security-findings .severity-cards {
    display: flex;
    gap: 16px;
  }

  .security-findings .severity-card {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    gap: 4px;
    padding: 12px;
    border: 1px solid rgba(128, 128, 128, 0.35);
    border-top: 3px solid var(--severity-color);
    border-radius: 4px;
  }

  .security-findings .severity-critical {
    --severity-color: ${SEVERITY_COLORS.CRITICAL};
  }

  .security-findings .severity-high {
    --severity-color: ${SEVERITY_COLORS.HIGH};
  }

  .security-findings .severity-medium {
    --severity-color: ${SEVERITY_COLORS.MEDIUM};
  }

  .security-findings .severity-low {
    --severity-color: ${SEVERITY_COLORS.LOW};
  }

  .security-findings .severity-informational {
    --severity-color: ${SEVERITY_COLORS.INFORMATIONAL};
  }

  .security-findings .severity-label {
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
  }

  .security-findings .severity-count {
    font-size: 28px;
    line-height: 36px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  .security-findings .severity-suppressed {
    font-size: 12px;
    line-height: 16px;
    opacity: 0.8;
  }

  .security-findings .findings-summary {
    margin: 12px 0 0;
    font-size: 12px;
    line-height: 16px;
    opacity: 0.8;
  }

  .findings-divider {
    border: none;
    border-top: 1px solid rgba(128, 128, 128, 0.35);
    margin: 16px 0 0;
  }

  .findings-by-region {
    padding: 8px;
  }

  .findings-by-region .findings-table {
    width: 100%;
    border-collapse: collapse;
  }

  .findings-by-region .findings-table th,
  .findings-by-region .findings-table td {
    padding: 12px 8px;
    vertical-align: top;
    border-bottom: 1px solid rgba(128, 128, 128, 0.2);
  }

  .findings-by-region .findings-table thead th {
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
  }

  .findings-by-region .findings-table tbody th {
    font-weight: 500;
    white-space: nowrap;
  }

  .findings-by-region .findings-table th:first-child {
    text-align: left;
  }

  .findings-by-region .findings-table th:not(:first-child),
  .findings-by-region .findings-table td {
    text-align: right;
  }

  .findings-by-region .finding-count {
    display: block;
    font-size: 14px;
    line-height: 20px;
    font-variant-numeric: tabular-nums;
  }

  .findings-by-region .suppressed-count {
    display: block;
    font-size: 12px;
    line-height: 16px;
    font-weight: normal;
    opacity: 0.8;
    white-space: nowrap;
  }

  .findings-by-region .empty-count {
    opacity: 0.6;
  }

  .findings-by-region .region-others {
    font-weight: normal;
    font-style: italic;
    opacity: 0.8;
  }

  .findings-by-region .total-column {
    font-weight: 500;
  }

  .findings-by-region .findings-summary {
    margin: 12px 0 0;
    font-size: 12px;
    line-height: 16px;
    opacity: 0.8;
  }
`;

const severityCard = (key: Severity, label: string, active: string, suppressed: string): string => `
  <div class="severity-card ${SEVERITY_CLASS[key]}">
    <span class="severity-label">${escapeHtml(label)}</span>
    <span class="severity-count">${escapeHtml(active)}</span>
    <span class="severity-suppressed">${escapeHtml(suppressed)} suppressed</span>
  </div>`;

const note = (text: string): string =>
  `<p style="font-size:12px;color:#687078">${escapeHtml(text)}</p>`;

/** Renders the active (primary) and suppressed (secondary) values for a single table cell. */
const cellContent = (active: number, suppressed: number): string => {
  const activeSpan =
    active > 0
      ? `<span class="finding-count">${format(active)}</span>`
      : '<span class="finding-count empty-count">—</span>';
  const suppressedSpan =
    suppressed > 0 ? `<span class="suppressed-count">${format(suppressed)} suppressed</span>` : '';

  return `${activeSpan}${suppressedSpan}`;
};

const regionRow = (report: RegionReport, isOthers = false): string => {
  const severityCells = SEVERITIES.map(
    ({ key }) => `<td>${cellContent(report.active[key], report.suppressed[key])}</td>`,
  ).join('');
  const totalActive = sumCounts(report.active);
  const totalSuppressed = sumCounts(report.suppressed);
  const regionClass = isOthers ? ' class="region-others"' : '';

  return `
    <tr>
      <th scope="row"${regionClass}>${escapeHtml(report.region)}</th>
      ${severityCells}
      <td class="total-column">${cellContent(totalActive, totalSuppressed)}</td>
    </tr>`;
};

/** Number of individual Region rows shown before the rest are folded into one "Others" row. */
const MAX_REGION_ROWS = 3;

/** Combines several Regions' counts into one report, used for the "Others" row. */
const combineRegions = (rows: RegionReport[]): RegionFindingsReport => {
  const active = emptyCounts();
  const suppressed = emptyCounts();

  rows.forEach((row) => {
    SEVERITIES.forEach(({ key }) => {
      active[key] += row.active[key];
      suppressed[key] += row.suppressed[key];
    });
  });

  return { active, suppressed };
};

/**
 * Sorts regions so the ones needing the most urgent attention come first: by descending active
 * findings for each severity in turn (critical, then high, ...), then by region name.
 */
const compareRegions = (a: RegionReport, b: RegionReport): number => {
  for (const { key } of SEVERITIES) {
    if (a.active[key] !== b.active[key]) return b.active[key] - a.active[key];
  }
  return a.region.localeCompare(b.region);
};

const findingsTable = (rows: RegionReport[], regionCount: number, hasOthers: boolean): string => `
  <table class="findings-table">
    <thead>
      <tr>
        <th scope="col">Region</th>
        ${SEVERITIES.map(({ label }) => `<th scope="col">${escapeHtml(label)}</th>`).join('')}
        <th scope="col">Total</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map((row, index) => regionRow(row, hasOthers && index === rows.length - 1)).join('')}
    </tbody>
  </table>
  <p class="findings-summary">${format(regionCount)} region${regionCount === 1 ? '' : 's'} with findings &middot; Counts represent active findings unless otherwise indicated.</p>`;

const findingsByRegionSection = (
  result: { ok: true; value: FindingsReport } | { ok: false },
): string => {
  if (!result.ok) {
    return `
    <hr class="findings-divider" />
    <section class="findings-by-region">
      <p class="findings-summary">Findings by region are unavailable.</p>
    </section>`;
  }

  const { regions, incompleteRegions } = result.value;
  const allRows = regions
    .filter((r) => sumCounts(r.active) > 0 || sumCounts(r.suppressed) > 0)
    .sort(compareRegions);

  // Cap displayed rows so the widget's height is predictable regardless of how many Regions have findings.
  const foldedRows = allRows.slice(MAX_REGION_ROWS);
  const rows: RegionReport[] = allRows.slice(0, MAX_REGION_ROWS);
  const hasOthers = foldedRows.length > 0;
  if (hasOthers) {
    rows.push({ region: 'Others', ...combineRegions(foldedRows) });
  }

  let body: string;
  if (rows.length > 0) {
    body = findingsTable(rows, allRows.length, hasOthers);
  } else if (incompleteRegions.length === 0) {
    body = '<p class="findings-summary">No active or suppressed findings.</p>';
  } else {
    body = '';
  }

  const warning =
    incompleteRegions.length > 0
      ? note(
          `Findings by region are partial: Amazon Inspector findings could not be read for ${incompleteRegions.join(', ')}.`,
        )
      : '';

  return `
    <hr class="findings-divider" />
    <section class="findings-by-region">
      ${body}
      ${warning}
    </section>`;
};

export const handler = async (): Promise<string> => {
  const result = await getFindings().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  let cards: string;
  let summary: string;
  let partialNote = '';

  if (result.ok) {
    const { active, suppressed, incompleteRegions } = result.value;

    cards = SEVERITIES.map(({ key, label }) =>
      severityCard(key, label, format(active[key]), format(suppressed[key])),
    ).join('');
    summary = `<p class="findings-summary">${format(sumCounts(active))} active findings &middot; ${format(sumCounts(suppressed))} suppressed findings</p>`;

    if (incompleteRegions.length > 0) {
      partialNote = note(
        `Findings are partial: Amazon Inspector findings could not be read for ${incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    cards = SEVERITIES.map(({ key, label }) => severityCard(key, label, '-', '-')).join('');
    summary = '<p class="findings-summary">Security findings are unavailable.</p>';
  }

  return `
    <style>${widgetStyles}</style>
    <section class="security-findings">
      <div class="severity-cards">${cards}</div>
      ${summary}
    </section>
    ${partialNote}
    ${findingsByRegionSection(result)}`;
};
