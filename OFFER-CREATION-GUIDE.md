# 📝 Offer Creation Test Guide

## Overview

The offer creation test automates the complete workflow of creating an offer from the lead details page.

## Test Workflow

```
Login → Navigate to Leads → Click Lead → Open Lead Details
   ↓
Click "Create Offer" Button
   ↓
Popup Opens with Form
   ↓
Fill Form Fields:
   • Title (dropdown - 1st index)
   • Offer Type
   • Interest Rate = 2%
   • Bank (dropdown - 1st index)
   • Payment Terms
   • Bonus Amount
   • Flex Option
   • O/L (Opening or Load)
   ↓
Click "Create Offer" in Popup
   ↓
Verify Success
```

## Form Fields

| Field | Type | Value | Notes |
|-------|------|-------|-------|
| **Title** | Dropdown | First option | Index 1 (0 is usually placeholder) |
| **Offer Type** | Text/Dropdown | Varies | Auto-selected or entered |
| **Interest Rate** | Number | 2 | Represents 2% |
| **Bank** | Dropdown | First option | Index 1 |
| **Payment Terms** | Text | "Monthly payments for 12 months" | Can be customized |
| **Bonus Amount** | Number | 500 | Currency amount |
| **Flex Option** | Text/Dropdown | "Yes" | Flexible option |
| **O/L** | Text | "Opening" | Opening or Load |

## Screenshots Captured

The test automatically captures screenshots at key points:

1. **before-create-offer.png** - Lead details page before clicking Create Offer
2. **create-offer-popup.png** - Popup when it first opens
3. **offer-form-filled.png** - Completed form before submission
4. **after-offer-created.png** - Result after offer creation

## Running the Test

### Run all tests (includes offer creation):
```bash
npm test
```

### Run only the offer creation test:
```bash
npx playwright test --grep "create an offer"
```

### Run with debug mode to step through:
```bash
npx playwright test --grep "create an offer" --debug
```

## Customizing the Test

### Option 1: Edit the Test Directly

Edit `testes/example.spec.ts` and modify the field values:

```typescript
// Change Interest Rate from 2% to 3%
await interestRateField.fill('3');

// Change Bonus Amount from 500 to 1000
await bonusAmountField.fill('1000');
```

### Option 2: Use Helper Functions

Use the helper functions in `testes/create-offer-helper.ts`:

```typescript
import { createOffer } from './create-offer-helper';

await createOffer(page, {
  interestRate: '3',
  bonusAmount: '1000',
  paymentTerms: 'Quarterly',
  // ... other fields
});
```

## Field Selectors

The test uses flexible selectors to find form fields. If fields are not found, you may need to update the selectors:

### Current Selectors:

```typescript
// Title
'select, [role="combobox"]'

// Interest Rate
'input[name*="interest"], input[placeholder*="interest" i]'

// Bank
'select[name*="bank"], [name*="bank"]'

// Bonus Amount
'input[name*="bonus"], input[placeholder*="bonus" i]'
```

### How to Update Selectors:

1. Run test with headed mode: `npm test`
2. Open browser DevTools (F12)
3. Inspect the form field
4. Copy the actual `name` or `id` attribute
5. Update selector in test file

Example:
```typescript
// If the field has id="offer_interest_rate"
await page.locator('#offer_interest_rate').fill('2');

// If the field has name="data[interest_rate]"
await page.locator('[name="data[interest_rate]"]').fill('2');
```

## Troubleshooting

### Popup Doesn't Open
- Increase wait time: `await page.waitForTimeout(3000);`
- Check button text: Verify "Create Offer" button exists
- Check for permissions: User may need specific role

### Fields Not Found
- Screenshot will show what's visible
- Update selectors based on actual HTML
- Use `npx playwright codegen` to record and get selectors

### Form Submission Fails
- Check for validation errors in popup
- Ensure all required fields are filled
- Look for error messages in screenshots

### Dropdown Selection Issues
- Some dropdowns may need clicking before selection
- Try: `await dropdown.click(); await dropdown.selectOption({ index: 1 });`

## Verification

After the test runs, verify:

1. ✅ Check screenshots in `test-results/screenshots/`
2. ✅ Review test output in terminal
3. ✅ Check CRM for newly created offer
4. ✅ Verify offer details match test data

## Tips

- **Run in headed mode** to see what's happening
- **Use debug mode** to pause at breakpoints
- **Check screenshots** when tests fail
- **Update selectors** based on your CRM's actual HTML
- **Add waits** if actions happen too fast

## Example Test Output

```
✅ Login successful
✅ Navigated to lead details
✅ Clicked Create Offer button
✅ Popup opened
✅ Filled Title field
✅ Filled Interest Rate: 2%
✅ Selected Bank: First option
✅ Filled Payment Terms
✅ Filled Bonus Amount: 500
✅ Filled Flex Option
✅ Filled O/L field
✅ Form submitted successfully
✅ Offer created successfully
```

## Next Steps

After successfully creating an offer, you might want to:

1. Verify the offer appears in the Offers tab
2. Edit the offer
3. Delete the offer
4. Export offer details
5. Send offer to customer

Add these as additional test cases in `example.spec.ts`!
