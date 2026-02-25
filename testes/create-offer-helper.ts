/**
 * Helper functions for creating offers in the CRM
 * 
 * This file contains reusable functions for filling out the offer creation form.
 * Update the selectors based on actual field names in your CRM.
 */

import { Page } from '@playwright/test';

export interface OfferData {
  title?: string;
  offerType?: string;
  interestRate?: string;
  bank?: string;
  paymentTerms?: string;
  bonusAmount?: string;
  flexOption?: string;
  openingLoad?: string;
}

/**
 * Fills out the offer creation form
 */
export async function fillOfferForm(page: Page, data: OfferData) {
  // Title - Select from dropdown
  if (data.title) {
    const titleField = page.locator('[name="title"], [placeholder*="title" i]').first();
    await titleField.selectOption({ index: 1 });
  }

  // Offer Type
  if (data.offerType) {
    const offerTypeField = page.locator('[name="offerType"], [placeholder*="offer type" i]').first();
    await offerTypeField.fill(data.offerType);
  }

  // Interest Rate
  if (data.interestRate) {
    const interestRateField = page.locator('[name="interestRate"], [placeholder*="interest" i]').first();
    await interestRateField.clear();
    await interestRateField.fill(data.interestRate);
  }

  // Bank - Select from dropdown
  if (data.bank) {
    const bankField = page.locator('[name="bank"], select[placeholder*="bank" i]').first();
    await bankField.selectOption({ index: 1 });
  }

  // Payment Terms
  if (data.paymentTerms) {
    const paymentTermsField = page.locator('[name="paymentTerms"], [placeholder*="payment" i]').first();
    await paymentTermsField.fill(data.paymentTerms);
  }

  // Bonus Amount
  if (data.bonusAmount) {
    const bonusField = page.locator('[name="bonusAmount"], [placeholder*="bonus" i]').first();
    await bonusField.fill(data.bonusAmount);
  }

  // Flex Option
  if (data.flexOption) {
    const flexField = page.locator('[name="flexOption"], [placeholder*="flex" i]').first();
    await flexField.fill(data.flexOption);
  }

  // O/L (Opening or Load)
  if (data.openingLoad) {
    const olField = page.locator('[name="openingLoad"], [placeholder*="o/l" i], [placeholder*="opening" i]').first();
    await olField.fill(data.openingLoad);
  }
}

/**
 * Submits the offer creation form
 */
export async function submitOfferForm(page: Page) {
  const submitButton = page.locator('button:has-text("Create Offer"), button:has-text("Submit"), button[type="submit"]').first();
  await submitButton.click();
}

/**
 * Complete workflow: Opens offer creation popup, fills form, and submits
 */
export async function createOffer(page: Page, data: OfferData) {
  // Click Create Offer button
  await page.getByRole('button', { name: 'Create Offer' }).click();
  
  // Wait for popup
  await page.waitForTimeout(1500);
  
  // Fill form
  await fillOfferForm(page, data);
  
  // Take screenshot before submitting
  await page.screenshot({ path: 'test-results/screenshots/offer-form-ready.png', fullPage: true });
  
  // Submit
  await submitOfferForm(page);
  
  // Wait for completion
  await page.waitForTimeout(2000);
}
