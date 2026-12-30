import { AccountClient, ListRegionsCommand } from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';

const accountClient = new AccountClient({});

export const GLOBAL_REGION = 'global';

export interface DiscoveredResource {
  type: string;
  /** Region reported by Resource Explorer, or `global` for globally scoped resources. */
  region: string;
}

interface RegionResourcesReport {
  /** Resources by ARN; global resources are listed by every index, so ARNs let us count them once. */
  resources: Map<string, DiscoveredResource>;
  complete: boolean;
}

export interface ResourceInventory {
  total: number;
  /** Number of resources per Resource Explorer resource type. */
  typeCounts: Map<string, number>;
  /** Every resource once, with its type and region. */
  resources: DiscoveredResource[];
  /** Regions whose index could not be searched or whose count reached the Search limit. */
  incompleteRegions: string[];
}

export const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const format = (n: number): string => n.toLocaleString('en-US');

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

    (response.Resources ?? []).forEach(({ Arn, ResourceType, CfnResourceType, Region }) => {
      if (!Arn) return;
      report.resources.set(Arn, {
        type: ResourceType ?? CfnResourceType ?? 'unknown',
        region: Region ?? region,
      });
    });

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

/** Counts every resource once by ARN across the default Resource Explorer view of each enabled Region. */
export const getResourceInventory = async (): Promise<ResourceInventory> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(searchRegionResources));

  const resources = new Map<string, DiscoveredResource>();
  const incompleteRegions: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'rejected' || !result.value.complete) {
      incompleteRegions.push(regions[index]);
    }
    if (result.status === 'rejected') return;

    result.value.resources.forEach((resource, arn) => resources.set(arn, resource));
  });

  const typeCounts = new Map<string, number>();
  resources.forEach(({ type }) => typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1));

  return {
    total: resources.size,
    typeCounts,
    resources: [...resources.values()],
    incompleteRegions,
  };
};

/** Result of reading the inventory, where a failure is shown as unavailable instead of failing the widget. */
export const readResourceInventory = (): Promise<
  { ok: true; value: ResourceInventory } | { ok: false }
> =>
  getResourceInventory().then(
    (value) => ({ ok: true as const, value }),
    () => ({ ok: false as const }),
  );
