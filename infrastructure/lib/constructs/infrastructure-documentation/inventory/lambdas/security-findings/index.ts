import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import {
  Inspector2Client,
  ListFindingsCommand,
  type FilterCriteria,
} from '@aws-sdk/client-inspector2';
import styles from './styles.css';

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

const SEVERITY_CLASS: Record<Severity, string> = {
  CRITICAL: 'severity-critical',
  HIGH: 'severity-high',
  MEDIUM: 'severity-medium',
  LOW: 'severity-low',
  INFORMATIONAL: 'severity-informational',
};

const severityCard = (key: Severity, label: string, active: string, suppressed: string): string => `
  <div class="severity-card ${SEVERITY_CLASS[key]}">
    <span class="severity-label">${escapeHtml(label)}</span>
    <span class="severity-count">${escapeHtml(active)}</span>
    <span class="severity-suppressed">${escapeHtml(suppressed)} suppressed</span>
  </div>`;

const note = (text: string): string =>
  `<p style="font-size:12px;color:#687078">${escapeHtml(text)}</p>`;

/** Renders a table cell with the active count and, only when above zero, the suppressed count. */
const renderFindingCell = (active: number, suppressed: number, isTotal = false): string => `
  <td${isTotal ? ' class="total-column"' : ''}>
    <span class="finding-count">${format(active)}</span>${
      suppressed > 0 ? `<span class="suppressed-count">${format(suppressed)} suppressed</span>` : ''
    }
  </td>`;

interface DisplayRow extends RegionFindingsReport {
  label: string;
  /** Secondary text below the label. */
  description?: string;
  isOthers?: boolean;
}

/** Renders a table row for an individual Region or the aggregated "Others" row. */
const regionRow = ({ label, description, isOthers, active, suppressed }: DisplayRow): string => {
  const severityCells = SEVERITIES.map(({ key }) =>
    renderFindingCell(active[key], suppressed[key]),
  ).join('');
  const descriptionHtml = description
    ? `<span class="region-description">${escapeHtml(description)}</span>`
    : '';

  return `
    <tr${isOthers ? ' class="other-regions"' : ''}>
      <th scope="row"><span>${escapeHtml(label)}</span>${descriptionHtml}</th>
      ${severityCells}
      ${renderFindingCell(sumCounts(active), sumCounts(suppressed), true)}
    </tr>`;
};

/** Number of Regions shown individually before the rest are folded into one "Others" row. */
const MAX_DISPLAYED_REGIONS = 5;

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

/** Shows the top Regions individually and folds the rest into a final "Others" row. */
const buildDisplayRows = (regions: RegionReport[]): DisplayRow[] => {
  const eligible = regions
    .filter(({ active, suppressed }) => sumCounts(active) > 0 || sumCounts(suppressed) > 0)
    .sort(compareRegions);
  const rows: DisplayRow[] = eligible
    .slice(0, MAX_DISPLAYED_REGIONS)
    .map(({ region, active, suppressed }) => ({ label: region, active, suppressed }));
  const others = eligible.slice(MAX_DISPLAYED_REGIONS);

  if (others.length > 0) {
    rows.push({
      label: 'Others',
      description: `${format(others.length)} region${others.length === 1 ? '' : 's'}`,
      isOthers: true,
      ...combineRegions(others),
    });
  }

  return rows;
};

const findingsTable = (rows: DisplayRow[]): string => `
  <table class="findings-table">
    <thead>
      <tr>
        <th scope="col">Region</th>
        ${SEVERITIES.map(({ label }) => `<th scope="col">${escapeHtml(label)}</th>`).join('')}
        <th scope="col">Total</th>
      </tr>
    </thead>
    <tbody>${rows.map(regionRow).join('')}</tbody>
  </table>`;

const findingsByRegion = (result: { ok: true; value: FindingsReport } | { ok: false }): string => {
  let body = '';

  if (!result.ok) {
    body = '<p class="findings-summary">Findings by region are unavailable.</p>';
  } else {
    const rows = buildDisplayRows(result.value.regions);

    if (rows.length > 0) {
      body = findingsTable(rows);
    } else if (result.value.incompleteRegions.length === 0) {
      body = '<p class="findings-summary">No active or suppressed findings.</p>';
    }
  }

  return `
    <hr class="section-divider" />
    <h3 class="section-heading">Findings by region</h3>
    ${body}`;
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
        `Findings, including those by region, are partial: Amazon Inspector findings could not be read for ${incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    cards = SEVERITIES.map(({ key, label }) => severityCard(key, label, '-', '-')).join('');
    summary = '<p class="findings-summary">Security findings are unavailable.</p>';
  }

  return `
    <style>${styles}</style>
    <section class="security-findings">
      <div class="severity-cards">${cards}</div>
      ${summary}
      ${findingsByRegion(result)}
    </section>
    ${partialNote}`;
};
