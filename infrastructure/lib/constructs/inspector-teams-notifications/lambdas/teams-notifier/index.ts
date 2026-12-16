import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const secretsClient = new SecretsManagerClient({});
const REQUEST_TIMEOUT_MS = 8000;

let cachedWebhookUrl: string | undefined;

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
  LOW: 'Good',
  INFORMATIONAL: 'Default',
};

const buildCard = (severity: string, title: string, description: string, link: string) => ({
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
            type: 'Container',
            layouts: [
              {
                type: 'Layout.Flow',
                horizontalItemsAlignment: 'Left',
                verticalItemsAlignment: 'Center',
                minItemsWidth: '0px',
              },
            ],
            items: [
              {
                type: 'TextBlock',
                text: 'Amazon Inspector Finding',
                weight: 'Bolder',
                size: 'Medium',
                wrap: true,
              },
              {
                type: 'Badge',
                text: severity.toUpperCase(),
                style: severityColor[severity.toUpperCase()] ?? 'Default',
                size: 'Medium',
                shape: 'Rounded',
                appearance: 'Filled',
                spacing: 'Medium',
              },
            ],
          },
          {
            type: 'TextBlock',
            text: title,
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
        actions: [{ type: 'Action.OpenUrl', title: 'View finding in AWS', url: link }],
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

  const webhookUrl = await getWebhookUrl();
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      buildCard(severity, title, description, buildFindingLink(event.region, findingArn)),
    ),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  // Surface failures so the configured Lambda retries apply.
  if (!response.ok) throw new Error(`Teams workflow responded with HTTP ${response.status}`);
};
