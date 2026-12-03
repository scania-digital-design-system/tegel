import { test } from '@stencil/playwright';
import { expect } from '@playwright/test';
import {
  testConfigurations,
  getTestDescribeText,
  setupPage,
} from '../../../../utils/testConfiguration';

const componentTestPath = 'src/components/side-panel/test/custom-height/index.html';
const componentName = 'tds-side-panel';
const testDescription = 'tds-side-panel-custom-height';

testConfigurations.basicWithBrandVariants.forEach((config) => {
  test.describe.parallel(getTestDescribeText(config, testDescription), () => {
    test.beforeEach(async ({ page }) => {
      await setupPage(page, config, componentTestPath, componentName);
    });

    test('renders custom height side panel correctly', async ({ page }) => {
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

  test('side panel is collapsed', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanelWrapper = page.getByRole('complementary');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');

    await expect(sidePanelWrapper).toHaveClass(
      'tds-side-panel__aside-wrapper tds-side-panel__aside-wrapper--collapsed',
    );
    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('clicking collapsed button opens and closes side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');
    const arrowIcon = collapseButton.locator('tds-icon');

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_left');

    // click to open
    await collapseButton.click();

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_right');

    // click to close
    await collapseButton.click();

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');
    await expect(arrowIcon).toHaveAttribute('name', 'arrow_left');
  });

  test('interacting with page is possible with side panel open', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanelWrapper = page.getByRole('complementary');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const textField = page.getByLabel('Type to test');
    const text = 'It is possible to type here having the side panel open';

    // open side panel
    const selectorButton = page.locator('tds-button#my-side-panel-button');
    await selectorButton.click();

    await expect(textField).toBeVisible();

    await textField.fill(text);

    await expect(sidePanelWrapper).not.toHaveClass(
      'tds-side-panel__aside-wrapper tds-side-panel__aside-wrapper--collapsed',
    );
    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(textField).toHaveValue(text);
  });

  test('focus returns to selector button upon closing side panel', async ({ page }) => {
    const sidePanelComponent = page.locator('tds-side-panel');
    const sidePanel = sidePanelComponent.locator('.tds-side-panel');
    const collapseButton = sidePanelComponent.locator('.tds-side-panel__collapse-button');

    // open side panel
    const selectorButton = page.locator('tds-button#my-side-panel-button');
    await selectorButton.click();

    await expect(sidePanel).toHaveCSS('width', '360px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    await expect(collapseButton).toBeFocused();

    // close side panel
    await collapseButton.click();

    await expect(sidePanel).toHaveCSS('width', '8px');
    await expect(collapseButton).toHaveAttribute('aria-expanded', 'false');
    await expect(selectorButton.locator('button')).toBeFocused();
  });
});
