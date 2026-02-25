import { test, expect } from '@playwright/test';

// Configuration from .env (loaded via playwright.config.ts)
const BASE_URL = (process.env.CRM_URL || 'http://18.156.171.230/').replace(/\/$/, '');
const CRM_URL = BASE_URL + '/';
const KANBAN_URL = BASE_URL + '/dashboards/kanban';
const LOGIN_CREDENTIALS = {
  email: process.env.CRM_USERNAME || 'itadmin',
  password: process.env.CRM_PASSWORD || 'main1231',
};
const BOARD_NAME = /Test Kanban Board|test kanban board/i;
const TASKS_PER_LIST = 50;

/**
 * Logs in to CRM and navigates to Kanban page
 */
async function loginAndGoToKanban(page: import('@playwright/test').Page) {
  // 1. Go to login page
  await page.goto(CRM_URL);
  await page.waitForLoadState('networkidle');

  // 2. Wait for login form to be visible
  await expect(page.getByPlaceholder('Email')).toBeVisible({ timeout: 10000 });

  // 3. Fill credentials and login
  await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
  await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();

  // 4. Wait for successful login - must land on dashboard
  await page.waitForURL('**/dashboards/**');
  await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible({ timeout: 10000 });

  // 5. Navigate to Kanban
  await page.goto(KANBAN_URL);
  await page.waitForLoadState('networkidle');

  // 6. Wait for Kanban to load
  await page.waitForTimeout(3000);
}

/**
 * Selects the "kanban scalling" board from the dropdown
 */
async function selectKanbanScallingBoard(page: import('@playwright/test').Page) {
  // Click board dropdown trigger (div with board name, max-width 200-250px, has chevron)
  const boardTrigger = page.locator('div[class*="max-w-[200px]"], div[class*="max-w-[250px]"]')
    .filter({ has: page.locator('span') })
    .filter({ has: page.locator('svg') })
    .first();
  await boardTrigger.click();
  await page.waitForTimeout(500);

  // Click the board option "kanban scalling" in the dropdown menu
  await page.getByText(BOARD_NAME).first().click();
  await page.waitForTimeout(2000); // Wait for board to load
}

/**
 * Adds a single task to a list by list title (e.g. "Stuck", "In Review")
 */
async function addTaskToList(
  page: import('@playwright/test').Page,
  listTitle: string,
  taskTitle: string
) {
  // Find the list column that contains this list title in its header
  const listColumn = page.locator('[class*="w-[310px]"]').filter({
    has: page.getByRole('heading', { name: listTitle }),
  }).first();

  await expect(listColumn).toBeVisible({ timeout: 5000 });

  // Click "Add Task" button - use the bottom one (last) which shows the form
  const addTaskBtns = listColumn.getByRole('button', { name: 'Add Task' });
  await addTaskBtns.last().click();
  await page.waitForTimeout(300);

  // Fill task title - the form has placeholder "Enter a title..."
  const titleInput = listColumn.getByPlaceholder('Enter a title...');
  await titleInput.fill(taskTitle);
  await page.waitForTimeout(200);

  // Click Save button
  const saveBtn = listColumn.getByRole('button', { name: 'Save' });
  await saveBtn.click();

  // Wait for task to be created (API call)
  await page.waitForTimeout(800);
}

test.describe('Kanban Bulk Tasks', () => {
  test.setTimeout(300000); // 5 minutes for 100 tasks

  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(20000);
  });

  test('add 50 tasks to Stuck and 50 to In Review in kanban scalling board', async ({ page }) => {
    // 1. Login and go to Kanban
    await loginAndGoToKanban(page);

    // 2. Select "kanban scalling" board
    await selectKanbanScallingBoard(page);

    // 3. Verify lists are visible - use .first() to avoid strict mode violation
    await expect(page.getByRole('heading', { name: 'Not Started' }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'In Planning' }).first()).toBeVisible({ timeout: 5000 });

    // 4. Add 50 tasks to Stuck list
    for (let i = 1; i <= TASKS_PER_LIST; i++) {
      await addTaskToList(page, 'Not Started', `Not Started Task ${i}`);
      if (i % 10 === 0) {
        console.log(`Added ${i}/${TASKS_PER_LIST} tasks to Not Started`);
      }
    }
    console.log('✅ Added 50 tasks to Not Started list');

    // 5. Add 50 tasks to In Review list
    for (let i = 1; i <= TASKS_PER_LIST; i++) {
      await addTaskToList(page, 'In Planning', `In Planning Task ${i}`);
      if (i % 10 === 0) {
        console.log(`Added ${i}/${TASKS_PER_LIST} tasks to In Planning`);
      }
    }
    console.log('✅ Added 50 tasks to In Planning list');

    // 6. Final verification - both lists should have many tasks
    const notStartedTasks = page.locator('text=/Not Started Task \\d+/');
    const inPlanningTasks = page.locator('text=/In Planning Task \\d+/');
    const notStartedCount = await notStartedTasks.count();
    const inPlanningCount = await inPlanningTasks.count();

    expect(notStartedCount).toBeGreaterThanOrEqual(TASKS_PER_LIST - 2);
    expect(inPlanningCount).toBeGreaterThanOrEqual(TASKS_PER_LIST - 2);

    console.log(`✅ Test complete: ${notStartedCount} tasks in Not Started, ${inPlanningCount} tasks in In Planning`);
  });
});
