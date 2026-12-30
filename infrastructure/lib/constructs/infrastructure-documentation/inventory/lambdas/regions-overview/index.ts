import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';
import styles from './styles.css';

const accountClient = new AccountClient({});

const GLOBAL_REGION = 'global';
const ENABLED_STATUSES = new Set(['ENABLED', 'ENABLED_BY_DEFAULT']);

interface RegionsReport {
  available: number;
  enabled: string[];
}

interface RegionResourcesReport {
  resources: number;
  complete: boolean;
}

interface RegionUsage {
  region: string;
  resources: number;
}

interface RegionUsageReport {
  usage: RegionUsage[];
  /** Regions whose index could not be searched or whose count reached the Search limit. */
  incompleteRegions: string[];
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const getRegions = async (): Promise<RegionsReport> => {
  const report: RegionsReport = { available: 0, enabled: [] };
  let nextToken: string | undefined;

  do {
    const response = await accountClient.send(new ListRegionsCommand({ NextToken: nextToken }));

    (response.Regions ?? []).forEach(({ RegionName, RegionOptStatus }) => {
      if (!RegionName) return;

      report.available++;

      if (RegionOptStatus && ENABLED_STATUSES.has(RegionOptStatus)) {
        report.enabled.push(RegionName);
      }
    });

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

/** Counts the regional (non-global) resources in a Region's default Resource Explorer view. */
const searchRegionResources = async (region: string): Promise<RegionResourcesReport> => {
  const client = new ResourceExplorer2Client({ region });
  const report: RegionResourcesReport = {
    resources: 0,
    complete: true,
  };
  let nextToken: string | undefined;

  do {
    const response = await client.send(
      new SearchCommand({ QueryString: '', MaxResults: 1000, NextToken: nextToken }),
    );

    report.complete &&= response.Count?.Complete ?? false;
    report.resources += (response.Resources ?? []).filter(
      ({ Region }) => Region !== GLOBAL_REGION,
    ).length;

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

const getRegionUsage = async (regions: string[]): Promise<RegionUsageReport> => {
  const results = await Promise.allSettled(regions.map(searchRegionResources));

  const usage: RegionUsage[] = [];
  const incompleteRegions: string[] = [];

  results.forEach((result, index) => {
    const region = regions[index];

    if (result.status === 'rejected' || !result.value.complete) {
      incompleteRegions.push(region);
    }
    if (result.status === 'rejected') return;

    if (result.value.resources > 0) {
      usage.push({ region, resources: result.value.resources });
    }
  });

  usage.sort((a, b) => b.resources - a.resources || a.region.localeCompare(b.region));

  return { usage, incompleteRegions };
};

const format = (n: number): string => n.toLocaleString('en-US');

/** Number of Regions shown individually before the rest are folded into one "Others" row. */
const MAX_DISPLAYED_REGIONS = 5;

interface DistributionRow {
  label: string;
  /** Secondary text below the label. */
  description?: string;
  resources: number;
  isOthers?: boolean;
}

const regionMetric = (label: string, value: string): string => `
  <div class="region-metric">
    <dt>${escapeHtml(label)}</dt>
    <dd>${escapeHtml(value)}</dd>
  </div>`;

/** Renders a table row for an individual Region or the aggregated "Others" row. */
const distributionRow = (
  { label, description, resources, isOthers }: DistributionRow,
  total: number,
): string => {
  const percentage = total > 0 ? Math.min(100, Math.max(0, (resources / total) * 100)) : 0;
  const percentageText = `${percentage.toFixed(1)}%`;
  const descriptionHtml = description
    ? `<span class="region-description">${escapeHtml(description)}</span>`
    : '';

  return `
    <tr${isOthers ? ' class="other-regions"' : ''}>
      <th scope="row"><span>${escapeHtml(label)}</span>${descriptionHtml}</th>
      <td>
        <div class="distribution">
          <div class="distribution-track" aria-hidden="true">
            <div class="distribution-fill" style="width:${percentageText}"></div>
          </div>
          <span class="distribution-percentage">${percentageText}</span>
        </div>
      </td>
      <td class="resource-count">${format(resources)}</td>
    </tr>`;
};

/** Shows the top Regions individually and folds the rest into a final "Others" row. */
const buildDistributionRows = (usage: RegionUsage[]): DistributionRow[] => {
  const rows: DistributionRow[] = usage
    .slice(0, MAX_DISPLAYED_REGIONS)
    .map(({ region, resources }) => ({ label: region, resources }));
  const others = usage.slice(MAX_DISPLAYED_REGIONS);

  if (others.length > 0) {
    rows.push({
      label: 'Others',
      description: `${format(others.length)} region${others.length === 1 ? '' : 's'}`,
      resources: others.reduce((sum, { resources }) => sum + resources, 0),
      isOthers: true,
    });
  }

  return rows;
};

const note = (text: string): string =>
  `<p style="font-size:12px;color:#687078">${escapeHtml(text)}</p>`;

export const handler = async (): Promise<string> => {
  const regions = await getRegions();
  const usageResult = await getRegionUsage(regions.enabled).then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  const usage = usageResult.ok ? usageResult.value.usage : [];
  const incompleteRegions = usageResult.ok ? usageResult.value.incompleteRegions : [];
  const isComplete = usageResult.ok && incompleteRegions.length === 0;
  const total = usage.reduce((sum, { resources }) => sum + resources, 0);
  const inUse = usageResult.ok ? format(usage.length) : '-';

  let partialNote = '';
  if (!usageResult.ok) {
    partialNote = note('Resource distribution is unavailable.');
  } else if (!isComplete) {
    partialNote = note(
      `Distribution is partial: no complete Resource Explorer results for ${incompleteRegions.join(', ')}. Percentages are based only on the data retrieved from the other Regions.`,
    );
  }

  let distribution = '';
  if (usage.length > 0) {
    const rows = buildDistributionRows(usage);
    const scope = isComplete ? '' : ' in the Regions retrieved';

    distribution = `
      <table class="region-distribution">
        <colgroup>
          <col class="region-column" />
          <col class="distribution-column" />
          <col class="resources-column" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Region</th>
            <th scope="col">Distribution</th>
            <th scope="col">Resources</th>
          </tr>
        </thead>
        <tbody>${rows.map((row) => distributionRow(row, total)).join('')}</tbody>
      </table>
      <p class="distribution-summary">${format(total)} regional resources across ${format(usage.length)} region${usage.length === 1 ? '' : 's'}${scope}.</p>`;
  } else if (isComplete) {
    distribution = '<p class="distribution-summary">No regional resources found.</p>';
  }

  return `
    <style>${styles}</style>
    <section class="regions-overview">
      <dl class="region-metrics">
        ${regionMetric('Regions in use', inUse)}
        ${regionMetric('Enabled regions', format(regions.enabled.length))}
        ${regionMetric('Available regions', format(regions.available))}
      </dl>

      <hr class="section-divider" />

      <h3 class="section-heading">Resource distribution by region</h3>
      ${distribution}
    </section>
    ${partialNote}`;
};
