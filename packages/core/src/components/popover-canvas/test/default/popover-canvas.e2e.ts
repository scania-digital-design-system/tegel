import { E2EPage, test } from '@stencil/playwright';
import { expect } from '@playwright/test';
import {
  testConfigurations,
  getTestDescribeText,
  setupPage,
} from '../../../../utils/testConfiguration';

const componentTestPath = 'src/components/popover-canvas/test/default/index.html';
const componentName = 'tds-popover-canvas';
const testDescription = 'tds-popover-canvas-default';

const waitForHydration = async (page: E2EPage) => {
  await expect(page.locator('tds-popover-canvas')).toHaveClass(/hydrated/);
  await expect(page.locator('tds-button#trigger')).toHaveClass(/hydrated/);
};

testConfigurations.withModeVariantsAndBrands.forEach((config) => {
  test.describe.parallel(getTestDescribeText(config, testDescription), () => {
    test.beforeEach(async ({ page }) => {
      await setupPage(page, config, componentTestPath, componentName);
      await waitForHydration(page);
    });

    test('renders default popover-canvas correctly', async ({ page }) => {
      const triggerButton = page.getByRole('button');

      await triggerButton.click();
      await page.waitForChanges();

      /* Check diff on screenshot */
      await expect(page).toHaveScreenshot({ maxDiffPixels: 0 });
    });
  });
});

test.describe.parallel(componentName, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(componentTestPath);
    await waitForHydration(page);
  });

  test('labels and identifies the dialog and emits close only after opening', async ({ page }) => {
    const canvas = page.locator('tds-popover-canvas');
    const closeEvents = await page.spyOnEvent('tdsClose');

    await canvas.evaluate((element: HTMLTdsPopoverCanvasElement) => {
      element.tdsAriaLabel = 'Filter options';
      element.popoverId = 'filter-dialog';
    });
    expect(closeEvents).toHaveReceivedEventTimes(0);

    await page.getByRole('button', { name: 'menu' }).click();

    const dialog = page.getByRole('dialog', { name: 'Filter options' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('id', 'filter-dialog');

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(closeEvents).toHaveReceivedEventTimes(1);

    await canvas.evaluate((element: HTMLTdsPopoverCanvasElement) => element.close());
    expect(closeEvents).toHaveReceivedEventTimes(1);
  });

  test('make sure popover canvas shows after trigger button is pressed and content is displayed', async ({
    page,
  }) => {
    const triggerButton = page.getByRole('button');
    const popoverCanvasHeader = page.getByRole('heading');
    const popoverCanvasBody = page.getByText('Where you can put anything you want!', {
      exact: true,
    });
    const popoverCanvasLink = page.getByRole('link');
    await expect(triggerButton).toBeVisible();
    await expect(popoverCanvasHeader).toBeHidden();
    await expect(popoverCanvasBody).toBeHidden();
    await expect(popoverCanvasLink).toBeHidden();

    await triggerButton.click();
    await page.waitForChanges();

    await popoverCanvasHeader.waitFor({ state: 'visible' });
    await expect(popoverCanvasHeader).toBeVisible();
    await expect(popoverCanvasBody).toBeVisible();
    await expect(popoverCanvasLink).toBeVisible();
  });

  test('activating close method should close the dialog', async ({ page }) => {
    const triggerButton = page.getByRole('button');

    await triggerButton.click();
    await page.waitForChanges();

    const popoverCanvasHeader = page.getByRole('heading');
    const popoverCanvasBody = page.getByText('Where you can put anything you want!', {
      exact: true,
    });
    const popoverCanvasLink = page.getByRole('link');

    await expect(popoverCanvasHeader).toBeVisible();
    await expect(popoverCanvasBody).toBeVisible();
    await expect(popoverCanvasLink).toBeVisible();

    const closeButton = page.getByTestId('canvas-close-button');

    await closeButton.click();
    await page.waitForChanges();

    await expect(popoverCanvasHeader).toBeHidden();
    await expect(popoverCanvasBody).toBeHidden();
    await expect(popoverCanvasLink).toBeHidden();
  });
});
