import * as cdk from 'aws-cdk-lib/core';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { Construct } from 'constructs';
import { AccountOverviewFunction } from './account-overview-function.ts';
import { RegionsOverviewFunction } from './regions-overview-function.ts';
import { ResourceDistributionFunction } from './resource-distribution-function.ts';
import { ResourcesOverviewFunction } from './resources-overview-function.ts';
import { SecurityFindingsFunction } from './security-findings-function.ts';

/** Infrastructure inventory feature: a CloudWatch dashboard and the Lambda functions behind its widgets. */
export class InfrastructureInventory extends Construct {
  /** Prefix for the physical names of this feature's resources: `<prefix>-<purpose>`. */
  private static readonly namePrefix = 'infra-inventory';

  public readonly dashboard: cloudwatch.Dashboard;
  public readonly accountOverview: AccountOverviewFunction;
  public readonly regionsOverview: RegionsOverviewFunction;
  public readonly resourcesOverview: ResourcesOverviewFunction;
  public readonly resourceDistribution: ResourceDistributionFunction;
  public readonly securityFindings: SecurityFindingsFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.accountOverview = new AccountOverviewFunction(this, 'AccountOverview', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.regionsOverview = new RegionsOverviewFunction(this, 'RegionsOverview', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.resourcesOverview = new ResourcesOverviewFunction(this, 'ResourcesOverview', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.resourceDistribution = new ResourceDistributionFunction(this, 'ResourceDistribution', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.securityFindings = new SecurityFindingsFunction(this, 'SecurityFindings', {
      namePrefix: InfrastructureInventory.namePrefix,
    });

    this.dashboard = new cloudwatch.Dashboard(this, 'Dashboard', {
      // Dashboards are account-wide and viewable from any Region, so deploy this stack once.
      dashboardName: InfrastructureInventory.namePrefix,
    });

    this.dashboard.addWidgets(
      new cloudwatch.TextWidget({
        markdown: [
          '# Infrastructure inventory',
          '',
          "An overview of the account's infrastructure, resource distribution and security posture.",
        ].join('\n'),
        width: 24,
        height: 2,
      }),
      new cloudwatch.CustomWidget({
        functionArn: this.accountOverview.functionArn,
        title: 'Account overview',
        width: 24,
        height: 8,
        updateOnResize: false,
        updateOnTimeRangeChange: false,
      }),
      new cloudwatch.CustomWidget({
        functionArn: this.regionsOverview.functionArn,
        title: 'Regions overview',
        width: 24,
        height: 14,
        updateOnResize: false,
        updateOnTimeRangeChange: false,
      }),
      new cloudwatch.CustomWidget({
        functionArn: this.resourcesOverview.functionArn,
        title: 'Resources overview',
        width: 24,
        height: 36,
        updateOnResize: false,
        updateOnTimeRangeChange: false,
      }),
      new cloudwatch.CustomWidget({
        functionArn: this.resourceDistribution.functionArn,
        title: 'Resource distribution',
        width: 24,
        height: 36,
        updateOnResize: false,
        updateOnTimeRangeChange: false,
      }),
      new cloudwatch.CustomWidget({
        functionArn: this.securityFindings.functionArn,
        title: 'Security findings',
        width: 24,
        height: 19,
        updateOnResize: false,
        updateOnTimeRangeChange: false,
      }),
    );

    new cdk.CfnOutput(this, 'DashboardName', { value: this.dashboard.dashboardName });
  }
}
