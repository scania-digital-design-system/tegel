# Inspector findings to Microsoft Teams

AWS CDK app (TypeScript) with a single `SecurityNotificationsStack` deployed to the Region you supply. It instantiates the `InspectorTeamsNotifications` construct (`lib/constructs/inspector-teams-notifications/`), which owns:

- a Secrets Manager secret (generated placeholder value, `RETAIN` removal policy) that holds the Teams workflow URL. The value is managed manually in AWS and CDK never overwrites it.
- a Node.js Lambda function (`teams-notifier.ts` is the CDK construct, `lambda/teams-notifier/index.ts` the runtime code, bundled with esbuild) that reads the webhook URL from the secret and posts a card with only the severity and a link to the finding.
- an EventBridge rule on the default bus matching `HIGH` and `CRITICAL` Amazon Inspector finding events, targeting the function.

## Prerequisites

- Amazon Inspector is active in the target Region.
- The target account/Region is bootstrapped (`pnpm exec cdk bootstrap aws://<account>/<region>`) and you have credentials to deploy.
- A Teams workflow using the **When a Teams webhook request is received** trigger (set to "Anyone") that posts the card to your channel. Give the workflow a co-owner so it does not become orphaned. Teams connector-based webhooks are retired.
- The workflow URL is a bearer credential: never commit it or paste it into logs.

## Usage

```bash
cd infrastructure
pnpm install
export AWS_REGION=<region>

pnpm exec cdk diff
pnpm exec cdk deploy
```

On PowerShell, set the Region with `$env:AWS_REGION='<region>'`. The Region can alternatively be passed as CDK context: `-c region=...`.

After the first deploy the secret holds a placeholder. Open it (ARN in the `TeamsWebhookSecretArn` output) in the AWS Secrets Manager console, choose **Retrieve secret value** > **Edit**, and store the Teams workflow URL as **Plaintext** (the plain HTTPS URL). The notifier fails until the placeholder is replaced. Later deploys leave the value untouched. To rotate it, edit the secret; warm Lambda environments cache the URL until recycled.

### Migrating from the previous two-stack layout

`SecurityNotificationsStack` replaces `InspectorTeamsSecretStack` and `InspectorTeamsStack`. CloudFormation cannot move resources between stacks, so deploying the new stack creates a new secret (with a new placeholder), Lambda, log group and rule. To keep the existing secret value:

1. In the old code, set the secret's removal policy to `RETAIN` and deploy `InspectorTeamsSecretStack` (`InspectorTeamsStack` must stay deployed or be destroyed first, since it references the secret).
2. Destroy both old stacks. The secret is retained; everything else is deleted.
3. Copy the URL from the retained secret into the new secret, then delete the old secret. (Alternatively adopt it with `cdk import`.)

The old secret used `DESTROY` with no recovery window, so destroying the old secret stack without step 1 permanently deletes the URL.

### Remove everything

```bash
pnpm exec cdk destroy SecurityNotificationsStack
```

The secret is retained and must be deleted manually in Secrets Manager if no longer needed.

The `cdk.out` directory is generated and git-ignored.

## Development

```bash
pnpm typecheck    # tsc --noEmit
```

## Failure handling

- EventBridge retries delivery to the function (3 retries, 2 hours max).
- The Lambda asynchronous invocation retries twice.
- There are no dead-letter queues or alarms. Events that still fail after retries are lost; check the function's CloudWatch logs.

## Caveats

- Inspector events are best-effort and not backfilled. Updated findings re-emit events, and retries can duplicate cards.
- An HTTP success from the workflow only means the request was accepted; check the workflow's run history if cards are missing.
- Inspector events are regional, so each deployment covers one Region; deploy once per Region you need (with a secret in that Region).
- The finding link (`.../inspector/v2/findings/details?findingArn=...`) is not documented by AWS; open one from a real card and adjust `buildFindingLink` in `lambda/teams-notifier/index.ts` if it does not resolve.
