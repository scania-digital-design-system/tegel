import { AccountClient, GetAccountInformationCommand } from '@aws-sdk/client-account';

const accountClient = new AccountClient({});

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const handler = async (): Promise<string> => {
  const accountId = process.env.ACCOUNT_ID ?? '';
  const { AccountName } = await accountClient.send(new GetAccountInformationCommand({}));

  return `
    <table>
      <thead>
        <tr>
          <th>Account ID</th>
          <th>Account name</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(accountId)}</td>
          <td>${escapeHtml(AccountName ?? '')}</td>
        </tr>
      </tbody>
    </table>
  `;
};
