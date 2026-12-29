import {
  AccountClient,
  GetAccountInformationCommand,
  ListRegionsCommand,
} from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';

const accountClient = new AccountClient({});

const GLOBAL_REGION = 'global';

interface AccountInfo {
  id?: string;
  name?: string;
  state?: string;
}

interface AccountResourcesReport {
  total: number;
  global: number;
  regional: number;
  services: number;
  /** Regions whose index could not be searched or whose count reached the Search limit. */
  incompleteRegions: string[];
}

interface RegionResourcesReport {
  global: number;
  regional: number;
  services: Set<string>;
  complete: boolean;
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const getEnvironment = (accountName: string): string =>
  accountName.split('-').pop()?.toLowerCase() ?? 'Unknown';

const getAccountInfo = async (): Promise<AccountInfo> => {
  const { AccountId, AccountName, AccountState } = await accountClient.send(
    new GetAccountInformationCommand({}),
  );

  return {
    id: AccountId,
    name: AccountName,
    state: AccountState,
  };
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
  const resourceExplorerClient = new ResourceExplorer2Client({ region });
  const report: RegionResourcesReport = {
    global: 0,
    regional: 0,
    services: new Set(),
    complete: true,
  };
  let nextToken: string | undefined;

  do {
    const response = await resourceExplorerClient.send(
      new SearchCommand({ QueryString: '', MaxResults: 1000, NextToken: nextToken }),
    );

    report.complete &&= response.Count?.Complete ?? false;

    (response.Resources ?? []).forEach(({ Region, Service }) => {
      if (Region === GLOBAL_REGION) report.global++;
      else report.regional++;
      if (Service) report.services.add(Service);
    });

    nextToken = response.NextToken;
  } while (nextToken);

  return report;
};

const searchAccountResources = async (): Promise<AccountResourcesReport> => {
  const regions = await getEnabledRegions();
  const results = await Promise.allSettled(regions.map(searchRegionResources));

  const services = new Set<string>();
  let global = 0;
  let regional = 0;
  const incompleteRegions: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'rejected' || !result.value.complete) {
      incompleteRegions.push(regions[index]);
    }
    if (result.status === 'rejected') return;

    // Global resources are listed by every index, so count them once.
    global = Math.max(global, result.value.global);
    regional += result.value.regional;
    result.value.services.forEach((service) => services.add(service));
  });

  return {
    total: global + regional,
    global,
    regional,
    services: services.size,
    incompleteRegions,
  };
};

const metricCard = (value: string, label: string): string => `
  <div style="border:1px solid #d9dde3;border-radius:6px;padding:12px;text-align:center">
    <div style="font-size:28px;font-weight:600">${escapeHtml(value)}</div>
    <div style="font-size:12px;color:#687078">${escapeHtml(label)}</div>
  </div>`;

const field = (label: string, value: string): string => `
  <div>
    <div style="font-size:12px;color:#687078">${escapeHtml(label)}</div>
    <div style="font-size:14px;font-weight:600">${value}</div>
  </div>`;

export const handler = async (): Promise<string> => {
  const [accountResult, inventoryResult] = await Promise.allSettled([
    getAccountInfo(),
    searchAccountResources(),
  ]);

  if (accountResult.status === 'rejected') throw accountResult.reason;

  const accountInfo = accountResult.value;
  const accountId = accountInfo.id ?? '-';
  const accountName = accountInfo.name ?? '-';
  const accountState = accountInfo.state ?? '-';

  const isActive = accountState === 'ACTIVE';
  const stateLabel = isActive ? 'Active' : accountState;
  const pillColor = isActive ? '#1d8102' : '#d13212';
  const pill = `<span style="background:${pillColor};color:#fff;border-radius:10px;padding:2px 10px;font-size:12px">${escapeHtml(stateLabel)}</span>`;

  let summary: string;
  let note = '';

  if (inventoryResult.status === 'fulfilled') {
    const inv = inventoryResult.value;
    const format = (n: number) => n.toLocaleString('en-US');
    summary = [
      metricCard(format(inv.total), 'Total resources'),
      metricCard(format(inv.global), 'Global resources'),
      metricCard(format(inv.regional), 'Regional resources'),
      metricCard(format(inv.services), 'Services in use'),
    ].join('');
    if (inv.incompleteRegions.length > 0) {
      note = `<p style="font-size:12px;color:#687078">Inventory is partial: no complete Resource Explorer results for ${escapeHtml(inv.incompleteRegions.join(', '))}.</p>`;
    }
  } else {
    summary = ['Total resources', 'Global resources', 'Regional resources', 'Services in use']
      .map((label) => metricCard('-', label))
      .join('');
    note = '<p style="font-size:12px;color:#687078">Resource inventory is unavailable.</p>';
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h3 style="margin:0">Account information</h3>${pill}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0">
      ${field('Account name', escapeHtml(accountName))}
      ${field('Account ID', escapeHtml(accountId))}
      ${field('Environment', escapeHtml(getEnvironment(accountName)))}
      ${field('Account state', pill)}
    </div>
    <h3 style="margin:0 0 8px">Infrastructure summary</h3>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">${summary}</div>
    ${note}
  `;
};
