import { test, expect } from '@playwright/test';

/**
 * ═══════════════════════════════════════════════════════════════════════
 *           OFFERS PAGE - COLUMN SORTING (ASC / DESC) — BIG SCREEN
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Flow: Login once → go to dashboard/leads → navigate to offers page →
 *       then test each sortable column one by one (asc then desc).
 *       No re-login or re-navigation between columns.
 *
 * Runs at 1920x1080 viewport so all table columns are visible (no responsive
 * hiding). Scrolls each column into view before sorting (handles horizontal scroll).
 *
 * Base URL: https://dev.leadpylot.com
 * Offer page: https://dev.leadpylot.com/dashboards/offers
 *
 * ═══════════════════════════════════════════════════════════════════════
 */

const BASE_URL = (process.env.CRM_URL || 'https://dev.leadpylot.com').replace(/\/$/, '');
const SIGN_IN_URL = BASE_URL + '/sign-in';
const LEADS_URL = BASE_URL + '/dashboards/leads';
const OFFERS_URL = BASE_URL + '/dashboards/offers';

const LOGIN_CREDENTIALS = {
  email: process.env.CRM_USERNAME || 'itadmin',
  password: process.env.CRM_PASSWORD || 'main1231',
};

/** Sortable column labels as they appear in the Offers table (from UI). */
const SORTABLE_COLUMNS = [
  'AGENT',
  'PROJECT',
  'STATUS',
  'LEAD ID',
  'LEAD',
  'LEAD EMAIL',
  'CALL',
  'PHONE',
  'BANK',
  'DLN',
  'AMOUNT',
  'RATE',
  'SCORE',
  'SOURCE',
  'OFFER ID',
  'CONTACT',
  'VALUE',
  'CREATED AT',
  'UPDATED AT',
  'ORG',
  'TYPE',
  'ASSIGNED',
  'TITLE',
  'SEND',
  'OFFER',
];

/**
 * Logs in at sign-in page, then goes to dashboard/leads, then to offers page.
 * Called once; no repeated login or navigation.
 */
async function loginAndGoToLeadsThenOffers(page: import('@playwright/test').Page) {
  await page.goto(SIGN_IN_URL);
  await page.waitForLoadState('domcontentloaded');

  const emailField = page.getByPlaceholder('Email');
  await expect(emailField).toBeVisible({ timeout: 10000 });

  await emailField.fill(LOGIN_CREDENTIALS.email);
  await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();

  await page.waitForURL('**/dashboards/**', { timeout: 15000 });
  await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible({ timeout: 10000 });

  await page.goto(LEADS_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);

  await page.goto(OFFERS_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
}

const BIG_SCREEN_VIEWPORT = { width: 1920, height: 1080 };

function getColumnSortLocator(page: import('@playwright/test').Page, columnName: string) {
  const table = page.locator('table').first();
  return table.locator('th').filter({ hasText: new RegExp(columnName, 'i') }).first();
}

/** Scroll column into view (for horizontally scrollable tables) then ensure it's visible. */
async function scrollColumnIntoViewAndClick(
  page: import('@playwright/test').Page,
  sortLocator: ReturnType<typeof getColumnSortLocator>,
) {
  await sortLocator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await sortLocator.click();
}

async function expectTableStillValid(page: import('@playwright/test').Page) {
  const table = page.locator('table').first();
  await expect(table).toBeVisible();
  const body = table.locator('tbody');
  await expect(body).toBeVisible();
  const rows = body.locator('tr');
  await expect(rows.first()).toBeVisible({ timeout: 5000 });
}

test.describe('Offers Column Sorting', () => {
  test.use({ viewport: BIG_SCREEN_VIEWPORT });

  test('login once, go to leads then offers, then sort each column asc and desc', async ({ page }) => {
    await page.setViewportSize(BIG_SCREEN_VIEWPORT);
    await loginAndGoToLeadsThenOffers(page);
    await expect(page).toHaveURL(/\/dashboards\/offers/);
    await expectTableStillValid(page);

    let sortedCount = 0;
    for (const columnName of SORTABLE_COLUMNS) {
      const sortLocator = getColumnSortLocator(page, columnName);

      const count = await sortLocator.count();
      if (count === 0) {
        test.info().annotations.push({
          type: 'skip-column',
          description: `Column "${columnName}" not found, skipping`,
        });
        continue;
      }

      await sortLocator.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const isVisible = await sortLocator.isVisible().catch(() => false);
      if (!isVisible) {
        test.info().annotations.push({
          type: 'skip-column',
          description: `Column "${columnName}" not visible after scroll, skipping`,
        });
        continue;
      }

      await scrollColumnIntoViewAndClick(page, sortLocator);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(800);
      await expectTableStillValid(page);

      await scrollColumnIntoViewAndClick(page, sortLocator);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(800);
      await expectTableStillValid(page);
      sortedCount++;
    }

    expect(sortedCount, 'At least one sortable column should have been tested').toBeGreaterThan(0);
  });
});
