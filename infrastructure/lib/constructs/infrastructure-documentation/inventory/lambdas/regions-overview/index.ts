import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';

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

const metricCard = (value: string, label: string): string => `
  <div style="border:1px solid #d9dde3;border-radius:6px;padding:12px">
    <div style="font-size:12px;color:#687078">${escapeHtml(label)}</div>
    <div style="font-size:28px;font-weight:600">${escapeHtml(value)}</div>
  </div>`;

const regionRow = ({ region, resources }: RegionUsage, total: number): string => {
  const percentage = total > 0 ? (resources / total) * 100 : 0;

  return `
    <tr style="border-top:1px solid #d9dde3">
      <td style="padding:8px 0;font-size:14px;font-weight:600">${escapeHtml(region)}</td>
      <td style="padding:8px 12px;width:50%">
        <div style="display:flex;align-items:center;gap:8px">
          <div style="flex:1;height:8px;border-radius:4px;background:#e9ebed">
            <div style="width:${percentage.toFixed(1)}%;min-width:2px;height:8px;border-radius:4px;background:#0972d3"></div>
          </div>
          <span style="font-size:12px;width:44px;text-align:right">${percentage.toFixed(1)}%</span>
        </div>
      </td>
      <td style="padding:8px 0;text-align:right">${format(resources)}</td>
    </tr>`;
};

export const handler = async (): Promise<string> => {
  const regions = await getRegions();
  const usageResult = await getRegionUsage(regions.enabled).then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  const usage = usageResult.ok ? usageResult.value.usage : [];
  const total = usage.reduce((sum, { resources }) => sum + resources, 0);
  const inUse = usageResult.ok ? format(usage.length) : '-';

  let note = '';
  if (!usageResult.ok) {
    note = 'Resource distribution is unavailable.';
  } else if (usageResult.value.incompleteRegions.length > 0) {
    note = `Distribution is partial: no complete Resource Explorer results for ${usageResult.value.incompleteRegions.join(', ')}.`;
  }

  const table =
    usage.length > 0
      ? `<table style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="color:#687078;font-size:12px;text-align:left">
          <th style="padding:8px 0;font-weight:400">Region</th>
          <th style="padding:8px 12px;font-weight:400">Distribution</th>
          <th style="padding:8px 0;font-weight:400;text-align:right">Resources</th>
        </tr>
      </thead>
      <tbody>${usage.map((entry) => regionRow(entry, total)).join('')}</tbody>
    </table>`
      : '';

  return `
    <h3 style="margin:0 0 8px">Regions overview</h3>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
      ${metricCard(inUse, 'Regions in use')}
      ${metricCard(format(regions.enabled.length), 'Enabled regions')}
      ${metricCard(format(regions.available), 'Available regions')}
    </div>
    <p style="margin:12px 0 0;font-size:14px;color:#687078">Resource distribution by region</p>
    ${table}
    ${note ? `<p style="font-size:12px;color:#687078">${escapeHtml(note)}</p>` : ''}
  `;
};
