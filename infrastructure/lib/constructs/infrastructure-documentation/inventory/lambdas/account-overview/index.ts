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

const widgetStyles = `
  .account-overview {
    padding: 8px;
  }

  .account-overview dl,
  .account-overview dt,
  .account-overview dd {
    margin: 0;
  }

  .account-overview .account-details {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .account-overview .account-row,
  .account-overview .account-metrics {
    display: flex;
    gap: 16px;
  }

  .account-overview .account-field,
  .account-overview .account-metric {
    flex: 1;
    min-width: 0;
  }

  .account-overview dt {
    font-size: 12px;
    line-height: 16px;
    margin-bottom: 4px;
  }

  .account-overview .account-field dd {
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
    overflow-wrap: anywhere;
  }

  .account-overview .account-metric dd {
    font-size: 28px;
    line-height: 36px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  .account-overview .account-divider {
    margin: 16px 0;
    border: 0;
    border-top: 1px solid currentColor;
    opacity: 0.15;
  }
`;

const accountField = (label: string, value: string): string => `
  <div class="account-field">
    <dt>${escapeHtml(label)}</dt>
    <dd>${value}</dd>
  </div>`;

const accountMetric = (label: string, value: string): string => `
  <div class="account-metric">
    <dt>${escapeHtml(label)}</dt>
    <dd>${escapeHtml(value)}</dd>
  </div>`;

const note = (text: string): string =>
  `<p style="font-size:12px;color:#687078">${escapeHtml(text)}</p>`;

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

  const stateLabel = accountState === 'ACTIVE' ? 'Active' : accountState;

  let metrics: string;
  let inventoryNote = '';

  if (inventoryResult.status === 'fulfilled') {
    const inv = inventoryResult.value;
    const format = (n: number) => n.toLocaleString('en-US');
    metrics = [
      accountMetric('Total resources', format(inv.total)),
      accountMetric('Global resources', format(inv.global)),
      accountMetric('Regional resources', format(inv.regional)),
      accountMetric('Services in use', format(inv.services)),
    ].join('');
    if (inv.incompleteRegions.length > 0) {
      inventoryNote = note(
        `Inventory is partial: no complete Resource Explorer results for ${inv.incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    metrics = ['Total resources', 'Global resources', 'Regional resources', 'Services in use']
      .map((label) => accountMetric(label, '-'))
      .join('');
    inventoryNote = note('Resource inventory is unavailable.');
  }

  return `
    <style>${widgetStyles}</style>
    <section class="account-overview">
      <dl class="account-details">
        <div class="account-row">
          ${accountField('Account name', escapeHtml(accountName))}
          ${accountField('Account ID', escapeHtml(accountId))}
        </div>
        <div class="account-row">
          ${accountField('Account state', escapeHtml(stateLabel))}
          ${accountField('Environment', escapeHtml(getEnvironment(accountName)))}
        </div>
      </dl>

      <hr class="account-divider" />

      <dl class="account-metrics">${metrics}</dl>
    </section>
    ${inventoryNote}`;
};
