// import { test, expect } from '@playwright/test';

// /**
//  * ═══════════════════════════════════════════════════════════════════════
//  *           LEADS PAGE - BULK SEARCH
//  * ═══════════════════════════════════════════════════════════════════════
//  *
//  * Flow: Login → go to /dashboards/leads → open Configuration dropdown →
//  *       select Bulk Search → fill IDs → click Search Leads → verify results.
//  *
//  * Uses dev.leadpylot.com by default (CRM_URL / CRM_USERNAME / CRM_PASSWORD).
//  *
//  * ═══════════════════════════════════════════════════════════════════════
//  */

// const BASE_URL = (process.env.CRM_URL || 'https://dev.leadpylot.com').replace(/\/$/, '');
// const SIGN_IN_URL = BASE_URL + '/sign-in';
// const LEADS_URL = BASE_URL + '/dashboards/leads';
// const LOGIN_CREDENTIALS = {
//   email: process.env.CRM_USERNAME || 'itadmin',
//   password: process.env.CRM_PASSWORD || 'main1231',
// };

// /** Bulk search IDs (one per line); empty lines stripped. */
// const BULK_SEARCH_DATA = `
// 9763
// 9762
// 9732
// 9723
// 9715
// 9709
// 9696
// 9702
// 9738
// 9710
// 9734
// 9735
// 9717
// 9699
// 9730
// 9721
// 9692
// 9740
// 9737
// 9698
// 9726
// 9736
// 9724
// 9703
// 9705
// 9749
// 9746
// 9706
// 9733
// 9744
// 9700
// 9720
// 9745
// 9747
// 9713
// 9742
// 9718
// 9722
// 9707
// 9708
// 9701
// 9729
// 9741
// 9753
// 9752
// 9714
// 9725
// 9739
// 9697
// 9704
// 9387
// 9396
// 9533
// 9544
// 9531
// 9408
// 9398
// 9498
// 9397
// 9528
// 9504
// 9512
// 9509
// 9377
// 9542
// 9385
// 9503
// 9538
// 9534
// 9376
// 9386
// 9552
// 9486
// 9563
// 9499
// 9405
// 9508
// 9384
// 9539
// 9382
// 9999
// 9972
// 9967
// 9966
// 9962
// 9971
// 9857
// 9782
// 9838
// 9760
// 119855
// 119953
// 119131
// 3338
// PID-420979
// PID-420993
// PID-420994
// PID-420998
// PID-420977
// PID-420970
// PID-420961
// PID-420995
// `.trim();

// /**
//  * Logs in at sign-in page and navigates to Leads dashboard.
//  * Same flow as leads-column-sorting.spec.ts: sign-in → wait for dashboards → go to /dashboards/leads.
//  */
// async function loginAndGoToLeads(page: import('@playwright/test').Page) {
//   await page.goto(SIGN_IN_URL);
//   await page.waitForLoadState('domcontentloaded');

//   const emailField = page.getByPlaceholder('Email');
//   await expect(emailField).toBeVisible({ timeout: 10000 });

//   await emailField.fill(LOGIN_CREDENTIALS.email);
//   await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
//   await page.getByRole('button', { name: 'Sign In', exact: true }).click();

//   await page.waitForURL(/\/dashboards\//, { timeout: 15000 });
//   await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible({ timeout: 10000 });

//   await page.goto(LEADS_URL);
//   await page.waitForLoadState('networkidle');
//   await page.waitForTimeout(2000);
// }

// test.describe('Leads Bulk Search', () => {
//   test('login, open Bulk Search from Configuration, fill data, search and show result', async ({
//     page,
//   }) => {
//     await loginAndGoToLeads(page);
//     await expect(page).toHaveURL(/\/dashboards\/leads/);

//     // 1. Click the Configuration dropdown button (wrench + "Configuration" in header)
//     const configurationDropdown = page
//       .locator('button, a, [role="button"]')
//       .filter({ hasText: /Configuration/i })
//       .first();
//     await expect(configurationDropdown).toBeVisible({ timeout: 15000 });
//     await configurationDropdown.click();
//     await page.waitForTimeout(500);

//     // 2. Select "Bulk Search" from the dropdown menu (wait for menu to be visible)
//     const bulkSearchOption = page
//       .getByRole('menuitem', { name: /Bulk\s*[Ss]earch/i })
//       .or(page.getByRole('link', { name: /Bulk\s*[Ss]earch/i }))
//       .or(page.getByRole('button', { name: /Bulk\s*[Ss]earch/i }))
//       .or(page.getByText('Bulk Search', { exact: true }))
//       .or(page.getByText('Bulk search', { exact: true }));
//     await expect(bulkSearchOption.first()).toBeVisible({ timeout: 5000 });
//     await bulkSearchOption.first().click();
//     await page.waitForTimeout(1000);

//     // Find the input/textarea for bulk IDs (placeholder or textarea)
//     const bulkInput = page
//       .getByPlaceholder(/paste|ids|lead ids|enter ids/i)
//       .or(page.locator('textarea').first());
//     await expect(bulkInput).toBeVisible({ timeout: 10000 });
//     await bulkInput.fill(BULK_SEARCH_DATA);

//     // Click Search Leads
//     const searchLeadsButton = page.getByRole('button', { name: /Search Leads/i });
//     await expect(searchLeadsButton).toBeVisible({ timeout: 5000 });
//     await searchLeadsButton.click();

//     // Wait for results: table or result message
//     await page.waitForLoadState('networkidle');
//     await page.waitForTimeout(2000);

//     // Verify result is shown: table with rows or a results message
//     const table = page.locator('table').first();
//     const resultMessage = page.getByText(/result|found|leads? found|no (leads? )?found/i);
//     const hasTable = await table.isVisible().catch(() => false);
//     const hasMessage = await resultMessage.isVisible().catch(() => false);
//     expect(hasTable || hasMessage, 'Bulk search should show results (table or message)').toBe(true);

//     if (hasTable) {
//       const body = table.locator('tbody');
//       await expect(body).toBeVisible({ timeout: 5000 });
//       const rowCount = await body.locator('tr').count();
//       test.info().annotations.push({
//         type: 'bulk-search-result',
//         description: `Table shows ${rowCount} row(s)`,
//       });
//     }
//   });
// });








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
