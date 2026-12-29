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
`;

const severityCard = (key: Severity, label: string, active: string, suppressed: string): string => `
  <div class="severity-card ${SEVERITY_CLASS[key]}">
    <span class="severity-label">${escapeHtml(label)}</span>
    <span class="severity-count">${escapeHtml(active)}</span>
    <span class="severity-suppressed">${escapeHtml(suppressed)} suppressed</span>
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
    summary = `<p class="findings-summary">${format(sum(active))} active findings &middot; ${format(sum(suppressed))} suppressed findings</p>`;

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
    ${partialNote}`;
};
