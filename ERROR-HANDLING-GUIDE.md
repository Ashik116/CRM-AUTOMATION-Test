# 🚨 Error Handling & Screenshot/Video Capture Guide

## Automatic Error Capture - Already Configured! ✅

Your Playwright tests are **already configured** to automatically capture screenshots and videos when errors occur.

## What Gets Captured on Error?

When any test fails or encounters an error, Playwright automatically saves:

### 1. 📸 Screenshot
- **Format**: PNG image
- **Content**: Full page screenshot at moment of failure
- **Location**: `test-results/[test-name]/test-failed-1.png`

### 2. 🎥 Video Recording
- **Format**: WebM video file
- **Content**: Complete recording of entire test execution
- **Location**: `test-results/[test-name]/video.webm`

### 3. 🔍 Trace File
- **Format**: ZIP file with detailed execution data
- **Content**: DOM snapshots, network logs, console logs, timeline
- **Location**: `test-results/[test-name]/trace.zip`

## Configuration (Already Applied)

In `playwright.config.ts`:

```typescript
use: {
  screenshot: 'only-on-failure',  // ✅ Auto-screenshot on error
  video: 'retain-on-failure',     // ✅ Auto-video on error
  trace: 'retain-on-failure',     // ✅ Auto-trace on error
}
```

## How to Test Error Capture

### Run the Error Demo Test

```bash
npm test -- --grep "error"
```

This will run the test that intentionally fails to demonstrate:
- Automatic screenshot capture
- Automatic video recording
- Trace file generation

## Finding Your Error Files

After a test fails:

```
test-results/
└── example-spec-ts-should-capture-screenshots-and-video-on-error-chromium/
    ├── test-failed-1.png    ← Screenshot at failure
    ├── video.webm           ← Full test video
    └── trace.zip            ← Debug trace
```

## Viewing Error Artifacts

### 1. View Screenshots
Simply open the PNG files in any image viewer or browser:
```bash
open test-results/[test-folder]/test-failed-1.png
```

### 2. Watch Videos
Open WebM files in browser (Chrome/Firefox):
```bash
open test-results/[test-folder]/video.webm
```

### 3. Analyze Traces (Most Powerful!)
```bash
npx playwright show-trace test-results/[test-folder]/trace.zip
```

**Trace Viewer Features:**
- See exact DOM state at any point in test
- View all network requests/responses
- Check console logs and errors
- Step through test execution
- Inspect screenshots at each step

## Manual Screenshots in Tests

You can also take manual screenshots at any point:

```typescript
// Take full page screenshot
await page.screenshot({ 
  path: 'test-results/screenshots/my-screenshot.png', 
  fullPage: true 
});

// Take viewport screenshot only
await page.screenshot({ 
  path: 'test-results/screenshots/viewport.png', 
  fullPage: false 
});
```

## Example: Error Handling in Test

```typescript
test('my test', async ({ page }) => {
  try {
    await page.goto('http://example.com');
    await page.click('#button-that-might-not-exist');
  } catch (error) {
    // Auto-captured already, but you can add more
    await page.screenshot({ 
      path: 'test-results/screenshots/custom-error.png' 
    });
    throw error; // Re-throw to mark test as failed
  }
});
```

## Best Practices

### ✅ DO:
- Let Playwright auto-capture on failures (already configured)
- Use trace viewer for complex debugging
- Take manual screenshots at critical test steps
- Keep error artifacts for failed test investigations

### ❌ DON'T:
- Don't take screenshots after every single action (slows tests)
- Don't commit test-results folder to git (already in .gitignore)
- Don't delete error artifacts immediately after failure

## Debugging Workflow

When a test fails:

1. **Check HTML Report** (visual overview)
   ```bash
   npm run test:report
   ```

2. **Look at Screenshot** (quick visual check)
   - Navigate to test-results folder
   - Open the PNG file

3. **Watch Video** (see what happened)
   - Open the WebM file in browser
   - Watch full test execution

4. **Deep Dive with Trace** (if needed)
   ```bash
   npx playwright show-trace test-results/.../trace.zip
   ```

## Clean Up Old Results

Before running new tests:

```bash
# Clean all previous results
npm run clean

# Clean and run tests
npm run test:clean
```

## Screenshot Options Reference

```typescript
// Full page (entire scrollable content)
await page.screenshot({ fullPage: true });

// Viewport only (visible area)
await page.screenshot({ fullPage: false });

// Specific element only
await page.locator('#my-element').screenshot({ path: 'element.png' });

// Clip specific area
await page.screenshot({
  clip: { x: 0, y: 0, width: 800, height: 600 }
});
```

## Video Recording Options

Already configured in `playwright.config.ts`:

- `'on'` - Always record (not recommended, large files)
- `'retain-on-failure'` - Only keep videos of failed tests ✅ (Current)
- `'off'` - Never record

## Summary

✅ **Screenshots** - Auto-captured on error  
✅ **Videos** - Auto-recorded on failure  
✅ **Traces** - Auto-saved for debugging  
✅ **Configuration** - Already applied  
✅ **No Extra Code** - Works automatically  

Just run your tests and check `test-results/` folder when they fail!
