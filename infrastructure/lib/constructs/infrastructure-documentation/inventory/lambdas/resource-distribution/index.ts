import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';

const accountClient = new AccountClient({});

const GLOBAL_REGION = 'global';
const TOP_REGIONS = 3;
const TOP_SERVICES = 8;
const TOP_TYPES = 5;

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

interface Resource {
  service: string;
  type: string;
  region: string;
}

interface RegionResourcesReport {
  /** Resources by ARN; global resources are listed by every index, so ARNs let us count them once. */
  resources: Map<string, Resource>;
  complete: boolean;
}

/** Resource counts keyed by column: `global`, or a Region code. */
type Counts = Map<string, number>;

interface Row {
  label: string;
  counts: Counts;
  total: number;
}

interface ServiceRow extends Row {
  types: Row[];
}

interface DistributionReport {
  columns: string[];
  services: ServiceRow[];
  totals: Row;
  /** Regions whose index could not be searched or whose count reached the Search limit. */
  incompleteRegions: string[];
}

const OTHER_REGIONS = 'Other regions';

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

    (response.Resources ?? []).forEach(
      ({ Arn, Service, ResourceType, CfnResourceType, Region }) => {
        if (!Arn) return;
        const type = ResourceType ?? CfnResourceType ?? 'unknown';
        report.resources.set(Arn, {
          service: Service ?? type.split(':')[0],
          type,
          region: Region ?? region,
        });
      },
    );

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

const increment = (counts: Counts, key: string): void => {
  counts.set(key, (counts.get(key) ?? 0) + 1);
};

const newRow = (label: string): Row => ({ label, counts: new Map(), total: 0 });

const addTo = (row: Row, column: string): void => {
  increment(row.counts, column);
  row.total++;
};

const bySize = (a: Row, b: Row): number => b.total - a.total || a.label.localeCompare(b.label);

/** Keeps the largest rows and folds the rest into a single row. */
const foldRows = <T extends Row>(rows: T[], keep: number, other: string): Row[] => {
  const sorted = [...rows].sort(bySize);
  const rest = sorted.slice(keep);
  if (rest.length === 0) return sorted;

  const folded = newRow(other);
  rest.forEach((row) =>
    row.counts.forEach((count, column) => {
      folded.counts.set(column, (folded.counts.get(column) ?? 0) + count);
      folded.total += count;
    }),
  );

  return [...sorted.slice(0, keep), folded];
};

const getDistribution = async (): Promise<DistributionReport> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(searchRegionResources));

  const resources = new Map<string, Resource>();
  const incompleteRegions: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'rejected' || !result.value.complete) {
      incompleteRegions.push(regions[index]);
    }
    if (result.status === 'rejected') return;

    result.value.resources.forEach((resource, arn) => resources.set(arn, resource));
  });

  const regionTotals: Counts = new Map();
  resources.forEach(({ region }) => {
    if (region !== GLOBAL_REGION) increment(regionTotals, region);
  });

  const columns = [...regionTotals.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_REGIONS)
    .map(([region]) => region);
  const shown = new Set(columns);
  const columnOf = (region: string): string =>
    region === GLOBAL_REGION || shown.has(region) ? region : OTHER_REGIONS;

  const totals = newRow('Total');
  const services = new Map<string, { row: Row; types: Map<string, Row> }>();

  resources.forEach(({ service, type, region }) => {
    const column = columnOf(region);
    const serviceName = serviceLabel(service);
    const typeName = typeLabel(type);

    const entry = services.get(serviceName) ?? { row: newRow(serviceName), types: new Map() };
    services.set(serviceName, entry);
    const typeRow = entry.types.get(typeName) ?? newRow(typeName);
    entry.types.set(typeName, typeRow);

    addTo(totals, column);
    addTo(entry.row, column);
    addTo(typeRow, column);
  });

  const serviceRows: ServiceRow[] = [...services.values()].map(({ row, types }) => ({
    ...row,
    types: foldRows([...types.values()], TOP_TYPES, `Other ${row.label} resources`),
  }));

  const shownServices = foldRows(serviceRows, TOP_SERVICES, 'Other services') as ServiceRow[];
  // The folded "Other services" row has no resource types to list.
  shownServices.forEach((row) => {
    row.types ??= [];
  });

  return {
    columns: [...columns, ...(regionTotals.size > columns.length ? [OTHER_REGIONS] : [])],
    services: shownServices,
    totals,
    incompleteRegions,
  };
};

const cell = (value: number | undefined, style: string): string =>
  `<td style="padding:6px 8px;text-align:right;${style}">${value ? format(value) : '&ndash;'}</td>`;

const renderRow = (row: Row, columns: string[], isType: boolean): string => {
  const style = isType ? 'font-size:12px;color:#687078' : 'font-size:14px;font-weight:600';
  const indent = isType ? 'padding-left:24px;' : '';

  return `
    <tr style="border-top:1px solid #d9dde3">
      <td style="padding:6px 8px;${indent}${style}">${escapeHtml(row.label)}</td>
      ${cell(row.counts.get(GLOBAL_REGION), style)}
      ${columns.map((column) => cell(row.counts.get(column), style)).join('')}
      ${cell(row.total, style)}
    </tr>`;
};

export const handler = async (): Promise<string> => {
  const result = await getDistribution().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );

  if (!result.ok) {
    return `
      <h3 style="margin:0 0 8px">Resource distribution</h3>
      <p style="font-size:12px;color:#687078">Resource distribution is unavailable.</p>`;
  }

  const { columns, services, totals, incompleteRegions } = result.value;
  const note =
    incompleteRegions.length > 0
      ? `Distribution is partial: no complete Resource Explorer results for ${incompleteRegions.join(', ')}.`
      : 'Global resources are counted once. Regions are the busiest ones; the rest are grouped as Other regions.';

  const header = ['Service / Resource type', 'Global', ...columns, 'Total']
    .map(
      (title, index) =>
        `<th style="padding:6px 8px;font-weight:400;text-align:${index === 0 ? 'left' : 'right'}">${escapeHtml(title)}</th>`,
    )
    .join('');

  const body = services
    .map(
      (service) =>
        renderRow(service, columns, false) +
        service.types.map((type) => renderRow(type, columns, true)).join(''),
    )
    .join('');

  return `
    <h3 style="margin:0 0 8px">Resource distribution</h3>
    <table style="width:100%;border-collapse:collapse">
      <thead><tr style="color:#687078;font-size:12px">${header}</tr></thead>
      <tbody>${body}${renderRow(totals, columns, false)}</tbody>
    </table>
    <p style="font-size:12px;color:#687078">${escapeHtml(note)}</p>
  `;
};
