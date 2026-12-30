# Tegel AWS infrastructure

AWS CDK app (TypeScript) with two independent stacks, each deployed to the Region you supply:

- `SecurityNotificationsStack`: sends Amazon Inspector findings to Microsoft Teams.
- `InfrastructureDocumentationStack`: composes the infrastructure documentation features (currently the infrastructure inventory CloudWatch dashboard) (see [Infrastructure inventory dashboard](#infrastructure-inventory-dashboard)).

With more than one stack, always name the stack to `pnpm run synth`, `diff` and `deploy` (for example `pnpm run diff -- SecurityNotificationsStack`), otherwise the CDK CLI asks for a stack or `--all`.

## Inspector findings to Microsoft Teams

`SecurityNotificationsStack` instantiates the `InspectorTeamsNotifications` construct (`lib/constructs/inspector-teams-notifications/`), which owns:

- a Secrets Manager secret (generated placeholder value, `RETAIN` removal policy) that holds the Teams workflow URL. The value is managed manually in AWS and CDK never overwrites it.
- a Node.js Lambda function (`teams-notifier.ts` is the CDK construct, `lambdas/teams-notifier/index.ts` the runtime code, bundled with esbuild) that reads the webhook URL from the secret and posts an Adaptive Card showing the finding title, description, severity badge, deployment environment badge, and a link to the finding.
- an EventBridge rule on the default bus matching `HIGH` and `CRITICAL` Amazon Inspector finding events, targeting the function.

## Infrastructure inventory dashboard

`InfrastructureDocumentationStack` instantiates the `InfrastructureInventory` construct (`lib/constructs/infrastructure-documentation/inventory/`), which owns:

- a CloudWatch dashboard named `infra-inventory` with a Markdown `TextWidget` heading, an **Account overview** custom widget and a **Regions overview** custom widget. CloudWatch dashboards are account-wide and can be opened from any console Region, so deploy this stack **once** (to a single Region) rather than per Region; deploying it again in another Region would fight over the same dashboard name. Widgets that show regional data must set their own Region.
- a Node.js Lambda function (`account-overview-function.ts` is the CDK construct, `lambdas/account-overview/index.ts` the runtime code) that the custom widget invokes. It returns an HTML summary with the account name, account ID, environment (derived from the account-name suffix, e.g. `-prod`) and account state, read with the AWS Account Management `GetAccountInformation` API, plus four inventory counters: total, global and regional resources and services in use. The metrics come from AWS Resource Explorer: the function lists the enabled Regions with the Account Management `ListRegions` API (`getEnabledRegions`), searches each Region's default view and keeps only per-Region counts and service names rather than the resources themselves. The counts are summed across Regions; resources with Region `global` appear in several indexes, so they are counted once. Its role is limited to `account:GetAccountInformation` on the account's own ARN, `account:ListRegions` (both on the account's own ARN) and `resource-explorer-2:Search` on the account's views. If a Region has no Resource Explorer index or default view, or its count is incomplete, the widget shows a "partial" note; if the inventory fails entirely, the metrics show `-`.

- Widgets render their own HTML and keep their CSS in a `styles.css` next to each Lambda's `index.ts` (bundled into the function as a string with esbuild's `text` loader and emitted in a `<style>` element, scoped by a widget class), rather than importing a shared stylesheet, since CloudWatch dashboards apply their own styles that would otherwise override an imported one (such as the former Tegel Lite styling). All widgets use this. Numerical counters are the exception to per-widget styling: `lambdas/shared/counter.ts` (`renderCounter`, `renderCounterRow`, number formatting and HTML escaping) and `lambdas/shared/counter.css` are shared by the Account, Regions, Resources and Security findings widgets, and each widget includes `counterStyles` in its own `<style>` element, so no widget defines its own counter typography. Counters have no background, border or padding; the parent layout controls their width, and `counter-row` shares the width equally. A counter has a label, a value, and optionally a secondary description and a severity indicator dot. Two more shared primitives live next to it: `lambdas/shared/status-indicator.ts` and `status-indicator.css` (`renderStatusIndicator`, an 8px dot with semantic colours `success`, `warning`, `error`, `neutral` and the finding severities, used by counters and details; colours are defined only in that stylesheet), and `lambdas/shared/detail.ts` and `detail.css` (`renderDetail`, `renderDetailRow`, `detailStyles`), a label/value pair with an optional status indicator before the value and an optional description, with no background, border or padding. Details show values exactly as given (no number formatting) and the parent controls their width; `detail-row` shares the width equally. The Account overview uses details for the account name, ID, state (with an indicator derived from the account state: `ACTIVE` success, `PENDING_ACTIVATION` warning, `SUSPENDED` error, `CLOSED` neutral, unknown states none) and environment (`dev` and `prod` are shown as Development and Production). Every widget section carries the shared `widget-section` class (`lambdas/shared/section.ts`, `sectionStyles`), which adds 8px of padding at the top only, so widgets define no section padding of their own. It also makes the widget background transparent in the dark theme (overriding CloudWatch's `.cwdb-theme-dark` custom widget background, via `:has(.widget-section)`).

- a second Node.js Lambda function (`regions-overview-function.ts`, `lambdas/regions-overview/index.ts`) behind the **Regions overview** custom widget. It shows the Regions in use, enabled and available, as three counters, followed by a **Resource distribution by region** table (Region, a thin distribution bar with its percentage, resource count). Only the five Regions with the most resources (`MAX_DISPLAYED_REGIONS`, ties broken by Region code) are listed individually; the rest are folded into a last "Others" row that shows how many Regions it covers, with its percentage computed from its own total. Available Regions are all those returned by `account:ListRegions`; enabled ones have status `ENABLED` or `ENABLED_BY_DEFAULT`; a Region is in use when its Resource Explorer default view lists at least one regional resource (global resources are excluded, so percentages are shares of all successfully retrieved regional resources, including those in "Others"). If there are no regional resources the widget says so. Its role is limited to `account:ListRegions` and `resource-explorer-2:Search`, as above. When a Region's results are missing or incomplete the widget shows a "partial" note, treats that Region as unknown rather than empty, and bases the percentages only on the data retrieved.

- a third Node.js Lambda function (`resources-overview-function.ts`, `lambdas/resources-overview/index.ts`) behind the **Resources overview** custom widget, which has two sections. Discovery lives in `lambdas/resource-inventory/inventory.ts`: it searches each enabled Region's Resource Explorer default view (same Regions and permissions as above) and counts every resource once by ARN, so global resources listed in several indexes are not double counted and the category counts add up to the total.
  - **Resources by category** is a table of ten fixed functional categories (Compute, Storage, Application hosting and delivery, Container infrastructure, Networking, Databases, Security and identity, Management and automation, Monitoring and logging, Other resources), always in this order and including empty ones, with a distribution bar and percentage (share of all discovered resources, one decimal; the bar uses the unrounded value) and a resource count.
  - **Key resource types** lists twelve fixed resource types (S3 buckets, Lambda functions, CloudFront distributions, Amplify applications, EC2 instances, ECR repositories, VPCs, Route 53 hosted zones, load balancers, RDS instances, DynamoDB tables, MemoryDB clusters) in two rows of six counters (the configured order, regardless of their counts).

  Both are configured in `lambdas/resource-inventory/resource-categories.ts`, which holds the dashboard-specific category mapping (explicit Resource Explorer `ResourceType` identifiers, plus service-level fallbacks only for single-purpose services; ec2 and ecs are mapped type by type; unmapped types fall into "Other resources", and a resource type mapped twice fails at load time) and the key resource type list with the identifiers each one adds together. A key resource type shows `0` only if one of its identifiers is in `VERIFIED_RESOURCE_TYPES` and all results are complete; otherwise it shows `Unavailable`. When a Region's results are missing or incomplete the widget shows a "partial" note, percentages cover only the retrieved resources, key counts are marked with `+` and zeros become `Unavailable`. Resource Explorer reports Amazon DocumentDB and Neptune instances as `rds:db`, so they are included in "RDS instances".

- a fourth Node.js Lambda function (`resource-distribution-function.ts`, `lambdas/resource-distribution/`) behind the **Resource distribution** custom widget (36 grid units high), a single table of resource counts by functional category. Categories and their classification are those of the Resources by category widget (`resource-categories.ts`); within each category the resource types in `RESOURCE_TYPE_CONFIGS` (a superset of the Key resource types, whose `overviewPosition` selects them) are always listed individually in the configured order, including zero counts, and every other discovered type is folded into a category "Others" row (omitted when empty; categories without rows are omitted). Columns are Global, the five Regions with the most regional resources (same ranking as the Regions overview, `regions.ts`), "Other regions" when more Regions have resources, and Total. Global resources are counted only in Global. If results are incomplete the widget shows a "partial" note and marks resource types without a trustworthy count as Unavailable instead of zero. It uses the same Regions, Search calls, permissions and ARN de-duplication as the Resources overview widget; the table is built by pure functions in `distribution.ts`.

- a fifth Node.js Lambda function (`security-findings-function.ts`, `lambdas/security-findings/index.ts`) behind the **Security findings** custom widget. It shows the number of `ACTIVE` Amazon Inspector findings per severity (Critical, High, Medium, Low, Informational) as counters in one row, each with a coloured severity dot before its label and a "N suppressed" description (always shown, including `0 suppressed`) for the `SUPPRESSED` findings of that severity, and the totals of active and suppressed findings below. Findings are listed with `inspector2:ListFindings` in every Region returned by `account:ListRegions` (enabled Regions) and summed. There is no link to the Inspector console because it would only cover a single Region. If a Region's findings cannot be read (for example Inspector is not enabled there), the other Regions are still counted and the widget shows a "partial" note. The role is limited to `account:ListRegions` and `inspector2:ListFindings` (which does not support resource-level permissions). Very large finding sets make the widget slow, since findings are paged 100 at a time.

  Below the counters, the same function and role render a **Findings by region** section (a divider and heading using the same styles as the Regions overview widget, then a table), listing each Region with at least one active or suppressed finding (Region, Critical, High, Medium, Low, Informational, Total). Active counts are always shown, including `0`; a "N suppressed" secondary value appears below a count only when it is above zero, so rows stay compact. Regions are sorted by descending active Critical, then High, Medium, Low, Informational, then Region name, so Regions needing attention surface first (suppressed findings do not affect the order). Only the top five Regions (`MAX_DISPLAYED_REGIONS`) are shown individually; any remaining Regions with findings are folded into a last "Others" row that shows how many Regions it covers, with active and suppressed counts summed independently. The counters and totals always cover every queried Region. Any Region whose findings cannot be read, including ones where Inspector is simply not enabled, is omitted from the table and reported in a "partial" note below it, since those Regions' counts would otherwise look like zero findings.

**Prerequisite (not managed by this stack):** enable a Resource Explorer local index with a default view in every enabled Region (for example with Systems Manager Quick Setup), otherwise counts only cover indexed Regions. Resource Explorer has no direct charge.

Custom widgets invoke the function with the **viewer's** credentials, so anyone opening the dashboard needs `lambda:InvokeFunction` on `infra-inventory-account-overview`, `infra-inventory-regions-overview`, `infra-inventory-resources-overview`, `infra-inventory-resource-distribution` and `infra-inventory-security-findings`, besides CloudWatch dashboard read access. The dashboard is not shared publicly.

## Prerequisites

- Amazon Inspector is active in the target Region (Inspector notifications only).
- Node.js, [pnpm](https://pnpm.io) and the [AWS CLI v2](https://aws.amazon.com/cli/) are installed.
- An AWS SSO profile for the `Administrator` role in the target account (see [Configure the SSO profile](#1-configure-the-sso-profile)).
- The target account/Region is bootstrapped as described in [Bootstrap](#3-bootstrap-the-account-and-region).
- A Teams workflow using the **When a Teams webhook request is received** trigger (set to "Anyone") that posts the card to your channel. Give the workflow a co-owner so it does not become orphaned. Teams connector-based webhooks are retired.
- The workflow URL is a bearer credential: never commit it or paste it into logs.

## Deployment

The app deploys with the **identity you are signed in as** (`CliCredentialsStackSynthesizer` in `bin/app.ts`), not through the CDK bootstrap deployment roles. The `AdministratorAccess` managed policy that a default `cdk bootstrap` attaches to the CloudFormation execution role is blocked in the AWS organisation, so the role is bootstrapped with the deny-all `AWSDenyAll` policy instead. It has no permissions, so deployments only succeed with your CLI credentials. Never use `AdministratorAccess`, `PowerUserAccess` or wildcard IAM actions as a workaround for a permissions error.

The account comes from your credentials (`CDK_DEFAULT_ACCOUNT`) and the Region from `AWS_REGION` or `-c region=<region>`. Use `eu-west-1` for global (`aws` partition) accounts and `cn-north-1` for China (`aws-cn`) accounts. The examples below use placeholders.

Each terminal is a separate process, so export the profile and Region in the session you deploy from.

### 1. Configure the SSO profile

Skip this step if `aws configure list-profiles` already lists a working profile for the target account.

```bash
aws configure sso
```

Use these answers:

| Prompt                   | Value                                            |
| ------------------------ | ------------------------------------------------ |
| SSO session name         | `Scania`                                         |
| SSO start URL            | `https://scania.awsapps.com/start/`              |
| SSO region               | `eu-west-1`                                      |
| SSO registration scopes  | `sso:account:access` (default)                   |
| Account                  | `<account>`                                      |
| Role                     | `Administrator`                                  |
| CLI default Region       | `<region>`                                       |
| CLI default output       | `json`                                           |
| CLI profile name         | `<profile>`                                      |

Sign-in opens a browser (including MFA). If the `Administrator` role is not offered for the account, stop and request access; do not substitute another role or account. Never create IAM users or long-lived access keys, and never write credentials to files other than the AWS CLI config.

### 2. Sign in and verify the target

```bash
cd infrastructure
pnpm install --frozen-lockfile

export AWS_PROFILE=<profile>
export AWS_REGION=<region>

aws sso login --profile <profile>   # when the session has expired
aws sts get-caller-identity
```

Confirm that the returned account is the intended one and the role is the `Administrator` SSO role before running anything else. Unset `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_SESSION_TOKEN` if they are set, as they override the profile. Also check `pnpm exec cdk --version` against the `aws-cdk-lib` version in `package.json` and resolve any major mismatch.

### 3. Bootstrap the account and Region

Skip this step if the environment is already bootstrapped. Check first:

```bash
aws cloudformation describe-stacks --stack-name CDKToolkit
```

- **Stack does not exist:** bootstrap with an explicit deny-all execution policy. Do not run plain `cdk bootstrap`.

  ```bash
  pnpm exec cdk bootstrap aws://<account>/<region> \
    --cloudformation-execution-policies arn:aws:iam::aws:policy/AWSDenyAll
  ```

- **Stack exists:** it can be shared with other CDK apps in the account. Review its parameters and get approval from its owners before updating it, and never switch the execution policy to a broader one such as `AdministratorAccess` or `PowerUserAccess`.
- **Stack is in `ROLLBACK_COMPLETE`:** a previous bootstrap failed (typically the organisation blocking the default `AdministratorAccess` policy) and CloudFormation cannot update it. Inspect the failure events, then get explicit approval before removing the failed stack and bootstrapping again with the command above.

Never delete a healthy `CDKToolkit` stack or its S3 bucket, ECR repository or SSM parameters: it breaks all CDK deployments in that account and Region.

### 4. Build, preview and deploy

```bash
pnpm run build
pnpm run typecheck
pnpm run synth
pnpm run diff
pnpm run deploy -- --require-approval any-change
```

Review the `diff` output (IAM changes, security group changes, public-facing resources, replacements and deletions) before deploying. `cdk diff` can create a temporary read-only CloudFormation change set. Deploy only once the diff has been approved. If any command fails, read the full error and fix the cause rather than retrying with a different role or broader permissions. The stack outputs, including `TeamsWebhookSecretArn`, are printed when the deploy finishes.

If `SecurityNotificationsStack` already exists, check that it has no attached CloudFormation service role (`aws cloudformation describe-stacks --stack-name SecurityNotificationsStack --query "Stacks[0].RoleARN"`). A service role cannot be removed from a stack and takes precedence over your CLI credentials.

### 5. Configure and enable notifications

The EventBridge rule is deployed **disabled** (`enabled: false` in `inspector-teams-notifications.ts`), so no findings are sent until the Teams workflow is configured. Events emitted while it is disabled are not backfilled.

After the first deploy the secret holds a generated placeholder. Open it (ARN in the `TeamsWebhookSecretArn` output) in the AWS Secrets Manager console, choose **Retrieve secret value** > **Edit**, and store the Teams workflow URL as **Plaintext** (the plain HTTPS URL). The notifier fails until the placeholder is replaced. Later deploys leave the value untouched. To rotate it, edit the secret; warm Lambda environments cache the URL until recycled.

Once the secret holds the workflow URL, remove the `enabled: false` line (or set it to `true`) and run `pnpm run diff` and `pnpm run deploy` again.

### Migrating from the previous two-stack layout

`SecurityNotificationsStack` replaces `InspectorTeamsSecretStack` and `InspectorTeamsStack`. CloudFormation cannot move resources between stacks, so deploying the new stack creates a new secret (with a new placeholder), Lambda, log group and rule. If the old stacks hold a webhook URL you want to keep, copy it from the old secret into the new one before anything is removed. The old secret used `DESTROY` with no recovery window, so removing the old secret stack without first retaining or copying the URL permanently deletes it. Removing the old stacks is destructive: get explicit approval and do not remove them as part of a routine deployment.

### Removing the deployment

Deleting stacks or bootstrap resources is destructive and is not part of the normal workflow. Stop and get explicit approval from the stack owner first. The secret uses a `RETAIN` removal policy, so it must be deleted manually in Secrets Manager if no longer needed. Never delete the shared `CDKToolkit` bootstrap stack.

The `cdk.out` directory is generated and git-ignored.

## Ownership and guardrails

The team owns the full lifecycle of what this stack creates, including monitoring the function and keeping its dependencies patched.

- Apply least privilege to every IAM role the stack creates; use `grant*()` methods rather than broad policies.
- Keep secrets in AWS Secrets Manager or SSM Parameter Store, never in code or CI/CD variables.
- Tag all resources for cost allocation and ownership. The stack does not apply tags yet; add them (for example with `cdk.Tags.of(app)`) when changing it.
- CI/CD, if added, must deploy with a federated deploy role (Service Catalog product `gov-team-account-federated-deploy-role`) assumed through OIDC.
- Suggested follow-ups: separate dev/test/prod stages, automated tests in a pipeline, CloudWatch alarms, and dependency vulnerability scanning via the internal container/package registry.

## Development

| Script               | Purpose                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm run build`     | Compile TypeScript (`tsc`); also run by `cdk.json` before each synth                                                                 |
| `pnpm run typecheck` | Type-check without emitting (`tsc --noEmit`)                                                                                         |
| `pnpm run watch`     | Compile in watch mode                                                                                                                |
| `pnpm run synth`     | Synthesize the CloudFormation template (`cdk synth`)                                                                                 |
| `pnpm run diff`      | Compare against the deployed stack (`cdk diff`)                                                                                      |
| `pnpm run deploy`    | Deploy the stack to AWS (`cdk deploy`); changes a real account. Use `run`: plain `pnpm deploy` is a different, built-in pnpm command |
| `pnpm run cdk`       | Run any other CDK CLI command                                                                                                        |

The package has no automated test suite.

## Failure handling

- EventBridge retries delivery to the function (3 retries, 2 hours max).
- The Lambda asynchronous invocation retries twice.
- There are no dead-letter queues or alarms. Events that still fail after retries are lost; check the function's CloudWatch logs.

## Caveats

- Inspector events are best-effort and not backfilled. Updated findings re-emit events, and retries can duplicate cards.
- An HTTP success from the workflow only means the request was accepted; check the workflow's run history if cards are missing.
- Inspector events are regional, so each deployment covers one Region; deploy once per Region you need (with a secret in that Region).
- The finding link (`.../inspector/v2/findings/details?findingArn=...`) is not documented by AWS; open one from a real card and adjust `buildFindingLink` in `lambdas/teams-notifier/index.ts` if it does not resolve.
