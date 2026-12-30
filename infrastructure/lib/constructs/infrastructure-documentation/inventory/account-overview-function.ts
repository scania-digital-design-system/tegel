import * as cdk from 'aws-cdk-lib/core';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import { fileURLToPath } from 'node:url';

/** Lambda function that returns the HTML for the account overview custom widget. */
export class AccountOverviewFunction extends lambdaNode.NodejsFunction {
  constructor(scope: Construct, id: string, props: { namePrefix: string }) {
    const stack = cdk.Stack.of(scope);
    const functionName = `${props.namePrefix}-account-overview`;

    const role = new iam.Role(scope, `${id}Role`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    super(scope, id, {
      functionName,
      role,
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: fileURLToPath(new URL('./lambdas/account-overview/index.ts', import.meta.url)),
      handler: 'handler',
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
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
        // Widget styles live in styles.css and are bundled as a string.
        loader: { '.css': 'text' },
      },
    });

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['account:GetAccountInformation'],
        resources: [`arn:${stack.partition}:account::${stack.account}:account`],
      }),
    );
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['account:ListRegions'],
        resources: [`arn:${stack.partition}:account::${stack.account}:account`],
      }),
    );
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['resource-explorer-2:Search'],
        resources: [`arn:${stack.partition}:resource-explorer-2:*:${stack.account}:view/*/*`],
      }),
    );
  }
}
