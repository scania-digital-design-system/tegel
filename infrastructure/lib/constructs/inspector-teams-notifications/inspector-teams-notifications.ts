import * as cdk from 'aws-cdk-lib/core';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';
import { TeamsNotifierFunction } from './teams-notifier-function.ts';

/** Sends HIGH and CRITICAL Amazon Inspector findings to Microsoft Teams. */
export class InspectorTeamsNotifications extends Construct {
  public readonly webhookSecret: secretsmanager.Secret;
  public readonly notifier: TeamsNotifierFunction;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Created with a generated placeholder. The real URL is set manually in Secrets Manager;
    // CDK never manages the secret value after creation, so deployments do not overwrite it.
    this.webhookSecret = new secretsmanager.Secret(this, 'TeamsWebhookSecret', {
      secretName: 'inspector-teams-webhook',
      description: 'Microsoft Teams workflow webhook URL used by the Inspector notifier',
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    this.notifier = new TeamsNotifierFunction(this, 'TeamsNotifier', {
      webhookSecret: this.webhookSecret,
    });

    new events.Rule(this, 'InspectorHighCriticalFindings', {
      ruleName: 'inspector-high-critical-findings',
      description: 'Sends HIGH and CRITICAL Amazon Inspector finding events to Microsoft Teams',
      eventPattern: {
        source: ['aws.inspector2'],
        detailType: ['Inspector2 Finding'],
        detail: { severity: ['HIGH', 'CRITICAL'] },
      },
      targets: [
        new targets.LambdaFunction(this.notifier, {
          retryAttempts: 3,
          maxEventAge: cdk.Duration.hours(2),
        }),
      ],
    });
  }
}
