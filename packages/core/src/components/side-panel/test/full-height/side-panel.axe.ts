import { test } from '@stencil/playwright';
import { expect } from '@playwright/test';
import { tegelAnalyze } from '../../../../utils/axeHelpers';

const componentTestPath = 'src/components/side-panel/test/full-height/index.html';

test.describe.parallel('Side Panel accessibility test', () => {
  test('Should render without detected accessibility issues', async ({ page }) => {
    await page.goto(componentTestPath);
    await page.evaluate(() => document.body.classList.add('scania'));

    const { violations } = await tegelAnalyze(page);

    expect(violations).toEqual([]);
  });
});
