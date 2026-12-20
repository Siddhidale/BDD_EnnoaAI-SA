import { After, DataTable, Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { columnValues, dataRows, isEmpty } from '../utils/table';
import { CustomWorld } from '../support/world';
import { listOf } from './common.steps';

// ---------- Tabs ----------

Then('the {string} tab should be selected', async function (this: CustomWorld, tab: string) {
  const marker = this.subscriptionPage.tabMarkers[tab];
  if (!marker) throw new Error(`No marker for tab "${tab}"`);
  await expect(marker).toBeVisible();
});

// ---------- Plans and Edit Plan ----------

/** The price shown under a label on the first plan card, e.g. "First Location" -> "119". */
async function cardPrice(world: CustomWorld, label: string): Promise<string> {
  const text = await world.page.getByText(label, { exact: true }).first().locator('xpath=following::p[1]').innerText();
  return text.replace(/[$,]/g, '').trim();
}

Then('each plan card should show a price and an {string} button', async function (this: CustomWorld, button: string) {
  await expect(this.page.getByRole('button', { name: button }).first()).toBeVisible();
  expect(await cardPrice(this, 'First Location')).toMatch(/^\d+(\.\d+)?$/);
});

When('I click {string} on the first plan', async function (this: CustomWorld, _button: string) {
  const plans = this.plansTab;
  this.remembered.cardFirstPrice = await cardPrice(this, 'First Location');
  this.remembered.cardAdditionalPrice = await cardPrice(this, 'Additional Locations');
  await plans.editPlanButton(0).click();
  await expect(plans.dialog).toBeVisible();
  this.remembered.dialogFirstPrice = await plans.firstLocationPrice.inputValue();
  this.currentPage = plans;
});

Then("the {string} field should show the plan's first location price", async function (this: CustomWorld, field: string) {
  await expect(this.plansTab.field(field)).toHaveValue(String(this.remembered.cardFirstPrice));
});

Then("the {string} field should show the plan's additional locations price", async function (this: CustomWorld, field: string) {
  await expect(this.plansTab.field(field)).toHaveValue(String(this.remembered.cardAdditionalPrice));
});

When("I enter the plan's current first location price in the {string} field", async function (this: CustomWorld, field: string) {
  const input = this.plansTab.field(field);
  await input.fill(String(this.remembered.dialogFirstPrice));
  await input.blur();
});

When('I enter a different valid price in the {string} field', async function (this: CustomWorld, field: string) {
  const current = Number(this.remembered.dialogFirstPrice);
  const different = current < 9999 ? current + 1 : current - 1;
  const input = this.plansTab.field(field);
  await input.fill(String(different));
  await input.blur();
});

Given('I remember the current prices of the first plan', async function (this: CustomWorld) {
  const plans = this.plansTab;
  await plans.editPlanButton(0).click();
  this.remembered.originalFirst = await plans.firstLocationPrice.inputValue();
  this.remembered.originalAdditional = await plans.additionalLocationsPrice.inputValue();
  await this.page.keyboard.press('Escape');
  await expect(plans.dialog).toHaveCount(0);
});

/** ALWAYS put the original plan prices back after a price-edit scenario, even if it failed. */
After({ tags: '@restore-plan-price' }, async function (this: CustomWorld) {
  const { originalFirst, originalAdditional } = this.remembered;
  if (originalFirst === undefined || originalAdditional === undefined) return;
  const plans = this.plansTab;
  await plans.goto();
  await plans.editPlanButton(0).click();
  await plans.firstLocationPrice.fill(String(originalFirst));
  await plans.additionalLocationsPrice.fill(String(originalAdditional));
  await plans.additionalLocationsPrice.blur();
  if (await plans.saveChangesButton.isEnabled()) {
    await plans.saveChangesButton.click();
    await expect(plans.toast('Plan updated successfully')).toBeVisible();
  } else {
    await this.page.keyboard.press('Escape'); // prices were already the originals
  }
});

// ---------- Corporate Plan Requests ----------

Then('the payment status filter should offer:', async function (this: CustomWorld, table: DataTable) {
  await this.corporateTab.statusFilter.click();
  await expect(this.page.getByRole('option')).toHaveText(listOf(table));
  await this.page.keyboard.press('Escape');
});

When('I set the payment status filter to {string}', async function (this: CustomWorld, status: string) {
  await this.corporateTab.statusFilter.click();
  await this.page.getByRole('option', { name: status, exact: true }).click();
  await expect(this.corporateTab.statusFilter).toHaveText(status);
});

Then(
  'every row should show {string} in the {string} column, or the message {string}',
  async function (this: CustomWorld, value: string, column: string, emptyMessage: string) {
    const content = this.corporateTab.content;
    await expect(dataRows(content).first()).not.toHaveText(/Loading/);
    await expect
      .poll(async () => {
        if (await isEmpty(content)) return (await dataRows(content).first().innerText()).trim() === emptyMessage;
        return (await columnValues(content, column)).every((v) => v === value);
      }, { timeout: 15_000 })
      .toBe(true);
  },
);

When('I search for the admin name of the first request', async function (this: CustomWorld) {
  const content = this.corporateTab.content;
  await expect(dataRows(content).first()).not.toHaveText(/Loading/);
  const [admin] = await columnValues(content, 'Admin Name');
  this.remembered.adminName = admin;
  await this.corporateTab.searchBox.fill(admin);
});

Then('every row should show that admin name in the {string} column', async function (this: CustomWorld, column: string) {
  const content = this.corporateTab.content;
  const admin = String(this.remembered.adminName).toLowerCase();
  await expect
    .poll(async () => (await columnValues(content, column)).every((v) => v.toLowerCase().includes(admin)), { timeout: 15_000 })
    .toBe(true);
});

Given('there is a request with a {string} action', async function (this: CustomWorld, action: string) {
  const row = dataRows(this.corporateTab.content).filter({ has: this.page.getByRole('button', { name: action }) }).first();
  if ((await row.count()) === 0) return 'skipped';
});

When('I click {string} on that request', async function (this: CustomWorld, action: string) {
  this.assertSafeToClick(action);
  await dataRows(this.corporateTab.content).getByRole('button', { name: action }).first().click();
});

// ---------- Create New Payment Link ----------

Then('the locations minus button should be disabled', async function (this: CustomWorld) {
  await expect(this.paymentLinkPage.locationsMinus).toBeDisabled();
});

Given('I select the first user with a pending corporate request', async function (this: CustomWorld) {
  const page = this.paymentLinkPage;
  await page.userSearch.click();
  const option = this.page.getByRole('option').first();
  if (!(await option.isVisible().catch(() => false))) return 'skipped'; // no pending requests in QA data
  await option.click();
});

// ---------- Coupons ----------

Then('the coupon status filter should offer:', async function (this: CustomWorld, table: DataTable) {
  await this.couponsTab.statusFilter.click();
  await expect(this.page.getByRole('option')).toHaveText(listOf(table));
  await this.page.keyboard.press('Escape');
});

When('I open the actions menu of the first coupon', async function (this: CustomWorld) {
  const tab = this.couponsTab;
  await tab.actionsButton(dataRows(tab.content).first()).click();
});

Then('the actions menu should show:', async function (this: CustomWorld, table: DataTable) {
  await expect(this.page.getByRole('menuitem')).toHaveText(listOf(table));
  await this.page.keyboard.press('Escape');
});

When('I choose {string} in the actions menu', async function (this: CustomWorld, item: string) {
  this.assertSafeToClick(item);
  await this.couponsTab.menuItem(item).click();
});

Then('the Duration select should offer:', async function (this: CustomWorld, table: DataTable) {
  await this.couponsTab.durationSelect.click();
  await expect(this.page.getByRole('option')).toHaveText(listOf(table));
  await this.page.keyboard.press('Escape');
});

Then('the Quantity select should offer {int} to {int}', async function (this: CustomWorld, from: number, to: number) {
  await this.couponsTab.quantitySelect.click();
  const expected = Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
  await expect(this.page.getByRole('option')).toHaveText(expected);
  await this.page.keyboard.press('Escape');
});

/** Destructive: creates a real Stripe coupon. Code = AUTO + timestamp (uppercase/digits, <= 20 chars). */
When('I create a coupon with:', async function (this: CustomWorld, table: DataTable) {
  const tab = this.couponsTab;
  const data = table.rowsHash();
  const code = `AUTO${Date.now().toString().slice(-10)}`;
  this.remembered.couponCode = code;
  await this.page.getByRole('button', { name: 'Create New Coupon' }).click();
  await tab.field('Coupon Name').fill(data['Coupon Name']);
  await tab.field('Coupon Code').fill(code);
  await tab.radio(data['Coupon Type']).check();
  if (data['Discount Type']) await tab.radio(data['Discount Type']).check();
  if (data['Discount Percentage']) await tab.field('Discount Percentage').fill(data['Discount Percentage']);
  await tab.selectInDialog(tab.durationSelect, data['Duration']);
  if (data['Quantity']) await tab.selectInDialog(tab.quantitySelect, data['Quantity']);
  await tab.field('Valid Number of Users').fill(data['Valid Number of Users']);
  const today = new Date();
  const mmddyyyy = `${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}/${today.getFullYear()}`;
  await tab.field('Valid Date').fill(mmddyyyy);
  this.assertSafeToClick('Create Coupon');
  await tab.dialog.getByRole('button', { name: 'Create Coupon' }).click();
});

When('I add the email {string}', async function (this: CustomWorld, email: string) {
  const input = this.page.getByRole('dialog').getByRole('textbox').last();
  await input.fill(email);
  await input.press('Enter');
});

Given('there is an active AUTO test coupon', async function (this: CustomWorld) {
  const row = dataRows(this.couponsTab.content).filter({ hasText: /AUTO\d+/ }).first();
  if ((await row.count()) === 0) return 'skipped';
  this.remembered.couponCode = (await row.getByText(/^AUTO\d+$/).innerText()).trim();
});

When('I open the actions menu of that coupon', async function (this: CustomWorld) {
  const tab = this.couponsTab;
  const row = dataRows(tab.content).filter({ hasText: String(this.remembered.couponCode) }).first();
  await tab.actionsButton(row).click();
});
