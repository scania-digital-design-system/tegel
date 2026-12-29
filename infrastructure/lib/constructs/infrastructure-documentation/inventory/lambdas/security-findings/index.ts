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

interface FindingsReport extends RegionFindingsReport {
  /** Regions whose findings could not be listed (for example Inspector is not enabled there). */
  incompleteRegions: string[];
}

const emptyCounts = (): Record<Severity, number> => ({
  CRITICAL: 0,
  HIGH: 0,
  MEDIUM: 0,
  LOW: 0,
  INFORMATIONAL: 0,
});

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
    incompleteRegions: [],
  };

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      report.incompleteRegions.push(regions[index]);
      return;
    }

    SEVERITIES.forEach(({ key }) => {
      report.active[key] += result.value.active[key];
      report.suppressed[key] += result.value.suppressed[key];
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

const severityCard = (key: Severity, label: string, value: string, suppressed: string): string => `
  <div style="border:1px solid #d9dde3;border-top:4px solid ${SEVERITY_COLORS[key]};border-radius:6px;padding:12px">
    <div style="font-size:12px;color:#687078">${escapeHtml(label)}</div>
    <div style="font-size:28px;font-weight:600">${escapeHtml(value)}</div>
    <div style="font-size:14px;color:#687078">${escapeHtml(suppressed)} suppressed</div>
  </div>`;

const note = (text: string): string =>
  `<p style="font-size:12px;color:#687078">${escapeHtml(text)}</p>`;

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
    const sum = (counts: Record<Severity, number>): number =>
      SEVERITIES.reduce((total, { key }) => total + counts[key], 0);

    cards = SEVERITIES.map(({ key, label }) =>
      severityCard(key, label, format(active[key]), format(suppressed[key])),
    ).join('');
    summary = `
      <div style="flex:1 1 200px">
        <div style="font-size:12px;color:#687078">Total active findings</div>
        <div style="font-size:20px;font-weight:600">${format(sum(active))}</div>
      </div>
      <div style="flex:1 1 200px">
        <div style="font-size:12px;color:#687078">Total suppressed findings</div>
        <div style="font-size:20px;font-weight:600">${format(sum(suppressed))}</div>
      </div>`;

    if (incompleteRegions.length > 0) {
      partialNote = note(
        `Findings are partial: Amazon Inspector findings could not be read for ${incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    cards = SEVERITIES.map(({ key, label }) => severityCard(key, label, '-', '-')).join('');
    summary = '<p style="font-size:12px;color:#687078">Security findings are unavailable.</p>';
  }

  return `
    <h3 style="margin:0 0 8px">Findings by severity</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px">${cards}</div>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;padding-top:16px;margin-top:16px;border-top:1px solid #d9dde3">${summary}</div>
    ${partialNote}`;
};
