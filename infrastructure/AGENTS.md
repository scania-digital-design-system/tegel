# AGENTS.md

Project overview, prerequisites, deployment steps, scripts and caveats are in [README.md](README.md). Read it first and keep project information there; this file only holds agent-specific instructions.

## Working in this project

- The package manager is **pnpm**. Use the scripts in the README's Development section.
- Verify changes with `pnpm run typecheck` and `pnpm run synth`. Synthesis needs a Region (`AWS_REGION` or `-c region=<region>`) but no AWS changes.
- Preserve uncommitted changes in the working tree; do not revert files you did not edit.
- Never print, log or commit the Teams webhook URL, access tokens, session credentials, sign-in callback URLs or any AWS credentials.
- Report what you could not verify locally instead of assuming it succeeded.

## AWS operations require approval

Ask the user before anything that changes AWS or reads beyond the local project, and follow the README's [Deployment](README.md#deployment) section exactly:

- `pnpm run deploy` (plain `pnpm deploy` is a different, built-in pnpm command), `cdk bootstrap`, and any update to an existing `CDKToolkit` stack.
- Deleting or destroying anything (stacks, bootstrap resources, the retained secret). Never delete the `CDKToolkit` stack or its bucket, repository or parameters.
- Never run plain `cdk bootstrap`; always pass `--cloudformation-execution-policies arn:aws:iam::aws:policy/AWSDenyAll`.
- Never use `AdministratorAccess`, `PowerUserAccess`, wildcard IAM actions or any broader execution policy, or create IAM users or long-lived access keys, as a workaround for a permissions error; report the error instead.
- Verify the identity with `aws sts get-caller-identity` before AWS commands: the account must match the target and the role must be the `Administrator` SSO role, otherwise stop. If the SSO session has expired, ask the user to run `aws sso login`.
- If the Administrator role is not available for the target account, stop and tell the user; do not substitute another role or account.
- Show the full `pnpm run diff` output, highlighting IAM changes, public-facing resources, replacements and deletions, and wait for explicit confirmation before deploying.
- On failure, show the full error and your diagnosis; do not retry with different credentials, roles or permissions.
- If the stack construction needs to change (for example the synthesizer, `env` or tags), show the diff and wait for approval before editing.

## Read the construct library docs before writing code

AWS CDK service documentation ships inside the aws-cdk-lib package. After `pnpm install`, each service's module README is at `node_modules/aws-cdk-lib/<module>/README.md` (for example `aws-s3`). Not every service has one; a missing one is not an error. Read the README of each service you use before writing its constructs and follow its documented patterns.

List a README's section headings first and read only the sections for the constructs you use:

```bash
grep -n '^#' node_modules/aws-cdk-lib/<module>/README.md
```

Do not read a whole README into context or re-read a section you have already read.

## More resources

- [AWS CDK Reference](https://docs.aws.amazon.com/cdk/api/)
