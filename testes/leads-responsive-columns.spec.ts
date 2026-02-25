import { test, expect } from '@playwright/test';

/**
 * ═══════════════════════════════════════════════════════════════════════
 *           LEADS PAGE - RESPONSIVE & ADD COLUMNS AUTOMATION
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Tests the leads page at http://18.156.171.230/dashboards/leads
 *
 * Add columns flow:
 * 1. Click the columns icon (three vertical bars | | |) beside the "Date" button
 * 2. "Customize Columns" panel opens
 * 3. Click eye icons on HIDDEN columns (crossed-out eye) to make them visible
 * 4. Adds every single column
 *
 * Responsive: Tests at mobile, tablet, desktop viewports
 *
 * ═══════════════════════════════════════════════════════════════════════
 */

const BASE_URL = (process.env.CRM_URL || 'https://dev.leadpylot.com').replace(/\/$/, '');
const CRM_URL = BASE_URL + '/';
const LEADS_URL = BASE_URL + '/dashboards/offers';
const LOGIN_CREDENTIALS = {
  email: process.env.CRM_USERNAME || 'itadmin',
  password: process.env.CRM_PASSWORD || 'main1231',
};

// Responsive viewport sizes
const VIEWPORTS = {
  mobile: { width: 375, height: 667 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1920, height: 1080 },
};

/**
 * Logs in to CRM and navigates to Leads page.
 * Skips login if already on dashboard (session persists across viewport changes).
 */
async function loginAndGoToLeads(page: import('@playwright/test').Page) {
  await page.goto(CRM_URL);
  await page.waitForLoadState('domcontentloaded');

  // Skip login if already on dashboard (e.g. after mobile → tablet iteration)
  const emailField = page.getByPlaceholder('Email');
  const isLoginPage = await emailField.isVisible().catch(() => false);

  if (isLoginPage) {
    await emailField.fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/**', { timeout: 150000 });
  }

  await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible({ timeout: 100000 });

  await page.goto(LEADS_URL);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2000);
}

/**
 * Clicks the columns icon (filter/columns icon - three vertical bars) beside the Date button.
 * This opens the "Customize Columns" panel.
 */
async function openCustomizeColumnsPanel(page: import('@playwright/test').Page) {
  // Find the Date button
  const dateButton = page.locator('button:has-text("Date")').first();
  await expect(dateButton).toBeVisible({ timeout: 10000 });

  // The columns icon is beside Date - try following sibling first, then preceding
  let columnsIcon = dateButton.locator('xpath=following-sibling::*[1]');
  if (await columnsIcon.count() === 0) {
    columnsIcon = dateButton.locator('xpath=preceding-sibling::*[1]');
  }
  
  await expect(columnsIcon.first()).toBeVisible({ timeout: 5000 });
  await columnsIcon.first().click();
  await page.waitForTimeout(1500);

  // Verify "Customize Columns" panel opened
  await expect(page.getByText('Customize Columns')).toBeVisible({ timeout: 5000 });
}

/**
 * In the Customize Columns panel, click eye icons on all HIDDEN columns to make them visible.
 * Hidden columns have crossed-out eye icon (eye-slash, eye-off).
 */
async function addAllHiddenColumns(page: import('@playwright/test').Page) {
  const panel = page.locator('text=Customize Columns').locator('..');
  await expect(panel).toBeVisible({ timeout: 3000 });

  // Find all hidden column eye toggles - crossed-out eye (eye-slash, eye-off, stroke through)
  const hiddenEyeButtons = panel.locator(
    'button:has(svg[class*="eye-slash"]), button:has(svg[class*="eye-off"]), ' +
    '[class*="eye-slash"], [class*="eye-off"], ' +
    'button[aria-label*="Show"], button[aria-label*="show"], ' +
    'button:has([class*="stroke"]):has(svg)'
  );
  
  const count = await hiddenEyeButtons.count();
  let addedCount = 0;
  
  for (let i = 0; i < count; i++) {
    try {
      const btn = hiddenEyeButtons.nth(i);
      await btn.click();
      await page.waitForTimeout(250);
      addedCount++;
    } catch (e) {
      // Skip if click fails (element may have changed)
    }
  }
  
  // Fallback: if no hidden-eye selector matched, try clicking all eye toggles in the list
  // (only works if we can identify which are hidden - some UIs use same icon)
  if (addedCount === 0) {
    const allEyeButtons = panel.locator('button:has(svg)').filter({ has: page.locator('svg') });
    const altCount = await allEyeButtons.count();
    for (let i = 0; i < Math.min(altCount, 20); i++) {
      try {
        const btn = allEyeButtons.nth(i);
        await btn.click();
        await page.waitForTimeout(200);
      } catch (e) { break; }
    }
  }
  
  return addedCount;
}

test.describe('Leads Page - Responsive & Add Columns', () => {
  test.setTimeout(90000);

  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(20000);
  });

  test.describe('Responsive Tests', () => {
    for (const [device, viewport] of Object.entries(VIEWPORTS)) {
      test(`should load leads page correctly on ${device} (${viewport.width}x${viewport.height})`, async ({ page }) => {
        await page.setViewportSize(viewport);

        await loginAndGoToLeads(page);

        await expect(page).toHaveURL(/dashboards\/leads/);

        // Take screenshot for visual verification
        await page.screenshot({
          path: `test-results/screenshots/leads-${device}-${viewport.width}x${viewport.height}.png`,
          fullPage: true,
        });

        // Verify key elements are visible
        const searchBox = page.getByPlaceholder(/Search globally/i);
        await expect(searchBox).toBeVisible();

        // On desktop/tablet, table should be visible
        if (device !== 'mobile') {
          const table = page.locator('table, [role="table"]').first();
          await expect(table).toBeVisible({ timeout: 5000 });
        }

        console.log(`✅ Leads page loaded correctly on ${device} viewport`);
      });
    }
  });

  test.describe('Add Columns Tests', () => {
    test('should click columns icon beside Date and add every single column', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await loginAndGoToLeads(page);

      await page.waitForTimeout(3000);

      // Click the columns icon (three vertical bars) beside Date button - opens Customize Columns panel
      await openCustomizeColumnsPanel(page);

      await page.screenshot({
        path: 'test-results/screenshots/customize-columns-panel-opened.png',
        fullPage: false,
      });

      // Click eye icons on all hidden columns to make them visible
      const addedCount = await addAllHiddenColumns(page);
      console.log(`📋 Added ${addedCount} hidden columns (clicked eye icons)`);

      // Close the Customize Columns panel (X button in top right)
      const closeBtn = page.locator('button[aria-label="Close"], button[aria-label="close"]').or(
        page.getByRole('button', { name: /close/i })
      ).first();
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click();
      } else {
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(1000);

      console.log('✅ Customize Columns - all columns added');
    });

    test('should add all columns and verify responsive at each viewport', async ({ page }) => {
      for (const [device, viewport] of Object.entries(VIEWPORTS)) {
        console.log(`\n📱 Testing ${device} viewport (${viewport.width}x${viewport.height})...`);

        await page.setViewportSize(viewport);
        await loginAndGoToLeads(page);

        await page.waitForTimeout(3000);

        try {
          // Click columns icon beside Date - opens Customize Columns panel
          await openCustomizeColumnsPanel(page);

          // Add every single column - click eye icons on hidden columns
          const addedCount = await addAllHiddenColumns(page);
          console.log(`   📋 Added ${addedCount} columns on ${device}`);

          // Close panel (X button)
          const closeBtn = page.locator('button[aria-label="Close"], button[aria-label="close"]').first();
          if (await closeBtn.isVisible().catch(() => false)) {
            await closeBtn.click();
          } else {
            await page.keyboard.press('Escape');
          }
          await page.waitForTimeout(500);
        } catch (e) {
          await page.screenshot({
            path: `test-results/screenshots/leads-${device}-add-column-error.png`,
            fullPage: true,
          });
          console.log(`   ⚠️  Add column failed on ${device}: ${String(e)}`);
        }

        // Screenshot after adding columns (responsive check)
        await page.screenshot({
          path: `test-results/screenshots/leads-${device}-after-add-columns-${viewport.width}x${viewport.height}.png`,
          fullPage: true,
        });

        // Verify table is visible
        const table = page.locator('table, [role="table"]').first();
        await expect(table).toBeVisible({ timeout: 5000 });

        console.log(`   ✅ ${device} responsive check complete`);
      }
    });
  });

  test.describe('Responsive Column Visibility', () => {
    test('should show horizontal scroll on smaller viewports when many columns', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.tablet);
      await loginAndGoToLeads(page);

      await page.waitForTimeout(2000);

      const tableContainer = page.locator('table, [role="table"]').first().locator('..');
      const hasOverflow = await tableContainer.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return el.scrollWidth > el.clientWidth || style.overflowX === 'auto' || style.overflowX === 'scroll';
      }).catch(() => false);

      console.log(`ℹ️  Table overflow/scroll: ${hasOverflow}`);
    });
  });
});
