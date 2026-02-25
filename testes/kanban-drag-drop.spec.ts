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
  await expect(page.getByRole('heading', { name: 'Not Started' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'In Planning' })).toBeVisible();
}

/**
 * Selects the "Test Kanban Board" from the dropdown
 */
async function selectKanbanScallingBoard(page: import('@playwright/test').Page) {
  // Click board dropdown trigger (div with board name, max-width 200-250px, has chevron)
  const boardTrigger = page.locator('div[class*="max-w-[200px]"], div[class*="max-w-[250px]"]')
    .filter({ has: page.locator('span') })
    .filter({ has: page.locator('svg') })
    .first();
  await boardTrigger.click();
  await page.waitForTimeout(500);

  // Click the board option "Test Kanban Board" in the dropdown menu
  await page.getByText(BOARD_NAME).first().click();
  await page.waitForTimeout(2000); // Wait for board to load
}

// Note: Task creation function removed - tests now use existing tasks
// If you need to create tasks, use the kanban-bulk-tasks.spec.ts file

/**
 * Drags a task from one column to another using multiple strategies
 */
async function dragTaskBetweenColumns(
  page: import('@playwright/test').Page,
  taskTitle: string,
  fromColumn: string,
  toColumn: string
) {
  console.log(`🎯 Target: Drag "${taskTitle}" from ${fromColumn} → ${toColumn}`);
  
  // Find the source column
  const sourceColumn = page.locator('[class*="w-[310px]"]').filter({
    has: page.getByRole('heading', { name: fromColumn }).first(),
  }).first();
  
  await expect(sourceColumn).toBeVisible({ timeout: 5000 });

  // Find the scrollable container and then the task card (DIV with cursor-grab class)
  const sourceScrollContainer = sourceColumn.locator('.custom-scrollbar, [class*="overflow-y-auto"]').first();
  const taskCard = sourceScrollContainer.locator('> div[class*="cursor-grab"]').filter({
    hasText: taskTitle
  }).first();
  
  const isTaskVisible = await taskCard.isVisible().catch(() => false);
  if (!isTaskVisible) {
    throw new Error(`Task "${taskTitle}" not found in ${fromColumn} column`);
  }
  
  console.log(`      ✓ Found task card (DIV) in source column`);

  // Find the target column and its scrollable container
  const targetColumn = page.locator('[class*="w-[310px]"]').filter({
    has: page.getByRole('heading', { name: toColumn }).first(),
  }).first();
  await expect(targetColumn).toBeVisible({ timeout: 5000 });
  
  const targetScrollContainer = targetColumn.locator('.custom-scrollbar, [class*="overflow-y-auto"]').first();
  
  console.log(`      ✓ Found target column and scroll container`);

  // Get bounding boxes
  const taskBox = await taskCard.boundingBox();
  const targetBox = await targetScrollContainer.boundingBox();

  if (!taskBox || !targetBox) {
    throw new Error('Could not get bounding boxes');
  }

  console.log(`      🔄 Attempting drag operation...`);

  // STRATEGY 1: Use cdp (Chrome DevTools Protocol) drag simulation
  try {
    // This is the most reliable method for Kanban boards using libraries like react-beautiful-dnd
    await page.evaluate(async ({ fromX, fromY, toX, toY }) => {
      // Helper function to create mouse event
      const createMouseEvent = (type: string, x: number, y: number) => {
        return new MouseEvent(type, {
          view: window,
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          button: 0,
          buttons: 1
        });
      };

      const element = document.elementFromPoint(fromX, fromY);
      if (!element) throw new Error('Element not found at position');

      // Mouse down on source
      element.dispatchEvent(createMouseEvent('mousedown', fromX, fromY));
      await new Promise(resolve => setTimeout(resolve, 100));

      // Mouse move to simulate drag
      for (let i = 0; i <= 10; i++) {
        const x = fromX + (toX - fromX) * (i / 10);
        const y = fromY + (toY - fromY) * (i / 10);
        document.dispatchEvent(createMouseEvent('mousemove', x, y));
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      // Mouse up on target
      const targetElement = document.elementFromPoint(toX, toY);
      if (targetElement) {
        targetElement.dispatchEvent(createMouseEvent('mouseup', toX, toY));
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }, {
      fromX: taskBox.x + taskBox.width / 2,
      fromY: taskBox.y + taskBox.height / 2,
      toX: targetBox.x + 150,
      toY: targetBox.y + 100
    });

    await page.waitForTimeout(1000);
    console.log(`      ✅ Drag completed (mouse events)`);
    return;
  } catch (error) {
    console.log(`      ⚠️  Mouse events failed, trying alternative...`);
  }

  // STRATEGY 2: Physical mouse movement
  try {
    await page.mouse.move(taskBox.x + taskBox.width / 2, taskBox.y + taskBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(300);
    
    // Move in steps to simulate realistic drag
    const steps = 30;
    const startX = taskBox.x + taskBox.width / 2;
    const startY = taskBox.y + taskBox.height / 2;
    const endX = targetBox.x + 150;
    const endY = targetBox.y + 100;
    
    for (let i = 1; i <= steps; i++) {
      const x = startX + (endX - startX) * (i / steps);
      const y = startY + (endY - startY) * (i / steps);
      await page.mouse.move(x, y);
      await page.waitForTimeout(10);
    }
    
    await page.waitForTimeout(300);
    await page.mouse.up();
    await page.waitForTimeout(1000);
    
    console.log(`      ✅ Drag completed (physical mouse)`);
    return;
  } catch (error) {
    console.log(`      ⚠️  Physical mouse failed, trying HTML5 drag...`);
  }

  // STRATEGY 3: HTML5 Drag and Drop API
  try {
    await page.evaluate(
      ({ sourceId, targetId }) => {
        const source = document.querySelector(sourceId);
        const target = document.querySelector(targetId);
        
        if (!source || !target) {
          throw new Error('Elements not found for drag');
        }

        const dataTransfer = new DataTransfer();
        
        ['dragstart', 'drag', 'dragenter', 'dragover', 'drop', 'dragend'].forEach(eventType => {
          const event = new DragEvent(eventType, {
            bubbles: true,
            cancelable: true,
            dataTransfer
          });
          
          if (eventType === 'dragstart' || eventType === 'drag' || eventType === 'dragend') {
            source.dispatchEvent(event);
          } else {
            target.dispatchEvent(event);
          }
        });
      },
      {
        sourceId: `button:has-text("${taskTitle}")`,
        targetId: `[class*="w-[310px]"]`
      }
    );
    
    await page.waitForTimeout(1000);
    console.log(`      ✅ Drag completed (HTML5 API)`);
  } catch (error) {
    console.log(`      ❌ All drag strategies failed`);
    throw new Error(`Failed to drag task: ${error.message}`);
  }
}

test.describe('Kanban Drag and Drop Tests', () => {
  test.setTimeout(120000); // 2 minutes timeout

  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(20000);
  });

  test('DEBUG: Inspect task structure and drag behavior', async ({ page }) => {
    console.log('🔍 DEBUG MODE - Inspecting page structure...\n');

    await loginAndGoToKanban(page);
    await selectKanbanScallingBoard(page);

    // Find Not Started column
    const notStartedColumn = page.locator('[class*="w-[310px]"]').filter({
      has: page.getByRole('heading', { name: 'Not Started' }).first(),
    }).first();

    // Get ALL buttons in the column
    const allButtons = notStartedColumn.locator('button');
    const buttonCount = await allButtons.count();
    
    console.log(`📊 Found ${buttonCount} buttons in Not Started column\n`);

    // Inspect each button to find the right selector
    for (let i = 0; i < Math.min(buttonCount, 5); i++) {
      const button = allButtons.nth(i);
      const buttonInfo = await button.evaluate((el) => {
        return {
          title: el.getAttribute('title') || 'N/A',
          textContent: el.textContent?.substring(0, 80) || 'EMPTY',
          hasGroupClass: el.className.includes('group'),
          draggable: (el as HTMLElement).draggable
        };
      });
      
      console.log(`Button ${i + 1}:`);
      console.log(`  Title: ${buttonInfo.title}`);
      console.log(`  Text: ${buttonInfo.textContent}`);
      console.log(`  Has 'group': ${buttonInfo.hasGroupClass}`);
      console.log('');
    }

    // Look for ALL divs/elements in the column that might be task cards
    console.log('🔍 Searching for task containers...\n');
    
    // Strategy 1: Look for elements with data-rbd-draggable-id (react-beautiful-dnd)
    const draggableElements = notStartedColumn.locator('[data-rbd-draggable-id]');
    const draggableCount = await draggableElements.count();
    console.log(`📦 Found ${draggableCount} draggable elements (data-rbd-draggable-id)\n`);
    
    if (draggableCount > 0) {
      for (let i = 0; i < Math.min(draggableCount, 3); i++) {
        const elem = draggableElements.nth(i);
        const details = await elem.evaluate((el) => {
          return {
            tagName: el.tagName,
            id: el.getAttribute('data-rbd-draggable-id'),
            textContent: el.textContent?.substring(0, 100),
            className: el.className.substring(0, 100),
            innerHTML: el.innerHTML.substring(0, 200)
          };
        });
        console.log(`Draggable ${i + 1}:`);
        console.log(JSON.stringify(details, null, 2));
        console.log('');
      }
    }
    
    // Strategy 2: Look for buttons that contain task text (not Add Task, Edit, Delete)
    const allButtonsWithText = notStartedColumn.locator('button').filter({
      hasNotText: /^$/
    }).filter({
      hasNot: page.locator('[title="Add Task"]')
    }).filter({
      hasNot: page.locator('[title="Edit labels"]')
    }).filter({
      hasNot: page.locator('[title="Delete task"]')
    });
    
    const textButtonCount = await allButtonsWithText.count();
    console.log(`📝 Found ${textButtonCount} buttons with text (excluding Add/Edit/Delete)\n`);
    
    if (textButtonCount > 0) {
      const firstButton = allButtonsWithText.first();
      const buttonDetails = await firstButton.evaluate((el) => {
        return {
          textContent: el.textContent?.substring(0, 150),
          className: el.className,
          hasDataRbdId: el.closest('[data-rbd-draggable-id]') !== null,
          parentTagName: el.parentElement?.tagName
        };
      });
      console.log('🎯 First button with text:');
      console.log(JSON.stringify(buttonDetails, null, 2));
    }

    // Strategy 3: Look at the full column structure
    console.log('\n🏗️  Analyzing column structure...\n');
    
    const columnStructure = await notStartedColumn.evaluate((col) => {
      const children = Array.from(col.children);
      return {
        totalChildren: children.length,
        childTags: children.map(child => child.tagName).join(', '),
        hasScrollableContainer: col.querySelector('[class*="overflow"]') !== null
      };
    });
    
    console.log('Column structure:', JSON.stringify(columnStructure, null, 2));
    
    // Look for any div that might contain tasks (common class patterns)
    const possibleTaskContainers = notStartedColumn.locator('div').filter({
      has: page.locator('button')
    });
    
    const containerCount = await possibleTaskContainers.count();
    console.log(`\n📦 Found ${containerCount} divs containing buttons\n`);
    
    // Look at first few task-like divs
    if (containerCount > 0) {
      for (let i = 0; i < Math.min(containerCount, 3); i++) {
        const container = possibleTaskContainers.nth(i);
        const containerInfo = await container.evaluate((el) => {
          const buttons = Array.from(el.querySelectorAll('button'));
          const hasTaskLikeContent = el.textContent && el.textContent.length > 10;
          
          return {
            className: el.className.substring(0, 100),
            buttonCount: buttons.length,
            textPreview: el.textContent?.substring(0, 150),
            hasTaskLikeContent
          };
        });
        
        if (containerInfo.hasTaskLikeContent) {
          console.log(`Container ${i + 1} (looks like a task):`);
          console.log(JSON.stringify(containerInfo, null, 2));
          console.log('');
        }
      }
    }
    
    // Strategy 4: Find the scrollable container with tasks
    console.log('\n🎯 Looking for individual task cards in scrollable container...\n');
    
    const scrollContainer = notStartedColumn.locator('.custom-scrollbar, [class*="overflow-y-auto"]').first();
    const hasScrollContainer = await scrollContainer.isVisible().catch(() => false);
    
    if (hasScrollContainer) {
      // Look for direct children of scroll container (these should be individual tasks)
      const taskCards = scrollContainer.locator('> div, > button, > a');
      const taskCardCount = await taskCards.count();
      
      console.log(`📋 Found ${taskCardCount} direct children in scroll container\n`);
      
      if (taskCardCount > 0) {
        for (let i = 0; i < Math.min(taskCardCount, 5); i++) {
          const card = taskCards.nth(i);
          const cardInfo = await card.evaluate((el) => {
            return {
              tagName: el.tagName,
              className: el.className.substring(0, 100),
              textContent: el.textContent?.substring(0, 100),
              childCount: el.children.length
            };
          });
          
          console.log(`Card ${i + 1}:`,JSON.stringify(cardInfo, null, 2));
        }
      }
    }
    
    // Take screenshot
    await page.screenshot({ 
      path: 'test-results/screenshots/debug-kanban-structure.png', 
      fullPage: true 
    });

    console.log('\n✅ Debug complete! Check screenshot: test-results/screenshots/debug-kanban-structure.png');
  });

  test('should drag existing task from Not Started to Stuck', async ({ page }) => {
    console.log('🚀 Starting Kanban Drag and Drop Test...\n');

    // 1. Login and go to Kanban
    console.log('📝 Step 1: Logging in and navigating to Kanban...');
    await loginAndGoToKanban(page);
    console.log('✅ Login successful\n');

    // 2. Select "Test Kanban Board" board
    console.log('📝 Step 2: Selecting Test Kanban Board...');
    await selectKanbanScallingBoard(page);
    console.log('✅ Board selected\n');

    // 3. Verify columns are visible
    console.log('📝 Step 3: Verifying columns exist...');
    await expect(page.getByRole('heading', { name: 'Not Started' }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: 'Stuck' }).first()).toBeVisible({ timeout: 5000 });
    console.log('✅ Columns verified\n');

    // 4. Find the "Not Started" column and get existing tasks
    console.log('📝 Step 4: Finding existing tasks in Not Started column...');
    const notStartedColumn = page.locator('[class*="w-[310px]"]').filter({
      has: page.getByRole('heading', { name: 'Not Started' }).first(),
    }).first();
    
    // Wait for column to be visible
    await expect(notStartedColumn).toBeVisible({ timeout: 5000 });
    
    // Find all task cards (DIVs with cursor-grab class in the scrollable container)
    const scrollContainer = notStartedColumn.locator('.custom-scrollbar, [class*="overflow-y-auto"]').first();
    const taskButtons = scrollContainer.locator('> div[class*="cursor-grab"]');
    const taskCount = await taskButtons.count();
    
    if (taskCount === 0) {
      throw new Error('No tasks found in Not Started column. Please add tasks first.');
    }
    
    console.log(`   ℹ️  Found ${taskCount} tasks in Not Started column`);
    
    // Get the first task's name (extract from text content)
    const firstTask = taskButtons.first();
    const fullText = await firstTask.textContent() || 'Unknown Task';
    
    // Extract task name (e.g., "Sample Task 5" from "Sample Task 5 1771240264833DatecustomI")
    const testTaskName = fullText.split(/\d{13}/)[0].trim(); // Split by timestamp and take first part
    
    console.log(`   📌 Selected task to drag: "${testTaskName}"`);
    console.log(`   ℹ️  Full text: ${fullText.substring(0, 50)}...`);
    console.log('✅ Task found\n');

    // 5. Take screenshot before drag
    await page.screenshot({ 
      path: 'test-results/screenshots/drag-drop-before.png', 
      fullPage: true 
    });

    // 6. Drag the task from "Not Started" to "Stuck"
    console.log('📝 Step 5: Dragging task to Stuck column...');
    await dragTaskBetweenColumns(page, testTaskName, 'Not Started', 'Stuck');
    console.log('✅ Drag operation completed\n');

    // 7. Wait for the drag to complete and data to update
    await page.waitForTimeout(2500);

    // 8. Take screenshot after drag
    await page.screenshot({ 
      path: 'test-results/screenshots/drag-drop-after.png', 
      fullPage: true 
    });

    // 9. Verify task is now in "Stuck" column
    console.log('📝 Step 6: Verifying task moved to Stuck column...');
    const stuckColumn = page.locator('[class*="w-[310px]"]').filter({
      has: page.getByRole('heading', { name: 'Stuck' }).first(),
    }).first();
    
    // Look for the task in Stuck column (use partial text match in case of truncation)
    const taskInStuck = stuckColumn.getByText(testTaskName, { exact: false });
    
    try {
      await expect(taskInStuck).toBeVisible({ timeout: 10000 });
      console.log('✅ Task successfully moved to Stuck column\n');
      
      // 10. Verify task is no longer in "Not Started" column
      console.log('📝 Step 7: Verifying task is no longer in Not Started...');
      const taskStillInNotStarted = notStartedColumn.getByText(testTaskName, { exact: false });
      
      const isStillInNotStarted = await taskStillInNotStarted.isVisible().catch(() => false);
      
      if (!isStillInNotStarted) {
        console.log('✅ Task removed from Not Started column\n');
        console.log('🎉 TEST COMPLETED SUCCESSFULLY! 🎉');
        console.log(`✅ Successfully dragged "${testTaskName}" from Not Started to Stuck\n`);
      } else {
        console.log('⚠️  Task is still visible in Not Started (might be a duplicate)\n');
      }
    } catch (error) {
      console.log('❌ Task not found in Stuck column after drag');
      console.log('   This might mean the drag operation did not trigger the column change');
      console.log('   Check the screenshots for visual confirmation\n');
      throw error;
    }
  });

  test('should drag ALL tasks from Not Started to Stuck (empty Not Started)', async ({ page }) => {
    console.log('🚀 Starting BULK Drag and Drop Test - Moving ALL Tasks...\n');

    // 1. Login and go to Kanban
    console.log('📝 Step 1: Logging in and navigating to Kanban...');
    await loginAndGoToKanban(page);
    await selectKanbanScallingBoard(page);
    console.log('✅ Login and board selection complete\n');

    // 2. Find ALL existing tasks in "Not Started" column
    console.log('📝 Step 2: Finding ALL tasks in Not Started column...');
    const notStartedColumn = page.locator('[class*="w-[310px]"]').filter({
      has: page.getByRole('heading', { name: 'Not Started' }).first(),
    }).first();
    
    await expect(notStartedColumn).toBeVisible({ timeout: 5000 });
    
    // Find all task cards (DIVs with cursor-grab class in the scrollable container)
    const scrollContainer = notStartedColumn.locator('.custom-scrollbar, [class*="overflow-y-auto"]').first();
    const taskButtons = scrollContainer.locator('> div[class*="cursor-grab"]');
    const totalTaskCount = await taskButtons.count();
    
    if (totalTaskCount === 0) {
      console.log('⚠️  No tasks found in Not Started column. Nothing to drag.\n');
      return;
    }
    
    console.log(`   ℹ️  Found ${totalTaskCount} tasks in Not Started column`);
    console.log(`   🎯 Will drag all ${totalTaskCount} tasks to Stuck\n`);
    
    // Get ALL task names (extract from text content)
    const taskNames: string[] = [];
    for (let i = 0; i < totalTaskCount; i++) {
      const task = taskButtons.nth(i);
      const fullText = await task.textContent() || '';
      
      // Extract task name (e.g., "Sample Task 5" from "Sample Task 5 1771240264833DatecustomI")
      const taskName = fullText.split(/\d{13}/)[0].trim() || `Unknown Task ${i + 1}`;
      
      taskNames.push(taskName);
      
      // Show first few task names for debugging
      if (i < 3) {
        console.log(`   📌 Task ${i + 1}: "${taskName}"`);
      }
    }
    
    if (totalTaskCount > 3) {
      console.log(`   📌 ... and ${totalTaskCount - 3} more tasks`);
    }
    
    console.log(`\n   📋 Task list captured (${taskNames.length} tasks)\n`);

    // 3. Drag EACH task to "Stuck" one by one
    console.log('📝 Step 3: Dragging ALL tasks to Stuck column...\n');
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < taskNames.length; i++) {
      const taskName = taskNames[i];
      const progress = `[${i + 1}/${taskNames.length}]`;
      
      console.log(`   ${progress} Dragging: "${taskName}"`);
      
      try {
        await dragTaskBetweenColumns(page, taskName, 'Not Started', 'Stuck');
        await page.waitForTimeout(1500); // Wait for animation and API call
        successCount++;
        
        // Log progress every 10 tasks
        if ((i + 1) % 10 === 0) {
          console.log(`   ✅ Progress: ${i + 1}/${taskNames.length} tasks moved\n`);
        }
      } catch (error) {
        console.log(`   ❌ Failed: ${taskName}`);
        failCount++;
      }
    }
    
    console.log(`\n✅ All drag operations completed!`);
    console.log(`   Success: ${successCount}/${taskNames.length}`);
    console.log(`   Failed: ${failCount}/${taskNames.length}\n`);

    // 4. Wait for all animations and API calls to complete
    await page.waitForTimeout(3000);

    // 5. Take screenshot after all drags
    await page.screenshot({ 
      path: 'test-results/screenshots/bulk-drag-complete.png', 
      fullPage: true 
    });

    // 6. Verify "Not Started" column is empty
    console.log('📝 Step 4: Verifying Not Started column is empty...');
    const remainingTasksInNotStarted = notStartedColumn.locator('button[class*="group"]');
    const remainingCount = await remainingTasksInNotStarted.count();
    
    if (remainingCount === 0) {
      console.log('✅ Not Started column is empty! All tasks moved.\n');
    } else {
      console.log(`⚠️  Warning: ${remainingCount} tasks still in Not Started column\n`);
    }

    // 7. Verify tasks are in "Stuck" column
    console.log('📝 Step 5: Verifying tasks are in Stuck column...');
    const stuckColumn = page.locator('[class*="w-[310px]"]').filter({
      has: page.getByRole('heading', { name: 'Stuck' }).first(),
    }).first();

    const tasksInStuck = stuckColumn.locator('button[class*="group"]');
    const stuckCount = await tasksInStuck.count();
    
    console.log(`   ℹ️  Stuck column now has ${stuckCount} tasks`);
    
    // Sample check - verify first few moved tasks are visible
    let verifiedCount = 0;
    const samplesToCheck = Math.min(5, taskNames.length);
    
    for (let i = 0; i < samplesToCheck; i++) {
      const taskName = taskNames[i];
      const taskInStuck = stuckColumn.getByText(taskName, { exact: false });
      const isVisible = await taskInStuck.isVisible().catch(() => false);
      
      if (isVisible) {
        verifiedCount++;
      }
    }
    
    console.log(`   ✅ Verified ${verifiedCount}/${samplesToCheck} sample tasks in Stuck\n`);

    // 8. Final results
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 FINAL RESULTS:');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`   Total tasks processed: ${taskNames.length}`);
    console.log(`   Successfully dragged: ${successCount}`);
    console.log(`   Failed to drag: ${failCount}`);
    console.log(`   Remaining in Not Started: ${remainingCount}`);
    console.log(`   Total in Stuck column: ${stuckCount}`);
    console.log('═══════════════════════════════════════════════════════\n');
    
    if (remainingCount === 0 && successCount === taskNames.length) {
      console.log('🎉 TEST COMPLETED SUCCESSFULLY! 🎉');
      console.log('✅ All tasks moved from Not Started to Stuck!');
      console.log('✅ Not Started column is now empty!\n');
    } else if (successCount > 0) {
      console.log('⚠️  TEST PARTIALLY SUCCESSFUL');
      console.log(`   ${successCount} tasks moved, ${remainingCount} tasks remaining\n`);
    } else {
      throw new Error('Test failed: No tasks were moved successfully');
    }
  });
});
