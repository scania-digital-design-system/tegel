import { test } from '@stencil/playwright';
import { expect } from '@playwright/test';
import {
  testConfigurations,
  getTestDescribeText,
  setupPage,
} from '../../../../utils/testConfiguration';

const componentTestPath = 'src/components/side-panel/test/full-height/index.html';
const componentName = 'tds-side-panel';
const testDescription = 'tds-side-panel-full-height';

testConfigurations.basicWithBrandVariants.forEach((config) => {
  test.describe.parallel(getTestDescribeText(config, testDescription), () => {
    test.beforeEach(async ({ page }) => {
      await setupPage(page, config, componentTestPath, componentName);
    });

    test('renders full height side panel correctly', async ({ page }) => {
      const sidePanel = page.getByRole('dialog');
      await expect(sidePanel).toHaveCount(1);

      /* Check diff on screenshot */
      await expect(page).toHaveScreenshot({ maxDiffPixels: 0 });
    });
  });
});

test.describe.parallel(componentName, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(componentTestPath);
  });

  test('side panel and overlay are visible', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.getByRole('dialog');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');

    await expect(sidePanel).toBeVisible();
    await expect(overlay).toBeVisible();
  });

  test('clicking overlay area closes side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.getByRole('dialog');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');

    await expect(sidePanel).toBeVisible();

    await overlay.click();

    await expect(sidePanel).not.toBeVisible();
    await expect(overlay).not.toBeVisible();
  });

  test('clicking selector button toggles side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.getByRole('dialog');

    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');

    const selectorButton = page.locator('tds-button#my-side-panel-button');

    await expect(sidePanel).toBeVisible();

    // close side panel to test opening side panel with selector button afterwards
    await overlay.click();
    await expect(sidePanel).not.toBeVisible();

    // click selector button to open side panel
    await selectorButton.click();
    await expect(sidePanel).toBeVisible();
  });

  test('clicking close button closes side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.getByRole('dialog');
    const closeButton = sidePanel.locator('.tds-side-panel__close');

    await expect(sidePanel).toBeVisible();
    await expect(closeButton).toBeVisible();

    // click to close
    await closeButton.click();

    await expect(sidePanel).not.toBeVisible();
    await expect(closeButton).not.toBeVisible();
  });
});
