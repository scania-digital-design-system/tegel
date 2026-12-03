import { test } from '@stencil/playwright';
import { expect, type Locator } from '@playwright/test';
import {
  getTestDescribeText,
  setupPage,
  testConfigurations,
} from '../../../../../../utils/testConfiguration';

declare global {
  interface Window {
    acceptFilterChanges: boolean;
    filterEvents: { tableId: string; columnKey: string; selectedValues: string[] }[];
  }
}

const componentTestPath = 'src/components/table/table/test/column-filtering/inline-menu/index.html';

testConfigurations.withModeVariantsAndBrands.forEach((config) => {
  test.describe(getTestDescribeText(config, 'table-inline-filtering'), () => {
    test.beforeEach(async ({ page }) => {
      await setupPage(page, config, componentTestPath, 'tds-table');

      await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
      await expect(page.getByRole('button', { name: 'Filter Station' })).toBeVisible();
    });

    test('renders the table with filters closed', async ({ page }) => {
      await page.mouse.move(0, 0);
      await expect(page).toHaveScreenshot({ maxDiffPixels: 0 });
    });

    test('renders the table with a filter open', async ({ page }) => {
      await page.getByRole('button', { name: 'Filter Station' }).click();
      await expect(page.getByRole('dialog', { name: 'Station', exact: true })).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(page).toHaveScreenshot({ maxDiffPixels: 0 });
    });
  });
});
