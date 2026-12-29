import {
  AccountClient,
  GetAccountInformationCommand,
  ListRegionsCommand,
} from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';
import { tegelLiteStyles, tegelLiteThemed, type WidgetEvent } from '../shared/tegel-lite.ts';
import widgetStyles from './styles.css';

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
  <div class="tl-card tl-card--secondary">
    <div class="tl-card__body">
      <p class="io-metric-value">${escapeHtml(value)}</p>
      <p class="io-label">${escapeHtml(label)}</p>
    </div>
  </div>`;

const field = (label: string, value: string): string => `
  <div>
    <p class="io-label">${escapeHtml(label)}</p>
    <p class="io-value">${value}</p>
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
  const pill = `<span class="io-state ${isActive ? 'io-state--active' : 'io-state--inactive'}">${escapeHtml(stateLabel)}</span>`;

  let summary: string;
  let inventoryNote = '';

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
      inventoryNote = note(
        `Inventory is partial: no complete Resource Explorer results for ${inv.incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    summary = ['Total resources', 'Global resources', 'Regional resources', 'Services in use']
      .map((label) => metricCard('-', label))
      .join('');
    inventoryNote = note('Resource inventory is unavailable.');
  }

  return `${tegelLiteStyles()}<style>${widgetStyles}</style>${tegelLiteThemed(
    event,
    `
      <div class="tl-card tl-card--primary">
        <div class="tl-card__header">
          <div class="io-header">
            <h3 class="io-heading">Account information</h3>${pill}
          </div>
        </div>
        <div class="tl-card__body">
          <div class="io-grid io-grid--fields">
            ${field('Account name', escapeHtml(accountName))}
            ${field('Account ID', escapeHtml(accountId))}
            ${field('Environment', escapeHtml(getEnvironment(accountName)))}
            ${field('Account state', pill)}
          </div>
        </div>
      </div>
      <section class="io-summary">
        <h3 class="io-heading">Infrastructure summary</h3>
        <div class="io-grid io-grid--metrics">${summary}</div>
      </section>
      ${inventoryNote}`,
    'io-widget',
  )}`;
};
