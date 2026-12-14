import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import type { Construct } from 'constructs';
import type { AccountOverviewFunction } from './account-overview-function.ts';

export interface InventoryDashboardProps {
  accountOverview: AccountOverviewFunction;
}

/** CloudWatch dashboard with an inventory heading and an account overview custom widget. */
export class InventoryDashboard extends cloudwatch.Dashboard {
  constructor(scope: Construct, id: string, props: InventoryDashboardProps) {
    super(scope, id, {
      // Dashboards are account-wide and viewable from any Region, so deploy this stack once.
      dashboardName: 'infrastructure-inventory',
    });

    this.addWidgets(
      new cloudwatch.TextWidget({ markdown: '# Infrastructure inventory', width: 24, height: 1 }),
      new cloudwatch.CustomWidget({
        functionArn: props.accountOverview.functionArn,
        title: 'Account overview',
        width: 24,
        height: 4,
      }),
    );
  }
}
