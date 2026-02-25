# Kanban Board Automation Tests

## Overview

This document explains the Kanban board automation tests and how to use them.

## Available Test Files

### 1. `kanban-bulk-tasks.spec.ts` - Create 100 Tasks
Creates bulk tasks for testing purposes.

**What it does:**
- Creates 50 tasks in "Stuck" column
- Creates 50 tasks in "In Review" column
- Total: 100 tasks

**How to run:**
```bash
npm run test:bulk-tasks
```

---

### 2. `kanban-drag-drop.spec.ts` - Drag and Drop Tests
Tests drag and drop functionality between columns.

**Test 1: Single Task Drag**
- Drags 1 task from "Not Started" → "Stuck"
- Good for quick testing

**Test 2: Drag ALL Tasks (⭐ Main Test)**
- Drags ALL tasks from "Not Started" → "Stuck"
- Leaves "Not Started" column completely empty
- Shows progress every 10 tasks

**How to run:**
```bash
# Run all drag tests
npm run test:drag-drop

# Run ONLY the bulk drag test
npm run test:drag-all
```

---

## Task Naming Convention

Tasks in the "Not Started" column should be named:
- "Not Started Task 1"
- "Not Started Task 2"
- "Not Started Task 3"
- etc.

This naming pattern helps the automation identify and track tasks correctly.

---

## Complete Workflow Example

```bash
# Step 1: Login and verify Kanban board access
npm run test:login

# Step 2: Create tasks if needed (creates 100 tasks in other columns)
npm run test:bulk-tasks

# Step 3: Drag all tasks from Not Started to Stuck
npm run test:drag-all
```

---

## Test Output Example

When running the drag all test, you'll see:

```
🚀 Starting BULK Drag and Drop Test - Moving ALL Tasks...

📝 Step 1: Logging in and navigating to Kanban...
✅ Login and board selection complete

📝 Step 2: Finding ALL tasks in Not Started column...
   ℹ️  Found 47 tasks in Not Started column
   🎯 Will drag all 47 tasks to Stuck
   📌 Task 1: "Not Started Task 1"
   📌 Task 2: "Not Started Task 2"
   📌 Task 3: "Not Started Task 3"
   📌 ... and 44 more tasks

   📋 Task list captured (47 tasks)

📝 Step 3: Dragging ALL tasks to Stuck column...

   [1/47] Dragging: "Not Started Task 1"
   [2/47] Dragging: "Not Started Task 2"
   ...
   ✅ Progress: 10/47 tasks moved
   ...

✅ All drag operations completed!
   Success: 47/47
   Failed: 0/47

📝 Step 4: Verifying Not Started column is empty...
✅ Not Started column is empty! All tasks moved.

═══════════════════════════════════════════════════════
📊 FINAL RESULTS:
═══════════════════════════════════════════════════════
   Total tasks processed: 47
   Successfully dragged: 47
   Failed to drag: 0
   Remaining in Not Started: 0
   Total in Stuck column: 97
═══════════════════════════════════════════════════════

🎉 TEST COMPLETED SUCCESSFULLY! 🎉
✅ All tasks moved from Not Started to Stuck!
✅ Not Started column is now empty!
```

---

## Troubleshooting

### Drag and Drop Not Working

If the drag operation fails:

1. **Check task names**: Ensure tasks follow the naming pattern "Not Started Task 1", "Not Started Task 2", etc.

2. **Check the video**: The test records a video of the execution
   ```bash
   # Videos are saved in:
   test-results/<test-name>/video.webm
   ```

3. **Check screenshots**: Screenshots are taken before and after dragging
   ```bash
   # Screenshots are in:
   test-results/screenshots/
   ```

4. **Run with trace**: View detailed trace
   ```bash
   npx playwright show-trace test-results/<test-folder>/trace.zip
   ```

### Task Names Not Matching

If the test can't find tasks, the task names might not match the expected pattern.

**Check the test output:**
```
📌 Task 1: "Not Started Task 1"  ← This shows what the test found
```

**Update task names in your CRM** to match: "Not Started Task 1", "Not Started Task 2", etc.

---

## Configuration

Tests use the following configuration:

**Board:** "kanban scalling" (or "kanban scaling")
**Source Column:** "Not Started"
**Target Column:** "Stuck"

To change these, edit the test file constants:

```typescript
const BOARD_NAME = /kanban scalling|kanban scaling/i;
// Change in the test: fromColumn: 'Not Started', toColumn: 'Stuck'
```

---

## All Available NPM Scripts

```bash
# General tests
npm test                    # Run all tests
npm run test:ui             # Run with Playwright UI
npm run test:debug          # Debug mode

# Kanban-specific tests
npm run test:kanban         # All Kanban tests
npm run test:bulk-tasks     # Create 100 tasks
npm run test:drag-drop      # All drag tests
npm run test:drag-all       # Drag ALL tasks (main test)

# Other
npm run test:report         # View test report
npm run clean               # Clean test results
```

---

## Requirements

- Node.js 18+
- Playwright installed
- Valid CRM credentials in `.env` or hardcoded
- Existing tasks in "Not Started" column for drag tests

---

## Support

For issues or questions:
1. Check the screenshots and videos in `test-results/`
2. Review the trace file with `npx playwright show-trace`
3. Run with `--debug` flag for step-by-step debugging
