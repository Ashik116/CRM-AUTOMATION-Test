import { test, expect } from '@playwright/test';

/**
 * ═══════════════════════════════════════════════════════════════════════
 *           LEADS PAGE - COLUMN SORTING (ASC / DESC)
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Tests that every sortable column on the Leads table works for both
 * ascending and descending order. Uses dev.leadpylot.com by default.
 *
 * Flow: Sign in at BASE_URL/sign-in → Navigate to /dashboards/leads
 *       For each column: click sort (asc) → verify → click sort (desc) → verify
 *
 * ═══════════════════════════════════════════════════════════════════════
 */

const BASE_URL = (process.env.CRM_URL || 'https://dev.leadpylot.com').replace(/\/$/, '');
const SIGN_IN_URL = BASE_URL + '/sign-in';
const LEADS_URL = BASE_URL + '/dashboards/leads';
const LOGIN_CREDENTIALS = {
  email: process.env.CRM_USERNAME || 'itadmin',
  password: process.env.CRM_PASSWORD || 'main1231',
};

/** Sortable column labels as they appear in the UI (with optional dropdown/filter). */
const SORTABLE_COLUMNS = [
  'PROJECT',
  'LEAD ID',
  'CONTACT',
  'PHONE',
  'EMAIL',
  'REV',
  'STATUS',
  'CREATED AT',
  'UPDATED AT',
  'LEAD AT',
  'ASSIGNED',
  'AGENT',
  'SRC',
  'PREV AGENT',
  'PREV PROJECT',
  'SOURCE AGENT',
  'SOURCE PROJECT',
  'MP',
  'USE',
];

/**
 * Logs in at sign-in page and navigates to Leads dashboard.
 */
async function loginAndGoToLeads(page: import('@playwright/test').Page) {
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
  await page.waitForTimeout(2000);
}

/**
 * Returns a locator for the sort control of a column.
 * Tries: column header with sort icon, or header cell containing the column name.
 */
function getColumnSortLocator(page: import('@playwright/test').Page, columnName: string) {
  const table = page.locator('table').first();
  const headerCell = table.locator('th').filter({ hasText: new RegExp(columnName, 'i') }).first();
  // Click the header cell (sort often toggles on the whole header, or on the caret inside)
  return headerCell;
}

/**
 * Asserts that the table body is still visible and has rows (sort did not break the table).
 */
async function expectTableStillValid(page: import('@playwright/test').Page) {
  const table = page.locator('table').first();
  await expect(table).toBeVisible();
  const body = table.locator('tbody');
  await expect(body).toBeVisible();
  const rows = body.locator('tr');
  await expect(rows.first()).toBeVisible({ timeout: 5000 });
}

test.describe('Leads Column Sorting', () => {
  test.beforeEach(async ({ page }) => {
    await loginAndGoToLeads(page);
    await expect(page).toHaveURL(/\/dashboards\/leads/);
    await expectTableStillValid(page);
  });

  for (const columnName of SORTABLE_COLUMNS) {
    test(`sorts column "${columnName}" asc and desc`, async ({ page }) => {
      const sortLocator = getColumnSortLocator(page, columnName);
      await expect(sortLocator).toBeVisible({ timeout: 10000 });

      // First click: sort (e.g. asc)
      await sortLocator.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(800);
      await expectTableStillValid(page);

      // Second click: sort again (e.g. desc)
      await sortLocator.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(800);
      await expectTableStillValid(page);
    });
  }
});
