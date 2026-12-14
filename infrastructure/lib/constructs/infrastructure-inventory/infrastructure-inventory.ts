import { Construct } from 'constructs';
import { AccountOverviewFunction } from './account-overview-function.ts';
import { InventoryDashboard } from './inventory-dashboard.ts';

/** Infrastructure inventory feature: a CloudWatch dashboard and the Lambda functions behind its widgets. */
export class InfrastructureInventory extends Construct {
  /** Prefix for the physical names of this feature's resources: `<prefix>-<purpose>`. */
  private static readonly namePrefix = 'infra-inventory';

  public readonly dashboard: InventoryDashboard;
  public readonly accountOverview: AccountOverviewFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.accountOverview = new AccountOverviewFunction(this, 'AccountOverview', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.dashboard = new InventoryDashboard(this, 'Dashboard', {
      accountOverview: this.accountOverview,
    });
  }
}
