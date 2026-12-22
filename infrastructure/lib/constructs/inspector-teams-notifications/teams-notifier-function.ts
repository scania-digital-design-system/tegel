import * as cdk from 'aws-cdk-lib/core';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import type * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import { fileURLToPath } from 'node:url';

export interface TeamsNotifierFunctionProps {
  readonly webhookSecret: secretsmanager.ISecret;
}

/** Lambda function that posts Amazon Inspector findings to a Microsoft Teams workflow. */
export class TeamsNotifierFunction extends lambdaNode.NodejsFunction {
  constructor(scope: Construct, id: string, props: TeamsNotifierFunctionProps) {
    const { webhookSecret } = props;
    const functionName = 'inspector-teams-notifier';

    // IAM role names are account-wide, so the Region keeps multi-Region deployments from colliding.
    const role = new iam.Role(scope, `${id}Role`, {
      roleName: `${functionName}-${cdk.Stack.of(scope).region}-role`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        AccountInformation: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              actions: ['account:GetAccountInformation'],
              resources: ['*'],
            }),
          ],
        }),
      },
    });

    super(scope, id, {
      functionName,
      role,
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: fileURLToPath(new URL('./lambdas/teams-notifier/index.ts', import.meta.url)),
      handler: 'handler',
      timeout: cdk.Duration.seconds(15),
      memorySize: 128,
      environment: { TEAMS_WEBHOOK_SECRET_ARN: webhookSecret.secretArn },
      logGroup: new logs.LogGroup(scope, `${id}Logs`, {
        logGroupName: `/aws/lambda/${functionName}`,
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
