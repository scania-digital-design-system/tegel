import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';

const accountClient = new AccountClient({});

const TOP_ENTRIES = 7;

const SERVICE_NAMES: Record<string, string> = {
  cloudformation: 'CloudFormation',
  cloudfront: 'CloudFront',
  cloudwatch: 'CloudWatch',
  ec2: 'EC2',
  iam: 'IAM',
  lambda: 'Lambda',
  logs: 'CloudWatch Logs',
  s3: 'S3',
};

interface ResourceKey {
  service: string;
  type: string;
}

interface RegionResourcesReport {
  /** Resources by ARN; global resources are listed by every index, so ARNs let us count them once. */
  resources: Map<string, ResourceKey>;
  complete: boolean;
}

interface Entry {
  label: string;
  count: number;
}

interface OverviewReport {
  total: number;
  services: Entry[];
  types: Entry[];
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

const format = (n: number): string => n.toLocaleString('en-US');

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

const pluralize = (word: string): string => {
  if (word.endsWith('s')) return word;
  if (word.endsWith('y')) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
};

const serviceLabel = (service: string): string => SERVICE_NAMES[service] ?? service;

/** Turns a resource type such as `ec2:security-group` into `Security groups`. */
const typeLabel = (type: string): string => {
  const name = type.includes(':') ? type.slice(type.indexOf(':') + 1) : type;
  return capitalize(pluralize(name.replace(/[-_/]/g, ' ')));
};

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

const searchRegionResources = async (region: string): Promise<RegionResourcesReport> => {
  const client = new ResourceExplorer2Client({ region });
  const report: RegionResourcesReport = { resources: new Map(), complete: true };
  let nextToken: string | undefined;

  do {
    const response = await client.send(
      new SearchCommand({ QueryString: '', MaxResults: 1000, NextToken: nextToken }),
    );

    report.complete &&= response.Count?.Complete ?? false;

    (response.Resources ?? []).forEach(({ Arn, Service, ResourceType, CfnResourceType }) => {
      if (!Arn) return;
      const type = ResourceType ?? CfnResourceType ?? 'unknown';
      report.resources.set(Arn, { service: Service ?? type.split(':')[0], type });
    });

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

/** Sorts by count, keeps the largest entries and folds the rest into one "Other" entry. */
const topEntries = (counts: Map<string, number>, other: string): Entry[] => {
  const sorted = [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const top = sorted.slice(0, TOP_ENTRIES);
  const rest = sorted.slice(TOP_ENTRIES).reduce((sum, { count }) => sum + count, 0);

  return rest > 0 ? [...top, { label: other, count: rest }] : top;
};

const increment = (counts: Map<string, number>, key: string): void => {
  counts.set(key, (counts.get(key) ?? 0) + 1);
};

const getOverview = async (): Promise<OverviewReport> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(searchRegionResources));

  const resources = new Map<string, ResourceKey>();
  const incompleteRegions: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'rejected' || !result.value.complete) {
      incompleteRegions.push(regions[index]);
    }
    if (result.status === 'rejected') return;

    result.value.resources.forEach((key, arn) => resources.set(arn, key));
  });

  // Group by raw key first so distinct services or types never merge through a shared label.
  const services = new Map<string, number>();
  const types = new Map<string, number>();
  resources.forEach(({ service, type }) => {
    increment(services, serviceLabel(service));
    increment(types, typeLabel(type));
  });

  return {
    total: resources.size,
    services: topEntries(services, 'Other services'),
    types: topEntries(types, 'Other resource types'),
    incompleteRegions,
  };
};

const row = ({ label, count }: Entry, max: number): string => {
  const width = max > 0 ? (count / max) * 100 : 0;

  return `
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:14px">
        <span>${escapeHtml(label)}</span><span>${format(count)}</span>
      </div>
      <div style="height:8px;border-radius:4px;background:#e9ebed;margin-top:4px">
        <div style="width:${width.toFixed(1)}%;min-width:2px;height:8px;border-radius:4px;background:#0972d3"></div>
      </div>
    </div>`;
};

const column = (title: string, entries: Entry[]): string => {
  const max = entries.reduce((m, { count }) => Math.max(m, count), 0);

  return `
    <div>
      <h4 style="margin:0 0 8px">${escapeHtml(title)}</h4>
      ${entries.map((entry) => row(entry, max)).join('')}
    </div>`;
};

export const handler = async (): Promise<string> => {
  const result = await getOverview().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  if (!result.ok) {
    return `
      <h3 style="margin:0 0 8px">Resources overview</h3>
      <p style="font-size:12px;color:#687078">Resource distribution is unavailable.</p>`;
  }

  const { total, services, types, incompleteRegions } = result.value;
  const note =
    incompleteRegions.length > 0
      ? `Distribution is partial: no complete Resource Explorer results for ${incompleteRegions.join(', ')}.`
      : `Breakdown of your ${format(total)} resources.`;

  return `
    <h3 style="margin:0 0 8px">Resources overview</h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
      ${column('Resources by service', services)}
      ${column('Resources by resource type', types)}
    </div>
    <p style="font-size:12px;color:#687078">${escapeHtml(note)}</p>
  `;
};
