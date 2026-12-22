import * as cdk from 'aws-cdk-lib/core';
import type { Construct } from 'constructs';
import { InspectorTeamsNotifications } from '../constructs/inspector-teams-notifications/inspector-teams-notifications.ts';

export class SecurityNotificationsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const inspector = new InspectorTeamsNotifications(this, 'InspectorTeamsNotifications');

    new cdk.CfnOutput(this, 'TeamsWebhookSecretArn', { value: inspector.webhookSecret.secretArn });
  }
}
