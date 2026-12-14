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
  `https://${region}.console.aws.amazon.com/inspector/v2/findings/details?findingArn=${encodeURIComponent(findingArn)}`;

const buildCard = (severity: string, link: string) => ({
  type: 'message',
  attachments: [
    {
      contentType: 'application/vnd.microsoft.card.adaptive',
      content: {
        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
        type: 'AdaptiveCard',
        version: '1.4',
        body: [
          {
            type: 'TextBlock',
            text: `Amazon Inspector ${severity} finding`,
            weight: 'Bolder',
            wrap: true,
          },
        ],
        actions: [{ type: 'Action.OpenUrl', title: 'View finding', url: link }],
      },
    },
  ],
});

export interface InspectorFindingEvent {
  region?: string;
  detail?: { severity?: string; findingArn?: string };
}

export const handler = async (event: InspectorFindingEvent): Promise<void> => {
  const { severity, findingArn } = event?.detail ?? {};

  if (!severity || !findingArn || !event.region) {
    throw new Error('Event is missing detail.severity, detail.findingArn or region');
  }

  const webhookUrl = await getWebhookUrl();
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildCard(severity, buildFindingLink(event.region, findingArn))),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  // Surface failures so the configured Lambda retries apply.
  if (!response.ok) throw new Error(`Teams workflow responded with HTTP ${response.status}`);
};
