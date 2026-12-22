import { AccountClient, GetAccountInformationCommand } from '@aws-sdk/client-account';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const accountClient = new AccountClient({});
const secretsClient = new SecretsManagerClient({});

const REQUEST_TIMEOUT_MS = 8000;

let cachedEnvironment: string | undefined;
let cachedWebhookUrl: string | undefined;

const getEnvironment = async (): Promise<string> => {
  if (cachedEnvironment) return cachedEnvironment;

  const { AccountName } = await accountClient.send(new GetAccountInformationCommand({}));
  const environment = AccountName?.split('-').at(-1)?.toUpperCase();

  if (!environment) {
    throw new Error(
      `Could not determine environment from account name: ${AccountName ?? '(unavailable)'}`,
    );
  }

  cachedEnvironment = environment;
  return cachedEnvironment;
};

const getWebhookUrl = async (): Promise<string> => {
  if (cachedWebhookUrl) return cachedWebhookUrl;

  const { SecretString } = await secretsClient.send(
    new GetSecretValueCommand({ SecretId: process.env.TEAMS_WEBHOOK_SECRET_ARN }),
  );

  const url = new URL(SecretString?.trim() ?? '');
  if (url.protocol !== 'https:') throw new Error('Teams webhook secret must be an HTTPS URL');

  cachedWebhookUrl = url.toString();
  return cachedWebhookUrl;
};

const buildFindingLink = (region: string, findingArn: string): string =>
  `https://${region}.console.aws.amazon.com/inspector/v2/home?region=${region}#/findings?findingArn=${encodeURIComponent(findingArn)}`;

const severityColor: Record<string, string> = {
  CRITICAL: 'Attention',
  HIGH: 'Warning',
  MEDIUM: 'Accent',
  LOW: 'Informative',
  INFORMATIONAL: 'Subtle',
};

const buildCard = (
  severity: string,
  environment: string,
  title: string,
  description: string,
  link: string,
) => ({
  type: 'message',
  attachments: [
    {
      contentType: 'application/vnd.microsoft.card.adaptive',
      contentUrl: null,
      content: {
        $schema: 'https://adaptivecards.io/schemas/adaptive-card.json',
        type: 'AdaptiveCard',
        version: '1.5',
        body: [
          {
            type: 'ColumnSet',
            verticalContentAlignment: 'Center',
            columns: [
              {
                type: 'Column',
                width: 'auto',
                verticalContentAlignment: 'Center',
                items: [
                  {
                    type: 'TextBlock',
                    text: 'Amazon Inspector Finding',
                    style: 'heading',
                    wrap: true,
                  },
                ],
              },
              {
                type: 'Column',
                width: 'auto',
                spacing: 'Medium',
                verticalContentAlignment: 'Center',
                items: [
                  {
                    type: 'Badge',
                    text: severity.toUpperCase(),
                    style: severityColor[severity.toUpperCase()] ?? 'Default',
                    size: 'Medium',
                    shape: 'Rounded',
                    appearance: 'Filled',
                  },
                ],
              },
              {
                type: 'Column',
                width: 'auto',
                spacing: 'Small',
                verticalContentAlignment: 'Center',
                items: [
                  {
                    type: 'Badge',
                    text: environment,
                    style: environment === 'PROD' ? 'Attention' : 'Subtle',
                    size: 'Medium',
                    shape: 'Rounded',
                    appearance: 'Tint',
                  },
                ],
              },
            ],
          },
          {
            type: 'TextBlock',
            text: title,
            size: 'Medium',
            weight: 'Bolder',
            spacing: 'Small',
            wrap: true,
          },
          {
            type: 'TextBlock',
            text: description,
            spacing: 'Small',
            wrap: true,
          },
        ],
        actions: [{ type: 'Action.OpenUrl', title: 'View finding on AWS', url: link }],
      },
    },
  ],
});

export interface InspectorFindingEvent {
  region?: string;
  detail?: { severity?: string; title?: string; description?: string; findingArn?: string };
}

export const handler = async (event: InspectorFindingEvent): Promise<void> => {
  const { severity, title, description, findingArn } = event?.detail ?? {};

  if (!severity || !title || !description || !findingArn || !event.region) {
    throw new Error(
      'Event is missing detail.severity, detail.title, detail.description, detail.findingArn or region',
    );
  }

  const environment = await getEnvironment();
  const webhookUrl = await getWebhookUrl();

  const card = buildCard(
    severity,
    environment,
    title,
    description,
    buildFindingLink(event.region, findingArn),
  );

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(card),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  // Surface failures so the configured Lambda retries apply.
  if (!response.ok) throw new Error(`Teams workflow responded with HTTP ${response.status}`);
};
