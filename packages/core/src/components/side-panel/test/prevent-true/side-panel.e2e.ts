import { test } from '@stencil/playwright';
import { expect } from '@playwright/test';

const componentTestPath = 'src/components/side-panel/test/prevent-true/index.html';
const componentName = 'tds-side-panel';

test.describe.parallel(componentName, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(componentTestPath);
  });

  test('prevent as true keeps the side panel open when overlay is clicked', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.getByRole('dialog');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');

    await expect(sidePanel).toBeVisible();
    await expect(overlay).toBeVisible();

    await overlay.click();

    await expect(sidePanel).toBeVisible();
    await expect(overlay).toBeVisible();
  });
});
