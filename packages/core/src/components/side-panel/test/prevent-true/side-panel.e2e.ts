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
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');
    const arrowIcon = collapseButton.locator('tds-icon');

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(overlay).toBeVisible();
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_right');

    await overlay.click();

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(overlay).toBeVisible();
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_right');
  });
});
