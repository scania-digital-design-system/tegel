import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { Construct } from 'constructs';
import { AccountOverviewFunction } from './account-overview-function.ts';

/** CloudWatch dashboard with an inventory heading and an account overview custom widget. */
export class InfrastructureInventoryDashboard extends Construct {
  public readonly dashboard: cloudwatch.Dashboard;
  public readonly accountOverview: AccountOverviewFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.accountOverview = new AccountOverviewFunction(this, 'AccountOverview');

    this.dashboard = new cloudwatch.Dashboard(this, 'Dashboard', {
      // Dashboards are account-wide and viewable from any Region, so deploy this stack once.
      dashboardName: 'infrastructure-inventory',
    });

    this.dashboard.addWidgets(
      new cloudwatch.TextWidget({ markdown: '# Infrastructure inventory', width: 24, height: 1 }),
      new cloudwatch.CustomWidget({
        functionArn: this.accountOverview.functionArn,
        title: 'Account overview',
        width: 24,
        height: 4,
      }),
    );
  }
}
