# CRM Automation Testing with Playwright

This project contains automated tests for the Lead Management System (CRM) using Playwright.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npx playwright install
```

### Run Your First Test

```bash
npm test
```

✨ **Browser will open automatically** so you can see the tests running!

## 📝 Test Configuration

### CRM Credentials
The tests use the following credentials (configured in `testes/example.spec.ts`):
- **URL**: http://18.156.171.230/
- **Username**: itadmin
- **Password**: main1231

## 🎬 Automatic Error Capture Flow

```
Test Running → Error Occurs → Playwright Automatically Captures:
                                    ↓
                    ┌───────────────┼───────────────┐
                    ↓               ↓               ↓
              📸 Screenshot    🎥 Video      🔍 Trace
                    ↓               ↓               ↓
              test-failed-    video.webm    trace.zip
                 1.png
                    ↓               ↓               ↓
                    └───────────────┼───────────────┘
                                    ↓
                          test-results/ folder
```

**Result**: Every error is automatically documented with visual proof!

## 🧪 Running Tests

### Run all tests (browser visible by default)
```bash
npx playwright test
# OR
npm test
```

### Run specific test suites
```bash
# Create 100 Kanban tasks (dedicated test) ⭐
npm run test:100-tasks

# All Kanban tests
npm run test:kanban-tasks

# Login tests only
npm run test:login

# Offer creation tests only
npm run test:offer
```

### Run tests in headless mode (no browser window)
```bash
npm run test:headless
```

### Run tests in specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Run a specific test file
```bash
npx playwright test testes/example.spec.ts
```

### Run tests in debug mode
```bash
npx playwright test --debug
```

### Run tests with UI mode (interactive)
```bash
npx playwright test --ui
```

## 📊 View Test Reports

After running tests, view the HTML report:
```bash
npx playwright show-report
```

## 🧩 Test Structure

### Test Suite Overview

The test suite includes the following test cases:

1. **Login Test** - Verifies successful login with valid credentials
   - ✅ Takes screenshots at login page, credentials filled, and dashboard
   
2. **Dashboard Verification** - Checks all dashboard elements are present
   - ✅ Validates all menu items and buttons
   
3. **Invalid Login Test** - Tests error handling with wrong credentials
   - ✅ Auto-captures screenshot/video on failure
   
4. **Navigation Test** - Verifies navigation between different sections
   - ✅ Tests Openings, Meetings, Calendar, and Leads navigation
   
5. **Table Data Test** - Confirms data loads properly in the leads table
   - ✅ Verifies table rows and data
   
6. **Lead Details Test** - Opens a single lead and verifies details page
   - ✅ Clicks on a lead from the list
   - ✅ Verifies URL navigation to lead details page
   - ✅ Validates Contact Information and Lead Information sections
   - ✅ Checks action buttons (Transfer, Delete)
   - ✅ Verifies tabs (Offers, Openings)
   
7. **Create Offer Test** - Creates a new offer from lead details
   - ✅ Opens lead details page
   - ✅ Clicks "Create Offer" button
   - ✅ Fills offer form in popup:
     - Title (dropdown - first index)
     - Offer Type
     - Interest Rate (2%)
     - Bank (dropdown - first index)
     - Payment Terms
     - Bonus Amount
     - Flex Option
     - O/L (Opening or Load)
   - ✅ Submits offer creation
   - ✅ Takes screenshots at each step
   
8. **Kanban Board Test** - Navigates to Kanban and adds 100 tasks
   - ✅ Navigates to Kanban page
   - ✅ Selects Board from dropdown
   - ✅ Selects Kanban Scaling option
   - ✅ Finds "Stuck" column
   - ✅ Creates 100 tasks (numbered 1-100) in loop
   - ✅ Each task has unique title: "Task 1 - Automated Test", "Task 2 - Automated Test", etc.
   - ✅ Fills task description for each
   - ✅ Saves each task to Stuck column
   - ✅ Captures screenshots at milestones (every 10 tasks)
   - ⏱️ Test timeout: 5 minutes
   
9. **Error Capture Demo** - Demonstrates automatic error handling
   - ✅ Intentionally fails to show screenshot/video capture

## 🎯 Dedicated Test Files

### Kanban Tasks Creation (`testes/kanban-tasks.spec.ts`) ⭐

A specialized test file for creating 100 tasks in the Kanban board:

- **Purpose**: Bulk task creation for load testing and demo data
- **Target**: Stuck column in Kanban board
- **Tasks**: Creates 100 numbered tasks with titles: "1", "2", "3", ... "100"
- **How it works**:
  - Clicks "+" button in Stuck column header
  - Enters just the number as title (1, 2, 3, etc.)
  - Clicks "Save" button
  - Repeats 100 times
- **Features**:
  - ✅ Smart column detection (multiple fallback strategies)
  - ✅ Error recovery (continues even if some tasks fail)
  - ✅ Progress tracking (console logs every 10 tasks)
  - ✅ Success rate calculation and summary report
  - ✅ Screenshots at milestones (10, 20, 30... 100)
- **Time**: ~1-3 minutes for 100 tasks
- **Timeout**: 5 minutes (configurable)

**Run this test:**
```bash
npm run test:100-tasks
```

**How it works:**
- Finds all "Add Task" buttons on the page
- Checks each button's parent container for "Stuck" text
- Clicks only the button within the Stuck column
- Creates 100 tasks numbered 1-100
- Smart detection prevents creating tasks in wrong columns

**See detailed guide:** `testes/KANBAN-TASKS-README.md`

### Test File Structure

```
crm-automation-test/
├── testes/
│   ├── example.spec.ts              # Main test suite (9 tests)
│   ├── kanban-tasks.spec.ts         # Dedicated: Create 100 Kanban tasks ⭐
│   ├── KANBAN-TASKS-README.md       # Guide for Kanban task creation
│   └── create-offer-helper.ts       # Helper functions for offer creation
├── playwright.config.ts             # Playwright configuration
├── package.json                     # Project dependencies
├── README.md                        # Main documentation
├── KANBAN-TEST-GUIDE.md            # Kanban testing guide
├── OFFER-CREATION-GUIDE.md         # Offer creation guide
└── ERROR-HANDLING-GUIDE.md         # Error handling guide
```

### Helper Functions

The `create-offer-helper.ts` file contains reusable functions for creating offers:

```typescript
import { createOffer } from './create-offer-helper';

await createOffer(page, {
  title: 'Standard',
  interestRate: '2',
  bank: 'Bank Name',
  paymentTerms: 'Monthly',
  bonusAmount: '500',
  flexOption: 'Yes',
  openingLoad: 'Opening'
});
```

**Note**: Update selectors in the helper file based on your actual CRM field names.

## 🔧 Configuration

### Timeout Settings
The default timeout is set to 10 seconds, with longer timeouts for navigation (15 seconds).

### Browsers
Tests are configured to run on:
- Chromium (Chrome)
- Firefox
- WebKit (Safari)

## 📸 Screenshots and Videos

### Automatic Capture on Failure ✅

Screenshots and videos are **automatically captured** when tests fail:

- **Screenshots**: Saved to `test-results/` folder
- **Videos**: Saved to `test-results/` folder  
- **Traces**: Saved for debugging failed tests

### Configuration

Already configured in `playwright.config.ts`:
```typescript
use: {
  screenshot: 'only-on-failure',  // Auto-capture on failure
  video: 'retain-on-failure',     // Auto-record video on failure
  trace: 'retain-on-failure',     // Save trace for debugging
}
```

### Manual Screenshots

Tests can also take manual screenshots at key points:
```typescript
await page.screenshot({ 
  path: 'test-results/screenshots/my-screenshot.png', 
  fullPage: true 
});
```

### Viewing Captured Media

After a test run:
1. **Screenshots**: Check `test-results/` folder
2. **Videos**: Check `test-results/` folder (`.webm` files)
3. **Traces**: Open with `npx playwright show-trace trace.zip`

### Screenshot Options

- `fullPage: true` - Capture entire scrollable page
- `fullPage: false` - Capture visible viewport only

## 🐛 Debugging and Error Handling

### When Tests Fail - What Gets Captured?

When a test encounters an error, Playwright automatically captures:

1. **Screenshot** - Visual state at the moment of failure
2. **Video Recording** - Full video of the test execution
3. **Trace File** - Detailed execution trace with DOM snapshots
4. **Error Stack Trace** - Detailed error message and location

### Where to Find Error Artifacts?

```
crm-automation-test/
├── test-results/              # Main results folder
│   ├── screenshots/          # Manual screenshots
│   ├── example-spec-ts-.../ # Test-specific folder
│   │   ├── test-failed-1.png       # Failure screenshot
│   │   ├── video.webm              # Full test video
│   │   └── trace.zip               # Debug trace
│   └── results.json          # JSON test results
└── playwright-report/        # HTML report
    └── index.html           # Open this in browser
```

### Debugging Steps

1. **View HTML Report** (shows failures with screenshots):
   ```bash
   npm run test:report
   ```

2. **Use headed mode** to see the browser:
   ```bash
   npm run test:headed
   ```

3. **Use debug mode** to step through tests:
   ```bash
   npm run test:debug
   ```

4. **View trace files** for failed tests (most powerful):
   ```bash
   npx playwright show-trace test-results/example-spec-ts-.../trace.zip
   ```

5. **Check screenshots** in test-results folder

6. **Watch video** of failed test execution

### Clean Old Test Results

```bash
# Clean all test artifacts
npm run clean

# Clean and run tests
npm run test:clean
```

## 📋 Common Commands Cheat Sheet

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests (browser visible) ⭐ |
| `npm run test:100-tasks` | Create 100 Kanban tasks (Chrome only) 🎯 |
| `npm run test:kanban-tasks` | Create 100 tasks (all browsers) |
| `npm run test:headless` | Run without showing browser |
| `npm run test:ui` | Interactive UI mode |
| `npm run test:debug` | Debug mode |
| `npm run test:login` | Run only login tests |
| `npm run test:offer` | Run only offer creation tests |
| `npm run test:kanban` | Run only Kanban board tests |
| `npm run test:report` | View HTML report |
| `npm run clean` | Delete old test results |
| `npm run test:clean` | Clean + run tests |
| `npm run codegen` | Generate test code by recording |
| `npx playwright show-trace trace.zip` | View trace file |

## 🔐 Security Note

⚠️ **Important**: Never commit real credentials to version control. Consider using environment variables or a `.env` file for sensitive data.

## 📚 Resources

- [Playwright Documentation](https://playwright.dev/)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)
- [Best Practices](https://playwright.dev/docs/best-practices)

## 🤝 Contributing

Feel free to add more test cases to improve coverage:
- Form submission tests
- Data validation tests
- Filter and search functionality
- Export functionality
- User management tests

## 📄 License

This project is for internal testing purposes.
