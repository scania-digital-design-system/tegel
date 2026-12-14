import * as cdk from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import { InfrastructureInventory } from '../constructs/infrastructure-inventory/infrastructure-inventory.ts';

export class InfrastructureInventoryStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const inventory = new InfrastructureInventory(this, 'InfrastructureInventory');

    new cdk.CfnOutput(this, 'DashboardName', { value: inventory.dashboard.dashboardName });
  }
}
