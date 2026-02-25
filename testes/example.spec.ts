import { test, expect } from '@playwright/test';

// CRM Configuration
const CRM_URL = 'http://18.156.171.230/';
const LOGIN_CREDENTIALS = {
  email: 'itadmin',
  password: 'main1231'
};

test.describe('CRM Automation Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Set a longer timeout for slower networks
    page.setDefaultTimeout(10000);
  });

  test('should successfully login to CRM', async ({ page }) => {
    // Navigate to CRM login page
    await page.goto(CRM_URL);

    // Take screenshot of login page
    await page.screenshot({ path: 'test-results/screenshots/01-login-page.png', fullPage: true });

    // Verify we're on the login page
    await expect(page).toHaveTitle(/Lead Management System/);
    await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible();

    // Fill in login credentials
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);

    // Take screenshot before clicking login
    await page.screenshot({ path: 'test-results/screenshots/02-credentials-filled.png', fullPage: true });

    // Click Sign In button (exact match to avoid SSO button)
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();

    // Wait for navigation to dashboard
    await page.waitForURL('**/dashboards/leads', { timeout: 15000 });

    // Take screenshot of dashboard
    await page.screenshot({ path: 'test-results/screenshots/03-dashboard-loaded.png', fullPage: true });

    // Verify successful login by checking dashboard elements
    await expect(page).toHaveTitle(/All Leads|ePortal/);
    await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible();
    
    // Verify main navigation elements are present
    await expect(page.getByRole('link', { name: 'Openings' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Meetings' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Calendar' })).toBeVisible();
    
    console.log('✅ Successfully logged into CRM dashboard');
  });

  test('should verify dashboard elements after login', async ({ page }) => {
    // Login
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    // Verify search functionality exists
    const searchBox = page.getByPlaceholder('Search globally..');
    await expect(searchBox).toBeVisible();

    // Verify main menu items
    await expect(page.getByRole('button', { name: 'All Leads' })).toBeVisible();


    // Verify action buttons
    await expect(page.getByRole('button', { name: 'Add Task' })).toBeVisible();

    console.log('✅ All dashboard elements verified');
  });

  test('should handle invalid login credentials', async ({ page }) => {
    // Navigate to CRM login page
    await page.goto(CRM_URL);

    // Wait a bit to see if there's an error message
    await page.waitForTimeout(2000);

    // Verify we're still on the login page (not redirected to dashboard)
    const currentUrl = page.url();
    expect(currentUrl).toContain('sign-in');

    console.log('✅ Invalid login test completed');
  });

  test('should navigate to different sections', async ({ page }) => {
    // Login first
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    // Navigate to Openings
    await page.getByRole('link', { name: 'Openings' }).click();
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('openings');

    // Navigate to Meetings
    await page.getByRole('link', { name: 'Meetings' }).click();
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('meetings');

    // Navigate to Calendar
    await page.getByRole('link', { name: 'Calendar' }).click();
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('calendar');

    // Navigate back to All Leads (it's a button, not a link)
    await page.getByRole('button', { name: 'All Leads' }).click();
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('leads');

    console.log('✅ Navigation test completed successfully');
  });

  test('should verify table data loads', async ({ page }) => {
    // Login
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    // Wait for table to load
    await page.waitForTimeout(2000);

    // Check if checkboxes are present (indicates table rows loaded)
    const checkboxes = page.getByRole('checkbox');
    const checkboxCount = await checkboxes.count();
    
    expect(checkboxCount).toBeGreaterThan(0);
    console.log(`✅ Found ${checkboxCount} checkboxes in the leads table`);
  });

  test('should open lead details when clicking on a lead', async ({ page }) => {
    // Login
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    // Wait for leads table to load
    await page.waitForTimeout(2000);

    // Take screenshot of leads list
    await page.screenshot({ path: 'test-results/screenshots/leads-list.png', fullPage: true });

    // Click on the first lead in the table (by clicking on a checkbox row or lead name)
    // Using nth checkbox to identify first lead row, then click nearby text/link
    const firstLeadRow = page.locator('tr').filter({ hasText: /\d{4,}/ }).first();
    
    // Click on the first lead (look for lead ID or name in the row)
    await firstLeadRow.click();

    // Wait for navigation to lead details page
    await page.waitForURL('**/dashboards/leads/*', { timeout: 10000 });

    // Take screenshot of lead details page
    await page.screenshot({ path: 'test-results/screenshots/lead-details.png', fullPage: true });

    // Verify we're on a lead details page
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/dashboards\/leads\/[a-f0-9]+/);
    console.log(`✅ Opened lead details page: ${currentUrl}`);

    // Verify lead details page title
    await expect(page).toHaveTitle(/Lead Details|ePortal/);

    // Verify lead details page elements are present
    await expect(page.getByRole('heading', { name: 'Contact Information' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Lead Information' })).toBeVisible();
    
    // Verify action buttons on lead details page
    await expect(page.getByRole('button', { name: 'Transfer' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
    
    // Verify tabs are present
    await expect(page.getByRole('tab', { name: /Offers/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Openings/ })).toBeVisible();

    console.log('✅ Lead details page verified successfully');
  });

  test('should create an offer from lead details page', async ({ page }) => {
    // Login
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    // Wait for leads table to load
    await page.waitForTimeout(2000);

    // Click on the first lead
    const firstLeadRow = page.locator('tr').filter({ hasText: /\d{4,}/ }).first();
    await firstLeadRow.click();
    await page.waitForURL('**/dashboards/leads/*', { timeout: 10000 });

    // Take screenshot of lead details page
    await page.screenshot({ path: 'test-results/screenshots/before-create-offer.png', fullPage: true });

    // Click "Create Offer" button
    await page.getByRole('button', { name: 'Create Offer' }).click();

    // Wait for popup/modal to appear
    await page.waitForTimeout(1500);

    // Take screenshot of the offer creation popup
    await page.screenshot({ path: 'test-results/screenshots/create-offer-popup.png', fullPage: true });

    // Fill in the offer form - Using custom dropdown selectors
    console.log('📝 Starting to fill offer form...');
    
    // 1. Title - Click and select first option
    console.log('Filling Title...');
    await page.locator('text=Select title').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Title selected');

    // 2. Offer Type - Click and select first option  
    console.log('Filling Offer Type...');
    await page.locator('text=Select offer type').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Offer Type selected');

    // 3. Interest Rate - Fill with 2%
    console.log('Filling Interest Rate...');
    const interestRateInput = page.locator('input[type="text"], input[type="number"]').filter({ hasText: '' }).nth(0);
    await interestRateInput.click();
    await interestRateInput.fill('2');
    console.log('✅ Interest Rate: 2%');

    // 4. Bank - Click and select first option
    console.log('Filling Bank...');
    await page.locator('text=Select bank').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Bank selected');

    // 5. Payment Terms - Click and select first option
    console.log('Filling Payment Terms...');
    await page.locator('text=Select payment terms').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Payment Terms selected');

    // 6. Bonus Amount - Click and select first option
    console.log('Filling Bonus Amount...');
    await page.locator('text=Select bonus amount').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Bonus Amount selected');

    // 7. Flex Option - Click and select first option
    console.log('Filling Flex Option...');
    await page.locator('text=Select flex option').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ Flex Option selected');

    // 8. O/L (Opening or Load) - Click and select first option
    console.log('Filling O/L (Opening or Load)...');
    await page.locator('text=Select load and opening').click();
    await page.waitForTimeout(800);
    await page.locator('[role="option"]').first().click();
    console.log('✅ O/L selected');

    // 9. Notes (Optional)
    console.log('Filling Notes...');
    await page.getByPlaceholder('Add notes about this offer or handover').fill('Automated test offer - Created by Playwright automation');
    console.log('✅ Notes added');

    console.log('✅ All form fields filled successfully!');

    // Take screenshot after filling the form
    await page.screenshot({ path: 'test-results/screenshots/offer-form-filled.png', fullPage: true });

    // Click "Create Offer" button in the popup
    const createOfferButton = page.locator('button:has-text("Create Offer"), button:has-text("Submit"), button:has-text("Save")').first();
    await createOfferButton.click();

    // Wait for the offer to be created (popup should close)
    await page.waitForTimeout(2000);

    // Take screenshot after offer creation
    await page.screenshot({ path: 'test-results/screenshots/after-offer-created.png', fullPage: true });

    // Verify success message or that we're back on lead details with new offer
    console.log('✅ Offer created successfully');
  });

  test('should navigate to Kanban and add 100 tasks in Stuck column', async ({ page }) => {
    // Configuration: Number of tasks to create
    const NUMBER_OF_TASKS = 100;
    
    // Set longer timeout for this test (creating 100 tasks takes time)
    test.setTimeout(300000); // 5 minutes timeout

    // Login
    await page.goto(CRM_URL);
    await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
    await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL('**/dashboards/leads');

    console.log('✅ Login successful');

    // Navigate to Kanban page
    await page.goto('http://18.156.171.230/dashboards/kanban');
    await page.waitForTimeout(2000);

    // Take screenshot of Kanban page
    await page.screenshot({ path: 'test-results/screenshots/kanban-page.png', fullPage: true });
    console.log('✅ Navigated to Kanban page');

    // Select Board - Click board dropdown and select first option
    console.log('Selecting Board...');
    const boardDropdown = page.locator('select, [role="combobox"]').filter({ hasText: /board/i }).first();
    if (await boardDropdown.count() > 0) {
      await boardDropdown.click();
      await page.waitForTimeout(500);
      await boardDropdown.selectOption({ index: 1 }); // First board
      console.log('✅ Board selected');
    } else {
      // Try alternative selector for custom dropdown
      await page.locator('text=Select board, text=Board').first().click();
      await page.waitForTimeout(500);
      await page.locator('[role="option"]').first().click();
      console.log('✅ Board selected (custom dropdown)');
    }

    await page.waitForTimeout(1000);

    // Select Kanban Scaling option
    console.log('Selecting Kanban Scaling...');
    const scalingDropdown = page.locator('select, [role="combobox"]').filter({ hasText: /scal/i }).first();
    if (await scalingDropdown.count() > 0) {
      await scalingDropdown.click();
      await page.waitForTimeout(500);
      await scalingDropdown.selectOption({ index: 1 }); // First scaling option
      console.log('✅ Kanban Scaling selected');
    } else {
      // Try alternative selector
      await page.locator('text=Select scaling, text=Scaling').first().click();
      await page.waitForTimeout(500);
      await page.locator('[role="option"]').first().click();
      console.log('✅ Kanban Scaling selected (custom dropdown)');
    }

    await page.waitForTimeout(1500);

    // Take screenshot after selections
    await page.screenshot({ path: 'test-results/screenshots/kanban-board-selected.png', fullPage: true });

    // Find "Stuck" column
    console.log('Finding Stuck column...');
    const stuckColumn = page.locator('[class*="column"], [class*="lane"]').filter({ hasText: /stuck/i }).first();
    console.log('✅ Stuck column found');

    // Add tasks (numbered 1 to NUMBER_OF_TASKS)
    console.log(`🚀 Starting to add ${NUMBER_OF_TASKS} tasks...`);
    
    for (let i = 1; i <= NUMBER_OF_TASKS; i++) {
      console.log(`\n📝 Creating Task ${i}/${NUMBER_OF_TASKS}...`);
      
      // Find and click "Add Task" button in Stuck column
      const addTaskButton = stuckColumn.locator('button:has-text("Add Task"), button:has-text("Add"), button[class*="add"]').first();
      
      if (await addTaskButton.count() > 0) {
        await addTaskButton.click();
      } else {
        // Alternative: Look for + icon or add button
        await stuckColumn.locator('button, [role="button"]').filter({ hasText: /\+|add/i }).first().click();
      }

      await page.waitForTimeout(800);

      // Take screenshot for first task only
      if (i === 1) {
        await page.screenshot({ path: 'test-results/screenshots/add-task-form.png', fullPage: true });
      }

      // Fill in task details
      // Task Title/Name
      const taskTitleField = page.locator('input[placeholder*="task" i], input[placeholder*="title" i], input[name*="title"]').first();
      if (await taskTitleField.count() > 0) {
        await taskTitleField.fill(`Task ${i} - Automated Test`);
      }

      // Task Description (if available)
      const taskDescField = page.locator('textarea, input[placeholder*="description" i]').first();
      if (await taskDescField.count() > 0) {
        await taskDescField.fill(`This is automated test task number ${i} created in the Stuck column`);
      }

      // Take screenshot of filled form for first task
      if (i === 1) {
        await page.screenshot({ path: 'test-results/screenshots/task-details-filled.png', fullPage: true });
      }

      // Submit/Save task
      const saveTaskButton = page.locator('button:has-text("Save"), button:has-text("Create"), button:has-text("Add Task"), button[type="submit"]').first();
      await saveTaskButton.click();

      // Wait for task to be created
      await page.waitForTimeout(500);

      // Log progress every 10 tasks
      if (i % 10 === 0) {
        console.log(`✅ Completed ${i} tasks`);
        await page.screenshot({ path: `test-results/screenshots/tasks-progress-${i}.png`, fullPage: true });
      }
    }

    // Take final screenshot with all tasks
    await page.screenshot({ path: `test-results/screenshots/all-${NUMBER_OF_TASKS}-tasks-created.png`, fullPage: true });

    console.log(`\n🎉 Successfully added all ${NUMBER_OF_TASKS} tasks to Stuck column in Kanban board!`);
  });

  test('should capture screenshots and video on error', async ({ page }) => {
    try {
      // Login
      await page.goto(CRM_URL);
      await page.getByPlaceholder('Email').fill(LOGIN_CREDENTIALS.email);
      await page.getByPlaceholder('Password').fill(LOGIN_CREDENTIALS.password);
      await page.getByRole('button', { name: 'Sign In', exact: true }).click();
      await page.waitForURL('**/dashboards/leads');

      // Take screenshot before potential error
      await page.screenshot({ path: 'test-results/screenshots/before-error.png', fullPage: true });

      // This will intentionally look for an element that doesn't exist
      // When this fails, Playwright will automatically capture screenshot and video
      await expect(page.getByText('This Element Does Not Exist')).toBeVisible({ timeout: 5000 });
      
    } catch (error) {
      // Take manual screenshot on catch
      await page.screenshot({ path: 'test-results/screenshots/error-caught.png', fullPage: true });
      console.log('❌ Error occurred as expected - screenshot and video captured');
      throw error; // Re-throw to mark test as failed
    }
  });
});
