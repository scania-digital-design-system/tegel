import {
  AccountClient,
  GetAccountInformationCommand,
  ListRegionsCommand,
} from '@aws-sdk/client-account';
import { ResourceExplorer2Client, SearchCommand } from '@aws-sdk/client-resource-explorer-2';
import { counterStyles, escapeHtml, renderCounterRow } from '../shared/counter.ts';
import { detailStyles, renderDetailRow } from '../shared/detail.ts';
import type { StatusIndicator } from '../shared/status-indicator.ts';
import { sectionStyles } from '../shared/section.ts';
import styles from './styles.css';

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

const ENVIRONMENT_LABELS: Record<string, string> = {
  dev: 'Development',
  prod: 'Production',
};

const getEnvironment = (accountName: string): string => {
  const suffix = accountName.split('-').pop()?.toLowerCase() ?? 'Unknown';

  return ENVIRONMENT_LABELS[suffix] ?? suffix;
};

/** AWS account states with their label and indicator; unknown states get no indicator. */
const ACCOUNT_STATES: Record<string, { label: string; indicator: StatusIndicator }> = {
  ACTIVE: { label: 'Active', indicator: 'success' },
  PENDING_ACTIVATION: { label: 'Pending activation', indicator: 'warning' },
  SUSPENDED: { label: 'Suspended', indicator: 'error' },
  CLOSED: { label: 'Closed', indicator: 'neutral' },
};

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

  const state = ACCOUNT_STATES[accountState];

  let metrics: string;
  let inventoryNote = '';

  if (inventoryResult.status === 'fulfilled') {
    const inv = inventoryResult.value;
    metrics = renderCounterRow([
      { label: 'Total resources', value: inv.total },
      { label: 'Global resources', value: inv.global },
      { label: 'Regional resources', value: inv.regional },
      { label: 'Services in use', value: inv.services },
    ]);
    if (inv.incompleteRegions.length > 0) {
      inventoryNote = note(
        `Inventory is partial: no complete Resource Explorer results for ${inv.incompleteRegions.join(', ')}.`,
      );
    }
  } else {
    metrics = renderCounterRow(
      ['Total resources', 'Global resources', 'Regional resources', 'Services in use'].map(
        (label) => ({ label, value: '-' }),
      ),
    );
    inventoryNote = note('Resource inventory is unavailable.');
  }

  return `
    <style>${sectionStyles}${counterStyles}${detailStyles}${styles}</style>
    <section class="widget-section account-overview">
      <div class="account-details">
        ${renderDetailRow([
          { label: 'Account name', value: accountName },
          { label: 'Account ID', value: accountId },
        ])}
        ${renderDetailRow([
          {
            label: 'Account state',
            value: state?.label ?? accountState,
            indicator: state?.indicator,
          },
          { label: 'Environment', value: getEnvironment(accountName) },
        ])}
      </div>

      <hr class="account-divider" />

      ${metrics}
    </section>
    ${inventoryNote}`;
};
