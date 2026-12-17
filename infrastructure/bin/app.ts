import * as cdk from 'aws-cdk-lib/core';
import { InfrastructureDocumentationStack } from '../lib/stacks/infrastructure-documentation-stack.ts';
import { SecurityNotificationsStack } from '../lib/stacks/security-notifications-stack.ts';

const app = new cdk.App();

const region: string | undefined = app.node.tryGetContext('region') ?? process.env.AWS_REGION;

if (!region) {
  throw new Error('Set the target AWS Region via AWS_REGION or -c region=<region>.');
}

new InfrastructureDocumentationStack(app, 'InfrastructureDocumentationStack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region },
  synthesizer: new cdk.CliCredentialsStackSynthesizer(),
});

new SecurityNotificationsStack(app, 'SecurityNotificationsStack', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region },
  synthesizer: new cdk.CliCredentialsStackSynthesizer(),
});
