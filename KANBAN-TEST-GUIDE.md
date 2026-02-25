# 📋 Kanban Board Test Guide

## Overview

This test automates the complete workflow of navigating to the Kanban board, selecting a board and scaling option, and adding a task to the "Stuck" column.

## Test Workflow

```
Login → Navigate to Kanban Page
   ↓
Select Board (dropdown)
   ↓
Select Kanban Scaling (dropdown)
   ↓
Find "Stuck" Column
   ↓
Loop 100 times:
   ├─ Click "Add Task" in Stuck Column
   ├─ Fill Task Form:
   │   • Task Title: "Task 1 - Automated Test"
   │   • Task Description: "This is automated test task number 1..."
   ├─ Save/Submit Task
   ├─ Wait for task to be created
   └─ Take screenshot every 10 tasks
   ↓
All 100 Tasks Created
   ↓
Final Screenshot & Verification
```

**⏱️ Estimated Time:** ~5-10 minutes (depending on server response time)

## What the Test Does

### 1. Login
- Logs into CRM with credentials
- Waits for dashboard to load

### 2. Navigate to Kanban
- Goes to `http://18.156.171.230/dashboards/kanban`
- Waits for page to load

### 3. Select Board
- Finds board dropdown/selector
- Selects first available board
- Waits for board to load

### 4. Select Kanban Scaling
- Finds scaling dropdown/selector
- Selects first scaling option
- Waits for view to update

### 5. Add 100 Tasks in Stuck Column
- Locates "Stuck" column on the Kanban board
- Loops 100 times to create tasks:
  - Clicks "Add Task" button
  - Fills task title: "Task 1 - Automated Test", "Task 2 - Automated Test", etc.
  - Fills task description: "This is automated test task number 1...", etc.
  - Saves the task
  - Waits 500ms between tasks
  - Takes progress screenshot every 10 tasks

## Screenshots Captured

The test automatically captures these screenshots:

1. **kanban-page.png** - Initial Kanban page after navigation
2. **kanban-board-selected.png** - After selecting board and scaling
3. **add-task-form.png** - Task creation form/popup (first task only)
4. **task-details-filled.png** - Completed task form (first task only)
5. **tasks-progress-10.png** - After 10 tasks created
6. **tasks-progress-20.png** - After 20 tasks created
7. **tasks-progress-30.png** - After 30 tasks created
8. ... (continues every 10 tasks)
9. **tasks-progress-100.png** - After 100 tasks created
10. **all-100-tasks-created.png** - Final state with all 100 tasks in Stuck column

## Running the Test

### Run all tests (includes Kanban test):
```bash
npm test
```

### Run only the Kanban test:
```bash
npx playwright test --grep "Kanban"
```

### Run with visible browser:
```bash
npm test --grep "Kanban"
```

### Debug mode (step through):
```bash
npx playwright test --grep "Kanban" --debug
```

## Kanban Board Columns

Typical Kanban columns in CRM systems:
- **Backlog** - Tasks waiting to be started
- **To Do** - Tasks ready to be worked on
- **In Progress** - Tasks currently being worked on
- **Stuck** - Tasks blocked or need help ⭐ (Our target)
- **Review** - Tasks awaiting review
- **Done** - Completed tasks

## Customization

### Change Number of Tasks

To create more or fewer tasks, modify the `NUMBER_OF_TASKS` constant:

```typescript
// Current: Create 100 tasks
const NUMBER_OF_TASKS = 100;

// Change to create 10 tasks
const NUMBER_OF_TASKS = 10;

// Change to create 500 tasks
const NUMBER_OF_TASKS = 500;
```

**Note:** For large numbers (>200), increase the test timeout:

```typescript
// For 500 tasks, use 15 minutes timeout
test.setTimeout(900000); // 15 minutes

// For 1000 tasks, use 30 minutes timeout
test.setTimeout(1800000); // 30 minutes
```

### Change Target Column

To add task to a different column, modify the column locator:

```typescript
// Current: Stuck column
const stuckColumn = page.locator('[class*="column"]').filter({ hasText: /stuck/i }).first();

// Change to "To Do" column
const todoColumn = page.locator('[class*="column"]').filter({ hasText: /to do|todo/i }).first();

// Change to "In Progress" column
const inProgressColumn = page.locator('[class*="column"]').filter({ hasText: /progress/i }).first();
```

### Change Task Details

Modify the task information:

```typescript
// Change task title
await taskTitleField.fill('Your Custom Task Title');

// Change task description
await taskDescField.fill('Your custom description');
```

### Add More Task Fields

If your Kanban task form has additional fields:

```typescript
// Priority
const priorityField = page.locator('select[name*="priority"]');
await priorityField.selectOption('High');

// Assignee
const assigneeField = page.locator('select[name*="assignee"]');
await assigneeField.selectOption('User Name');

// Due Date
const dueDateField = page.locator('input[type="date"]');
await dueDateField.fill('2026-12-31');

// Tags/Labels
const tagsField = page.locator('input[name*="tags"]');
await tagsField.fill('urgent, automation');
```

## Troubleshooting

### Board Dropdown Not Found
**Issue**: Test can't find board selector

**Solutions**:
- Check if dropdown is visible on page load
- Increase wait time before selecting: `await page.waitForTimeout(3000)`
- Inspect element and update selector

### Stuck Column Not Found
**Issue**: Test can't locate "Stuck" column

**Solutions**:
1. Check column name spelling (case-insensitive search used)
2. Try alternative selectors:
```typescript
// Try by column header
const stuckColumn = page.locator('h3, h4, [class*="header"]').filter({ hasText: /stuck/i }).locator('..').first();

// Try by data attribute
const stuckColumn = page.locator('[data-column="stuck"]');
```

### Add Task Button Not Clickable
**Issue**: Button exists but click doesn't work

**Solutions**:
- Scroll to button first: `await addTaskButton.scrollIntoViewIfNeeded()`
- Wait for button to be enabled: `await addTaskButton.waitFor({ state: 'enabled' })`
- Check for overlays blocking the button

### Task Form Fields Not Found
**Issue**: Can't find title or description fields

**Solutions**:
1. Run with headed mode to see actual form
2. Update selectors based on actual HTML:
```typescript
// If field has specific ID
await page.locator('#task_title').fill('Title');

// If field is in a specific form
await page.locator('form#new-task input[name="title"]').fill('Title');
```

## Verifying Task Creation

After the test runs, verify the task was created:

### Manual Verification
1. Login to CRM
2. Go to Kanban page
3. Select the same board used in test
4. Look for task in "Stuck" column
5. Verify task title and description match

### Automated Verification (Optional)

Add verification to the test:

```typescript
// After creating task, verify it appears in the column
const newTask = stuckColumn.locator('text=Automated Test Task');
await expect(newTask).toBeVisible();
console.log('✅ Task verified in Stuck column');
```

## Performance Optimization

### Speed Up Task Creation

To make the test run faster, adjust wait times:

```typescript
// Current wait times
await page.waitForTimeout(800);  // After clicking Add Task
await page.waitForTimeout(500);  // After saving task

// Faster (if your server is fast)
await page.waitForTimeout(300);  // After clicking Add Task
await page.waitForTimeout(200);  // After saving task

// Slower (if server is slow or has rate limiting)
await page.waitForTimeout(1500); // After clicking Add Task
await page.waitForTimeout(1000); // After saving task
```

### Reduce Screenshot Frequency

To save time and disk space:

```typescript
// Current: Screenshot every 10 tasks
if (i % 10 === 0) {
  await page.screenshot(...);
}

// Change to every 25 tasks
if (i % 25 === 0) {
  await page.screenshot(...);
}

// Or only at 25, 50, 75, 100
if (i === 25 || i === 50 || i === 75 || i === 100) {
  await page.screenshot(...);
}
```

## Tips

- **Run in headed mode** to see Kanban board interactions
- **Use debug mode** to pause and inspect the board
- **Check screenshots** if task doesn't appear
- **Adjust wait times** if board loads slowly
- **Update selectors** based on your CRM's structure
- **Monitor memory** when creating many tasks (>500)
- **Run headless** for faster execution of bulk operations

## Common Kanban Operations to Add

Extend the test with these operations:

### Move Task Between Columns
```typescript
// Drag task from Stuck to In Progress
const task = page.locator('text=Automated Test Task');
const inProgressColumn = page.locator('text=In Progress').locator('..');
await task.dragTo(inProgressColumn);
```

### Edit Task
```typescript
// Click on task to open edit modal
await page.locator('text=Automated Test Task').click();
await page.waitForTimeout(500);

// Update fields
await page.locator('input[name="title"]').fill('Updated Task Title');
await page.locator('button:has-text("Save")').click();
```

### Delete Task
```typescript
// Click on task
await page.locator('text=Automated Test Task').click();

// Click delete button
await page.locator('button:has-text("Delete")').click();

// Confirm deletion
await page.locator('button:has-text("Confirm")').click();
```

### Filter Tasks
```typescript
// Apply filter
await page.locator('button:has-text("Filter")').click();
await page.locator('input[placeholder*="Search"]').fill('Automated');
await page.locator('button:has-text("Apply")').click();
```

## Example Test Output

```
✅ Login successful
✅ Navigated to Kanban page
Selecting Board...
✅ Board selected
Selecting Kanban Scaling...
✅ Kanban Scaling selected
Finding Stuck column...
✅ Stuck column found
🚀 Starting to add 100 tasks...

📝 Creating Task 1/100...
📝 Creating Task 2/100...
📝 Creating Task 3/100...
...
✅ Completed 10 tasks
...
📝 Creating Task 20/100...
✅ Completed 20 tasks
...
📝 Creating Task 50/100...
✅ Completed 50 tasks
...
📝 Creating Task 100/100...
✅ Completed 100 tasks

🎉 Successfully added all 100 tasks to Stuck column in Kanban board!
```

## Integration with CI/CD

Run Kanban tests in your pipeline:

```yaml
# GitHub Actions example
- name: Run Kanban Tests
  run: npx playwright test --grep "Kanban"
  
- name: Upload Screenshots
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: kanban-screenshots
    path: test-results/screenshots/
```

Happy Kanban testing! 📋
