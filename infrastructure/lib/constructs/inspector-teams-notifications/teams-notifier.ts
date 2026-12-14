import * as cdk from 'aws-cdk-lib/core';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import type * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import { fileURLToPath } from 'node:url';

export interface TeamsNotifierProps {
  readonly webhookSecret: secretsmanager.ISecret;
}

/** Lambda function that posts Amazon Inspector findings to a Microsoft Teams workflow. */
export class TeamsNotifier extends lambdaNode.NodejsFunction {
  constructor(scope: Construct, id: string, props: TeamsNotifierProps) {
    const { webhookSecret } = props;

    super(scope, id, {
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: fileURLToPath(new URL('../../../lambda/teams-notifier/index.ts', import.meta.url)),
      handler: 'handler',
      timeout: cdk.Duration.seconds(15),
      memorySize: 128,
      environment: { TEAMS_WEBHOOK_SECRET_ARN: webhookSecret.secretArn },
      logGroup: new logs.LogGroup(scope, `${id}Logs`, {
        retention: logs.RetentionDays.ONE_MONTH,
      }),
      retryAttempts: 2,
      bundling: {
        format: lambdaNode.OutputFormat.ESM,
        target: 'node24',
        // Provided by the Lambda runtime.
        externalModules: ['@aws-sdk/*'],
      },
    });

    webhookSecret.grantRead(this);
  }
}
