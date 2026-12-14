import * as cdk from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import { InfrastructureInventoryDashboard } from '../constructs/infrastructure-inventory-dashboard/infrastructure-inventory-dashboard.ts';

export class InfrastructureInventoryStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const inventory = new InfrastructureInventoryDashboard(this, 'InfrastructureInventoryDashboard');

    new cdk.CfnOutput(this, 'DashboardName', { value: inventory.dashboard.dashboardName });
  }
}
