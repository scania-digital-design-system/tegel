import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import {
  Inspector2Client,
  ListFindingsCommand,
  type FilterCriteria,
} from '@aws-sdk/client-inspector2';
import { tegelLiteStyles, tegelLiteThemed, type WidgetEvent } from '../shared/tegel-lite.ts';
import widgetStyles from './styles.css';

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
  suppressed: number;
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
  const report: RegionFindingsReport = { active: emptyCounts(), suppressed: 0 };

  await Promise.all([
    listFindings(client, 'ACTIVE', (severity) => {
      if (severity && severity in report.active) report.active[severity as Severity]++;
    }),
    listFindings(client, 'SUPPRESSED', () => {
      report.suppressed++;
    }),
  ]);

  return report;
};

const getFindings = async (): Promise<FindingsReport> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(getRegionFindings));

  const report: FindingsReport = {
    active: emptyCounts(),
    suppressed: 0,
    incompleteRegions: [],
  };

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      report.incompleteRegions.push(regions[index]);
      return;
    }

    SEVERITIES.forEach(({ key }) => {
      report.active[key] += result.value.active[key];
    });
    report.suppressed += result.value.suppressed;
  });

  return report;
};

const severityCard = (key: Severity, label: string, value: string): string => `
  <div class="tl-card tl-card--secondary sf-card sf-card--${key.toLowerCase()}">
    <div class="tl-card__body">
      <p class="sf-label">${escapeHtml(label)}</p>
      <p class="sf-metric-value">${escapeHtml(value)}</p>
    </div>
  </div>`;

const note = (text: string): string => `
  <div class="tl-message tl-message--information tl-message--no-icon">
    <div class="tl-message__wrapper">
      <div class="tl-message__content">
        <p class="tl-message__extended-message">${escapeHtml(text)}</p>
      </div>
    </div>
  </div>`;

export const handler = async (event?: WidgetEvent): Promise<string> => {
  const result = await getFindings().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  let cards: string;
  let summary: string;
  let partialNote = '';

  if (result.ok) {
    const { active, suppressed, incompleteRegions } = result.value;
    const totalActive = SEVERITIES.reduce((sum, { key }) => sum + active[key], 0);

    cards = SEVERITIES.map(({ key, label }) => severityCard(key, label, format(active[key]))).join(
      '',
    );
    summary = `
      <span>${format(totalActive)} active findings</span>
      <span>${format(suppressed)} suppressed findings</span>`;

    if (incompleteRegions.length > 0) {
      partialNote = note(
        `Findings are partial: Amazon Inspector findings could not be read for ${incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    cards = SEVERITIES.map(({ key, label }) => severityCard(key, label, '-')).join('');
    summary = '<span>Security findings are unavailable.</span>';
  }

  return `${tegelLiteStyles()}<style>${widgetStyles}</style>${tegelLiteThemed(
    event,
    `
      <div class="tl-card tl-card--primary">
        <div class="tl-card__header">
          <h3 class="sf-heading">Findings by severity</h3>
        </div>
        <div class="tl-card__body">
          <div class="sf-grid">${cards}</div>
          <p class="sf-summary">${summary}</p>
        </div>
      </div>
      ${partialNote}`,
    'sf-widget',
  )}`;
};
