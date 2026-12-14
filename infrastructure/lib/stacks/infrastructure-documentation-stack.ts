import * as cdk from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import { InfrastructureInventory } from '../constructs/infrastructure-documentation/inventory/infrastructure-inventory.ts';

/** Composes the independent infrastructure documentation features. */
export class InfrastructureDocumentationStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new InfrastructureInventory(this, 'Inventory');
  }
}
