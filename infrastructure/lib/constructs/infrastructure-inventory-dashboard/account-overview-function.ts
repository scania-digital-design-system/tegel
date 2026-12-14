import * as cdk from 'aws-cdk-lib/core';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import { fileURLToPath } from 'node:url';

/** Lambda function that returns the HTML for the account overview custom widget. */
export class AccountOverviewFunction extends lambdaNode.NodejsFunction {
  constructor(scope: Construct, id: string) {
    const stack = cdk.Stack.of(scope);
    const functionName = 'infrastructure-inventory-account-overview';

    // IAM role names are account-wide, so the Region keeps multi-Region deployments from colliding.
    const role = new iam.Role(scope, `${id}Role`, {
      roleName: `${functionName}-${stack.region}-role`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    super(scope, id, {
      functionName,
      role,
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: fileURLToPath(new URL('../../../lambda/account-overview/index.ts', import.meta.url)),
      handler: 'handler',
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
      environment: { ACCOUNT_ID: stack.account },
      logGroup: new logs.LogGroup(scope, `${id}Logs`, {
        logGroupName: `/aws/lambda/${functionName}`,
        retention: logs.RetentionDays.ONE_MONTH,
      }),
      bundling: {
        format: lambdaNode.OutputFormat.ESM,
        target: 'node24',
        // Provided by the Lambda runtime.
        externalModules: ['@aws-sdk/*'],
      },
    });

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['account:GetAccountInformation'],
        resources: [`arn:${stack.partition}:account::${stack.account}:account`],
      }),
    );
  }
}
