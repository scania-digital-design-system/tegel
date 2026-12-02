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
      const sidePanelWrapper = page.getByRole('complementary');
      await expect(sidePanelWrapper).toHaveCount(1);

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
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(overlay).toBeVisible();
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
  });

  test('clicking overlay area closes side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');
    const arrowIcon = collapseButton.locator('tds-icon');

    await expect(sidePanel).toBeVisible();
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_right');

    await overlay.click();

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_left');
  });

  test('clicking collapsed button closes and opens side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');

    await expect(sidePanel).toBeVisible();
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');

    // click to close
    await collapseButton.click();

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');

    // click to open
    await collapseButton.click();

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
  });

  test('clicking selector button toggles side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');

    const overlay = sidePanelComponent.locator('.tds-side-panel__overlay');

    const selectorButton = page.locator('tds-button#my-side-panel-button');

    await expect(sidePanel).toHaveCSS('width', '360px');

    // close side panel to test opening side panel with selector button afterwards
    await overlay.click();
    await expect(sidePanel).toHaveCSS('width', '8px');

    // click selector button to open side panel
    await selectorButton.click();
    await expect(sidePanel).toHaveCSS('width', '360px');
  });

  test('clicking close button closes side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const closeButton = sidePanel.locator('.tds-side-panel__close');

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(closeButton).toBeVisible();

    // click to close
    await closeButton.click();

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(closeButton).not.toBeVisible();
  });
});
